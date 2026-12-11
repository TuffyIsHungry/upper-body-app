// Upper Body · rest-over push server (Cloudflare Worker + Durable Object).
//
// The app tells this server "my rest ends in N seconds, here is what to show".
// A Durable Object per phone sets an alarm for that moment and sends one Web Push
// notification. Skipping or changing the rest replaces or cancels it.
// No account data is kept: only the phone's push address and the pending notification,
// deleted as soon as it is sent or cancelled.
//
//   GET  /key       -> { key }   public VAPID key (made once, kept in storage)
//   POST /schedule  { sub, id, in, n }  send notification n in `in` ms (replaces any pending one)
//   POST /cancel    { endpoint, id }    cancel the pending one if it is still `id`
//
// No secrets to set: the VAPID key pair is generated on first use and stored.

const SUBJECT = "https://tuffyishungry.github.io/upper-body-app/";
const MAX_DELAY = 30 * 60 * 1000; // a rest is never longer than 30 min

const enc = new TextEncoder();
const b64u = (buf) => {
  const b = new Uint8Array(buf);
  let s = "";
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const unb64u = (s) => {
  s = String(s).replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  const bin = atob(s), out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};
const concat = (...parts) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
};
async function hmac(key, data) {
  const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, data));
}

// ---- VAPID (RFC 8292) ----
export async function makeVapid() {
  const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const jwk = await crypto.subtle.exportKey("jwk", kp.privateKey);
  const pub = new Uint8Array(await crypto.subtle.exportKey("raw", kp.publicKey));
  return { jwk, pub: b64u(pub) };
}
export async function vapidHeader(vapid, endpoint, now = Date.now()) {
  const aud = new URL(endpoint).origin;
  const head = b64u(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const body = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(now / 1000) + 12 * 3600, sub: SUBJECT })));
  const key = await crypto.subtle.importKey("jwk", vapid.jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc.encode(head + "." + body));
  return `vapid t=${head}.${body}.${b64u(sig)}, k=${vapid.pub}`;
}

// ---- Payload encryption, aes128gcm (RFC 8291 + RFC 8188) ----
export async function encrypt(sub, text) {
  const uaPub = unb64u(sub.keys.p256dh), auth = unb64u(sub.keys.auth);
  const as = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", as.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", uaPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, as.privateKey, 256));
  const prkKey = await hmac(auth, shared);
  const ikm = (await hmac(prkKey, concat(enc.encode("WebPush: info\0"), uaPub, asPub, new Uint8Array([1])))).slice(0, 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, concat(enc.encode("Content-Encoding: aes128gcm\0"), new Uint8Array([1])))).slice(0, 16);
  const nonce = (await hmac(prk, concat(enc.encode("Content-Encoding: nonce\0"), new Uint8Array([1])))).slice(0, 12);
  const aes = await crypto.subtle.importKey("raw", cek, { name: "AES-GCM" }, false, ["encrypt"]);
  const plain = concat(enc.encode(text), new Uint8Array([2])); // 0x02 = last (only) record
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, aes, plain));
  const rs = new Uint8Array([0, 0, 16, 0]); // record size 4096
  return concat(salt, rs, new Uint8Array([asPub.length]), asPub, ct);
}

export async function sendPush(vapid, sub, payload, fetchFn = fetch) {
  const body = await encrypt(sub, JSON.stringify(payload));
  return fetchFn(sub.endpoint, {
    method: "POST",
    headers: {
      Authorization: await vapidHeader(vapid, sub.endpoint),
      "Content-Encoding": "aes128gcm",
      "Content-Type": "application/octet-stream",
      TTL: "120", // a rest-over note is useless after 2 min
      Urgency: "high",
      Topic: "rest", // a newer one replaces one still waiting at the push service
    },
    body,
  });
}

