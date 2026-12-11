// Opens instantly from the saved copy, then checks GitHub for a newer version in the background.
// When one has arrived, the page shows "New version ready" with a Reload button.
const CACHE = "upper-body-v5";
const SHELL = ["./", "index.html", "manifest.webmanifest", "icon2-180.png", "icon2-192.png", "icon2-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "no-cache" }))))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const PAGE = "index.html";
// fetch the newest page, store it, and tell open windows if it differs from what they are running
async function refresh(clientId) {
  try {
    const r = await fetch(PAGE, { cache: "no-cache" }); if (!r.ok) return;
    const c = await caches.open(CACHE), old = await c.match(PAGE), txt = await r.clone().text();
    const same = old && (await old.text()) === txt;
    await c.put(PAGE, r.clone()); await c.put("./", r);
    if (!same && old) for (const w of await self.clients.matchAll({ type: "window" })) w.postMessage({ type: "update-ready" });
  } catch (e) { /* offline: keep the saved copy */ }
}
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (req.mode === "navigate") {
    // the app page: saved copy right away; network only if there is no saved copy yet
    e.respondWith((async () => {
      const hit = (await caches.match(PAGE)) || (await caches.match("./"));
      if (hit) { e.waitUntil(refresh()); return hit; }
      try { const r = await fetch(req); if (r.ok) { const c = await caches.open(CACHE); c.put(PAGE, r.clone()); } return r; } catch (err) { return Response.error(); }
    })());
  } else if (url.origin === location.origin) {
    // icons, manifest: saved copy first, refreshed quietly
    e.respondWith(caches.match(req).then(hit => {
      const net = fetch(req).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return r; }).catch(() => hit);
      if (hit) { e.waitUntil(net); return hit; } return net;
    }));
  } else if (url.hostname === "www.gstatic.com" && url.pathname.startsWith("/firebasejs/")) {
    // the account's code (a fixed version, never changes): saved once, so the account also starts offline
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return r; })));
  } else if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok || r.type === "opaque") { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return r; })));
  }
});

// Rest-over notification, sent by the push server (push-worker/) when a rest ends while the app is in the background.
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : "" }; }
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const inApp = wins.some(w => w.visibilityState === "visible" && w.focused);
    const tag = d.tag || "rest";
    await self.registration.showNotification(d.title || "Rest over \u{1F4AA}", {
      body: d.body || "Time for your next set.",
      tag, renotify: true, icon: "icon2-192.png", badge: "badge-96.png",
      vibrate: [200, 90, 200], timestamp: Date.now(), silent: inApp, data: { url: "./" }
    });
    // the app is open and already beeped: take it straight back, so nothing shows twice
    if (inApp) for (const n of await self.registration.getNotifications({ tag })) n.close();
  })());
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const w of wins) if ("focus" in w) return w.focus();
    return self.clients.openWindow("./");
  })());
});