// ---- Checks on what the app sends ----
const str = (v, max) => (typeof v === "string" ? v.slice(0, max) : "");
export function cleanSub(sub) {
  if (!sub || typeof sub.endpoint !== "string" || !/^https:\/\//.test(sub.endpoint) || sub.endpoint.length > 1000) return null;
  const k = sub.keys || {};
  if (typeof k.p256dh !== "string" || typeof k.auth !== "string" || k.p256dh.length > 200 || k.auth.length > 100) return null;
  return { endpoint: sub.endpoint, keys: { p256dh: k.p256dh, auth: k.auth } };
}
export function cleanNote(n) {
  n = n || {};
  return { title: str(n.title, 120) || "Rest over", body: str(n.body, 300), tag: str(n.tag, 40) || "rest", id: str(n.id, 60) };
}

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
};
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...CORS } });

// ---- Durable Object: one per phone (named after its push address), plus one named "vapid" for the keys ----
export class Rest {
  constructor(state, env) { this.state = state; this.env = env; }

  vapid() {
    // one promise, so two first requests at the same time never make two different keys
    return (this._v = this._v || (async () => {
      let v = await this.state.storage.get("vapid");
      if (!v) { v = await makeVapid(); await this.state.storage.put("vapid", v); }
      return v;
    })().catch((e) => { this._v = null; throw e; }));
  }

  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === "/vapid") return Response.json(await this.vapid());
    const body = await req.json();
    if (url.pathname === "/schedule") {
      await this.state.storage.put("job", { sub: body.sub, n: body.n, id: body.id, at: body.at });
      await this.state.storage.setAlarm(body.at);
      return Response.json({ ok: true });
    }
    if (url.pathname === "/cancel") {
      const job = await this.state.storage.get("job");
      const hit = !!job && (!body.id || job.id === body.id);
      if (hit) await this.state.storage.deleteAll();
      return Response.json({ ok: true, cancelled: hit });
    }
    return new Response("not found", { status: 404 });
  }

  async alarm() {
    const job = await this.state.storage.get("job");
    if (!job) return;
    await this.state.storage.deleteAll(); // one shot, nothing kept
    try {
      const r = await sendPush(await getVapid(this.env), job.sub, job.n);
      if (!r.ok) console.log("push failed", r.status, await r.text().catch(() => ""));
    } catch (e) {
      console.log("push error", String(e));
    }
  }
}

const stub = (env, name) => env.REST.get(env.REST.idFromName(name));

async function getVapid(env) {
  const r = await stub(env, "vapid").fetch("https://do/vapid");
  return r.json();
}

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    const url = new URL(req.url);
    try {
      if (req.method === "GET" && url.pathname === "/key") return json({ key: (await getVapid(env)).pub });
      if (req.method === "GET" && url.pathname === "/") return json({ ok: true, app: "upper-body-push" });
      if (req.method !== "POST") return json({ error: "not found" }, 404);
      const body = await req.json().catch(() => null);
      if (!body) return json({ error: "bad json" }, 400);

      if (url.pathname === "/schedule") {
        const sub = cleanSub(body.sub);
        const ms = Number(body.in);
        if (!sub || !(ms >= 0 && ms <= MAX_DELAY)) return json({ error: "bad request" }, 400);
        const n = cleanNote(body.n);
        const vapid = await getVapid(env);
        // the app subscribed with an older key: tell it to subscribe again
        if (body.key && body.key !== vapid.pub) return json({ error: "key changed", key: vapid.pub }, 409);
        const id = str(body.id, 60) || n.id || String(Date.now());
        await stub(env, sub.endpoint).fetch("https://do/schedule", {
          method: "POST",
          body: JSON.stringify({ sub, n: { ...n, id }, id, at: Date.now() + ms }),
        });
        return json({ ok: true, id });
      }
      if (url.pathname === "/cancel") {
        const ep = body.endpoint;
        if (typeof ep !== "string" || !/^https:\/\//.test(ep)) return json({ error: "bad request" }, 400);
        const r = await stub(env, ep).fetch("https://do/cancel", { method: "POST", body: JSON.stringify({ id: str(body.id, 60) }) });
        return json(await r.json());
      }
      return json({ error: "not found" }, 404);
    } catch (e) {
      return json({ error: String((e && e.message) || e) }, 500);
    }
  },
};
