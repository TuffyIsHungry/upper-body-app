/*
 * Upper Body: the whole app logic (readable source).
 *
 * Edit this file, then run `npm run build`: it minifies it and puts it inside ../index.html,
 * which is the page GitHub Pages serves. See DEVELOP.md.
 *
 * Map of the file (search for the names):
 *   PROGRAM, TYPES ............ the training plan and exercise data
 *   S, touch, saveNow ......... app state and saving (localStorage + IndexedDB copy)
 *   fbStart, fbMerge .......... account, cloud copy and friends (Firebase)
 *   SET, setPath, DEFSET ...... settings
 *   plan, counts, setsFor ..... what today's workout is and how far it is
 *   vTodayTL, tlFlow, exCard .. Today screen (timeline) and exercise cards
 *   CZ_* ...................... smart coach
 *   feel* ..................... weak / normal / strong: how you felt, and what counts for next time
 *   vFocus, fx* ............... focus mode: the simple workout screen
 *   SWP_* ..................... swap an exercise
 *   PN_* ...................... "rest is over" push notification
 *   gar* ...................... Garmin sleep sync
 *   xpParts, levelOf, trophies  points, levels, trophies, physique
 *   yr*, openYear ............. "Your 2026": the year as five stories, and its picture to share
 *   render, go, onResume ...... drawing the screens, tabs, coming back to the app
 */
window.__ps = performance.now(); // when the app's code starts: everything before is the phone loading the page
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const MQ = matchMedia("(prefers-reduced-motion: reduce)");
  let REDUCED = MQ.matches;
  const motionPref = () => (S.docs.settings && S.docs.settings.motion) || "system";
  function applyMotion() {
    const p = motionPref();
    REDUCED = p === "off" || (p === "system" && MQ.matches);
    document.documentElement.classList.toggle("rm", REDUCED);
  }

  /* ================= PROGRAM (from the PDF plan) ================= */
  const TYPES = { push: "var(--push)", pull: "var(--pull)", legs: "var(--legs)", core: "var(--core)" };
  const X = (id, n, s, r, e, rest, restL, sw, m, o = {}) => ({ id, n, s, r, e, rest, restL, sw, m, ...o });
  const PROGRAM = {
    pushA: {
      name: "Push A",
      focus: "Shoulder focus",
      type: "push",
      time: "≈ 50 min",
      tip: "Superset 5 + 6: triceps, then straight to crunches.",
      ex: [
        X(
          "sdp",
          "Seated dumbbell shoulder press",
          3,
          "6–10",
          "RIR 1–2",
          150,
          "2–3 min",
          "Machine shoulder press",
          "Front delts",
        ),
        X(
          "idp",
          "Incline dumbbell press",
          3,
          "8–12",
          "RIR 1–2",
          120,
          "2 min",
          "Incline machine press",
          "Chest",
        ),
        X(
          "clr",
          "Single-arm cable lateral raise",
          4,
          "12–20",
          "Last set to failure",
          60,
          "60 s",
          "Dumbbell lateral raise",
          "Side delts",
          {
            per: "/side",
            cue: "Lead with the elbow, stop around shoulder height, lower slowly. Light and strict beats heavy and swinging.",
          },
        ),
        X("pdk", "Pec deck or cable fly", 2, "12–15", "RIR 0–1", 75, "60–90 s", "Dumbbell fly", "Chest"),
        X(
          "ote",
          "Overhead cable triceps extension",
          3,
          "10–15",
          "RIR 0–1",
          75,
          "60–90 s",
          "Dumbbell overhead extension",
          "Triceps",
          { ss: 6 },
        ),
        X("ccr", "Cable crunch", 3, "10–15", "RIR 0–1", 60, "60 s", "Machine crunch", "Abs", { ss: 5 }),
      ],
    },
    pullA: {
      name: "Pull A",
      focus: "Lat focus",
      type: "pull",
      time: "≈ 50 min",
      tip: "Superset 4 + 6: rear delts, then laterals. Think “elbows into your back pockets” on every lat exercise.",
      ex: [
        X("pup", "Pull-ups", 3, "6–10", "RIR 1–2", 150, "2–3 min", "Lat pulldown", "Lats", {
          bw: true,
          cue: "Add weight once you pass 10 reps on all sets. Full stretch at the bottom.",
        }),
        X("csr", "Chest-supported row", 3, "8–12", "RIR 1–2", 120, "2 min", "Seated cable row", "Lats"),
        X(
          "kpd",
          "Kneeling single-arm cable pulldown",
          3,
          "10–15",
          "RIR 0–1",
          60,
          "60 s",
          "Single-arm dumbbell row",
          "Lats",
          { per: "/side", cue: "Pull the elbow down to your hip. Full stretch at the top of every rep." },
        ),
        X("rpd", "Reverse pec deck", 3, "12–20", "RIR 0", 60, "60 s", "Cable rear-delt fly", "Rear delts", {
          ss: 6,
        }),
        X("idc", "Incline dumbbell curl", 3, "8–12", "RIR 0–1", 75, "60–90 s", "Cable curl", "Biceps"),
        X(
          "clr",
          "Cable lateral raise",
          2,
          "15–20",
          "RIR 0–1",
          60,
          "60 s",
          "Dumbbell lateral raise",
          "Side delts",
          { ss: 4 },
        ),
      ],
    },
    legsA: {
      name: "Legs A",
      focus: "Quads + abs",
      type: "legs",
      time: "≈ 50 min",
      tip: "Superset 5 + 6: calves, then leg raises. Legs are the minimum that keeps you in proportion.",
      ex: [
        X("hsq", "Hack squat or back squat", 3, "6–10", "RIR 2", 180, "3 min", "Leg press", "Quads"),
        X("rdl", "Romanian deadlift", 3, "8–10", "RIR 2", 150, "2–3 min", "Dumbbell RDL", "Hamstrings"),
        X("lex", "Leg extension", 2, "12–15", "RIR 0–1", 75, "60–90 s", "Goblet squat (slow)", "Quads"),
        X("slc", "Seated leg curl", 2, "10–15", "RIR 0–1", 75, "60–90 s", "Lying leg curl", "Hamstrings"),
        X(
          "scf",
          "Standing calf raise",
          3,
          "10–15",
          "RIR 0–1",
          60,
          "60 s",
          "Calf raise on leg press",
          "Calves",
          { ss: 6 },
        ),
        X("hlr", "Hanging leg raise", 3, "10–15", "RIR 1", 60, "60 s", "Captain's chair knee raise", "Abs", {
          bw: true,
          ss: 5,
        }),
      ],
    },
    pushB: {
      name: "Push B",
      focus: "Chest + side delts",
      type: "push",
      time: "≈ 45 min",
      tip: "Superset 3 + 5: laterals, then pushdowns.",
      ex: [
        X(
          "bpr",
          "Bench press (barbell or dumbbell)",
          3,
          "6–10",
          "RIR 1–2",
          150,
          "2–3 min",
          "Machine chest press",
          "Chest",
        ),
        X(
          "msp",
          "Machine shoulder press",
          2,
          "8–12",
          "RIR 1",
          120,
          "2 min",
          "Dumbbell shoulder press",
          "Front delts",
        ),
        X(
          "dlr",
          "Dumbbell lateral raise",
          4,
          "12–20",
          "Last set to failure",
          60,
          "60 s",
          "Machine lateral raise",
          "Side delts",
          { ss: 5, cue: "On the last set you may add 5–8 partial reps after failure." },
        ),
        X(
          "lhf",
          "Low-to-high cable fly",
          2,
          "12–15",
          "RIR 0–1",
          75,
          "60–90 s",
          "Incline dumbbell fly",
          "Chest",
        ),
        X(
          "trp",
          "Triceps rope pushdown",
          3,
          "10–15",
          "RIR 0–1",
          75,
          "60–90 s",
          "Straight-bar pushdown",
          "Triceps",
          { ss: 3 },
        ),
      ],
    },
    pullB: {
      name: "Pull B",
      focus: "Back width + abs",
      type: "pull",
      time: "≈ 50 min",
      tip: "Superset 5 + 6: curls, then rollouts. Face pulls keep your shoulders healthy with all the pressing.",
      ex: [
        X("ngp", "Neutral-grip lat pulldown", 3, "8–12", "RIR 1–2", 120, "2 min", "Chin-ups", "Lats"),
        X(
          "scr",
          "Seated cable row (wide grip, elbows out)",
          3,
          "8–12",
          "RIR 1–2",
          120,
          "2 min",
          "Machine row",
          "Lats",
        ),
        X(
          "sap",
          "Straight-arm cable pulldown",
          2,
          "12–15",
          "RIR 0–1",
          75,
          "60–90 s",
          "Dumbbell pullover",
          "Lats",
        ),
        X("fpl", "Face pull", 3, "12–20", "RIR 0–1", 60, "60 s", "Reverse pec deck", "Rear delts"),
        X(
          "ccu",
          "Cable curl or hammer curl",
          3,
          "10–15",
          "RIR 0–1",
          75,
          "60–90 s",
          "Barbell curl",
          "Biceps",
          { ss: 6 },
        ),
        X("abw", "Ab wheel rollout", 3, "8–15", "RIR 1", 60, "60 s", "Decline crunch", "Abs", {
          bw: true,
          ss: 5,
        }),
      ],
    },
    legsB: {
      name: "Legs B",
      focus: "Hamstrings + delts",
      type: "legs",
      time: "≈ 45 min",
      tip: "Superset 4 + 5: calves, then laterals. The extra side-delt work is what makes shoulders look wider.",
      ex: [
        X("lpr", "Leg press", 3, "10–15", "RIR 1–2", 120, "2 min", "Hack squat", "Quads"),
        X("bss", "Bulgarian split squat", 2, "8–12", "RIR 1–2", 90, "90 s", "Walking lunge", "Quads", {
          per: "/side",
        }),
        X("llc", "Lying leg curl", 3, "10–15", "RIR 0–1", 75, "60–90 s", "Seated leg curl", "Hamstrings"),
        X("sca", "Seated calf raise", 3, "12–20", "RIR 0–1", 60, "60 s", "Standing calf raise", "Calves", {
          ss: 5,
        }),
        X(
          "mlr",
          "Machine lateral raise",
          3,
          "15–20",
          "Last set to failure",
          60,
          "60 s",
          "Cable lateral raise",
          "Side delts",
          { ss: 4 },
        ),
      ],
    },
    core: {
      name: "Core",
      focus: "Core & mobility",
      type: "core",
      time: "15 min",
      light: true,
      tip: "Recovery, not growth. If you are sore or slept badly, skip it. Nothing is lost.",
      ex: [
        X("dbg", "Dead bug", 2, "8", "Easy", 30, "30 s", "Bird dog", "Abs", { per: "/side", chk: true }),
        X("spl", "Side plank", 2, "30 s", "Moderate", 30, "30 s", "Suitcase hold", "Abs", {
          per: "/side",
          chk: true,
        }),
        X("pal", "Pallof press", 2, "10", "Easy", 30, "30 s", "Plank", "Abs", { per: "/side", chk: true }),
        X(
          "lst",
          "Lat stretch (hang or doorway)",
          2,
          "30 s",
          "Gentle",
          0,
          "—",
          "Child pose reach",
          "Mobility",
          { chk: true },
        ),
        X("thr", "Thoracic rotations", 2, "8", "Gentle", 0, "—", "Foam roller extension", "Mobility", {
          per: "/side",
          chk: true,
        }),
        X("hfs", "Hip-flexor stretch", 2, "30 s", "Gentle", 0, "—", "Couch stretch", "Mobility", {
          per: "/side",
          chk: true,
        }),
      ],
    },
  };
  const SCHEDULE = ["core", "pushA", "pullA", "legsA", "pushB", "pullB", "legsB"]; // by getDay(), 0 = Sunday
  // Express (exam weeks): the 3 exercises per day that matter most for shoulders, lats and abs, in this order
  const EXPRESS = {
    pushA: [0, 2, 1],
    pullA: [0, 1, 2],
    legsA: [0, 1, 5],
    pushB: [0, 2, 1],
    pullB: [0, 1, 5],
    legsB: [0, 4, 2],
    core: [0, 1, 2],
  };
  const EXPRESS_WHY = {
    pushA: "Shoulder press, cable laterals, incline press.",
    pullA: "Pull-ups, rows, single-arm pulldowns.",
    legsA: "Squat, RDL, hanging leg raises.",
    pushB: "Bench, dumbbell laterals, machine shoulder press.",
    pullB: "Pulldowns, rows, ab wheel.",
    legsB: "Leg press, machine laterals, leg curls.",
    core: "Dead bug, side plank, Pallof press.",
  };
  const MUSCLES = [
    ["Lats", "Lats & back", 1],
    ["Side delts", "Side delts", 1],
    ["Abs", "Abs", 1],
    ["Rear delts", "Rear delts", 1],
    ["Chest", "Chest", 0],
    ["Quads", "Quads", 0],
    ["Hamstrings", "Hamstrings", 0],
    ["Biceps", "Biceps", 0],
    ["Triceps", "Triceps", 0],
    ["Calves", "Calves", 0],
    ["Front delts", "Front delts", 0],
  ];
  const MEALS = [
    { id: "pre", t: "05:45", n: "Before the gym", f: "1 banana, only if you are hungry", k: 105, p: 1 },
    {
      id: "bf",
      t: "07:30",
      n: "Breakfast after training",
      f: "90 g oats, 300 ml milk, 30 g whey, 1 tbsp peanut butter, 100 g berries",
      k: 734,
      p: 51,
    },
    {
      id: "s1",
      t: "10:30",
      n: "Snack at uni",
      f: "200 g skyr or low-fat quark, 1 apple, 40 g granola",
      k: 386,
      p: 26,
    },
    {
      id: "lu",
      t: "12:30",
      n: "Lunch",
      f: "130 g rice (dry), 125 g chicken breast, vegetables, 1 tbsp olive oil",
      k: 747,
      p: 41,
    },
    {
      id: "s2",
      t: "16:00",
      n: "Snack",
      f: "2 slices whole-grain bread, 30 g Gruyère, 1 banana",
      k: 430,
      p: 18,
    },
    {
      id: "di",
      t: "19:00",
      n: "Dinner",
      f: "130 g pasta (dry), 125 g lean minced beef, tomato sauce, 20 g parmesan, 1 tbsp olive oil",
      k: 846,
      p: 52,
    },
  ];
  const KCAL = 3250,
    PROT = 180;
  const DEFAULT_START = "2026-11-09";

  /* ================= programs =================
   No settings.progs → the built-in plan above, exactly as it always was.
   settings.progs = [{ from, name, tpl, week: [7 day keys, Sunday first, "rest" = rest day], days: [{ key, base: true } | { key, name, focus, type, ex: [{ id, s, r }] }] }]
   Each version applies from its own date, so days already trained keep the plan they were trained with. */
  TYPES.full = "var(--pull)";
  TYPES.upper = "var(--push)";
  TYPES.lower = "var(--legs)";
  TYPES.rest = "var(--muted)";
  const TYPE_N = {
    push: "Push",
    pull: "Pull",
    legs: "Legs",
    core: "Core",
    full: "Full body",
    upper: "Upper",
    lower: "Lower",
  };
  PROGRAM.rest = {
    name: "Rest day",
    focus: "Recovery",
    type: "rest",
    time: "—",
    light: true,
    rest: true,
    tip: "Nothing to train today. Sleep, food and a walk are what turn your workouts into muscle.",
    ex: [],
  };
  const BUILTIN = { ...PROGRAM },
    BUILTIN_WEEK = SCHEDULE.slice();
  const DEF_TIP =
    "Heaviest lift first, while you're fresh. Rest 2–3 min after the big lifts and 60–90 s after the small ones.";
  let PV = null;
  const CUSTOM = () => !!PV;
  function progAt(d) {
    let v = PV[0];
    for (let i = 1; i < PV.length; i++) if (PV[i].from <= d) v = PV[i];
    return v;
  }
  const wkKey = (d) => (PV ? progAt(d).week[dow(d)] : SCHEDULE[dow(d)]);
  const curWeek = () => (PV ? progAt(today()).week : SCHEDULE);
  const weekOrder = (w) => [1, 2, 3, 4, 5, 6, 0].map((i) => w[i]);
  const trainKeys = () => [...new Set(weekOrder(curWeek()).filter((k) => !PROGRAM[k].light))];
  const planKeys = () => [...new Set(weekOrder(curWeek()).filter((k) => k !== "rest"))];
  const expIdx = (k) =>
    EXPRESS[k] || [0, 1, 2].filter((i) => i < ((PROGRAM[k] && PROGRAM[k].ex.length) || 0));
  // a library exercise with sensible numbers (its own plan numbers, or those of the exercise it replaces)
  let REVA = null;
  const revAlt = (id) => {
    if (!REVA) {
      REVA = {};
      for (const k in ALT) if (!(ALT[k][0] in REVA)) REVA[ALT[k][0]] = k;
    }
    return REVA[id];
  };
  function libDef(id) {
    const f = exInfo(id),
      b = EX0[id] || EX0[revAlt(id)] || {};
    return {
      id,
      n: f.n,
      m: EXM[id] || b.m || "Abs",
      s: b.s || 3,
      r: b.r || (f.t ? "30 s" : f.bw ? "8–15" : "8–12"),
      e: b.e || "RIR 1–2",
      rest: b.rest != null ? b.rest : 90,
      restL: b.restL || "90 s",
      per: f.per,
      cue: f.cue,
      bw: !!f.bw,
      chk: !!(EX0[id] && EX0[id].chk) || !!f.t,
    };
  }
  function cEx(o) {
    const L = libDef(o.id),
      a = ALT[o.id],
      s = Math.max(1, Math.min(8, Math.round(+o.s) || L.s));
    return X(
      o.id,
      o.n || L.n,
      s,
      typeof o.r === "string" && o.r ? o.r : L.r,
      o.e || L.e,
      L.rest,
      L.restL,
      a ? exInfo(a[0]).n : "",
      L.m,
      {
        ...(L.per ? { per: L.per } : {}),
        ...(L.cue ? { cue: L.cue } : {}),
        ...(L.bw ? { bw: true } : {}),
        ...(L.chk ? { chk: true } : {}),
      },
    );
  }
  const focusOf = (ex) =>
    [...new Set(ex.slice(0, 4).map((e) => e.m))].slice(0, 3).join(" · ") || "Your workout";
  function cDay(d) {
    const ex = (Array.isArray(d.ex) ? d.ex : [])
      .filter((o) => o && typeof o.id === "string" && (EX0[o.id] || XINFO[o.id]))
      .map(cEx);
    const sec = ex.reduce((a, e) => a + e.s * (Math.min(e.rest, 180) + 45), 0),
      m = Math.max(10, Math.round(sec / 60 / 5) * 5);
    return {
      name: String(d.name || "Workout").slice(0, 24),
      focus: String(d.focus || focusOf(ex)).slice(0, 40),
      type: TYPE_N[d.type] && d.type !== "core" ? d.type : "full",
      time: `≈ ${m} min`,
      tip: DEF_TIP,
      ex,
      custom: true,
    };
  }
  // exercises you created yourself (settings.cex): they join the library, the muscle ranks and the history like any other
  function regCex() {
    const C = (S.docs.settings && S.docs.settings.cex) || {};
    for (const id in C) {
      const c = C[id];
      if (!c || typeof c.n !== "string" || !c.n.trim() || !/^cx[a-z0-9]+$/.test(id)) continue;
      XINFO[id] = {
        n:
          c.n
            .replace(/[<>&"`]/g, "")
            .trim()
            .slice(0, 40) || "My exercise",
        mine: true,
        ...(c.k === "bw" ? { bw: true } : {}),
        ...(c.side ? { per: "/side" } : {}),
        ...(c.k === "t" ? { t: true } : {}),
      };
      EXM[id] = MUSCLES.some((m) => m[0] === c.m) || c.m === "Mobility" ? c.m : "Abs";
      if (c.k === "t" && !HOLD[id]) HOLD[id] = { base: 30, max: 300 };
    }
    LIB = null;
  }
  function applyProgram() {
    regCex();
    for (const k in PROGRAM) if (!(k in BUILTIN)) delete PROGRAM[k];
    PV = null;
    const L = S.docs.settings && S.docs.settings.progs;
    if (Array.isArray(L) && L.length) {
      try {
        const out = [];
        for (const v of L) {
          if (!v || !Array.isArray(v.week) || v.week.length !== 7) continue;
          for (const d of Array.isArray(v.days) ? v.days : [])
            if (d && typeof d.key === "string" && !(d.key in BUILTIN) && /\d$/.test(d.key))
              PROGRAM[d.key] = cDay(d);
          out.push({
            from: typeof v.from === "string" ? v.from : "",
            name: String(v.name || "Your program").slice(0, 30),
            tpl: v.tpl || "",
            week: v.week.map((k) => (typeof k === "string" && PROGRAM[k] ? k : "rest")),
          });
        }
        if (out.length) {
          out.sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : 0));
          out[0].from = "";
          PV = out;
        }
      } catch (e) {
        logErr("program: " + ((e && e.stack) || e));
        PV = null;
      }
    }
    if (!PV) for (const k in PROGRAM) if (!(k in BUILTIN)) delete PROGRAM[k];
    SCHEDULE.splice(0, 7, ...(PV ? progAt(today()).week : BUILTIN_WEEK));
  }

  /* ---------- program templates: built from the same exercises, pictures and swaps as the original plan ---------- */
  const TPL = {
    fb3: {
      n: "Full body",
      sub: "3 days a week",
      why: "Every muscle three times a week, about 50 min a session. The best start if you're new to the gym or short on time.",
      def: [1, 3, 5],
      days: [
        [
          "fbA1",
          "Full body A",
          "Squat · bench · row",
          "full",
          [
            ["hsq", 3, "6–10"],
            ["bpr", 3, "6–10"],
            ["csr", 3, "8–12"],
            ["sdp", 2, "8–12"],
            ["slc", 2, "10–15"],
            ["dlr", 3, "12–20"],
            ["ccr", 2, "10–15"],
          ],
        ],
        [
          "fbB1",
          "Full body B",
          "Hinge · pull-ups · incline",
          "full",
          [
            ["rdl", 3, "8–10"],
            ["pup", 3, "6–10"],
            ["idp", 3, "8–12"],
            ["lpr", 2, "10–15"],
            ["scr", 2, "8–12"],
            ["idc", 2, "8–12"],
            ["trp", 2, "10–15"],
          ],
        ],
        [
          "fbC1",
          "Full body C",
          "Lunge · press · pulldown",
          "full",
          [
            ["bss", 2, "8–12"],
            ["mcp", 3, "8–12"],
            ["ngp", 3, "8–12"],
            ["msp", 2, "8–12"],
            ["llc", 2, "10–15"],
            ["fpl", 2, "12–20"],
            ["hlr", 2, "10–15"],
          ],
        ],
      ],
    },
    ul4: {
      n: "Upper / Lower",
      sub: "4 days a week",
      why: "Upper body and legs on separate days, each twice a week. A solid plan once you know the main lifts.",
      def: [1, 2, 4, 5],
      days: [
        [
          "ulU1",
          "Upper A",
          "Bench + row",
          "upper",
          [
            ["bpr", 3, "6–10"],
            ["csr", 3, "8–12"],
            ["sdp", 2, "8–12"],
            ["ngp", 2, "8–12"],
            ["dlr", 3, "12–20"],
            ["idc", 2, "8–12"],
            ["trp", 2, "10–15"],
          ],
        ],
        [
          "ulL1",
          "Lower A",
          "Squat + hinge",
          "lower",
          [
            ["hsq", 3, "6–10"],
            ["rdl", 3, "8–10"],
            ["lex", 2, "12–15"],
            ["slc", 2, "10–15"],
            ["scf", 3, "10–15"],
            ["ccr", 2, "10–15"],
          ],
        ],
        [
          "ulU2",
          "Upper B",
          "Incline + pull-ups",
          "upper",
          [
            ["idp", 3, "8–12"],
            ["pup", 3, "6–10"],
            ["msp", 2, "8–12"],
            ["scr", 3, "8–12"],
            ["clr", 3, "12–20"],
            ["ote", 2, "10–15"],
            ["ccu", 2, "10–15"],
          ],
        ],
        [
          "ulL2",
          "Lower B",
          "Leg press + curls",
          "lower",
          [
            ["lpr", 3, "10–15"],
            ["llc", 3, "10–15"],
            ["bss", 2, "8–12"],
            ["sca", 3, "12–20"],
            ["hlr", 3, "10–15"],
          ],
        ],
      ],
    },
    ul5: {
      n: "Upper / Lower + PPL",
      sub: "5 days a week",
      why: "Two upper/lower days, then push, pull and legs. More volume for people who like training most days.",
      def: [1, 2, 4, 5, 6],
      days: [
        [
          "u5U1",
          "Upper",
          "Bench + row",
          "upper",
          [
            ["bpr", 3, "6–10"],
            ["csr", 3, "8–12"],
            ["sdp", 2, "8–12"],
            ["ngp", 2, "8–12"],
            ["dlr", 3, "12–20"],
            ["idc", 2, "8–12"],
            ["trp", 2, "10–15"],
          ],
        ],
        [
          "u5L1",
          "Lower",
          "Squat + hinge",
          "lower",
          [
            ["hsq", 3, "6–10"],
            ["rdl", 3, "8–10"],
            ["lex", 2, "12–15"],
            ["slc", 2, "10–15"],
            ["scf", 3, "10–15"],
          ],
        ],
        [
          "u5P1",
          "Push",
          "Chest, shoulders, triceps",
          "push",
          [
            ["idp", 3, "8–12"],
            ["msp", 3, "8–12"],
            ["pdk", 2, "12–15"],
            ["clr", 3, "12–20"],
            ["ote", 3, "10–15"],
            ["ccr", 3, "10–15"],
          ],
        ],
        [
          "u5Q1",
          "Pull",
          "Back, rear delts, biceps",
          "pull",
          [
            ["pup", 3, "6–10"],
            ["scr", 3, "8–12"],
            ["sap", 2, "12–15"],
            ["fpl", 3, "12–20"],
            ["ccu", 3, "10–15"],
            ["abw", 3, "8–15"],
          ],
        ],
        [
          "u5G1",
          "Legs",
          "Quads, hamstrings, calves",
          "legs",
          [
            ["lpr", 3, "10–15"],
            ["bss", 2, "8–12"],
            ["llc", 3, "10–15"],
            ["sca", 3, "12–20"],
            ["hlr", 3, "10–15"],
          ],
        ],
      ],
    },
    ppl6: {
      n: "Push / Pull / Legs",
      sub: "6 days a week",
      why: "The app's original plan: wide shoulders, a wide back and visible abs. Six sessions of 45–60 min, plus an optional core day.",
      def: [1, 2, 3, 4, 5, 6],
      builtin: true,
    },
    own: {
      n: "Build your own",
      sub: "Your days, your exercises",
      why: "Pick the days you train, then choose every exercise yourself from the library, or create your own.",
      def: [1, 3, 5],
      own: true,
    },
  };
  const TPL_N = (id) => (TPL[id] ? (TPL[id].builtin ? 6 : TPL[id].own ? 0 : TPL[id].days.length) : 0);
  // how many training days a choice gives, and whether the days picked fit it (your own plan: any number from 1 to 7)
  const tplDays = (id, wd) => (TPL[id] && TPL[id].own ? wd.length : TPL_N(id));
  const wdOK = (id, wd) => (TPL[id] && TPL[id].own ? wd.length >= 1 : wd.length === TPL_N(id));
  function wdToggle(id, W, v) {
    const j = W.indexOf(v);
    if (j >= 0) W.splice(j, 1);
    else if (TPL[id].own || W.length < TPL_N(id)) W.push(v);
    else {
      W.shift();
      W.push(v);
    }
  }
  const WD_ORDER = [1, 2, 3, 4, 5, 6, 0],
    WDN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    WDL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const PPL_KEYS = ["pushA", "pullA", "legsA", "pushB", "pullB", "legsB"];
  // a template on the chosen weekdays → { name, tpl, week, days }
  function tplBuild(id, wd) {
    const T = TPL[id],
      week = Array(7).fill("rest"),
      on = WD_ORDER.filter((i) => wd.includes(i));
    if (T.own) {
      // one empty day per training day, named A, B, C…: you fill them with your exercises
      const days = on.map((w, i) => ({
        key: newDayKey() + i,
        name: `Day ${"ABCDEFG"[i]}`,
        type: "full",
        auto: true,
        ex: [],
      }));
      on.forEach((w, i) => {
        week[w] = days[i].key;
      });
      return { name: "My plan", tpl: id, week, days };
    }
    if (T.builtin) {
      on.forEach((w, i) => {
        week[w] = PPL_KEYS[i % 6];
      });
      const free = [0, 6, 5, 4, 3, 2, 1].find((i) => week[i] === "rest");
      if (free != null) week[free] = "core"; // the optional core day goes on a free day, Sunday first
      return { name: T.n, tpl: id, week, days: [...PPL_KEYS, "core"].map((key) => ({ key, base: true })) };
    }
    on.forEach((w, i) => {
      week[w] = T.days[i % T.days.length][0];
    });
    return {
      name: T.n,
      tpl: id,
      week,
      days: T.days.map(([key, name, focus, type, ex]) => ({
        key,
        name,
        focus,
        type,
        ex: ex.map(([id, s, r]) => ({ id, s, r })),
      })),
    };
  }
  const builtinVersion = () => ({
    from: "",
    name: "Upper Body PPL",
    tpl: "ppl6",
    week: BUILTIN_WEEK.slice(),
    days: Object.keys(BUILTIN)
      .filter((k) => k !== "rest")
      .map((key) => ({ key, base: true })),
  });
  const progName = () => (PV ? progAt(today()).name : "Upper Body PPL");
  const loggedDoc = (x) =>
    !!x && (!!x.done || Object.values(x.ex || {}).some((a) => (a || []).some((q) => q && q.ok)));
  // the version that applies today, as plain data you can edit
  function curVersionData() {
    const L = S.docs.settings && S.docs.settings.progs;
    if (!PV || !Array.isArray(L) || !L.length) return builtinVersion();
    const t = today(),
      v = L.slice()
        .sort((a, b) => ((a.from || "") < (b.from || "") ? -1 : 1))
        .reduce((a, x) => ((x.from || "") <= t ? x : a));
    return JSON.parse(JSON.stringify(v));
  }
  // save a program. Days already trained keep their plan: if the current version was used, the new one starts today
  // (or tomorrow, when today's workout has begun). Returns the start date of the new version ("" = from the beginning).
  function setProgram(next, fresh) {
    const st = S.docs.settings || (S.docs.settings = {}),
      t = today(),
      clean = JSON.parse(
        JSON.stringify({ name: next.name, tpl: next.tpl, week: next.week, days: next.days }),
      );
    let from = "";
    if (fresh) st.progs = [{ from: "", ...clean }];
    else {
      let L =
        Array.isArray(st.progs) && st.progs.length
          ? JSON.parse(JSON.stringify(st.progs))
          : [builtinVersion()];
      L.sort((a, b) => ((a.from || "") < (b.from || "") ? -1 : 1));
      const cur = L.reduce((a, x) => ((x.from || "") <= t ? x : a), L[0]),
        cf = cur.from || "";
      const used = Object.values(S.docs).some(
          (x) => x && x.date && x.date >= cf && x.date < t && loggedDoc(x),
        ),
        todayUsed = loggedDoc(dayDoc(t));
      from = todayUsed ? addD(t, 1) : used ? t : cf;
      L = L.filter((v) => (v.from || "") < from);
      L.push({ from, ...clean });
      L[0].from = "";
      st.progs = L;
    }
    touch("settings");
    applyProgram();
    dataChanged();
    return from;
  }
  const newDayKey = () =>
    "d" + Date.now().toString(36).slice(-5) + Math.floor(Math.random() * 36).toString(36) + "0"; // ends in a digit (times are keyed day + x/t)

  /* ---------- nutrition targets: from your body and goal (settings.body), or the original plan's numbers ---------- */
  const BODY = () => {
    const b = S.docs.settings && S.docs.settings.body;
    return b && b.w > 0 && b.h > 0 && b.age > 0 ? b : null;
  };
  const GOALS = {
    bulk: ["Lean bulk", "Build muscle", "Gain slowly so it stays lean"],
    keep: ["Maintain", "Stay the same", "Get stronger at the same weight"],
    cut: ["Cut", "Lose fat", "Lose fat and keep your muscle"],
  };
  function nutFor(b, days) {
    const act = days <= 3 ? 1.4 : days <= 5 ? 1.5 : 1.55;
    const bmr = 10 * b.w + 6.25 * b.h - 5 * b.age + (b.sex === "f" ? -161 : 5),
      keep = Math.round((bmr * act) / 10) * 10;
    const goal = GOALS[b.goal] ? b.goal : "bulk",
      add = goal === "bulk" ? 250 : goal === "cut" ? -400 : 0;
    const kcal = Math.max(Math.round((bmr * 1.15) / 50) * 50, Math.round((keep + add) / 50) * 50);
    const prot = Math.round((b.w * (goal === "keep" ? 1.8 : 2)) / 5) * 5,
      fat = [Math.round((b.w * 0.8) / 5) * 5, Math.round(b.w / 5) * 5];
    const carb = Math.max(50, Math.round((kcal - prot * 4 - ((fat[0] + fat[1]) / 2) * 9) / 4 / 10) * 10);
    return { kcal, prot, fat, carb: [carb - 20, carb + 20], keep, add, goal, b };
  }
  function nutT() {
    const b = BODY();
    if (!b) return { kcal: KCAL, prot: PROT, goal: "bulk", legacy: true };
    return nutFor(b, curWeek().filter((k) => !PROGRAM[k].light).length);
  }
  // training days in the week of d, and how many of them are finished
  const weekPlanN = (t = today()) => {
    const mon = mondayOf(t);
    let n = 0;
    for (let i = 0; i < 7; i++) if (!wkOf(addD(mon, i)).light) n++;
    return n;
  };
  const perfectNow = () => {
    const n = weekPlanN();
    return n > 0 && weekDone() >= n;
  };
  // no lifting history before the start: friendlier wording for the first two weeks
  const hadBefore = () =>
    memo("hb|" + getStart(), () =>
      Object.values(S.docs).some(
        (x) =>
          x &&
          x.date &&
          x.date < getStart() &&
          x.ex &&
          Object.values(x.ex).some((a) => (a || []).some((q) => q && q.ok)),
      ),
    );
  const beginner = () => !!BODY() && !hadBefore(); // friends set up on their own phone, with nothing logged before week 1

  /* ================= dates ================= */
  const pad = (n) => String(n).padStart(2, "0");
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = (s) => {
    const [y, m, d] = s.split("-").map(Number);
    return new Date(y, m - 1, d);
  };
  // Calendar maths on plain day numbers (days since 1 Jan 1970), cached: no Date objects in hot loops.
  const DNUM = new Map(),
    DSTR = new Map(),
    FMTC = new Map();
  const dnum = (s) => {
    let v = DNUM.get(s);
    if (v === undefined) {
      const [y, m, d] = s.split("-").map(Number);
      v = Math.round(Date.UTC(y, m - 1, d) / 864e5);
      DNUM.set(s, v);
    }
    return v;
  };
  const fromN = (n) => {
    let v = DSTR.get(n);
    if (v === undefined) {
      const x = new Date(n * 864e5);
      v = `${x.getUTCFullYear()}-${pad(x.getUTCMonth() + 1)}-${pad(x.getUTCDate())}`;
      DSTR.set(n, v);
    }
    return v;
  };
  const addD = (s, n) => fromN(dnum(s) + n);
  const mondayOf = (s) => {
    const n = dnum(s);
    return fromN(n - ((n + 3) % 7));
  };
  let todayAt = 0,
    todayVal = "";
  const today = () => {
    const t = Date.now();
    if (t - todayAt > 1000) {
      todayAt = t;
      todayVal = ymd(new Date());
    }
    return todayVal;
  };
  const diffD = (a, b) => dnum(b) - dnum(a);
  const dow = (s) => (dnum(s) + 4) % 7; // 1 Jan 1970 was a Thursday
  const MNS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sept", "Oct", "Nov", "Dec"],
    MNL = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
  const WDS3 = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    WDS7 = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  // "Sun 22 Nov", "22 Nov", "Sunday 22 November", "Sunday": same as en-GB, without waking up the phone's date formatter (slow on the first call)
  const fmt = (s, o) => {
    const k = s + "|" + o.weekday + o.day + o.month;
    let v = FMTC.get(k);
    if (v === undefined) {
      const d = parse(s),
        p = [];
      if (o.weekday) p.push((o.weekday === "long" ? WDS7 : WDS3)[d.getDay()]);
      if (o.day) p.push(d.getDate());
      if (o.month) p.push((o.month === "long" ? MNL : MNS)[d.getMonth()]);
      v = p.join(" ");
      FMTC.set(k, v);
    }
    return v;
  };
  const fShort = (s) => fmt(s, { weekday: "short", day: "numeric", month: "short" });
  const fDM = (s) => fmt(s, { day: "numeric", month: "short" });
  const fLong = (s) => fmt(s, { weekday: "long", day: "numeric", month: "long" });
  const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  /* ================= state + storage ================= */
  const LS = "aub.v1";
  const S = {
    open: new Set(),
    docs: {},
    tab: "today",
    sel: today(),
    weekOff: 0,
    exSel: null,
    metric: "w",
    night: today(),
    mode: "loading",
  };
  try {
    const j = JSON.parse(localStorage.getItem(LS) || "{}");
    if (j && typeof j === "object" && !Array.isArray(j)) S.docs = cleanAll(j);
  } catch (e) {}

  // damaged or foreign data (an odd backup, a half-written value) is tidied on the way in, so no screen can break on it
  function cleanAll(o) {
    for (const k of Object.keys(o)) {
      let c;
      try {
        c = cleanDoc(k, o[k]);
      } catch {
        c = o[k];
      }
      if (c) {
        o[k] = c;
      } else {
        delete o[k];
      }
    }
    return o;
  }

  function cleanDoc(id, v) {
    const isO = (x) => !!x && typeof x == "object" && !Array.isArray(x);
    const HM = (x) => typeof x == "string" && /^\d{1,2}:\d{2}$/.test(x);
    const DS = (x) => typeof x == "string" && /^\d{4}-\d\d-\d\d$/.test(x);
    const N = (x) => {
      if (x == null || x === "") {
        return null;
      }
      const n = typeof x == "number" ? x : Number(String(x).replace(",", "."));
      return isFinite(n) ? n : null;
    };
    if (!isO(v)) {
      return null;
    }
    if (id === "settings") {
      for (const k of ["trav", "inj", "expressWeeks", "sick", "easy"]) {
        if (k in v && !Array.isArray(v[k])) {
          delete v[k];
        }
      }
      if ("drops" in v && !isO(v.drops)) {
        delete v.drops;
      }
      if (v.trav) {
        v.trav = v.trav.filter((p) => isO(p) && DS(p.from) && (p.to == null || DS(p.to)));
      }
      if (v.sick) {
        v.sick = v.sick.filter((p) => isO(p) && DS(p.from) && (p.to == null || DS(p.to)));
      }
      if (v.easy) {
        v.easy = v.easy.filter((p) => isO(p) && DS(p.from) && DS(p.to));
      }
      if (v.inj) {
        v.inj = v.inj.filter(
          (p) =>
            isO(p) &&
            DS(p.from) &&
            DS(p.to) &&
            ["Shoulder", "Elbow", "Wrist", "Lower back", "Knee"].includes(p.area),
        );
      }
      if (v.expressWeeks) {
        v.expressWeeks = v.expressWeeks.filter(DS);
      }
      for (const k of ["plFix", "swaps", "picks", "ui", "snd", "rest", "body"]) {
        if (k in v && !isO(v[k])) {
          delete v[k];
        }
      }
      if ("progs" in v && !Array.isArray(v.progs)) {
        delete v.progs;
      }
      if ("photo" in v && v.photo !== "" && !okPhoto(v.photo)) {
        delete v.photo;
      }
      if (v.body) {
        for (const k of ["w", "h", "age"]) {
          const n = N(v.body[k]);
          if (n == null || n <= 0) {
            delete v.body;
            break;
          }
          v.body[k] = n;
        }
      }
      if ("start" in v && !DS(v.start)) {
        delete v.start;
      }
      if ("wake" in v && !HM(v.wake)) {
        delete v.wake;
      }
      return v;
    }
    if (!/^d\d{4}-\d\d-\d\d$/.test(id)) {
      return v;
    }
    v.date = id.slice(1);
    if (!isO(v.ex)) {
      v.ex = {};
    }
    for (const k in v.ex) {
      if (!Array.isArray(v.ex[k])) {
        delete v.ex[k];
        continue;
      }
      v.ex[k] = v.ex[k].map((q) => (isO(q) ? q : null));
      for (const q of v.ex[k])
        if (q) {
          if ("w" in q) {
            q.w = N(q.w);
          }
          if ("r" in q) {
            q.r = N(q.r);
          }
          if ("h" in q && ![1, 2, 3].includes(q.h)) {
            delete q.h;
          }
          for (const f of ["t", "t2"]) {
            if (f in q) {
              q[f] = N(q[f]);
              if (q[f] == null) {
                delete q[f];
              }
            }
          }
        }
    }
    for (const k of ["skip", "keep", "order"]) {
      if (k in v && !Array.isArray(v[k])) {
        delete v[k];
      }
    }
    for (const k of ["feel", "fa"]) {
      if (k in v && ![1, 2, 3].includes(v[k])) {
        delete v[k];
      }
    }
    for (const k of ["swap", "pk", "xs", "pain", "wind", "rate", "wu", "plw", "food"]) {
      if (k in v && !isO(v[k])) {
        delete v[k];
      }
    }
    if (v.food) {
      for (const k of ["log", "meals"]) {
        if (k in v.food && !Array.isArray(v.food[k])) {
          delete v.food[k];
        }
      }
      if (v.food.log) {
        v.food.log = v.food.log.filter((e) => isO(e) && typeof e.id == "string");
      }
    }
    if (
      "sleep" in v &&
      !(
        isO(v.sleep) &&
        (v.sleep.bed == null || HM(v.sleep.bed)) &&
        (v.sleep.wake == null || HM(v.sleep.wake))
      )
    ) {
      delete v.sleep;
    }
    if ("bw" in v) {
      v.bw = N(v.bw);
      if (v.bw == null) {
        delete v.bw;
      }
    }
    for (const k of ["start", "end", "last", "pz", "pms"]) {
      if (k in v && !(typeof v[k] == "number" && isFinite(v[k]))) {
        delete v[k];
      }
    }
    return v;
  }
  // a set with anything in it (ticked, or a weight / reps typed)
  const setHas = (q) =>
    !!q && typeof q === "object" && (!!q.ok || q.w != null || q.r != null || q.t != null || q.t2 != null);
  // Everything in B that A doesn't have is added to A; where both have something, A's stays. Nothing of A is ever removed.
  function addMerge(id, A, B) {
    const cp = (x) => JSON.parse(JSON.stringify(x)),
      isO = (x) => !!x && typeof x === "object" && !Array.isArray(x);
    if (!isO(A)) return isO(B) ? cp(B) : A;
    const R = cp(A);
    if (!isO(B) || id === "settings") return R;
    const fill = (a, b) => {
      for (const k in b)
        if (k !== "_t" && (a[k] === undefined || a[k] === null || a[k] === "")) a[k] = cp(b[k]);
    };
    if (!/^d\d{4}-\d\d-\d\d$/.test(id)) {
      fill(R, B);
      return R;
    }
    const done = { ex: 1, food: 1, xs: 1, done: 1, _t: 1, sleep: 1 };
    if (isO(B.ex)) {
      if (!isO(R.ex)) R.ex = {};
      for (const k in B.ex) {
        const a = R.ex[k],
          b = B.ex[k];
        if (!Array.isArray(b)) continue;
        if (!Array.isArray(a)) {
          if (b.some(setHas)) R.ex[k] = cp(b);
          continue;
        }
        for (let i = 0; i < b.length; i++) if (!setHas(a[i]) && setHas(b[i])) a[i] = cp(b[i]);
      }
    }
    if (isO(B.food)) {
      if (!isO(R.food)) R.food = {};
      if (Array.isArray(B.food.log)) {
        const log = Array.isArray(R.food.log) ? R.food.log : (R.food.log = []),
          ids = new Set(log.map((e) => e && e.id));
        for (const e of B.food.log) if (isO(e) && e.id && !ids.has(e.id)) log.push(cp(e));
      }
      for (const k in B.food) if (k !== "log" && R.food[k] === undefined) R.food[k] = cp(B.food[k]);
    }
    if (isO(B.xs)) {
      if (!isO(R.xs)) R.xs = {};
      for (const k in B.xs) R.xs[k] = Math.max(+R.xs[k] || 0, +B.xs[k] || 0);
    }
    if (isO(B.sleep) && !(isO(R.sleep) && R.sleep.bed && R.sleep.wake))
      R.sleep = { ...cp(B.sleep), ...(isO(R.sleep) ? R.sleep : {}) };
    if (B.done && !R.done) R.done = true;
    for (const k in B)
      if (!done[k]) {
        if (isO(B[k]) && isO(R[k])) fill(R[k], B[k]);
        else if (R[k] === undefined || R[k] === null || R[k] === "") R[k] = cp(B[k]);
      }
    R._t = Math.max(+A._t || 0, +B._t || 0);
    return R;
  }
  // what a merge would bring back, in words people understand
  function addCount(docs, from) {
    const c = { days: 0, sets: 0, nights: 0, weights: 0, meals: 0, dates: [] };
    for (const id in from) {
      if (!/^d\d{4}-\d\d-\d\d$/.test(id)) continue;
      const a = docs[id],
        m = addMerge(id, a, from[id]),
        had = (a && a.ex) || {};
      let any = false;
      const sets = Object.keys(m.ex || {}).reduce(
        (n, k) => n + (m.ex[k] || []).filter((q, i) => setHas(q) && !setHas((had[k] || [])[i])).length,
        0,
      );
      if (!a && (sets || m.sleep || m.bw != null || m.done)) {
        c.days++;
        any = true;
      }
      if (sets) {
        c.sets += sets;
        any = true;
      }
      if (m.sleep && m.sleep.bed && !(a && a.sleep && a.sleep.bed)) {
        c.nights++;
        any = true;
      }
      if (m.bw != null && (!a || a.bw == null)) {
        c.weights++;
        any = true;
      }
      const ml = ((m.food || {}).log || []).length - (((a || {}).food || {}).log || []).length;
      if (ml > 0) {
        c.meals += ml;
        any = true;
      }
      if (any) c.dates.push(id.slice(1));
    }
    c.total = c.sets + c.nights + c.weights + c.meals + c.days;
    return c;
  }
  const addWords = (c) =>
    [
      c.days && `${c.days} day${c.days > 1 ? "s" : ""}`,
      c.sets && `${c.sets} set${c.sets > 1 ? "s" : ""}`,
      c.nights && `${c.nights} night${c.nights > 1 ? "s" : ""} of sleep`,
      c.weights && `${c.weights} weigh-in${c.weights > 1 ? "s" : ""}`,
      c.meals && `${c.meals} meal${c.meals > 1 ? "s" : ""}`,
    ]
      .filter(Boolean)
      .join(", ");
  const stableStr = (v) =>
    v === undefined
      ? "u"
      : JSON.stringify(v, (k, x) =>
          x && typeof x === "object" && !Array.isArray(x)
            ? Object.keys(x)
                .sort()
                .reduce((o, q) => ((o[q] = x[q]), o), {})
            : x,
        );
  let DV = 0;
  const MEMO = new Map();
  function dataChanged() {
    DV++;
    MEMO.clear();
  }
  function memo(key, f) {
    if (MEMO.has(key)) return MEMO.get(key);
    const v = f();
    MEMO.set(key, v);
    return v;
  }
  /* ---------- keeping your data safe ----------
   The phone is the main copy. It's written twice (localStorage and IndexedDB), a full backup is kept for each of the last
   14 days, and a snapshot is taken before anything from the account changes a day you already have. Syncing only ever
   ADDS to this phone: a set, a night, a weight or a meal you have here is never replaced or removed by the account. */
  const IDB = {};
  function idbOpen() {
    return (
      IDB.p ||
      (IDB.p = new Promise((res) => {
        try {
          const r = indexedDB.open("aub", 1);
          r.onupgradeneeded = () => r.result.createObjectStore("kv");
          r.onsuccess = () => res(r.result);
          r.onerror = r.onblocked = () => res(null);
        } catch (e) {
          res(null);
        }
      }))
    );
  }
  async function idbDo(mode, fn) {
    const db = await idbOpen();
    if (!db) return null;
    return new Promise((res) => {
      try {
        const tx = db.transaction("kv", mode),
          q = fn(tx.objectStore("kv"));
        tx.oncomplete = () => res(q && "result" in q ? q.result : true);
        tx.onerror = tx.onabort = () => res(null);
      } catch (e) {
        res(null);
      }
    });
  }
  const idbGet = (k) => idbDo("readonly", (st) => st.get(k)),
    idbSet = (k, v) => idbDo("readwrite", (st) => st.put(v, k)),
    idbDel = (k) => idbDo("readwrite", (st) => st.delete(k)),
    idbKeys = () => idbDo("readonly", (st) => st.getAllKeys());
  const nDays = (docs) => Object.keys(docs || {}).filter((k) => /^d\d{4}-\d\d-\d\d$/.test(k)).length;
  let BKDAY = "",
    SAVEWARN = 0,
    LASTSAVE = 0;
  // online backups: the index of what the account holds, and when the "most recent" one was last refreshed
  const BK = { idx: null, uid: "", at: 0, latestAt: 0, tm: 0, busy: false, chk: 0 };
  async function idbSave(txt) {
    if (!(await idbSet("main", txt))) return;
    const t = today();
    if (BKDAY === t) return;
    BKDAY = t;
    const keys = ((await idbKeys()) || []).filter((k) => /^bk-/.test(k)).sort();
    if (!keys.includes("bk-" + t) && nDays(S.docs)) await idbSet("bk-" + t, txt); // the first save of the day: yesterday's data, safe
    for (const k of keys.slice(0, Math.max(0, keys.length - 14))) await idbDel(k);
  }
  // before the account changes days this phone already has: a snapshot (the last 5 are kept)
  async function idbSnap(why) {
    const txt = JSON.stringify({ why, docs: S.docs }),
      key = "pre-" + Date.now(); // taken now, before anything changes
    const keys = ((await idbKeys()) || []).filter((k) => /^pre-/.test(k)).sort();
    await idbSet(key, txt);
    for (const k of keys.slice(0, Math.max(0, keys.length - 4))) await idbDel(k);
  }
  try {
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
  } catch (e) {}
  // saving to the phone is batched: one write shortly after you stop typing, and always before the app goes to the background
  let saveT = 0;
  // big things that don't have to be in localStorage: moved to IndexedDB, or caches that refill themselves
  function lsMakeRoom(now) {
    for (const k of ["aub.safe.first", "aub.safe.last"]) {
      let v = null;
      try {
        v = localStorage.getItem(k);
      } catch (e) {}
      if (!v) continue;
      const drop = () => {
        try {
          localStorage.removeItem(k);
        } catch (e) {}
      };
      const w = idbSet("safe-" + k.slice(9), v);
      if (now) drop();
      else
        w.then((ok) => {
          if (ok) drop();
        });
    } // room needed right now: the main copy comes first
    for (const k of ["aub.fbsoc", "aub.err"])
      try {
        localStorage.removeItem(k);
      } catch (e) {}
  }
  let SAVEFAIL = 0;
  const saveNow = () => {
    clearTimeout(saveT);
    saveT = 0;
    const txt = JSON.stringify(S.docs);
    let ok = false;
    try {
      localStorage.setItem(LS, txt);
      ok = true;
    } catch (e) {
      lsMakeRoom(true);
      try {
        localStorage.setItem(LS, txt);
        ok = true;
      } catch (e2) {
        try {
          logErr("save: " + e2);
        } catch (x) {}
      }
    }
    if (ok) {
      LASTSAVE = Date.now();
      SAVEFAIL = 0;
    } else {
      SAVEFAIL++;
      if (Date.now() - SAVEWARN > 60000) {
        SAVEWARN = Date.now();
        toast("This phone couldn't save. Your backup copy still has everything.");
      }
    }
    idbSave(txt);
  };
  try {
    if (localStorage.getItem("aub.safe.first") || localStorage.getItem("aub.safe.last")) {
      lsMakeRoom(false);
      try {
        localStorage.removeItem("aub.fbsoc");
      } catch (e) {}
    }
  } catch (e) {}
  const saveLocal = () => {
    if (!saveT) saveT = setTimeout(saveNow, 300);
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && saveT) saveNow();
    if (document.hidden && BK.tm) {
      clearTimeout(BK.tm);
      BK.tm = 0;
      bkLatest();
    }
  });
  addEventListener("pagehide", () => {
    if (saveT) saveNow();
  });
  // the main copy lost days the second copy still has (iOS cleared it, a failed write): bring them back, adding only
  idbGet("main").then((txt) => {
    if (!txt) return;
    let j;
    try {
      j = JSON.parse(txt);
    } catch (e) {
      return;
    }
    if (!j || typeof j !== "object") return;
    j = cleanAll(j);
    const c = addCount(S.docs, j);
    if (!c.total) return;
    for (const id in j) S.docs[id] = addMerge(id, S.docs[id], j[id]);
    dataChanged();
    saveNow();
    try {
      fbBaseline();
    } catch (e) {} // what came back isn't new progress: no level-up notes for it
    if (typeof applySettings === "function") {
      applySettings();
      if (typeof BOOTED !== "undefined" && BOOTED) render(false);
    }
    const ob = document.getElementById("ob");
    if (ob && nDays(S.docs)) {
      ob.remove();
      lsSet("aub.ob", "1");
      lsSet("aub.tour", "1");
    }
    fixLog(addWords(c), c.dates);
  });
  // automatic repairs, listed in Settings → Your data instead of a message every time the app opens
  function fixLog(what, dates) {
    let L = [];
    try {
      L = JSON.parse(lsGet("aub.fixlog") || "[]");
    } catch (e) {}
    if (!Array.isArray(L)) L = [];
    L.unshift({ t: Date.now(), w: what, d: (dates || []).slice(0, 6) });
    lsSet("aub.fixlog", JSON.stringify(L.slice(0, 8)));
  }

  let col = null;
  const dirty = new Set(),
    inflight = new Set(),
    again = new Set(),
    timers = {};
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let LVRAF = 0;

  function touch(id) {
    if (S.docs[id] && typeof S.docs[id] == "object") {
      S.docs[id]._t = Math.max(Date.now(), (S.docs[id]._t || 0) + 1);
    }
    dataChanged();
    saveLocal();
    dirty.add(id);
    if (!LVRAF) {
      LVRAF = requestAnimationFrame(() => {
        LVRAF = 0;
        checkQuest();
        syncLevelBadge();
        syncStw();
        checkMuscleRanks();
        checkTrophies(true);
        if (FB.user && S.mode === "cloud") {
          fbPushProfile();
        }
      });
    }
    clearTimeout(timers[id]);
    timers[id] = setTimeout(() => flush(id), 600);
    bkSoon();
  }
  async function flush(id) {
    if (!col || !S.docs[id]) return;
    if (inflight.has(id)) {
      again.add(id);
      return;
    }
    inflight.add(id);
    setSync("saving");
    const body = JSON.parse(JSON.stringify(S.docs[id]));
    let ok = true;
    try {
      await col.doc(id).set(body);
    } catch (e) {
      if (e && e.code === "unavailable") {
        await sleep(700 + Math.random() * 900);
        try {
          await col.doc(id).set(body);
        } catch (e2) {
          ok = false;
          saveFail(e2);
        }
      } else {
        ok = false;
        saveFail(e);
      }
    }
    inflight.delete(id);
    if (again.has(id)) {
      again.delete(id);
      flush(id);
      return;
    }
    if (ok) dirty.delete(id);
    if (!inflight.size && ok) setSync(S.mode === "cloud" ? "ok" : "local");
  }
  function saveFail(e) {
    const c = e && e.code;
    if (c === "quota_exceeded") {
      setSync("error", "Storage full");
      toast("Your saved data is full. Older entries need clearing.");
    } else if (c === "invalid_argument" || c === "revoked" || c === "not_granted") {
      col = null;
      S.mode = "local";
      setSync("local");
    } else setSync("error", "Not saved yet");
  }
  function setSync(s, label) {
    const el = $("#sync");
    el.dataset.s = s;
    const L = {
      loading: "Loading",
      ok: "Synced",
      saving: "Saving",
      local: "This phone",
      slow: "Offline?",
      error: "Retrying",
    };
    el.querySelector("span").textContent = label || L[s] || s;
  }
  async function connect() {
    const c = window.claude;
    if (!c || typeof c.use !== "function") {
      S.mode = "local";
      setSync("local");
      return;
    }
    let user = null,
      db = null;
    try {
      [user, db] = await Promise.all([c.use("user"), c.use("db")]);
    } catch (e) {}
    const uid = user ? await user.id() : null;
    if (!db || !uid) {
      S.mode = "local";
      setSync("local");
      return;
    }
    try {
      col = db.collection("data/users/" + uid);
    } catch (e) {
      S.mode = "local";
      setSync("local");
      return;
    }
    let first = true;
    const slow = setTimeout(() => {
      if (first) setSync("slow");
    }, 10000);
    col.onSnapshot(
      (snap) => {
        let changed = false;
        for (const d of snap.docs) {
          if (dirty.has(d.id)) continue;
          const v = cleanDoc(d.id, JSON.parse(JSON.stringify(d.data() || null)));
          if (!v) continue;
          if (stableStr(S.docs[d.id]) !== stableStr(v)) {
            S.docs[d.id] = JSON.parse(JSON.stringify(v));
            changed = true;
          }
        }
        if (first && !snap.metadata.fromCache) {
          first = false;
          clearTimeout(slow);
          S.mode = "cloud";
          setSync("ok");
          const have = new Set(snap.docs.map((d) => d.id));
          for (const id of Object.keys(S.docs)) if (!have.has(id)) dirty.add(id);
          for (const id of [...dirty]) flush(id);
        }
        if (changed) {
          dataChanged();
          saveLocal();
          applySettings();
          softRender();
        }
      },
      (err) => {
        clearTimeout(slow);
        col = null;
        S.mode = "local";
        setSync("local");
      },
    );
  }

  /* ================= account (Firebase) =================
   Only in the home-screen app. The phone keeps its own copy (aub.v1) exactly as before; the account adds a private copy
   online (users/{uid}/docs, readable by its owner only) and the friends' leaderboard. Syncing never deletes anything:
   a day that exists on both sides keeps the newest version, and a copy of the phone is saved before the first link. */
  // the project's web config (public by design: the security rules in Firestore protect the data)
  const FB_CFG = {
    apiKey: "AIzaSyB5vtXBZKUeYh2N5Wp05Df-jAVbRRTB3vQ",
    authDomain: "upper-body.firebaseapp.com",
    projectId: "upper-body",
    storageBucket: "upper-body.firebasestorage.app",
    messagingSenderId: "605391999255",
    appId: "1:605391999255:web:66be40b1c384ea0a076752",
  };
  const FB_URL = "https://www.gstatic.com/firebasejs/10.12.2/";
  const FB = { st: "off", user: null, err: "", busy: false, ask: null };
  let fbMods = null,
    fbUnsub = null;
  const fbOK = () => !!FB_CFG && !window.claude; // a page opened inside Claude saves to the Claude account instead
  const lsGet = (k) => {
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return null;
    }
  };
  const lsSet = (k, v) => {
    try {
      localStorage.setItem(k, v);
      return true;
    } catch (e) {
      return false;
    }
  };
  async function fbLoad() {
    if (fbMods) return fbMods;
    const [A, U, F] = await Promise.all(
      ["app", "auth", "firestore"].map((m) => import(FB_URL + "firebase-" + m + ".js")),
    );
    const app = A.initializeApp(FB_CFG);
    return (fbMods = { A, U, F, app, auth: U.getAuth(app), db: F.getFirestore(app) });
  }
  // start listening to the account (only once the person has one, or opens the account screen)
  async function fbStart() {
    if (!fbOK() || FB.st === "loading" || fbMods) return;
    FB.st = "loading";
    fbUI();
    try {
      const m = await fbLoad();
      m.U.onAuthStateChanged(m.auth, (u) => {
        FB.user = u || null;
        FB.st = u ? "in" : "out";
        if (u) fbLink(u);
        else fbUnlink();
        fbUI();
      });
    } catch (e) {
      FB.st = "error";
      FB.err = navigator.onLine === false ? "offline" : "load";
      fbMods = null;
      fbUI();
    }
  }
  function fbUnlink() {
    if (fbUnsub) {
      try {
        fbUnsub();
      } catch (e) {}
      fbUnsub = null;
    }
    if (S.mode === "cloud" && !window.claude) {
      col = null;
      S.mode = "local";
      setSync("local");
    }
  }
  // a copy of this phone's data before the account touches it; kept until replaced by a newer link
  function fbSafeCopy(uid, tag) {
    idbSet("safe-" + tag, JSON.stringify({ t: Date.now(), uid, docs: S.docs }));
    try {
      localStorage.removeItem("aub.safe." + tag);
    } catch (e) {}
  }
  function fbLink(u) {
    const { F, db } = fbMods,
      uid = u.uid;
    fbUnlink();
    const ref = F.collection(db, "users", uid, "docs");
    let initial = true;
    setSync("loading");
    fbUnsub = F.onSnapshot(
      ref,
      (snap) => {
        if (initial) {
          if (snap.metadata && snap.metadata.fromCache) return;
          initial = false;
          fbMerge(uid, snap);
          return;
        }
        if (S.mode !== "cloud") return;
        let changed = false;
        let snapped = false;
        for (const ch of snap.docChanges()) {
          if (ch.type === "removed") continue;
          const id = ch.doc.id;
          if (dirty.has(id) || inflight.has(id)) continue;
          const v = cleanDoc(id, JSON.parse(JSON.stringify(ch.doc.data() || null)));
          if (!v) continue;
          const loc = S.docs[id];
          if (loc && (loc._t || 0) >= (v._t || 0)) continue; // ours is as new or newer
          if (id === "settings" && loc) continue; // this phone's settings stay this phone's
          // another copy saved this day: take what it adds, keep everything this phone has
          const m = addMerge(id, loc, v);
          if (stableStr(m) !== stableStr(loc)) {
            if (loc && !snapped) {
              idbSnap("account update");
              snapped = true;
            }
            S.docs[id] = m;
            changed = true;
          }
          if (loc && addCount({ [id]: v }, { [id]: m }).total) {
            S.docs[id]._t = Math.max(Date.now(), (v._t || 0) + 1);
            dirty.add(id);
            flush(id);
          } // the account was missing some of it: send it back
        }
        if (changed) {
          dataChanged();
          saveLocal();
          fbBaseline();
          applySettings();
          softRender();
        }
      },
      (err) => {
        FB.err = (err && err.code) || "sync";
        fbUnlink();
        setSync("error", "Offline?");
        fbUI();
      },
    );
  }
  async function fbMerge(uid, snap) {
    const cloud = {};
    snap.docs.forEach((d) => {
      const v = cleanDoc(d.id, JSON.parse(JSON.stringify(d.data() || null)));
      if (v) cloud[d.id] = v;
    });
    const first = lsGet("aub.fb.uid") !== uid;
    const nL = Object.keys(S.docs).filter((k) => k[0] === "d").length,
      nC = Object.keys(cloud).filter((k) => k[0] === "d").length;
    if (first) fbSafeCopy(uid, "first");
    // this phone and this account both hold workouts (another phone, or someone else's account): ask before combining
    if (first && nL && nC) {
      const ok = await new Promise((res) => {
        FB.ask = { nL, nC, res };
        openAccount();
      });
      FB.ask = null;
      if (!ok) {
        await fbOut();
        return;
      }
    }
    const up = [];
    let over = false,
      got = 0;
    for (const id in cloud) {
      const loc = S.docs[id],
        v = cloud[id];
      if (!loc) {
        S.docs[id] = v;
        got++;
        continue;
      } // missing on this phone: restored from the account
      if (stableStr(loc) === stableStr(v)) continue;
      if (id === "settings") {
        if (first && !nL && nC) {
          S.docs[id] = v;
          got++;
        } else up.push(id);
        continue;
      } // a new phone takes the account's settings; otherwise this phone's
      if ((v._t || 0) > (loc._t || 0)) {
        // the account's copy is newer: add what it has, never remove what this phone has
        const m = addMerge(id, loc, v);
        if (stableStr(m) !== stableStr(loc)) {
          if (!over) {
            fbSafeCopy(uid, "last");
            idbSnap("account merge");
            over = true;
          }
          S.docs[id] = m;
          got++;
        }
        if (addCount({ [id]: v }, { [id]: m }).total) {
          S.docs[id]._t = Math.max(Date.now(), (v._t || 0) + 1);
          up.push(id);
        }
      } else up.push(id); // this phone's copy is newer: it goes to the account as it is
    }
    FB.nC = nC;
    for (const id of Object.keys(S.docs))
      if (!(id in cloud) && S.docs[id] && typeof S.docs[id] === "object") up.push(id);
    lsSet("aub.fb.uid", uid);
    col = {
      doc: (id) => ({
        set: (body) => fbMods.F.setDoc(fbMods.F.doc(fbMods.db, "users", uid, "docs", id), body),
      }),
    };
    S.mode = "cloud";
    setSync("ok");
    for (const id of up) {
      dirty.add(id);
      flush(id);
    }
    dataChanged();
    saveLocal();
    if (got) fbBaseline();
    applySettings();
    softRender();
    fbUI();
    fbPushProfile(true);
    setTimeout(() => fbLoadSocial().then(lbUpdate), 2500); // the Friends board, ready before you open it
    setTimeout(bkCheck, 5000); // the online backups: today's, and a look at whether the newest one holds anything this phone lost
    if (S.obWait) setTimeout(obResume, 60);
  }
  async function packDocs(docs) {
    const txt = JSON.stringify(docs);
    if (typeof CompressionStream === "function") {
      try {
        const buf = new Uint8Array(
          await new Response(
            new Blob([txt]).stream().pipeThrough(new CompressionStream("gzip")),
          ).arrayBuffer(),
        );
        let bin = "";
        for (let i = 0; i < buf.length; i += 0x8000)
          bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
        return { enc: "gz64", z: btoa(bin) };
      } catch (e) {}
    }
    return { enc: "json", z: txt };
  }
  async function unpackDocs(o) {
    if (!o || typeof o.z !== "string") return null;
    if (o.enc === "json") return JSON.parse(o.z);
    const bin = atob(o.z),
      buf = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    return JSON.parse(
      await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"))).text(),
    );
  }
  function fbBaseline() {
    try {
      const v = levelNow();
      localStorage.setItem("aub.lvl", v.L);
      if (+(localStorage.getItem("aub.lvx") || 0) < v.L) localStorage.setItem("aub.lvx", v.L);
      const R = muscleRanks(),
        now = {};
      for (const m in R) now[m] = R[m].L;
      localStorage.setItem("aub.mr", JSON.stringify(now));
      if (perfectNow()) localStorage.setItem("aub.pw", mondayOf(today()));
    } catch (e) {}
  }
  async function fbOut() {
    BK.idx = null;
    BK.uid = "";
    clearTimeout(BK.tm);
    BK.tm = 0;
    Object.assign(FBS, {
      last: "",
      code: null,
      list: null,
      prof: {},
      reqIn: [],
      reqOut: {},
      at: 0,
      msg: "",
      photoSent: undefined,
      vs: null,
      inv: false,
      mng: false,
    });
    try {
      localStorage.removeItem("aub.fbsoc");
    } catch (e) {}
    fbUnlink();
    try {
      await fbMods.U.signOut(fbMods.auth);
    } catch (e) {}
    FB.user = null;
    FB.st = "out";
    fbUI();
  }
  const FB_ERR = {
    "auth/invalid-email": "That email address doesn't look right.",
    "auth/email-already-in-use": "There is already an account with this email. Sign in instead.",
    "auth/weak-password": "Use at least 6 characters for the password.",
    "auth/wrong-password": "Wrong email or password.",
    "auth/invalid-credential": "Wrong email or password.",
    "auth/user-not-found": "Wrong email or password.",
    "auth/too-many-requests": "Too many tries. Wait a few minutes, then try again.",
    "auth/network-request-failed": "No connection. Check your internet and try again.",
    "auth/requires-recent-login": "For safety, type your password again.",
  };
  const fbErr = (e) => FB_ERR[e && e.code] || `Something went wrong (${(e && e.code) || "unknown"}).`;
  // the account screen: create / sign in, or your account once signed in
  function openAccount(keep) {
    const sh = $("#sheet");
    sh.classList.remove("full");
    sh.style.setProperty("--c", "var(--pull)");
    // what you already typed survives a redraw (an error message, switching between sign in and create)
    const keepV = (id) => {
      const el = sh.querySelector("#" + id);
      if (el) S.fbForm[id] = el.value;
      return escH(S.fbForm[id] || "");
    };
    S.fbForm = S.fbForm || {};
    const H = (t, sub) =>
      `<div class="grab"></div><h2 class="sec-t" style="margin:4px 2px 2px">${t}</h2>${sub ? `<p class="small muted" style="margin:0 2px 14px">${sub}</p>` : ""}`;
    let h = "";
    if (window.claude)
      h =
        H(
          "Account",
          "This page saves to your Claude account already. Accounts and the friends' leaderboard work in the home-screen app.",
        ) + `<div class="bwq-b"><button class="btn" data-act="close">OK</button></div>`;
    else if (!FB_CFG)
      h =
        H("Account", "Accounts aren't switched on yet. Your data is saved on this phone.") +
        `<div class="bwq-b"><button class="btn" data-act="close">OK</button></div>`;
    else if (FB.ask)
      h =
        H(
          "Combine your data?",
          `This account already holds <b>${FB.ask.nC} day${FB.ask.nC === 1 ? "" : "s"}</b>, and this phone holds <b>${FB.ask.nL} day${FB.ask.nL === 1 ? "" : "s"}</b>. Combining keeps everything: where the same day is on both, the newest version stays. A copy of this phone is kept first.`,
        ) +
        `<div class="bwq-b"><button class="btn ghost" data-act="fbno">Don't, sign out</button><button class="btn" data-act="fbyes">Combine</button></div>`;
    else if (FB.st === "loading" || (FB.st === "off" && fbOK()))
      h =
        H("Account", "Connecting…") +
        `<div class="bwq-b"><button class="btn ghost" data-act="close">Close</button></div>`;
    else if (FB.st === "error")
      h =
        H(
          "Account",
          FB.err === "offline"
            ? "You're offline. Your data is safe on this phone; the account connects when you're back online."
            : "The account service couldn't be reached. Your data is safe on this phone. Try again in a moment.",
        ) +
        `<div class="bwq-b"><button class="btn ghost" data-act="close">Close</button><button class="btn" data-act="fbretry">Try again</button></div>`;
    else if (FB.st === "in" && FB.user) {
      const u = FB.user,
        n = Object.keys(S.docs).filter((k) => k[0] === "d").length;
      h =
        H(escH(u.displayName || "Your account"), escH(u.email || "")) +
        `<div class="sbox acc-box"><div class="srow"><span>Private backup<small>${S.mode === "cloud" ? `${n} days saved in your account. Only you can read them.` : "Connecting…"}</small></span><span class="acc-ok">${S.mode === "cloud" ? IC.check : ""}</span></div>
        <div class="srow"><span>Your name<small>What your friends will see</small></span><input class="in acc-in" id="accname" maxlength="24" value="${escH(u.displayName || "")}" placeholder="Name" autocapitalize="words"></div></div>
      <button class="srow g-open acc-fr" data-act="friends"><span>Friends and leaderboard<small>Your code, requests, and how you compare</small></span><svg class="i" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>
      <p class="small muted" style="margin:12px 2px 0">Signing out keeps everything on this phone and in your account.</p>
      <div class="bwq-b"><button class="btn ghost" data-act="fbout">Sign out</button><button class="btn" data-act="close">Done</button></div>
      <button class="linkb acc-del" data-act="fbdelask">Delete my account</button>
      ${S.fbDel ? `<div class="acc-delbox"><p class="small">This deletes your account and everything saved in it. This phone keeps its own copy. Type your password to confirm.</p><input class="in" id="accpw2" type="password" autocomplete="current-password" placeholder="Password"><div class="bwq-b"><button class="btn ghost" data-act="fbdelno">Cancel</button><button class="btn" data-act="fbdel" style="--c:var(--bad)">Delete</button></div></div>` : ""}`;
    } else {
      const up = S.fbMode === "up";
      h =
        H(
          up ? "Create your account" : "Sign in",
          up
            ? "Your workouts get a private backup online, and you can add friends to a leaderboard. Everything already on this phone is kept."
            : "Welcome back. Everything already on this phone is kept.",
        ) +
        `<div class="seg acc-seg" role="group" aria-label="Account"><button data-act="fbmode" data-v="in" aria-pressed="${!up}">Sign in</button><button data-act="fbmode" data-v="up" aria-pressed="${up}">Create account</button></div>
      <form class="acc-f" onsubmit="return false">
        ${up ? `<input class="in" id="accn" maxlength="24" placeholder="Your name (friends see it)" autocomplete="nickname" autocapitalize="words" value="${keepV("accn")}">` : ""}
        <input class="in" id="acce" type="email" inputmode="email" autocomplete="email" autocapitalize="off" placeholder="Email" value="${keepV("acce")}">
        <input class="in" id="accp" type="password" autocomplete="${up ? "new-password" : "current-password"}" placeholder="Password${up ? " (6+ characters)" : ""}">
        <p class="small acc-msg" id="accmsg" role="alert">${S.fbMsg ? escH(S.fbMsg) : ""}</p>
        <button class="btn" data-act="fbgo" type="button" ${FB.busy ? "disabled" : ""}>${FB.busy ? "One moment…" : up ? "Create account" : "Sign in"}</button>
      </form>
      ${up ? "" : `<button class="linkb acc-fp" data-act="fbreset">Forgot your password?</button>`}`;
    }
    sh.innerHTML = h;
    if (!keep) sh.scrollTop = 0;
    if (!sh.classList.contains("show")) showSheet();
  }
  // redraw the account screen if it's open, and the Settings row
  function fbUI() {
    const sh = $("#sheet");
    if (
      sh.classList.contains("show") &&
      (sh.querySelector(".acc-f, .acc-box, [data-act=fbyes], [data-act=fbretry]") ||
        /Connecting…/.test(sh.textContent))
    )
      openAccount(true);
    else if (sh.classList.contains("show") && sh.querySelector("[data-act=account]")) openSheet();
    if (S.tab === "friends" && !!FB.user !== !!$("#view .lb-wrap")) lbRedraw(true);
    else lbUpdate(); // signed in or out: new screen; otherwise only real changes
  }
  async function fbAct(a, b) {
    if (a === "account") {
      S.fbMsg = "";
      openAccount();
      if (fbOK() && !fbMods) fbStart();
      return;
    }
    if (a === "fbmode") {
      S.fbMode = b.dataset.v;
      S.fbMsg = "";
      return openAccount(true);
    }
    if (a === "fbyes" || a === "fbno") {
      if (FB.ask) FB.ask.res(a === "fbyes");
      return;
    }
    if (a === "fbretry") {
      FB.st = "off";
      fbMods = null;
      return fbStart();
    }
    if (a === "fbout") {
      await fbOut();
      toast("Signed out. Your data stays on this phone.");
      return openAccount(true);
    }
    if (a === "fbdelask") {
      S.fbDel = true;
      return openAccount(true);
    }
    if (a === "fbdelno") {
      S.fbDel = false;
      return openAccount(true);
    }
    const m = fbMods;
    if (!m) return;
    if (a === "fbreset") {
      const e = (($("#acce") || {}).value || "").trim();
      if (!e) {
        S.fbMsg = "Type your email first, then tap again.";
        return openAccount(true);
      }
      try {
        await m.U.sendPasswordResetEmail(m.auth, e);
        S.fbMsg = "Check your inbox for a link to choose a new password.";
      } catch (x) {
        S.fbMsg = fbErr(x);
      }
      return openAccount(true);
    }
    if (a === "fbgo") {
      const up = S.fbMode === "up",
        e = (($("#acce") || {}).value || "").trim(),
        p = ($("#accp") || {}).value || "",
        n = (($("#accn") || {}).value || "").trim();
      if (up && !n) {
        S.fbMsg = "Add a name: it's what your friends will see.";
        return openAccount(true);
      }
      FB.busy = true;
      S.fbMsg = "";
      openAccount(true);
      try {
        if (up) {
          const c = await m.U.createUserWithEmailAndPassword(m.auth, e, p);
          await m.U.updateProfile(c.user, { displayName: n });
          FB.user = m.auth.currentUser;
          toast("Account created. Your data is being backed up");
        } else {
          await m.U.signInWithEmailAndPassword(m.auth, e, p);
          toast("Signed in");
        }
      } catch (x) {
        S.fbMsg = fbErr(x);
      }
      FB.busy = false;
      return openAccount(true);
    }
    if (a === "fbdel") {
      const u = m.auth.currentUser,
        pw = ($("#accpw2") || {}).value || "";
      if (!u) return;
      try {
        await m.U.reauthenticateWithCredential(u, m.U.EmailAuthProvider.credential(u.email, pw));
        fbUnlink();
        const snap = await m.F.getDocs(m.F.collection(m.db, "users", u.uid, "docs"));
        for (const d of snap.docs) await m.F.deleteDoc(d.ref);
        if (typeof fbDropSocial === "function") await fbDropSocial(u.uid);
        await m.U.deleteUser(u);
        try {
          localStorage.removeItem("aub.fb.uid");
        } catch (x) {}
        S.fbDel = false;
        FB.user = null;
        FB.st = "out";
        toast("Account deleted. This phone keeps its copy.");
        return openAccount(true);
      } catch (x) {
        toast(fbErr(x));
      }
    }
  }
  // Enter in the password field = the main button
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && (e.target.id === "accp" || e.target.id === "acce")) {
      e.preventDefault();
      const b = document.querySelector('#sheet [data-act="fbgo"]');
      if (b) b.click();
    }
  });
  // your name, saved to the account when you leave the field
  document.addEventListener("change", (e) => {
    if (e.target.id !== "accname" || !fbMods || !fbMods.auth.currentUser) return;
    const v = e.target.value.trim().slice(0, 24);
    if (!v) return;
    fbMods.U.updateProfile(fbMods.auth.currentUser, { displayName: v }).then(
      () => {
        FB.user = fbMods.auth.currentUser;
        toast("Name saved");
        if (typeof fbPushProfile === "function") fbPushProfile(true);
      },
      (x) => toast(fbErr(x)),
    );
  });

  /* ================= friends + leaderboard =================
   profiles/{uid}: your leaderboard card (name, points this week, regularity, records, best lifts, muscle levels).
   Only people you added (profiles/{uid}/friends/{them}) can read it. Sleep, weight, food and pain never leave the phone this way.
   codes/{code}: your friend code → your account. requests/{from}_{to}: "add me back". */
  const KEY_LIFTS = [
    "bpr",
    "idp",
    "mcp",
    "sdp",
    "msp",
    "hsq",
    "lpr",
    "rdl",
    "drd",
    "bss",
    "pup",
    "chu",
    "lpd",
    "ngp",
    "csr",
    "scr",
    "sdr",
  ];
  const isTrainDay = (d) => {
    const w = wkOf(d);
    return !!w && !w.light && !w.rest;
  };
  function xpOfDoc(x) {
    let v = 0,
      dr = 0;
    for (const k in (x && x.ex) || {})
      for (const q of x.ex[k] || [])
        if (q && q.ok) {
          v++;
          if (q.pr) v += 4;
          if (q.dk) dr++;
        }
    v += Math.floor(dr / 2);
    if (x && x.done) v += wkOf(x.date).light ? 8 : 15;
    if (x && x.qd) v += QUEST_PTS;
    return v;
  }
  // your card, computed on this phone
  function fbStats() {
    const t = today(),
      mon = mondayOf(t),
      lv = levelNow(),
      st = streaks();
    let pts = 0,
      prs = 0,
      done = 0,
      plan = 0;
    for (let i = 0; i < 7; i++) {
      const d = addD(mon, i);
      if (d > t) break;
      const x = dayDoc(d);
      if (x) {
        pts += xpOfDoc(x);
        for (const k in x.ex || {}) for (const q of x.ex[k] || []) if (q && q.ok && q.pr) prs++;
      }
    }
    for (let i = 0; i < 7; i++) {
      const d = addD(mon, i);
      if (isTrainDay(d)) {
        plan++;
        if (isDone(d)) done++;
      }
    }
    // regularity: planned training days of the last 4 weeks that were finished (today only once it's done)
    const first =
        Object.values(S.docs)
          .filter((x) => x && x.date && x.done)
          .map((x) => x.date)
          .sort()[0] || t,
      start = [getStart(), first].sort()[0];
    let cd = 0,
      cp = 0;
    for (let i = 0; i < 28; i++) {
      const d = addD(t, -i);
      if (d < start || !isTrainDay(d) || (d === t && !isDone(t))) continue;
      cp++;
      if (isDone(d)) cd++;
    }
    const lifts = {};
    for (const id of KEY_LIFTS) {
      const ex = EXBY[id];
      if (!ex) continue;
      let b = null;
      for (const h of exHistAll(id))
        for (const q of h.sets) {
          const sc = score(ex, q.w, q.r);
          if (sc > 0 && (!b || sc > b.s))
            b = { s: Math.round(sc * 10) / 10, w: q.w || 0, r: q.r || 0, d: h.date };
        }
      if (b) lifts[id] = b;
    }
    const R = muscleRanks(),
      mus = {};
    for (const m in R) mus[m] = R[m].L;
    return {
      week: { mon, pts, prs, done, plan },
      cons: cp ? { pct: Math.round((cd / cp) * 100), done: cd, plan: cp } : null,
      streak: st.cur,
      best: st.best,
      lvl: lv.L,
      xp: lv.xp,
      lifts,
      mus,
    };
  }
  const fbCode = () => {
    const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let c = "";
    for (let i = 0; i < 6; i++) c += A[Math.floor(Math.random() * A.length)];
    return c;
  };
  const FBS = {
    last: "",
    t: 0,
    code: null,
    list: null,
    prof: {},
    reqIn: [],
    reqOut: {},
    at: 0,
    tab: "week",
    msg: "",
  };
  let fbPT = 0;
  // send your card (a few seconds after a change, and right after signing in)
  function fbPushProfile(now) {
    clearTimeout(fbPT);
    fbPT = setTimeout(fbPushNow, now ? 0 : 4000);
  }

  async function fbPushNow() {
    const m = fbMods;
    const u = m && m.auth.currentUser;
    if (!(!u || S.mode !== "cloud")) {
      try {
        const ref = m.F.doc(m.db, "profiles", u.uid);
        if (!FBS.code) {
          const cur = await m.F.getDoc(ref);
          FBS.code = cur.exists() && cur.data().code;
        }
        const name = (u.displayName || "Friend").slice(0, 24);
        if (!FBS.code) {
          for (let i = 0; i < 5 && !FBS.code; i++) {
            const c = fbCode();
            const cr = m.F.doc(m.db, "codes", c);
            if (!(await m.F.getDoc(cr)).exists()) {
              await m.F.setDoc(cr, {
                uid: u.uid,
                name,
              });
              FBS.code = c;
            }
          }
        }
        const card = {
          name,
          code: FBS.code || "",
          ...fbStats(),
          prog: (wkOf(today()) && progName()) || "",
        };
        const ph = okPhoto(SET().photo) ? SET().photo : "";
        const key = JSON.stringify(card) + "|" + ph.length + ph.slice(-32);
        if (key === FBS.last) {
          return;
        }
        const body = {
          ...card,
          t: Date.now(),
        };
        if (FBS.photoSent !== ph && (ph || SET().photoRm)) {
          body.photo = ph;
        }
        await m.F.setDoc(ref, body, {
          merge: true,
        });
        FBS.last = key;
        FBS.photoSent = ph;
        FBS.prof[u.uid] = {
          ...card,
          photo: ph || (SET().photoRm ? "" : (FBS.prof[u.uid] || {}).photo || ""),
          t: body.t,
        };
        if (FBS.code && FBS.nameSent !== name) {
          await m.F.setDoc(m.F.doc(m.db, "codes", FBS.code), {
            uid: u.uid,
            name,
          });
          FBS.nameSent = name;
        }
      } catch (e) {
        FBS.msg = fbErr(e);
      }
    }
  }
  // friends, their cards and the requests waiting for you
  async function fbLoadSocial(force) {
    const m = fbMods;
    const u = m && m.auth.currentUser;
    if (u && !(!force && Date.now() - FBS.at < 6e4)) {
      FBS.at = Date.now();
      try {
        const list = (await m.F.getDocs(m.F.collection(m.db, "profiles", u.uid, "friends"))).docs.map(
          (d) => ({
            fid: d.id,
            ...d.data(),
          }),
        );
        const prof = {};
        const reqOut = {};
        const rin = await m.F.getDocs(
          m.F.query(m.F.collection(m.db, "requests"), m.F.where("to", "==", u.uid)),
        );
        const me = await m.F.getDoc(m.F.doc(m.db, "profiles", u.uid));
        if (me.exists()) {
          prof[u.uid] = me.data();
        }
        await Promise.all(
          list.map(async (f) => {
            try {
              const p = await m.F.getDoc(m.F.doc(m.db, "profiles", f.fid));
              prof[f.fid] = p.exists() ? p.data() : null;
            } catch {
              prof[f.fid] = null;
            }
            if (!prof[f.fid]) {
              try {
                const r = await m.F.getDoc(m.F.doc(m.db, "requests", u.uid + "_" + f.fid));
                reqOut[f.fid] = r.exists();
              } catch {
                reqOut[f.fid] = false;
              }
            }
          }),
        );
        if (!m.auth.currentUser || m.auth.currentUser.uid !== u.uid) {
          return;
        }
        Object.assign(FBS, {
          list,
          prof,
          reqOut,
          reqIn: rin.docs.map((d) => d.data()).filter((r) => !list.some((f) => f.fid === r.from)),
        });
        if (me.exists()) {
          FBS.code = FBS.code || me.data().code;
        }
        if (me.exists() && okPhoto(me.data().photo) && !SET().photo && !SET().photoRm) {
          setPath("photo", me.data().photo);
          FBS.photoSent = me.data().photo;
        }
        for (const c in prof) {
          const d = FBS.prof && FBS.prof[c];
          if (prof[c] && d && okPhoto(d.photo) && !("photo" in prof[c])) {
            prof[c].photo = d.photo;
          }
        }
        try {
          localStorage.setItem(
            "aub.fbsoc",
            JSON.stringify({
              uid: u.uid,
              list,
              prof,
              reqOut,
              reqIn: FBS.reqIn,
              code: FBS.code,
            }),
          );
        } catch {}
      } catch (e) {
        FBS.msg = fbErr(e);
      }
    }
  }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && FB.user && S.tab !== "friends" && Date.now() - FBS.at > 90000)
      fbLoadSocial().then(lbUpdate);
  });
  // the last board you saw, so the tab opens with it straight away (then refreshes quietly)
  function lbHydrate() {
    const u = FB.user;
    if (!u || FBS.list !== null) return;
    try {
      const c = JSON.parse(localStorage.getItem("aub.fbsoc") || "null");
      if (c && c.uid === u.uid && Array.isArray(c.list))
        Object.assign(FBS, {
          list: c.list,
          prof: c.prof || {},
          reqOut: c.reqOut || {},
          reqIn: c.reqIn || [],
          code: FBS.code || c.code || null,
        });
    } catch (e) {}
  }
  async function fbAddFriend(code) {
    const m = fbMods,
      u = m && m.auth.currentUser;
    if (!u) return;
    code = code.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (code.length !== 6) {
      FBS.msg = "A friend code has 6 letters and numbers.";
      return;
    }
    try {
      const c = await m.F.getDoc(m.F.doc(m.db, "codes", code));
      if (!c.exists()) {
        FBS.msg = "No one has this code. Check it with your friend.";
        return;
      }
      const { uid: fid, name } = c.data();
      if (fid === u.uid) {
        FBS.msg = "That's your own code.";
        return;
      }
      if ((FBS.list || []).some((f) => f.fid === fid)) {
        FBS.msg = `${name} is already in your list.`;
        return;
      }
      // adding someone = letting them see your card, and asking them to add you back
      await m.F.setDoc(m.F.doc(m.db, "profiles", u.uid, "friends", fid), { name, t: Date.now() });
      const incoming = FBS.reqIn.find((r) => r.from === fid);
      if (incoming) await m.F.deleteDoc(m.F.doc(m.db, "requests", fid + "_" + u.uid));
      else
        await m.F.setDoc(m.F.doc(m.db, "requests", u.uid + "_" + fid), {
          from: u.uid,
          to: fid,
          fromName: (u.displayName || "Friend").slice(0, 24),
          t: Date.now(),
        });
      toast(incoming ? `You and ${name} are now friends` : `Request sent to ${name}`);
      FBS.msg = "";
      return true;
    } catch (e) {
      FBS.msg = fbErr(e);
    }
  }
  async function fbAccept(fid, yes) {
    const m = fbMods,
      u = m && m.auth.currentUser;
    if (!u) return;
    const r = FBS.reqIn.find((x) => x.from === fid);
    if (!r) return;
    try {
      if (yes)
        await m.F.setDoc(m.F.doc(m.db, "profiles", u.uid, "friends", fid), {
          name: r.fromName,
          t: Date.now(),
        });
      await m.F.deleteDoc(m.F.doc(m.db, "requests", fid + "_" + u.uid));
      toast(yes ? `You and ${r.fromName} are now friends` : "Request declined");
    } catch (e) {
      FBS.msg = fbErr(e);
    }
  }
  async function fbRemove(fid) {
    const m = fbMods,
      u = m && m.auth.currentUser;
    if (!u) return;
    try {
      await m.F.deleteDoc(m.F.doc(m.db, "profiles", u.uid, "friends", fid));
      try {
        await m.F.deleteDoc(m.F.doc(m.db, "requests", u.uid + "_" + fid));
      } catch (e) {}
      toast("Removed. They can't see your card anymore.");
    } catch (e) {
      FBS.msg = fbErr(e);
    }
  }
  // when the account is deleted: the card, the code, the friends list and open requests go too
  async function fbDropSocial(uid) {
    const m = fbMods;
    try {
      localStorage.removeItem("aub.fbsoc");
    } catch (e) {}
    try {
      const bk = await m.F.getDocs(m.F.collection(m.db, "users", uid, "backups"));
      for (const d of bk.docs) {
        try {
          await m.F.deleteDoc(d.ref);
        } catch (e) {}
      }
    } catch (e) {}
    const del = async (ref) => {
      try {
        await m.F.deleteDoc(ref);
      } catch (e) {}
    };
    try {
      const fr = await m.F.getDocs(m.F.collection(m.db, "profiles", uid, "friends"));
      for (const d of fr.docs) await del(d.ref);
    } catch (e) {}
    try {
      const p = await m.F.getDoc(m.F.doc(m.db, "profiles", uid));
      if (p.exists() && p.data().code) await del(m.F.doc(m.db, "codes", p.data().code));
    } catch (e) {}
    for (const f of ["from", "to"]) {
      try {
        const q = await m.F.getDocs(m.F.query(m.F.collection(m.db, "requests"), m.F.where(f, "==", uid)));
        for (const d of q.docs) await del(d.ref);
      } catch (e) {}
    }
    await del(m.F.doc(m.db, "profiles", uid));
  }
  // ---- the leaderboard ----
  const MEDAL = ["#F0AE2E", "#AEB8C7", "#C97A3A"];

  function okPhoto(v) {
    return (
      typeof v == "string" &&
      v.length < 12e4 &&
      /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v)
    );
  }

  function lbPeople() {
    const u = fbMods && fbMods.auth.currentUser;
    if (!u) {
      return [];
    }
    const mon = mondayOf(today());
    const out = [];
    const add = (id, p, me) => {
      if (!p) {
        return;
      }
      const wk =
        p.week && p.week.mon === mon
          ? p.week
          : {
              pts: 0,
              prs: 0,
              done: 0,
              plan: (p.week && p.week.plan) || 0,
            };
      out.push({
        id,
        me,
        name: me ? u.displayName || "You" : p.name || "Friend",
        p,
        wk,
        photo: okPhoto(p.photo) ? p.photo : "",
      });
    };
    add(
      u.uid,
      {
        ...(FBS.prof[u.uid] || {}),
        ...fbStats(),
        name: u.displayName,
        photo: SET().photo || (SET().photoRm ? "" : (FBS.prof[u.uid] || {}).photo),
      },
      true,
    );
    for (const f of FBS.list || []) add(f.fid, FBS.prof[f.fid], false);
    return out;
  }
  const lbInit = (n) =>
    (n || "?")
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  const lbHue = (id) => {
    let h = 0;
    for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 360;
    return h >= 10 && h < 70 ? h + 150 : h;
  }; // never orange (you) or gold (the leader)
  const lbAva = (r, cls = "") =>
    `<span class="lb-a ${cls}" style="--h:${lbHue(r.id)}">${r.photo ? `<img src="${r.photo}" alt="">` : escH(lbInit(r.name))}</span>`;
  // 1, 2, 2, 4: equal scores share a place
  const lbPlaces = (L, f) =>
    L.map((r, i) => {
      let j = i;
      while (j > 0 && f(L[j - 1]) === f(r)) j--;
      return j;
    });
  const IC_CROWN =
    '<svg class="lb-crown" viewBox="0 0 32 22" aria-hidden="true"><path d="M3 19L1.5 5.5l8 6L16 1l6.5 10.5 8-6L29 19z" fill="#F0AE2E" stroke="#B9801A" stroke-width="1.2" stroke-linejoin="round"/><circle cx="16" cy="13" r="2.2" fill="#FFF3D1"/></svg>';
  const IC_CAM =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.6-2.2h6.8L17 8h3v11H4z" fill="currentColor"/><circle cx="12" cy="13.2" r="3.4" fill="var(--surface)"/></svg>';
  // a friend's level from their shared profile (their own count wins)
  const lvOfP = (p) => {
    const v = levelOf((p && p.xp) || 0);
    return p && p.lvl && p.lvl !== v.L ? { ...v, L: p.lvl } : v;
  };
  // a muscle's level: the same crystal as your level badge, in the muscle's rank colour
  let MBU = 0;
  function muBadge(L, col, size) {
    return `<svg class="mu-b" viewBox="16 16 68 68"${size ? ` width="${size}" height="${size}"` : ""} aria-hidden="true">${ascBadge(L, "mb" + (MBU++).toString(36) + "_", true, col)}</svg>`;
  }
  function mrHex(L, size = 30, dim) {
    const ti = MR_TIERS.filter(([n]) => L >= n).length - 1;
    return `<span class="mr-hex${dim ? " dim" : ""}" role="img" aria-label="Level ${L}, ${MR_TIERS[ti][1]}">${muBadge(L, MR_TIERS[ti][2], size)}</span>`;
  }
  function weekLeft() {
    const ms = parse(addD(mondayOf(today()), 7)).getTime() - Date.now(),
      h = Math.max(0, Math.floor(ms / 3600000)),
      d = Math.floor(h / 24);
    return d >= 1
      ? `${d}d ${h % 24}h left`
      : h >= 1
        ? `${h}h ${Math.floor(ms / 60000) % 60}m left`
        : `${Math.max(1, Math.floor(ms / 60000))} min left`;
  }
  // ---- the Friends tab: this week's race, then every comparison side by side ----
  const LIFT_SHORT = {
    bpr: "Bench press",
    sdp: "DB shoulder press",
    hsq: "Squat",
    ngp: "Lat pulldown",
    csr: "Chest-supported row",
    scr: "Cable row",
    bss: "Split squat",
    idp: "Incline DB press",
    msp: "Machine shoulder press",
    rdl: "Romanian deadlift",
  };
  const liftName = (id) => LIFT_SHORT[id] || (EXBY[id] ? EXBY[id].n.split(" (")[0] : id);
  const lbFirst = (r) => (r.me ? "You" : (r.name || "Friend").trim().split(/\s+/)[0]);
  const lbCol = (r) => (r.me ? "var(--push)" : `hsl(${lbHue(r.id)} 62% 55%)`);
  // points this week as a race: everyone's lane, the leader in gold, and in plain words how far you are from the next place
  function lbRace(P) {
    const L = P.slice().sort((a, b) => b.wk.pts - a.wk.pts || (a.me ? -1 : b.me ? 1 : 0)),
      pl = lbPlaces(L, (r) => r.wk.pts),
      top = Math.max(1, L[0].wk.pts),
      solo = L.length < 2;
    const me = L.find((r) => r.me),
      mi = L.indexOf(me),
      lead = L[0],
      pts = (n) => `${n} point${n === 1 ? "" : "s"}`;
    let say;
    if (solo)
      say = me.wk.pts
        ? `<b>${pts(me.wk.pts)}</b> so far. Invite a friend to race each other.`
        : "No points yet this week. Every set counts.";
    else if (!lead.wk.pts) say = "Nobody has scored yet. The first set takes the lead.";
    else if (pl[mi] === 0) {
      const tied = L.filter((r) => !r.me && r.wk.pts === me.wk.pts);
      say = tied.length
        ? `You're tied for first with ${tied.map((r) => escH(lbFirst(r))).join(" and ")}.`
        : `You lead by <b>${pts(me.wk.pts - L.find((r) => !r.me).wk.pts)}</b>.`;
    } else {
      const above = L.slice(0, mi)
          .filter((r) => r.wk.pts > me.wk.pts)
          .pop(),
        gap = above.wk.pts - me.wk.pts;
      say =
        above === lead
          ? `${escH(lbFirst(lead))} leads. <b>${pts(gap)}</b> to catch up.`
          : `${escH(lbFirst(lead))} leads. <b>${pts(gap)}</b> to pass ${escH(lbFirst(above))}.`;
    }
    const lane = (r, i) => {
      const w = r.wk.plan
          ? `${r.wk.done}/${r.wk.plan} workouts`
          : `${r.wk.done} workout${r.wk.done === 1 ? "" : "s"}`,
        first = pl[i] === 0 && r.wk.pts > 0 && !solo;
      return `<div class="wr-l${r.me ? " me" : ""}${first ? " lead" : ""}" style="--p:${(r.wk.pts / top).toFixed(3)};--k:${lbCol(r)};--i:${i}">
      <span class="wr-pl num${!solo && pl[i] < 3 && r.wk.pts ? " md" : ""}" style="--md:${MEDAL[pl[i]] || "transparent"}">${pl[i] + 1}</span>
      <span class="wr-bar"><i class="wr-f"></i><span class="wr-a">${lbAva(r)}${first ? IC_CROWN : ""}</span>
        <span class="wr-t"><b>${escH(lbFirst(r))}</b><small>${w}${r.wk.prs ? ` · ${r.wk.prs} PR${r.wk.prs === 1 ? "" : "s"}` : ""}</small></span></span>
      <span class="wr-v"><b class="num" data-count="${r.wk.pts}">${r.wk.pts}</b><small>pts</small></span></div>`;
    };
    return `<section class="card wr"><div class="wr-h"><b>This week</b><span class="wr-left">${weekLeft()}</span></div>
    <p class="wr-say">${say}</p>
    <div class="wr-ls">${L.map(lane).join("")}${solo ? `<button class="wr-l wr-ghost" data-act="lbinv"><span class="wr-pl">+</span><span class="wr-bar"><span class="wr-a"><span class="lb-a">+</span></span><span class="wr-t"><b>Invite a friend</b><small>and race each other every week</small></span></span><span class="wr-v"></span></button>` : ""}</div>
    <p class="wr-rule">1 point per set, +4 per record, +15 per workout, +25 per quest. Starts again on Monday.</p></section>`;
  }
  // everything else, side by side: one column per person, the best of each row in gold
  function lbH2H(P) {
    const me = P.find((r) => r.me),
      oth = P.filter((r) => !r.me).sort((a, b) => b.wk.pts - a.wk.pts || (b.p.lvl || 0) - (a.p.lvl || 0)),
      cols = [me, ...oth],
      n = cols.length,
      solo = n < 2;
    const lifts = KEY_LIFTS.filter(
      (id) => EXBY[id] && cols.filter((r) => r.p.lifts && r.p.lifts[id]).length >= (solo ? 1 : 2),
    );
    const num = (u) => (v) => `<b>${v}${u ? `<small>${u}</small>` : ""}</b>`;
    const secs = [
      {
        t: "Consistency",
        rows: [
          { k: "Level", vis: (v, r) => lvlBadge(lvOfP(r.p), 30, false), vals: cols.map((r) => lvOfP(r.p).L) },
          {
            k: "Regularity",
            s: "last 4 weeks",
            vals: cols.map((r) => (r.p.cons ? r.p.cons.pct : null)),
            f: num("%"),
          },
          { k: "Streak", s: "days in a row", vals: cols.map((r) => r.p.streak || 0), f: num(" d") },
          {
            k: "Best streak",
            s: "all time",
            vals: cols.map((r) => Math.max(r.p.best || 0, r.p.streak || 0)),
            f: num(" d"),
          },
        ],
      },
      {
        t: "Best lifts",
        empty: solo
          ? "Log the main lifts and your best sets show up here."
          : "As soon as two of you log the same lift, it shows up here.",
        rows: lifts.map((id) => {
          const ex = EXBY[id];
          return {
            k: liftName(id),
            s: ex.bw ? "most reps" : "estimated max",
            vals: cols.map((r) => {
              const b = r.p.lifts && r.p.lifts[id];
              return b ? b.s : null;
            }),
            f: (v, r) => {
              const b = r.p.lifts[id];
              return ex.bw
                ? `<b>${b.r}<small> reps</small></b>`
                : `<b>${kg(Math.round(v))}<small> kg</small></b>`;
            },
          };
        }),
      },
      {
        t: "Muscles",
        rows: MUSCLES.map(([m, lab]) => ({
          k: lab,
          vis: (v) => mrHex(v, 26),
          vals: cols.map((r) => (r.p.mus || {})[m] || 1),
        })),
      },
    ];
    const wins = cols.map(() => 0);
    let ri = 0;
    for (const x of secs) {
      x.mine = 0;
      for (const row of x.rows) {
        const v = row.vals.filter((q) => q != null),
          mx = v.length ? Math.max(...v) : null;
        row.lead = row.vals.map((q) => !solo && v.length >= 2 && v.some((y) => y !== mx) && q === mx);
        row.lead.forEach((l, k) => {
          if (l) wins[k]++;
        });
        if (row.lead[0]) x.mine++;
        row.i = ri++;
      }
    }
    const topW = Math.max(...wins);
    // as wide as the screen allows; with many friends the table scrolls sideways
    const inner = Math.min(innerWidth, 600) - 60;
    let cw = Math.min(66, Math.floor((inner - 98) / n)),
      wide = false;
    if (cw < 52) {
      cw = 58;
      wide = true;
    }
    const cell = (row, k) => {
      const r = cols[k],
        v = row.vals[k],
        lead = row.lead[k],
        any = row.lead.some(Boolean);
      const c =
        v == null ? " no" : row.vis ? (any && !lead ? " dim" : "") : lead ? " gold" : any ? " lo" : "";
      return `<span class="hh-v${r.me && !solo ? " me" : ""}${c}">${v == null ? "–" : row.vis ? row.vis(v, r) : row.f(v, r)}</span>`;
    };
    const head = solo
      ? ""
      : `<div class="hh-row hh-head"><span class="hh-k hh-cap">Gold is the best of the group</span>${cols.map((r, k) => `<span style="--k:${lbCol(r)}" class="hh-p${r.me ? " me" : ""}${wins[k] === topW && topW ? " best" : ""}">${lbAva(r)}<b>${escH(lbFirst(r))}</b><small><span class="num">${wins[k]}</span> win${wins[k] === 1 ? "" : "s"}</small></span>`).join("")}</div>`;
    const SC = { Consistency: "var(--good)", "Best lifts": "var(--pull)", Muscles: "var(--core)" };
    const body = secs
      .map(
        (x) =>
          `<div class="hh-sec" style="--sc:${SC[x.t]}"><b>${x.t}</b>${!solo && x.rows.length ? `<small>You lead ${x.mine} of ${x.rows.length}</small>` : ""}</div>` +
          (x.rows.length
            ? x.rows
                .map(
                  (row) =>
                    `<div class="hh-row${row.i % 2 ? " z" : ""}" style="--i:${row.i}"><span class="hh-k"><b>${escH(row.k)}</b>${row.s ? `<small>${row.s}</small>` : ""}</span>${cols.map((_, k) => cell(row, k)).join("")}</div>`,
                )
                .join("")
            : `<p class="small muted hh-empty">${x.empty}</p>`),
      )
      .join("");
    return `<section class="card hh"><div class="hh-h"><b>${solo ? "Your numbers" : "Head to head"}</b></div>
    ${solo ? `<p class="hh-solo">Add a friend and every row becomes a head-to-head, with the best of each in gold.</p>` : ""}
    <div class="hh-g${wide ? " wide" : ""}${solo ? " solo" : ""}" style="--n:${n};--cw:${cw}px">${head}${body}</div></section>`;
  }

  function lbTeaser() {
    const t = levelNow();
    const e = streaks();
    const s = {
      race: '<path d="M5 20V5M5 5h11l-2 3.5L16 12H5"/>',
      lv: '<path d="M12 3l7 4v10l-7 4-7-4V7z"/><path d="M9 12l2 2 4-4"/>',
      lift: '<path d="M3.5 9v6M6.5 7v10M17.5 7v10M20.5 9v6M6.5 12h11"/>',
    };
    const a = (n, o, i) =>
      `<div class="tz-c" style="--h:${o}px;--pc:${i}"><span class="tz-a">?</span><span class="tz-n">Friend</span><div class="tz-p"><b>${n}</b></div></div>`;
    return `<section class="card lb-signin tz" style="--c:var(--push)"><div class="tz-pod" aria-hidden="true">
      ${a(2, 54, "#AEB6C2")}
      <div class="tz-c me" style="--h:78px;--pc:#F0AE2E"><span class="tz-b">${lvlBadge(t, 64)}</span><span class="tz-n">You</span><div class="tz-p"><b>1</b><small>${e.cur} day streak</small></div></div>
      ${a(3, 38, "#C98B5A")}</div>
    <h2 class="sec-t">Train with your friends</h2>
    <div class="tz-l">${[
      ["race", "A race every week", "Sets, workouts and streaks, reset each Monday"],
      ["lv", "Levels side by side", "Your badge next to theirs, and who's climbing fastest"],
      ["lift", "Best lifts and muscles", "Head-to-head on every lift, the best of each in gold"],
    ]
      .map(
        ([n, o, i]) =>
          `<div class="tz-r"><span class="tz-i"><svg class="i" viewBox="0 0 24 24">${s[n]}</svg></span><span><b>${o}</b><small>${i}</small></span></div>`,
      )
      .join("")}</div>
    <p class="small muted" style="margin:2px 0 14px">You need an account. It also keeps a private copy of your data. Sleep, weight, food and pain are never shared.</p>
    <button class="btn" data-act="account">Create an account or sign in</button></section>`;
  }

  function friendsHTML(anim) {
    if (!(FB.user && fbMods && fbMods.auth.currentUser)) {
      return FB.st === "loading" && lsGet("aub.fb.uid")
        ? '<section class="card"><p class="small muted">Connecting to your account\u2026</p></section>'
        : lbTeaser();
    }
    const list = FBS.list || [];
    const friends = list.filter((f) => FBS.prof[f.fid]);
    const pend = list.filter((f) => !FBS.prof[f.fid]);
    const P = lbPeople();
    const me = P.find((r) => r.me);
    const code = FBS.code ? FBS.code.slice(0, 3) + " " + FBS.code.slice(3) : "\u2026";
    const lv = levelOf((me && me.p.xp) || 0);
    const person = (id, name, photo, sub, btns) =>
      `<div class="lb-rq">${lbAva({
        id,
        name,
        photo: okPhoto(photo) ? photo : "",
      })}<span class="lb-n"><b>${escH(name)}</b><small>${sub}</small></span>${btns}</div>`;
    return `<div class="lb-wrap${anim ? " lb-anim" : ""}" style="--c:var(--push)">
    <section class="card lb-me" style="--lc:${lv.col}">
      <div class="me-row"><span class="me-ava" style="--lp:${Math.round((lv.into / lv.need) * 100)}">${lbAva(me, "me-a")}<span class="me-cam">${IC_CAM}</span><input type="file" accept="image/*" id="lbphoto" aria-label="Choose a profile photo"></span>
        <span class="me-n"><b>${escH(me.name)}</b><small><span class="me-lv">${lvlBadge(lv, 20, false)}</span>Level ${lv.L} \xB7 ${escH(lv.name)}</small></span>
        <button class="me-inv" data-act="lbinv" aria-expanded="${!!FBS.inv}">Invite<svg class="i" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button></div>
      ${(() => {
        const L = P.slice().sort((a, b) => b.wk.pts - a.wk.pts);
        const pl = lbPlaces(L, (r) => r.wk.pts);
        const mi = L.indexOf(me);
        const c = me.p.cons;
        return `<div class="me-st"><span class="${pl[mi] === 0 && P.length > 1 && me.wk.pts ? "gold" : ""}"><b class="num">${P.length > 1 ? "#" + (pl[mi] + 1) : me.wk.pts}</b><small>${P.length > 1 ? `of ${P.length} this week` : "points this week"}</small></span>
          <span><b class="num">${me.p.streak || 0}<i>d</i></b><small>streak</small></span><span><b class="num">${c ? c.pct + "<i>%</i>" : "\u2013"}</b><small>regularity</small></span></div>`;
      })()}
      <div class="lb-dd${FBS.inv ? " open" : ""}" id="lbdd"><div class="lb-dd-in">
        <div class="dd-code"><span>Your code</span><b class="num">${code}</b></div>
        <div class="dd-btns"><button class="btn sm" data-act="lbshare" ${FBS.code ? "" : "disabled"}>Send my code</button><button class="btn sm ghost" data-act="lbaddopen">Enter a code</button></div>
        ${me.photo ? '<span class="dd-ph"><label class="linkb dd-ch">Change photo<input type="file" accept="image/*" class="lbphoto2" aria-label="Choose another photo"></label><button class="linkb dd-rm" data-act="lbphotorm">Remove photo</button></span>' : '<p class="small muted dd-tip">Tap your picture to add a photo and frame it. Your friends see it.</p>'}
      </div></div>
      ${FBS.msg && !$("#sheet.show #lbcode") ? `<p class="small acc-msg" role="alert" style="margin:10px 2px 0">${escH(FBS.msg)}</p>` : ""}
    </section>
    ${
      FBS.reqIn.length
        ? `<section class="card lb-reqc"><h2 class="sec-t">Friend request${FBS.reqIn.length > 1 ? "s" : ""}</h2>${FBS.reqIn
            .map(
              (r) => `<div class="req">${person(r.from, r.fromName, "", "wants to compete with you", "")}
      <div class="req-b"><button class="btn sm ghost" data-act="lbno" data-v="${r.from}">Decline</button><button class="btn sm" data-act="lbyes" data-v="${r.from}">Accept</button></div></div>`,
            )
            .join("")}</section>`
        : ""
    }
    ${lbRace(P)}
    ${lbH2H(P)}
    ${FBS.list === null ? '<p class="small muted lb-note">Loading your friends\u2026</p>' : ""}
    ${
      list.length
        ? `<section class="card lb-mng"><button class="mng-h" data-act="lbmng" aria-expanded="${!!FBS.mng}"><span>Your friends <b class="num">${friends.length}</b>${pend.length ? `<em>${pend.length} waiting</em>` : ""}</span><svg class="i" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>
      <div class="lb-dd${FBS.mng ? " open" : ""}"><div class="lb-dd-in">
      ${friends
        .map((f) => {
          const p = FBS.prof[f.fid];
          return person(
            f.fid,
            p.name || f.name,
            p.photo,
            `<span class="me-lv">${lvlBadge(lvOfP(p), 20, false)}</span>Level ${lvOfP(p).L}${p.prog ? " \xB7 " + escH(p.prog) : ""}`,
            `<button class="linkb lb-rm" data-act="lbrm" data-v="${f.fid}">Remove</button>`,
          );
        })
        .join("")}
      ${pend.map((f) => person(f.fid, f.name, "", FBS.reqOut[f.fid] ? "Hasn't accepted yet" : "Not sharing with you", `<button class="linkb lb-rm" data-act="lbrm" data-v="${f.fid}">Remove</button>`)).join("")}
      </div></div></section>`
        : ""
    }
    <p class="small muted lb-priv">Friends see your name, photo, level, points, regularity, records, best lifts and muscle levels. Never your sleep, weight, food or notes.</p></div>`;
  }
  // Settings-style sheet to type a friend's code (the keyboard opens there, not on the tab)
  function openAddFriend(keep) {
    const sh = $("#sheet"),
      v = keep ? ($("#lbcode") || {}).value || "" : "";
    sh.classList.remove("full");
    sh.style.setProperty("--c", "var(--push)");
    sh.innerHTML = `<div class="grab"></div><div class="sheet-h"><h2>Add a friend</h2><button class="linkb" data-act="close" style="--c:var(--pull);font-size:16px">Cancel</button></div>
    <p class="small muted" style="margin:0 2px 14px">Type the 6-character code your friend sent you. They'll get a request, and you appear on each other's boards once they accept.</p>
    <input class="in lb-in" id="lbcode" maxlength="7" placeholder="ABC 123" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send" aria-label="Friend's code" value="${escH(v)}">
    ${FBS.msg ? `<p class="small acc-msg" role="alert" style="margin:10px 2px 0">${escH(FBS.msg)}</p>` : ""}
    <button class="btn lb-addbtn" data-act="lbadd">Add friend</button>`;
    if (!sh.classList.contains("show")) showSheet();
    if (!keep)
      setTimeout(() => {
        const i = $("#lbcode");
        if (i) i.focus();
      }, 380);
  }
  // your profile photo: you frame it yourself, then it's saved square and small (about 10 KB), with your settings, and shown to friends
  async function lbSetPhoto(file) {
    if (!file) return;
    let url;
    try {
      url = URL.createObjectURL(file);
      const img = await new Promise((res, rej) => {
        const i = new Image();
        i.onload = () => res(i);
        i.onerror = rej;
        i.src = url;
      });
      if (!img.naturalWidth || !img.naturalHeight) throw 0;
      openCrop(img, url);
    } catch (e) {
      if (url) URL.revokeObjectURL(url);
      toast("This photo couldn't be read. Try another one.");
    }
  }
  let CROP = null;
  function openCrop(img, url) {
    const V = Math.round(Math.min(innerWidth - 48, 330)),
      w = img.naturalWidth,
      h = img.naturalHeight,
      s0 = V / Math.min(w, h);
    const C = (CROP = { img, url, V, w, h, s0, z: 1, x: 0, y: 0, pts: new Map(), g: null });
    const el = document.createElement("div");
    el.id = "crop";
    el.className = "crop";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", "Frame your photo");
    el.innerHTML = `<div class="cr-top"><button class="linkb cr-no" data-cr="no">Cancel</button><b>Frame your photo</b><button class="linkb cr-ok" data-cr="ok">Use photo</button></div>
    <div class="cr-mid"><div class="cr-box" style="width:${V}px;height:${V}px"><img alt="" src="${url}" draggable="false" style="width:${w * s0}px;height:${h * s0}px;margin:${(-h * s0) / 2}px 0 0 ${(-w * s0) / 2}px"><i class="cr-ring"></i></div></div>
    <div class="cr-bot"><div class="cr-z"><svg class="i" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M8.5 11h5M16 16l4 4"/></svg>
      <input type="range" id="crz" min="1" max="4" step="0.01" value="1" aria-label="Zoom">
      <svg class="i" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M8.5 11h5M11 8.5v5M16 16l4 4"/></svg></div>
      <p class="small cr-tip">Drag to move. Pinch or use the slider to zoom.</p></div>`;
    document.body.appendChild(el);
    lockScroll(true);
    crDraw();
    const box = el.querySelector(".cr-box");
    const at = () => [...C.pts.values()];
    box.addEventListener("pointerdown", (e) => {
      try {
        box.setPointerCapture(e.pointerId);
      } catch (x) {}
      C.pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      C.g = null;
      e.preventDefault();
    });
    box.addEventListener("pointermove", (e) => {
      if (!C.pts.has(e.pointerId)) return;
      const prev = at();
      C.pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const now = at();
      if (now.length === 1) {
        C.x += now[0].x - prev[0].x;
        C.y += now[0].y - prev[0].y;
      } else if (now.length >= 2) {
        const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
          mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
        const d0 = d(prev[0], prev[1]),
          d1 = d(now[0], now[1]),
          m0 = mid(prev[0], prev[1]),
          m1 = mid(now[0], now[1]);
        if (d0 > 0) crZoom((C.z * d1) / d0);
        C.x += m1.x - m0.x;
        C.y += m1.y - m0.y;
      }
      crDraw();
    });
    const up = (e) => {
      C.pts.delete(e.pointerId);
    };
    box.addEventListener("pointerup", up);
    box.addEventListener("pointercancel", up);
    box.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        crZoom(C.z * (1 - e.deltaY * 0.0015));
        crDraw();
      },
      { passive: false },
    );
    el.querySelector("#crz").addEventListener("input", (e) => {
      crZoom(+e.target.value);
      crDraw();
    });
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-cr]");
      if (b) crDone(b.dataset.cr === "ok");
    });
    el.addEventListener("keydown", (e) => {
      if (e.key === "Escape") crDone(false);
    });
    setTimeout(() => {
      const ok = el.querySelector(".cr-ok");
      if (ok) ok.focus({ preventScroll: true });
    }, 50);
  }
  // zoom around the middle of the circle, so what's in the centre stays there
  function crZoom(z) {
    const C = CROP;
    z = Math.max(1, Math.min(4, z));
    C.x *= z / C.z;
    C.y *= z / C.z;
    C.z = z;
  }
  function crDraw() {
    const C = CROP,
      el = $("#crop");
    if (!C || !el) return;
    const mx = (C.w * C.s0 * C.z - C.V) / 2,
      my = (C.h * C.s0 * C.z - C.V) / 2; // the photo always fills the circle
    C.x = Math.max(-mx, Math.min(mx, C.x));
    C.y = Math.max(-my, Math.min(my, C.y));
    el.querySelector(".cr-box img").style.transform = `translate(${C.x}px, ${C.y}px) scale(${C.z})`;
    const r = el.querySelector("#crz");
    if (r && Math.abs(+r.value - C.z) > 0.005) r.value = C.z.toFixed(2);
  }

  function crDone(use) {
    const C = CROP;
    const el = $("#crop");
    CROP = null;
    if (el) {
      el.classList.add("out");
      setTimeout(() => el.remove(), 220);
    }
    lockScroll(!!$("#sheet.show"));
    if (!!C) {
      if (use) {
        try {
          const c = document.createElement("canvas");
          const k = C.s0 * C.z;
          const side = C.V / k;
          c.width = c.height = 168;
          c.getContext("2d").drawImage(
            C.img,
            C.w / 2 + (-C.V / 2 - C.x) / k,
            C.h / 2 + (-C.V / 2 - C.y) / k,
            side,
            side,
            0,
            0,
            168,
            168,
          );
          let d = c.toDataURL("image/jpeg", 0.82);
          if (d.length > 6e4) {
            d = c.toDataURL("image/jpeg", 0.6);
          }
          if (!okPhoto(d)) {
            throw 0;
          }
          setPath("photo", d);
          if (SET().photoRm) {
            setPath("photoRm", 0);
          }
          fbPushProfile(true);
          toast("Photo updated");
          lbRedraw();
        } catch {
          toast("This photo couldn't be read. Try another one.");
        }
      }
      URL.revokeObjectURL(C.url);
    }
  }
  document.addEventListener("change", (e) => {
    if (e.target && (e.target.id === "lbphoto" || e.target.classList.contains("lbphoto2"))) {
      const f = e.target.files && e.target.files[0];
      e.target.value = "";
      lbSetPhoto(f);
    }
  });
  const lbTopH = () =>
    requestAnimationFrame(() => {
      const t = $(".top");
      if (t) document.documentElement.style.setProperty("--toph", t.offsetHeight + "px");
    });
  function vFriends(anim) {
    setHeader("Friends", "Leaderboard");
    lbTopH();
    lbHydrate();
    if (FB.user && Date.now() - FBS.at > 8000) setTimeout(() => lbRefresh(true), 30); // fresh numbers each time you open the tab
    const ready = FBS.list !== null;
    FBS.animNext = !ready; // very first time: the cards are dealt once the numbers are in
    FBS.sig = lbSig();
    if (anim && ready && !REDUCED) FBS.animUntil = Date.now() + 2200;
    // the entrance plays once, straight away, with the last numbers; fresher ones are put in quietly once it has finished
    FBS.hold = false;
    return friendsHTML(anim && ready);
  }
  function lbRelease() {
    if (!FBS.hold) return;
    FBS.hold = false;
    clearTimeout(FBS.ht);
    const w = $("#view .lb-hold");
    if (!w) return;
    w.classList.remove("lb-hold");
    FBS.animUntil = Date.now() + 2200;
    countUp();
  }
  // what the tab shows; a refresh that changes nothing doesn't redraw (no flicker, no replayed animation)
  const lbSig = () => {
    const t = FB.user && FB.user.uid;
    return JSON.stringify([
      FBS.list,
      FBS.reqIn,
      FBS.code,
      FBS.msg,
      Object.entries(FBS.prof)
        .filter(([e]) => e !== t)
        .map(
          ([k, p]) =>
            p && [k, p.name, p.week, p.cons, p.streak, p.lvl, p.lifts, p.mus, (p.photo || "").length],
        ),
    ]);
  };
  async function lbRefresh(force) {
    await fbLoadSocial(force);
    lbUpdate();
  }
  // redraw only when something visible changed, and never in the middle of the entrance
  function lbUpdate() {
    if (S.tab !== "friends" || lbSig() === FBS.sig) return;
    const wait = (FBS.animUntil || 0) - Date.now();
    if (wait > 0 && !FBS.animNext) {
      clearTimeout(FBS.ut);
      FBS.ut = setTimeout(lbUpdate, wait);
      return;
    }
    lbRedraw(FBS.animNext);
  }
  // redraw the Friends tab in place (keeps the scroll position)
  function lbRedraw(anim) {
    if (S.tab !== "friends" || !BOOTED) {
      return;
    }
    if ($("#sheet").classList.contains("show")) {
      S.lbStale = true;
      return;
    }
    const y = scrollY;
    FBS.animNext = false;
    FBS.sig = lbSig();
    if (anim && !REDUCED) {
      FBS.animUntil = Date.now() + 2200;
    }
    if (!(anim && !REDUCED)) {
      view.classList.remove("enter", "in-r", "in-l");
    }
    view.innerHTML = friendsHTML(anim && !REDUCED);
    figScan(view);
    lbTopH();
    if (anim && !REDUCED) {
      countUp();
    } else {
      view.querySelectorAll("[data-count]").forEach((el) => (el.textContent = el.dataset.count));
    }
    scrollTo(0, Math.min(y, Math.max(0, document.documentElement.scrollHeight - innerHeight)));
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target && e.target.id === "lbcode") {
      e.preventDefault();
      lbAct("lbadd");
    }
  });
  // iOS 26: after the keyboard closes, fixed bars (the tab bar) can stay shifted up until the page scrolls again.
  // Once no field has focus, scroll the page to a valid position so they snap back to the bottom.
  function fixViewport() {
    const a = document.activeElement;
    if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
    const max = Math.max(0, document.documentElement.scrollHeight - innerHeight),
      y = Math.max(0, Math.min(scrollY, max));
    const vv = window.visualViewport,
      off = vv ? vv.offsetTop : 0;
    if (y !== scrollY || off > 0.5) {
      scrollTo(scrollX, y + (y > 0 ? -1 : 1));
      scrollTo(scrollX, y);
    }
  }
  document.addEventListener("focusout", () => setTimeout(fixViewport, 150));
  if (window.visualViewport) {
    let vh0 = visualViewport.height;
    visualViewport.addEventListener("resize", () => {
      const h = visualViewport.height;
      if (h > vh0 + 80) setTimeout(fixViewport, 80);
      vh0 = h;
    });
  }

  async function lbAct(a, b) {
    if (a === "friends") {
      FBS.msg = "";
      if ($("#sheet").classList.contains("show")) {
        closeSheet();
      }
      if (S.tab !== "friends" && TABS.includes("friends")) {
        go("friends");
      } else {
        lbRedraw();
      }
      await fbPushNow();
      return lbRefresh(true);
    }
    if (a === "lbinv" || a === "lbmng") {
      const k = a === "lbinv" ? "inv" : "mng";
      FBS[k] = !FBS[k];
      const dd = a === "lbinv" ? $("#lbdd") : b.parentElement.querySelector(".lb-dd");
      if (dd) {
        dd.classList.toggle("open", FBS[k]);
      }
      const btn = a === "lbinv" ? $("#view .me-inv") : b;
      if (btn) {
        btn.setAttribute("aria-expanded", FBS[k]);
      }
      if (a === "lbinv" && FBS.inv && b && b.closest(".wr, .hh")) {
        scrollTo({
          top: 0,
          behavior: REDUCED ? "auto" : "smooth",
        });
      }
      return;
    }
    if (a === "lbphotorm") {
      setPath("photo", "");
      setPath("photoRm", Date.now());
      fbPushProfile(true);
      toast("Photo removed");
      return lbRedraw();
    }
    if (a === "lbshare") {
      const c = FBS.code;
      if (!c) {
        return;
      }
      const url = /^https?:/.test(location.protocol)
        ? location.origin + location.pathname
        : "https://tuffyishungry.github.io/upper-body-app/";
      const text = `Add me on Upper Body, my friend code is ${c}. Get the app here: ${url}`;
      if (navigator.share) {
        try {
          await navigator.share({
            text,
          });
        } catch {}
        return;
      }
      try {
        await navigator.clipboard.writeText(text);
        toast("Copied. Paste it in a message");
      } catch {
        toast("Your code: " + c);
      }
      return;
    }
    if (a === "lbaddopen") {
      FBS.msg = "";
      return openAddFriend();
    }
    if (a === "lbadd") {
      return (await fbAddFriend(($("#lbcode") || {}).value || ""))
        ? (closeSheet(), lbRefresh(true))
        : openAddFriend(true);
    }
    if (a === "lbyes" || a === "lbno" || a === "lbrm") {
      FBS.msg = "";
    }
    if (a === "lbyes" || a === "lbno") {
      await fbAccept(b.dataset.v, a === "lbyes");
      return lbRefresh(true);
    }
    if (a === "lbrm") {
      await fbRemove(b.dataset.v);
      return lbRefresh(true);
    }
  }

  /* ================= setting up on a new phone, your program, your body ================= */
  // shared pieces: template cards, weekday picker, body form
  function tplCards(sel, act) {
    return Object.entries(TPL)
      .map(
        ([
          id,
          T,
        ]) => `<button class="tpl${sel === id ? " on" : ""}" data-${act}="tpl" data-v="${id}" aria-pressed="${sel === id}">
    <span class="tpl-h"><b>${T.n}</b><span class="pill">${T.sub}</span></span><span class="small muted">${T.why}</span></button>`,
      )
      .join("");
  }
  function wdPicker(tpl, wd, act) {
    const n = TPL_N(tpl),
      ok = wdOK(tpl, wd),
      b = tplBuild(tpl, wd),
      names = (k) =>
        k === "core"
          ? "Core (optional)"
          : k === "rest"
            ? "Rest"
            : (b.days.find((d) => d.key === k) || {}).name ||
              (PROGRAM[k] || {}).name ||
              (TPL[tpl].days || []).find((d) => d[0] === k)?.[1] ||
              k;
    return `<div class="wd">${WD_ORDER.map((i) => `<button class="wd-b${wd.includes(i) ? " on" : ""}" data-${act}="wd" data-v="${i}" aria-pressed="${wd.includes(i)}">${WDN[i]}</button>`).join("")}</div>
    <p class="small ${ok ? "muted" : "wd-need"}" style="margin:10px 2px">${ok ? (TPL[tpl].own ? `Your week: ${wd.length} training day${wd.length === 1 ? "" : "s"}, each with its own workout.` : "Your week:") : TPL[tpl].own ? "Pick at least one day." : `Pick ${n} days (${wd.length} picked).`}</p>
    ${ok ? `<div class="wd-list">${WD_ORDER.map((i) => `<div class="${b.week[i] === "rest" ? "off" : ""}"><span>${WDL[i]}</span><b>${names(b.week[i])}</b></div>`).join("")}</div>` : ""}`;
  }
  const bodyOK = (b) =>
    b && +b.age >= 13 && +b.age <= 90 && +b.h >= 120 && +b.h <= 230 && +b.w >= 35 && +b.w <= 250;
  function bodyForm(b, act, days) {
    const f = (k, l, u, ph) =>
      `<label class="bf-f"><span>${l}</span><span class="bf-in"><input class="in" data-${act}f="${k}" inputmode="${k === "w" ? "decimal" : "numeric"}" value="${escH(b[k] ?? "")}" placeholder="${ph}" aria-label="${l}"><small>${u}</small></span></label>`;
    return `<div class="seg bf-sex" role="group" aria-label="Sex"><button data-${act}="sex" data-v="m" aria-pressed="${b.sex !== "f"}">Man</button><button data-${act}="sex" data-v="f" aria-pressed="${b.sex === "f"}">Woman</button></div>
    <div class="bf">${f("age", "Age", "years", "20")}${f("h", "Height", "cm", "178")}${f("w", "Weight", "kg", "72")}</div>
    <div class="lbl bf-gl">Your goal</div>
    <div class="bf-goals">${Object.entries(GOALS)
      .map(
        ([k, [, l, d]]) =>
          `<button class="tpl${b.goal === k ? " on" : ""}" data-${act}="goal" data-v="${k}" aria-pressed="${b.goal === k}"><b>${l}</b><span class="small muted">${d}</span></button>`,
      )
      .join("")}</div>
    <p class="small bf-pv" id="${act}-pv">${bodyPreview(b, days)}</p>`;
  }
  function bodyPreview(b, days) {
    if (!bodyOK(b))
      return `<span class="muted">Fill in age, height and weight to see your daily targets.</span>`;
    const n = nutFor(
      { sex: b.sex, age: +b.age, h: +b.h, w: +b.w, goal: b.goal },
      days != null ? days : curWeek().filter((k) => !PROGRAM[k].light).length,
    );
    return `About <b class="num">${n.kcal} kcal</b> and <b class="num">${n.prot} g of protein</b> a day. <span class="muted">Only used on this phone and in your private backup.</span>`;
  }
  const bodyClean = (b) => ({
    sex: b.sex === "f" ? "f" : "m",
    age: Math.round(+b.age),
    h: Math.round(+b.h),
    w: Math.round(+b.w * 10) / 10,
    goal: GOALS[b.goal] ? b.goal : "bulk",
  });

  /* ---------- first launch: a short setup (or sign in to bring everything back) ---------- */
  const OB = {
    step: 0,
    tpl: "fb3",
    wd: TPL.fb3.def.slice(),
    body: { sex: "m", age: "", h: "", w: "", goal: "bulk" },
  };
  const needsOB = () =>
    !window.claude &&
    !lsGet("aub.tour") &&
    !lsGet("aub.fb.uid") &&
    !lsGet("aub.ob") &&
    !Object.keys(S.docs).some((k) => k[0] === "d") &&
    !(S.docs.settings && Array.isArray(S.docs.settings.progs));
  function obOpen() {
    let el = $("#ob");
    if (el) return;
    el = document.createElement("div");
    el.id = "ob";
    el.className = "ob";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    document.body.appendChild(el);
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-ob]");
      if (b) obAct(b.dataset.ob, b);
    });
    el.addEventListener("input", (e) => {
      const k = e.target.dataset && e.target.dataset.obf;
      if (!k) return;
      OB.body[k] = e.target.value.replace(",", ".");
      const pv = $("#ob-pv");
      if (pv) pv.innerHTML = bodyPreview(OB.body, tplDays(OB.tpl, OB.wd));
      obNextState();
    });
    obRender();
  }
  const OB_STEPS = 5;
  function obNextState() {
    const n = $("#ob [data-ob=next]");
    if (n) n.disabled = (OB.step === 2 && !wdOK(OB.tpl, OB.wd)) || (OB.step === 3 && !bodyOK(OB.body));
  }
  function obRender() {
    const el = $("#ob");
    if (!el) return;
    const dots = `<div class="ob-dots">${Array.from({ length: OB_STEPS }, (_, i) => `<i class="${i <= OB.step ? "on" : ""}"></i>`).join("")}</div>`;
    const back =
      OB.step > 0
        ? `<button class="linkb ob-back" data-ob="back"><svg class="i" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>Back</button>`
        : "<span></span>";
    let body = "",
      next = "Continue";
    if (OB.step === 0) {
      body = `<div class="ob-hero"><img src="icon2-180.png" alt="" onerror="this.remove()"><h1>Welcome</h1><p>A training plan that tells you what to do each day, and keeps track of every set for you.</p></div>
      <ul class="ob-pts"><li><b>Pick a program</b> and the days you train. You can change any exercise later.</li><li><b>Tick your sets.</b> The app remembers your weights and tells you when to go heavier.</li><li><b>Food and sleep targets</b> made for your body.</li></ul>
      <button class="linkb ob-acc" data-ob="signin">I already have an account</button>
      ${navigator.standalone === false || (navigator.standalone === undefined && !matchMedia("(display-mode: standalone)").matches && /iPhone|iPad/.test(navigator.userAgent)) ? `<p class="small ob-tip"><b>Tip:</b> add the app to your Home Screen first (Share → Add to Home Screen) and set it up there. Safari and the Home Screen app keep separate data.</p>` : ""}`;
      next = "Get started";
    } else if (OB.step === 1) {
      body = `<h2 class="ob-t">Choose your program</h2><p class="small muted ob-s">Every program uses the same exercises, pictures and swaps. You can change any of it later in Settings.</p><div class="tpls">${tplCards(OB.tpl, "ob")}</div>`;
    } else if (OB.step === 2) {
      body = `<h2 class="ob-t">Which days do you train?</h2><p class="small muted ob-s">${TPL[OB.tpl].own ? "Tap the days you go to the gym. Each one gets its own workout, and you choose its exercises right after this setup." : `${TPL[OB.tpl].n}: ${TPL_N(OB.tpl)} days a week. The other days are rest${TPL[OB.tpl].builtin ? ", with an optional 15-min core session on one of them" : ""}.`}</p>${wdPicker(OB.tpl, OB.wd, "ob")}`;
    } else if (OB.step === 3) {
      body = `<h2 class="ob-t">About you</h2><p class="small muted ob-s">For your daily calories and protein. Your friends never see this.</p>${bodyForm(OB.body, "ob", tplDays(OB.tpl, OB.wd))}`;
    } else {
      const b = bodyClean(OB.body),
        n = nutFor(b, tplDays(OB.tpl, OB.wd));
      body = `<div class="ob-hero"><span class="ob-ok"><svg class="i" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><h1>You're set</h1></div>
      <div class="ob-sum"><div><span>Program</span><b>${TPL[OB.tpl].own ? "Your own plan" : TPL[OB.tpl].n} · ${tplDays(OB.tpl, OB.wd)} day${tplDays(OB.tpl, OB.wd) === 1 ? "" : "s"}</b></div><div><span>Training days</span><b>${WD_ORDER.filter(
        (i) => OB.wd.includes(i),
      )
        .map((i) => WDN[i])
        .join(", ")}</b></div>
        <div><span>Every day</span><b>${n.kcal} kcal · ${n.prot} g protein</b></div></div>
      ${TPL[OB.tpl].own ? `<p class="small" style="margin-top:14px"><b>Next:</b> choose the exercises of each day. You can change them any time in Settings → Your program.</p>` : ""}
      <p class="small muted" style="margin-top:14px">Week 1 starts now. The first two weeks are deliberately easy: 2 sets per exercise with light weights, so your joints get used to it. Then the full plan begins.</p>`;
      next = TPL[OB.tpl].own ? "Choose my exercises" : "Start training";
    }
    el.innerHTML = `<div class="ob-in"><div class="ob-top">${back}${dots}<span></span></div><div class="ob-body">${body}</div>
    <div class="ob-foot"><button class="btn" data-ob="next">${next}</button></div></div>`;
    el.scrollTop = 0;
    obNextState();
  }
  function obAct(a, b) {
    if (a === "back") {
      OB.step = Math.max(0, OB.step - 1);
      return obRender();
    }
    if (a === "tpl") {
      if (OB.tpl !== b.dataset.v) {
        OB.tpl = b.dataset.v;
        OB.wd = TPL[OB.tpl].def.slice();
      }
      return obRender();
    }
    if (a === "wd") {
      wdToggle(OB.tpl, OB.wd, +b.dataset.v);
      return obRender();
    }
    if (a === "sex" || a === "goal") {
      OB.body[a] = b.dataset.v;
      return obRender();
    }
    if (a === "signin") {
      S.obWait = true;
      $("#ob").hidden = true;
      return fbAct("account");
    }
    if (a === "next") {
      if (OB.step === 2 && !wdOK(OB.tpl, OB.wd)) return;
      if (OB.step === 3 && !bodyOK(OB.body)) return;
      if (OB.step < OB_STEPS - 1) {
        OB.step++;
        return obRender();
      }
      return obFinish();
    }
  }
  function obFinish() {
    const st = S.docs.settings || (S.docs.settings = {});
    st.body = bodyClean(OB.body);
    if (!st.start) st.start = today();
    setProgram(tplBuild(OB.tpl, OB.wd), true);
    lsSet("aub.ob", "1");
    lsSet("aub.ver", APP_VER);
    const el = $("#ob");
    if (el) {
      el.classList.add("out");
      setTimeout(() => el.remove(), 320);
    }
    S.sel = today();
    applySettings();
    render(false);
    if (TPL[OB.tpl].own)
      setTimeout(() => {
        peStart();
        const d = S.pe.days.find((x) => !x.base);
        if (d) S.pe.lib = { k: d.key, i: null, q: "", g: "", n: 0 };
        openProgEdit();
      }, 400); // straight to choosing the exercises
    else setTimeout(maybeTour, 700);
  }
  // coming back from the account screen during the setup
  function obResume() {
    if (!S.obWait || !$("#ob")) return;
    const hasData =
      Object.keys(S.docs).some((k) => k[0] === "d") ||
      !!(S.docs.settings && Array.isArray(S.docs.settings.progs));
    if (FB.user && S.mode === "cloud" && hasData) {
      // everything came back from the account: no setup needed
      S.obWait = false;
      lsSet("aub.ob", "1");
      lsSet("aub.tour", "1");
      lsSet("aub.ver", APP_VER);
      $("#ob").remove();
      render(false);
      return;
    }
    if ($("#sheet").classList.contains("show")) return; // still on the account screen
    S.obWait = false;
    $("#ob").hidden = false;
    if (FB.user && OB.step === 0) {
      OB.step = 1;
      obRender();
    } // a new, empty account: carry on with the setup
  }

  /* ---------- Settings → Your program: change days, exercises, sets and reps ---------- */
  const REPS = [
    "3–5",
    "5–8",
    "6–10",
    "8–10",
    "8–12",
    "10–15",
    "12–15",
    "12–20",
    "15–20",
    "8–15",
    "30 s",
    "45 s",
  ];
  let LIB = null;
  function libList() {
    if (LIB) return LIB;
    const ids = [...new Set([...Object.keys(EX0), ...Object.keys(XINFO)])].filter(
      (id) => exInfo(id).n && EXM[id],
    );
    const groups = [...MUSCLES.map((m) => m[0]), "Mobility"];
    return (LIB = groups
      .map((g) => [
        g === "Abs" ? "Abs & core" : g === "Lats" ? "Back & lats" : g,
        ids.filter((id) => EXM[id] === g).sort((a, b) => exInfo(a).n.localeCompare(exInfo(b).n)),
      ])
      .filter(([, L]) => L.length));
  }
  const libOpts = (sel) =>
    (sel ? "" : `<option value="" selected disabled>Choose an exercise</option>`) +
    libList()
      .map(
        ([g, L]) =>
          `<optgroup label="${g}">${L.map((id) => `<option value="${id}"${id === sel ? " selected" : ""}>${escH(exInfo(id).n)}</option>`).join("")}</optgroup>`,
      )
      .join("");
  // a day you built yourself gets its colour from its muscles: push, pull, legs, upper or full body
  function autoType(ex) {
    const ms = ex.map((e) => EXM[e.id]).filter((m) => m && m !== "Abs" && m !== "Mobility");
    const n = (L) => ms.filter((m) => L.includes(m)).length,
      p = n(["Chest", "Front delts", "Side delts", "Triceps"]),
      q = n(["Lats", "Rear delts", "Biceps"]),
      l = n(["Quads", "Hamstrings", "Calves"]);
    return !ms.length
      ? "full"
      : l
        ? p || q
          ? "full"
          : "legs"
        : p && !q
          ? "push"
          : q && !p
            ? "pull"
            : "upper";
  }
  function peStart() {
    const v = curVersionData();
    S.pe = {
      name: v.name,
      tpl: v.tpl,
      week: v.week.slice(),
      days: v.days.map((d) => ({
        ...d,
        ...(d.auto ? { mine: true } : {}),
        ex: d.ex ? d.ex.map((e) => ({ ...e })) : undefined,
      })),
      pick: null,
      lib: null,
      msg: "",
      dirty: false,
    };
  }
  const peDay = (k) => S.pe.days.find((d) => d.key === k);
  const peName = (k) =>
    k === "rest"
      ? "Rest"
      : k === "core"
        ? "Core & mobility"
        : (() => {
            const d = peDay(k);
            return d ? (d.base ? (BUILTIN[k] || {}).name : d.name) || "Day" : "Day";
          })();
  const peEx = (d) =>
    d.base ? (BUILTIN[d.key] || { ex: [] }).ex.map((e) => ({ id: e.id, s: e.s, r: e.r })) : d.ex || [];
  // the first change to a day makes it yours (a new key, so days already trained keep the old version)
  function peOwn(d) {
    const old = d.key;
    if (d.base) {
      const B = BUILTIN[old];
      Object.assign(d, {
        name: B.name,
        type: B.type,
        ex: B.ex.map((e) => ({ id: e.id, s: e.s, r: e.r, n: e.n, e: e.e })),
      });
      delete d.base;
    }
    if (!d.mine) {
      d.key = newDayKey();
      d.mine = true;
      S.pe.week = S.pe.week.map((k) => (k === old ? d.key : k));
    }
    delete d.focus;
    S.pe.dirty = true;
    return d;
  }
  const LIBG = () => libList().map(([g]) => g);
  const GMUS = (g) => (g === "Abs & core" ? "Abs" : g === "Back & lats" ? "Lats" : g); // a library group → the muscle it stands for
  const plKind = (id) => {
    const f = exInfo(id);
    return f.mine ? "Your exercise" : f.t || (EX0[id] && EX0[id].chk) ? "Timed" : f.bw ? "Body weight" : "";
  };
  // the library rows for the picker, filtered by the search and the muscle chip
  function plRows() {
    const P = S.pe,
      L = P.lib,
      d = peDay(L.k),
      have = new Set(d ? peEx(d).map((e) => e.id) : []),
      q = L.q.trim().toLowerCase();
    const rows = [];
    for (const [g, ids] of libList()) {
      if (L.g && g !== L.g) continue;
      for (const id of ids) {
        const n = exInfo(id).n;
        if (q && !n.toLowerCase().includes(q) && !g.toLowerCase().includes(q)) continue;
        rows.push([g, id, n]);
      }
    }
    if (!rows.length)
      return `<p class="pl-none">No exercise matches${q ? ` “${escH(L.q)}”` : ""}. Create it yourself below.</p>`;
    return rows
      .map(([g, id, n]) => {
        const on = have.has(id),
          k = plKind(id);
        return `<button class="pl-r${on ? " on" : ""}" data-act="pelibpick" data-v="${id}"><span class="pl-t"><b>${escH(n)}</b><small>${escH(g)}${k ? " · " + k : ""}</small></span><span class="pl-a" aria-hidden="true">${on ? IC.check : "+"}</span></button>`;
      })
      .join("");
  }
  function openPicker(sh, head) {
    const P = S.pe,
      L = P.lib,
      d = peDay(L.k);
    if (L.make) {
      const M = L.make,
        gs = LIBG();
      sh.innerHTML =
        head +
        `<h2 class="g-title">New exercise</h2><p class="g-lead">It works like the others: its sets, records, history and muscle rank.</p>
      <div class="sgroup"><div class="lbl">Name</div><div class="sbox"><div class="srow"><input class="in" data-pe="cxn" value="${escH(M.n)}" maxlength="40" placeholder="e.g. Cable Y-raise" aria-label="Name of the exercise"></div></div></div>
      <div class="sgroup"><div class="lbl">Main muscle</div><div class="pl-ch">${gs.map((g) => `<button class="pl-c${M.m === g ? " on" : ""}" data-act="pecxm" data-v="${escH(g)}" aria-pressed="${M.m === g}">${escH(g)}</button>`).join("")}</div></div>
      <div class="sgroup"><div class="lbl">How you log it</div><div class="seg pl-k">${[
        ["w", "Weight × reps"],
        ["bw", "Reps only"],
        ["t", "Time held"],
      ]
        .map(([k, l]) => `<button data-act="pecxk" data-v="${k}" aria-pressed="${M.k === k}">${l}</button>`)
        .join("")}</div>
        <div class="sbox"><div class="srow"><span>Each side separately<small>Left and right are done one after the other</small></span><button class="sw" role="switch" aria-checked="${!!M.side}" data-act="pecxs" aria-label="Each side separately"></button></div></div></div>
      <div class="pe-foot"><button class="btn ghost" data-act="pecxno">Cancel</button><button class="btn" data-act="pecxok" ${M.n.trim() ? "" : "disabled"}>${L.i == null ? "Create and add" : "Create and use"}</button></div>`;
      return;
    }
    sh.innerHTML =
      head +
      `<h2 class="g-title">${L.i == null ? `Add to ${escH(peName(L.k))}` : "Change exercise"}</h2>
    <p class="g-lead">${L.i == null ? "Tap as many as you like. Tap again to take one out." : `Instead of ${escH(exInfo(peEx(d)[L.i].id).n)}. Sets and reps stay.`}</p>
    <div class="pl-s"><svg class="i" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg><input class="in" data-pe="q" type="search" value="${escH(L.q)}" placeholder="Search exercises" aria-label="Search exercises" autocomplete="off"></div>
    <div class="pl-ch">${["", ...LIBG()].map((g) => `<button class="pl-c${L.g === g ? " on" : ""}" data-act="pelibg" data-v="${escH(g)}" aria-pressed="${L.g === g}">${g ? escH(g) : "All"}</button>`).join("")}</div>
    <div class="pl-l" id="pl-l">${plRows()}</div>
    <button class="srow g-open pl-new" data-act="pelibnew"><span>Create your own exercise<small>Not in the list? Give it a name and a muscle</small></span><svg class="i" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>
    <div class="pe-foot"><button class="btn" data-act="pelibx">${L.i != null ? "Cancel" : L.n ? `Done · ${L.n} added` : "Done"}</button></div>`;
  }
  function openProgEdit(keep) {
    const sh = $("#sheet"),
      P = S.pe;
    if (!P) {
      peStart();
      return openProgEdit();
    }
    const y = keep ? sh.scrollTop : 0;
    sh.classList.add("full");
    sh.style.setProperty("--c", "var(--pull)");
    const head = `<div class="grab" style="margin-top:8px"></div><div class="sheet-h" style="padding-top:2px"><button class="linkb g-back" data-act="peback" style="--c:var(--pull)"><svg class="i" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>Settings</button><button class="linkb" data-act="pesave" style="--c:var(--pull);font-size:16px;font-weight:700">Save</button></div>`;
    if (P.lib) {
      openPicker(
        sh,
        head
          .replace('data-act="peback"', 'data-act="pelibx"')
          .replace(">Settings</button>", ">Your program</button>"),
      );
      sh.scrollTop = keep ? y : 0;
      if (!sh.classList.contains("show")) showSheet();
      return;
    }
    if (P.pick) {
      // choosing another template
      const n = TPL_N(P.pick.tpl);
      sh.innerHTML =
        head +
        `<h2 class="g-title">Start over</h2><p class="g-lead">This replaces your days and exercises from the day you save. Everything you already logged stays.</p>
      <div class="tpls">${tplCards(P.pick.tpl, "pe")}</div><div class="lbl" style="margin:18px 4px 8px">Your training days</div>${wdPicker(P.pick.tpl, P.pick.wd, "pe")}
      <div class="pe-foot"><button class="btn ghost" data-act="pepickno">Cancel</button><button class="btn" data-act="pepickok" ${wdOK(P.pick.tpl, P.pick.wd) ? "" : "disabled"}>${TPL[P.pick.tpl].own ? "Start with empty days" : "Use this template"}</button></div>`;
    } else {
      const used = new Set(P.week),
        opts = (sel) =>
          `<option value="rest"${sel === "rest" ? " selected" : ""}>Rest</option>` +
          P.days
            .filter((d) => d.key !== "core")
            .map(
              (d) =>
                `<option value="${d.key}"${sel === d.key ? " selected" : ""}>${escH(peName(d.key))}</option>`,
            )
            .join("") +
          `<option value="core"${sel === "core" ? " selected" : ""}>Core & mobility (optional)</option>`;
      const trainN = P.week.filter((k) => k !== "rest" && k !== "core").length;
      const dayH = (d) => {
        const ex = peEx(d),
          k = d.key,
          inWk = used.has(k);
        return `<div class="sgroup pe-g"><div class="lbl">${escH(peName(k))}${
          inWk
            ? ` · ${P.week
                .map((x, i) => (x === k ? WDN[i] : ""))
                .filter(Boolean)
                .join(", ")}`
            : " · not in your week"
        }</div><div class="sbox pe-day" style="--c:${TYPES[d.base ? BUILTIN[k].type : d.type] || "var(--pull)"}">
        <div class="srow"><input class="in pe-nm" data-pe="dname" data-k="${k}" value="${escH(peName(k))}" maxlength="24" aria-label="Name of this day"></div>
        ${ex
          .map(
            (
              e,
              i,
            ) => `<div class="srow pe-ex"><button class="pe-n" data-act="pelib" data-k="${k}" data-i="${i}"><b>${escH(e.n || exInfo(e.id).n)}</b><small>${EXM[e.id] || ""}${exInfo(e.id).mine ? " · your exercise" : ""} · tap to change</small></button>
          <span class="pe-c"><span class="pe-st"><button data-act="pes" data-k="${k}" data-i="${i}" data-v="-1" aria-label="One set less">−</button><b class="num">${e.s}</b><button data-act="pes" data-k="${k}" data-i="${i}" data-v="1" aria-label="One set more">+</button></span>
          <select class="pe-r" data-pe="reps" data-k="${k}" data-i="${i}" aria-label="Reps">${[...new Set([e.r, ...REPS])].map((r) => `<option${r === e.r ? " selected" : ""}>${r}</option>`).join("")}</select>
          <span class="pe-mv">${i ? `<button data-act="peup" data-k="${k}" data-i="${i}" aria-label="Move up"><svg class="i" viewBox="0 0 24 24"><path d="M6 14.5l6-6 6 6"/></svg></button>` : ""}<button data-act="pex" data-k="${k}" data-i="${i}" aria-label="Remove"><svg class="i" viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></span></span></div>`,
          )
          .join("")}
        <button class="srow pe-add" data-act="pelib" data-k="${k}"><span>+ Add exercises</span>${ex.length ? "" : `<small class="pe-empty">No exercises yet</small>`}</button>
        ${!inWk ? `<div class="srow"><button class="linkb" data-act="pedel" data-k="${k}" style="color:var(--bad)">Delete this day</button></div>` : ""}</div></div>`;
      };
      sh.innerHTML =
        head +
        `<h2 class="g-title">Your program</h2>
      <div class="sgroup"><div class="sbox"><div class="srow"><input class="in pe-nm" data-pe="pname" value="${escH(P.name)}" maxlength="30" aria-label="Program name"></div>
        <button class="srow g-open" data-act="pepick"><span>Start over<small>From a template, or with empty days you fill yourself</small></span><svg class="i" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button></div></div>
      <div class="sgroup"><div class="lbl">Your week · ${trainN} training day${trainN === 1 ? "" : "s"}</div><div class="sbox">${WD_ORDER.map((i) => `<div class="srow pe-wd"><span>${WDL[i]}</span><select data-pe="wk" data-i="${i}" aria-label="${WDL[i]}">${opts(P.week[i])}</select></div>`).join("")}</div></div>
      ${P.days
        .filter((d) => d.key !== "core")
        .map(dayH)
        .join("")}
      <button class="btn ghost pe-newday" data-act="peadd">+ Add a day</button>
      ${P.msg ? `<p class="small acc-msg" role="alert" style="margin:10px 4px 0">${escH(P.msg)}</p>` : ""}
      <p class="small muted" style="margin:12px 4px 0">Saved changes apply from today. Days you already trained keep the plan they had, and every exercise keeps its history.</p>
      <div class="pe-foot"><button class="btn" data-act="pesave">Save changes</button></div>`;
    }
    sh.scrollTop = y;
    if (!sh.classList.contains("show")) showSheet();
  }
  function peChange(el) {
    const P = S.pe,
      k = el.dataset.k,
      i = +el.dataset.i,
      t = el.dataset.pe;
    P.msg = "";
    if (t === "wk") {
      P.week[i] = el.value;
      P.dirty = true;
      return openProgEdit(true);
    }
    const d = k && peDay(k);
    if (t === "swap" && d && el.value) {
      peOwn(d).ex[i] = { id: el.value, s: d.ex[i].s, r: d.ex[i].r };
      return openProgEdit(true);
    }
    if (t === "reps" && d) {
      peOwn(d).ex[i].r = el.value;
      return openProgEdit(true);
    }
    if (t === "add" && d && el.value) {
      const L = libDef(el.value);
      peOwn(d).ex.push({ id: el.value, s: Math.min(3, L.s), r: L.r });
      return openProgEdit(true);
    }
  }
  function peInput(el) {
    const P = S.pe;
    if (!P) return;
    if (el.dataset.pe === "q" && P.lib) {
      P.lib.q = el.value;
      const l = $("#pl-l");
      if (l) l.innerHTML = plRows();
      return;
    }
    if (el.dataset.pe === "cxn" && P.lib && P.lib.make) {
      P.lib.make.n = el.value;
      const ok = $("#sheet [data-act=pecxok]");
      if (ok) ok.disabled = !el.value.trim();
      return;
    }
    if (el.dataset.pe === "pname") {
      P.name = el.value.trim().slice(0, 30);
      P.dirty = true;
    }
    if (el.dataset.pe === "dname") {
      const d = peDay(el.dataset.k);
      if (!d) return;
      const v = el.value.trim().slice(0, 24);
      if (!v) return;
      if (d.base) peOwn(d);
      d.name = v;
      P.dirty = true;
      el.dataset.k = d.key;
    }
  }
  function peAct(a, b) {
    const P = S.pe;
    if (!P && a !== "progedit" && a !== "peday") return;
    if (a === "progedit") {
      peStart();
      return openProgEdit();
    }
    if (a === "peday" && !S.pe) {
      peStart();
      const dd = peDay(b.dataset.k);
      if (dd) S.pe.lib = { k: dd.key, i: null, q: "", g: "", n: 0 };
      return openProgEdit();
    }
    if (a === "peback") {
      if (P.dirty && !P.warned) {
        P.warned = true;
        toast("Not saved yet. Tap Save, or Settings again to leave");
        return;
      }
      S.pe = null;
      return openSheet();
    }
    if (a === "pepick") {
      const v = curVersionData();
      P.pick = {
        tpl: TPL[P.tpl] ? P.tpl : "fb3",
        wd: WD_ORDER.filter((i) => P.week[i] !== "rest" && P.week[i] !== "core"),
      };
      if (!wdOK(P.pick.tpl, P.pick.wd)) P.pick.wd = TPL[P.pick.tpl].def.slice();
      return openProgEdit();
    }
    if (a === "pepickno") {
      P.pick = null;
      return openProgEdit();
    }
    if (a === "pepickok") {
      const nb = tplBuild(P.pick.tpl, P.pick.wd);
      Object.assign(P, { name: nb.name, tpl: nb.tpl, week: nb.week, days: nb.days, pick: null, dirty: true });
      return openProgEdit();
    }
    const d = b && b.dataset.k ? peDay(b.dataset.k) : null,
      i = b ? +b.dataset.i : 0;
    // the exercise picker
    if (a === "pelib" && d) {
      P.lib = { k: d.key, i: b.dataset.i != null ? i : null, q: "", g: "", n: 0 };
      return openProgEdit();
    }
    if (a === "peday") {
      const dd = peDay(b.dataset.k);
      if (dd) P.lib = { k: dd.key, i: null, q: "", g: "", n: 0 };
      return openProgEdit();
    }
    if (a === "pelibx") {
      const L = P.lib;
      if (L && L.make) {
        L.make = null;
        return openProgEdit();
      }
      P.lib = null;
      return openProgEdit();
    }
    if (a === "pelibg") {
      P.lib.g = b.dataset.v;
      return openProgEdit(true);
    }
    if (a === "pelibpick" && P.lib) {
      const L = P.lib,
        dd = peDay(L.k);
      if (!dd) return;
      const id = b.dataset.v;
      if (L.i != null) {
        const x = peOwn(dd).ex[L.i];
        peOwn(dd).ex[L.i] = { id, s: x.s, r: x.chk || exInfo(id).t ? libDef(id).r : x.r };
        L.k = dd.key;
        P.lib = null;
        return openProgEdit();
      }
      const E = peOwn(dd).ex,
        j = E.findIndex((e) => e.id === id);
      L.k = dd.key;
      if (j >= 0) {
        E.splice(j, 1);
        L.n = Math.max(0, L.n - 1);
      } else {
        const D = libDef(id);
        E.push({ id, s: Math.min(3, D.s), r: D.r });
        L.n++;
      }
      const sc = $("#sheet").scrollTop;
      openProgEdit(true);
      $("#sheet").scrollTop = sc;
      return;
    }
    if (a === "pelibnew") {
      P.lib.make = { n: P.lib.q.trim(), m: P.lib.g || "Chest", k: "w", side: false };
      return openProgEdit();
    }
    if (a === "pecxm") {
      P.lib.make.m = b.dataset.v;
      return openProgEdit(true);
    }
    if (a === "pecxk") {
      P.lib.make.k = b.dataset.v;
      return openProgEdit(true);
    }
    if (a === "pecxs") {
      P.lib.make.side = !P.lib.make.side;
      return openProgEdit(true);
    }
    if (a === "pecxno") {
      P.lib.make = null;
      return openProgEdit();
    }
    if (a === "pecxok") {
      const L = P.lib,
        M = L.make;
      if (!M || !M.n.trim()) return;
      const id = "cx" + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
      setPath("cex", {
        ...((S.docs.settings && S.docs.settings.cex) || {}),
        [id]: { n: M.n.trim().slice(0, 40), m: GMUS(M.m), k: M.k, ...(M.side ? { side: true } : {}) },
      });
      regCex();
      const dd = peDay(L.k);
      L.make = null;
      L.q = "";
      if (dd) {
        const D = libDef(id);
        if (L.i != null) {
          const x = peOwn(dd).ex[L.i];
          peOwn(dd).ex[L.i] = { id, s: x.s, r: D.r };
          P.lib = null;
        } else {
          peOwn(dd).ex.push({ id, s: 3, r: D.r });
          L.n++;
          L.k = dd.key;
        }
      }
      toast(`${M.n.trim()} created`);
      return openProgEdit();
    }
    if (a === "pes" && d) {
      const x = peOwn(d).ex[i];
      x.s = Math.max(1, Math.min(8, x.s + +b.dataset.v));
      return openProgEdit(true);
    }
    if (a === "peup" && d && i > 0) {
      const L = peOwn(d).ex;
      [L[i - 1], L[i]] = [L[i], L[i - 1]];
      return openProgEdit(true);
    }
    if (a === "pex" && d) {
      peOwn(d).ex.splice(i, 1);
      return openProgEdit(true);
    }
    if (a === "pedel" && d) {
      P.days = P.days.filter((x) => x !== d);
      P.dirty = true;
      return openProgEdit(true);
    }
    if (a === "peadd") {
      const n = P.days.filter((x) => x.key !== "core").length;
      P.days.push({
        key: newDayKey(),
        mine: true,
        auto: true,
        name: `Day ${"ABCDEFGHIJ"[n] || n + 1}`,
        type: "full",
        ex: [],
      });
      P.dirty = true;
      P.msg = "Add exercises to the new day, then pick it for a day of your week.";
      return openProgEdit(true);
    }
    if (a === "pesave") {
      if (P.pick) return;
      const train = [...new Set(P.week.filter((k) => k !== "rest" && k !== "core"))];
      if (!train.length) {
        P.msg = "Pick at least one training day in your week.";
        return openProgEdit(true);
      }
      const empty = train.find((k) => !peEx(peDay(k) || {}).length);
      if (empty) {
        P.msg = `${peName(empty)} has no exercises yet.`;
        return openProgEdit(true);
      }
      if (P.week.includes("core") && !peDay("core")) P.days.push({ key: "core", base: true });
      const days = P.days.map((d) =>
        d.base
          ? { key: d.key, base: true }
          : {
              key: d.key,
              name: d.name,
              ...(d.focus ? { focus: d.focus } : {}),
              type: d.auto ? autoType(d.ex || []) : d.type || "full",
              ...(d.auto ? { auto: true } : {}),
              ex: (d.ex || []).map((e) => ({
                id: e.id,
                s: e.s,
                r: e.r,
                ...(e.n ? { n: e.n } : {}),
                ...(e.e ? { e: e.e } : {}),
              })),
            },
      );
      const from = setProgram({ name: P.name || "Your program", tpl: P.tpl, week: P.week, days }),
        t = today();
      S.pe = null;
      S.sel = today();
      closeSheet();
      render(false);
      toast(
        from > t
          ? "Saved. It starts tomorrow, today keeps its plan"
          : from === t
            ? "Saved. Your new plan starts today"
            : "Program saved",
      );
    }
  }
  document.addEventListener("change", (e) => {
    const el = e.target;
    if (S.pe && el && el.dataset && el.dataset.pe && el.tagName === "SELECT") peChange(el);
  });
  document.addEventListener("input", (e) => {
    const el = e.target;
    if (S.pe && el && el.dataset && el.dataset.pe && el.tagName === "INPUT") peInput(el);
  });
  // the program editor's own buttons inside the sheet
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("#sheet [data-pe]");
    if (b && b.dataset.pe && b.tagName === "BUTTON") {
      if (b.dataset.pe === "tpl") {
        S.pe.pick.tpl = b.dataset.v;
        S.pe.pick.wd = TPL[b.dataset.v].def.slice();
      } else if (b.dataset.pe === "wd") wdToggle(S.pe.pick.tpl, S.pe.pick.wd, +b.dataset.v);
      openProgEdit(true);
    }
  });

  /* ---------- Settings → Body and goal ---------- */
  function openBody() {
    const sh = $("#sheet");
    S.bf = S.bf || { ...(BODY() || { sex: "m", age: "", h: "", w: "", goal: "bulk" }) };
    sh.classList.add("full");
    sh.style.setProperty("--c", "var(--legs)");
    sh.innerHTML = `<div class="grab" style="margin-top:8px"></div><div class="sheet-h" style="padding-top:2px"><button class="linkb g-back" data-act="bfback" style="--c:var(--pull)"><svg class="i" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>Settings</button></div>
    <h2 class="g-title">Body and goal</h2><p class="g-lead">Your daily calories and protein come from these. Update your weight now and then: the targets follow.</p>
    <div class="bfwrap">${bodyForm(S.bf, "bf")}</div><div class="pe-foot"><button class="btn" data-act="bfsave" ${bodyOK(S.bf) ? "" : "disabled"}>Save</button></div>`;
    if (!sh.classList.contains("show")) showSheet();
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("#sheet [data-bf]");
    if (b && S.bf) bfAct("bf-" + b.dataset.bf, b);
  });
  document.addEventListener("input", (e) => {
    const k = e.target.dataset && e.target.dataset.bff;
    if (!k || !S.bf) return;
    S.bf[k] = e.target.value.replace(",", ".");
    const pv = $("#bf-pv");
    if (pv) pv.innerHTML = bodyPreview(S.bf);
    const sv = $("#sheet [data-act=bfsave]");
    if (sv) sv.disabled = !bodyOK(S.bf);
  });
  function bfAct(a, b) {
    if (a === "bodyedit") {
      S.bf = null;
      return openBody();
    }
    if (a === "bfback") {
      S.bf = null;
      return openSheet();
    }
    if (a === "bf-sex" || a === "bf-goal") {
      S.bf[a.slice(3)] = b.dataset.v;
      return openBody();
    }
    if (a === "bfsave") {
      if (!bodyOK(S.bf)) return;
      setPath("body", bodyClean(S.bf));
      S.bf = null;
      openSheet();
      render(false);
      toast("Targets updated");
    }
  }

  /* ---------- online backups ----------
   The account holds a full snapshot of everything: one a day (kept 2 weeks, then one a week for 2 months), plus a
   "most recent" one that follows you through the day, a couple of minutes after you change something.
   A small index lists them with how much each day held, so the app can tell without opening them whether a backup
   holds something this phone no longer has. A backup that does is kept (never pruned, never overwritten) until you decide. */
  function dayItems(v) {
    if (!v || typeof v !== "object") return 0;
    let n = 0;
    for (const k in v.ex || {}) if (Array.isArray(v.ex[k])) n += v.ex[k].filter(setHas).length;
    if (v.sleep && v.sleep.bed && v.sleep.wake) n++;
    if (v.bw != null) n++;
    n += ((v.food || {}).log || []).length;
    if (v.done) n++;
    return n;
  }
  function digest(docs) {
    const dc = {};
    let wk = 0,
      n = 0;
    for (const id in docs)
      if (/^d\d{4}-\d\d-\d\d$/.test(id)) {
        const c = dayItems(docs[id]);
        if (c) {
          dc[id.slice(1)] = c;
          n += c;
        }
        if (docs[id] && docs[id].done) wk++;
      }
    return { dc, days: Object.keys(dc).length, wk, n };
  }
  const curDigest = () => memo("bkdig", () => digest(S.docs));
  // days on which a backup holds more than the phone does now (days before today: today's own edits are yours to make)
  function bkMore(e, all) {
    const cur = curDigest().dc,
      t = today(),
      out = [];
    for (const d in (e && e.dc) || {}) if ((all || d < t) && e.dc[d] > (cur[d] || 0)) out.push(d);
    return out.sort();
  }
  const bkOn = () => !window.claude && !!(FB.user && fbMods && fbMods.auth.currentUser) && S.mode === "cloud";
  const bkRef = (id) => fbMods.F.doc(fbMods.db, "users", fbMods.auth.currentUser.uid, "backups", id);
  const bkErr = (e) => {
    FB.bk = e && e.code === "permission-denied" ? "rules" : navigator.onLine === false ? "offline" : "fail";
  };
  async function bkIndex(fresh) {
    const m = fbMods,
      u = m && m.auth.currentUser;
    if (!u) return null;
    if (BK.idx && BK.uid === u.uid && !fresh) return BK.idx;
    const s = await m.F.getDoc(bkRef("index")),
      d = s.exists() ? s.data() : null;
    let list = d && Array.isArray(d.list) ? d.list : null;
    if (!list) {
      // the first time (or the index was lost): build it from the backups themselves
      list = [];
      const all = await m.F.getDocs(m.F.collection(m.db, "users", u.uid, "backups"));
      for (const x of all.docs) {
        if (x.id === "index") continue;
        try {
          const v = x.data(),
            docs = await unpackDocs(v);
          if (docs) list.push({ id: x.id, t: v.t || 0, ...digest(cleanAll(docs)) });
        } catch (e) {}
      }
      if (list.length) await m.F.setDoc(bkRef("index"), { list });
    }
    BK.uid = u.uid;
    BK.idx = list.filter((e) => e && typeof e.id === "string" && typeof e.t === "number");
    BK.at = Date.now();
    if (FB.bk !== "big") FB.bk = "ok";
    return BK.idx;
  }
  // one a day for 14 days, then the newest of each week until 10 weeks; "most recent" and anything kept for you always stay
  function bkPrune(list) {
    const keep = [],
      wk = {},
      t = today();
    for (const e of [...list].sort((a, b) => b.t - a.t)) {
      if (e.id === "latest" || e.pin) {
        keep.push(e);
        continue;
      }
      if (!/^\d{4}-\d\d-\d\d$/.test(e.id)) continue;
      const age = diffD(e.id, t);
      if (age < 14) keep.push(e);
      else if (age < 70 && !wk[mondayOf(e.id)]) {
        wk[mondayOf(e.id)] = 1;
        keep.push(e);
      }
    }
    return keep;
  }
  async function bkWrite(id) {
    const m = fbMods,
      u = m && m.auth.currentUser;
    if (!u || !bkOn() || !nDays(S.docs)) return false;
    const list = await bkIndex(true);
    if (!list) return false; // always the account's own index: nothing another copy wrote is lost
    if ((list.find((e) => e.id === id) || {}).pin) return false; // holds something you haven't decided about: never written over
    const p = await packDocs(S.docs);
    if (p.z.length > 950000) {
      FB.bk = "big";
      return false;
    }
    const dg = digest(S.docs),
      t = Date.now(),
      e = { id, t, days: dg.days, wk: dg.wk, n: dg.n, dc: dg.dc };
    const next = bkPrune([e, ...list.filter((x) => x.id !== id)]),
      gone = list.filter((x) => x.id !== id && !next.some((y) => y.id === x.id));
    const b = m.F.writeBatch(m.db);
    b.set(bkRef(id), { t, days: dg.days, wk: dg.wk, ...p });
    for (const g of gone) b.delete(bkRef(g.id));
    b.set(bkRef("index"), { list: next });
    await b.commit();
    BK.idx = next;
    FB.bk = "ok";
    if (id === "latest") BK.latestAt = t;
    else lsSet("aub.cbk", u.uid + "|" + today());
    return true;
  }
  async function bkLoad(id) {
    const s = await fbMods.F.getDoc(bkRef(id));
    if (!s.exists()) throw new Error("gone");
    return cleanAll((await unpackDocs(s.data())) || {});
  }
  async function bkPin(id, on) {
    const list = BK.idx || [],
      e = list.find((x) => x.id === id);
    if (!e || !!e.pin === on) return;
    const next = list.map((x) => (x.id === id ? { ...x, pin: on ? 1 : 0 } : x));
    try {
      await fbMods.F.setDoc(bkRef("index"), { list: next });
      BK.idx = next;
    } catch (e) {}
  }
  const daysBefore = (docs, t) => {
    const o = {};
    for (const id in docs) if (/^d\d{4}-\d\d-\d\d$/.test(id) && id.slice(1) < t) o[id] = docs[id];
    return o;
  };
  // when the app opens (and again after a while away): does the newest backup hold anything this phone lost? then today's backup
  async function bkCheck() {
    if (!bkOn() || BK.busy) return;
    BK.busy = true;
    BK.chk = Date.now();
    try {
      const list = await bkIndex(true),
        t = today(),
        newest = [...list].sort((a, b) => b.t - a.t)[0];
      let offer = null;
      for (const e of [...list.filter((x) => x.pin), ...(newest && !newest.pin ? [newest] : [])]) {
        const ack = lsGet("aub.recC") === e.id + "@" + e.t;
        if (ack || !bkMore(e).length) {
          if (e.pin) await bkPin(e.id, false);
          continue;
        }
        const docs = daysBefore(await bkLoad(e.id), t),
          cnt = addCount(S.docs, docs);
        if (!cnt.total) {
          if (e.pin) await bkPin(e.id, false);
          continue;
        }
        if (!e.pin) await bkPin(e.id, true);
        offer = offer || { src: "online", e, docs, cnt };
      }
      if (!list.some((e) => e.id === t)) await bkWrite(t);
      if (offer && lsGet("aub.recL") !== t) dsOffer(offer);
    } catch (e) {
      bkErr(e);
    }
    BK.busy = false;
    dsRedraw();
  }
  // a change: the "most recent" backup follows two minutes later (at most every 10 minutes)
  function bkSoon() {
    try {
      if (!bkOn()) return;
      clearTimeout(BK.tm);
      BK.tm = setTimeout(
        () => {
          BK.tm = 0;
          bkLatest();
        },
        Math.max(120000, 600000 - (Date.now() - BK.latestAt)),
      );
    } catch (e) {}
  }
  async function bkLatest(now) {
    if (!bkOn()) return false;
    if (BK.busy) {
      if (!now) bkSoon();
      return false;
    }
    BK.busy = true;
    let ok = false;
    try {
      const list = await bkIndex(),
        cur = list.find((e) => e.id === "latest");
      // the phone holds less than the last backup on an older day: keep that backup as it is, and ask next time the app opens
      const id = cur && (cur.pin || bkMore(cur).length) ? (now ? today() : null) : "latest";
      if (id) ok = await bkWrite(id);
    } catch (e) {
      bkErr(e);
    }
    BK.busy = false;
    dsRedraw();
    return ok;
  }
  const FB_RULES = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function signedIn() { return request.auth != null; }
    function me() { return request.auth.uid; }
    match /users/{uid}/docs/{doc} { allow read, write: if signedIn() && me() == uid; }
    match /users/{uid}/backups/{b} { allow read, write: if signedIn() && me() == uid; }
    match /profiles/{uid} {
      allow get: if signedIn() && (me() == uid || exists(/databases/$(database)/documents/profiles/$(uid)/friends/$(me())));
      allow list: if false;
      allow create, update: if signedIn() && me() == uid && request.resource.data.name is string && request.resource.data.name.size() <= 40 && request.resource.data.keys().size() <= 20;
      allow delete: if signedIn() && me() == uid;
      match /friends/{fid} {
        allow get: if signedIn() && (me() == uid || me() == fid);
        allow list: if signedIn() && me() == uid;
        allow create, update, delete: if signedIn() && me() == uid && fid != uid;
      }
    }
    match /codes/{code} {
      allow get: if signedIn();
      allow list: if false;
      allow create: if signedIn() && request.resource.data.uid == me() && code.size() == 6;
      allow update: if signedIn() && resource.data.uid == me() && request.resource.data.uid == me();
      allow delete: if signedIn() && resource.data.uid == me();
    }
    match /requests/{rid} {
      allow get, delete: if signedIn() && (resource == null || resource.data.from == me() || resource.data.to == me());
      allow list: if signedIn() && (resource.data.to == me() || resource.data.from == me());
      allow create, update: if signedIn() && request.resource.data.from == me() && request.resource.data.to is string && request.resource.data.to != me() && rid == me() + "_" + request.resource.data.to;
    }
  }
}`;

  /* ---------- Settings → Your data: where it's saved, and every backup you can bring back ---------- */
  const IN_SAFARI =
    !window.claude && /iPhone|iPad|iPod/.test(navigator.userAgent) && navigator.standalone === false;
  const fmtWhen = (t) => {
    const d = new Date(t);
    return `${WDS3[d.getDay()]} ${d.getDate()} ${MNS[d.getMonth()]}, ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  };
  function whenLabel(t, low) {
    const d = ymd(new Date(t)),
      g = diffD(d, today()),
      w = g === 0 ? "Today" : g === 1 ? "Yesterday" : fShort(d);
    return `${low && g < 2 ? w.toLowerCase() : w}, ${hhmm(t)}`;
  }
  // the older copies kept on this phone, newest first
  async function dsPhone() {
    const out = [],
      keys = ((await idbKeys()) || []).sort().reverse();
    for (const k of keys.filter((k) => /^bk-/.test(k)))
      out.push({
        id: "l:" + k,
        t: parse(k.slice(3)).getTime(),
        title: `${fShort(k.slice(3))}, start of the day`,
        sub: "Daily copy",
        load: async () => JSON.parse((await idbGet(k)) || "{}"),
      });
    for (const k of keys.filter((k) => /^pre-/.test(k)))
      out.push({
        id: "l:" + k,
        t: +k.slice(4),
        title: whenLabel(+k.slice(4)),
        sub: "Before your account changed something",
        load: async () => JSON.parse((await idbGet(k)) || "{}").docs || {},
      });
    for (const [k, sub] of [
      ["safe-first", "Before your account was linked"],
      ["safe-last", "Before the last account update"],
    ]) {
      try {
        const o = JSON.parse((await idbGet(k)) || lsGet("aub." + k.replace("-", ".")) || "null");
        if (o && o.docs && nDays(o.docs))
          out.push({ id: "s:" + k, t: o.t, title: whenLabel(o.t), sub, load: async () => o.docs });
      } catch (e) {}
    }
    return out.sort((a, b) => b.t - a.t);
  }
  const DS = { phone: null, showPhone: false, open: null, x: null, rec: null, now: "" };
  const dayWords = (c) => (c.days ? "The whole day: " : "") + (addWords({ ...c, days: 0 }) || "workout done");
  function dsDiff(docs) {
    const out = [];
    for (const id in docs) {
      if (!/^d\d{4}-\d\d-\d\d$/.test(id)) continue;
      const c = addCount(S.docs, { [id]: docs[id] });
      if (c.total) out.push({ d: id.slice(1), c, on: true });
    }
    return out.sort((a, b) => (a.d < b.d ? 1 : -1));
  }
  const DZI = {
    phone:
      '<svg viewBox="0 0 24 24"><rect x="6.5" y="2.8" width="11" height="18.4" rx="2.6"/><path d="M10.6 18.2h2.8"/></svg>',
    cloud:
      '<svg viewBox="0 0 24 24"><path d="M7.4 18.6h9.9a3.9 3.9 0 0 0 .5-7.8 5.6 5.6 0 0 0-10.8-1.1 4.5 4.5 0 0 0 .4 8.9z"/></svg>',
    stack:
      '<svg viewBox="0 0 24 24"><path d="M12 3.5l8.5 4.3-8.5 4.3-8.5-4.3z"/><path d="M3.5 12l8.5 4.3 8.5-4.3"/><path d="M3.5 16.2l8.5 4.3 8.5-4.3"/></svg>',
    ok: '<svg viewBox="0 0 24 24"><path d="M5.5 12.5l4 4 9-9"/></svg>',
    warn: '<svg viewBox="0 0 24 24"><path d="M12 6.5v7M12 17.5v.2"/></svg>',
    off: '<svg viewBox="0 0 24 24"><path d="M7 12h10"/></svg>',
    chev: '<svg class="i" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M12 19V7M6.5 12.5L12 7l5.5 5.5"/></svg>',
  };
  // what the screen says about each copy: ok, warn (needs you), off (not set up), busy
  function dsState() {
    const n = curDigest().days;
    const acc = window.claude
      ? "claude"
      : !fbOK()
        ? "none"
        : !(FB.user && fbMods)
          ? "out"
          : S.mode !== "cloud"
            ? "away"
            : dirty.size || inflight.size
              ? "sending"
              : "ok";
    const live = acc === "ok" || acc === "sending";
    const bk = !live
      ? "off"
      : FB.bk === "rules"
        ? "rules"
        : FB.bk === "big"
          ? "big"
          : FB.bk === "fail" || FB.bk === "offline"
            ? "fail"
            : BK.idx
              ? "ok"
              : "load";
    const list = live && BK.idx ? [...BK.idx].sort((a, b) => b.t - a.t) : [];
    return { n, acc, live, bk, list, last: list[0] ? list[0].t : 0 };
  }
  // the Settings row
  function dataLine() {
    const st = dsState();
    if (st.acc === "claude") return `${st.n} days, saved in your Claude account`;
    if (st.bk === "ok" && st.last) return `${st.n} days · backed up online ${whenLabel(st.last, true)}`;
    if (st.live) return `${st.n} days on this phone and in your account`;
    return `${st.n} days on this phone · not backed up online yet`;
  }
  function dsRow(x, live) {
    const on = DS.open === x.id,
      more = live && x.e ? bkMore(x.e, true).length : 0;
    const tag = more
      ? `<span class="dz-tag warn">More on ${more} day${more > 1 ? "s" : ""}</span>`
      : x.tag
        ? `<span class="dz-tag">${x.tag}</span>`
        : "";
    return `<div class="dz-item${on ? " on" : ""}${x.week ? " wk" : ""}"><button class="dz-r" data-act="dsopen" data-v="${escH(x.id)}" aria-expanded="${on}"><span class="dz-dot"></span>
    <span class="dz-rt"><b>${escH(x.title)}</b><small>${escH(x.sub)}</small></span>${tag}${DZI.chev}</button>${on ? dsPanel(x) : ""}</div>`;
  }
  function dsPanel(x) {
    const X = DS.x && DS.x.id === x.id ? DS.x : null;
    let h;
    if (!X || X.st === "load")
      h = `<p class="dz-wait"><span class="dz-spin"></span>Comparing with your phone…</p>`;
    else if (X.st === "err")
      h = `<p class="dz-msg">This backup couldn't be opened. Check your connection and try again.</p>`;
    else if (X.st === "done")
      h = `<p class="dz-same">${DZI.ok}<span>Brought back: <b>${escH(addWords(X.got))}</b>. Everything else stayed as it was.</span></p>`;
    else if (!X.days.length)
      h = `<p class="dz-same">${DZI.ok}<span>Your phone already has everything in this backup.</span></p>`;
    else {
      const sel = X.days.filter((q) => q.on),
        shown = X.all ? X.days : X.days.slice(0, 6);
      h = `<p class="dz-msg">This backup has things your phone doesn't. Choose what to bring back:</p>
      <div class="dz-days">${shown.map((q) => `<button class="dz-day${q.on ? " on" : ""}" data-act="dsday" data-v="${q.d}" aria-pressed="${q.on}"><span class="dz-cb">${DZI.ok}</span><b>${fShort(q.d)}</b><small>${escH(dayWords(q.c))}</small></button>`).join("")}
      ${X.days.length > shown.length ? `<button class="linkb dz-all" data-act="dsall">Show all ${X.days.length} days</button>` : ""}</div>
      <div class="ds-btns"><button class="btn ghost" data-act="dsopen" data-v="${escH(x.id)}">Cancel</button><button class="btn" data-act="dsgo" style="--c:var(--good)" ${sel.length ? "" : "disabled"}>${sel.length ? `Bring back ${sel.length} day${sel.length > 1 ? "s" : ""}` : "Choose a day"}</button></div>
      <p class="dz-foot">Only adds what's missing. Nothing on your phone is changed or removed.</p>`;
    }
    return `<div class="dz-x">${h}</div>`;
  }
  function dsSources(st) {
    const today_ = today();
    const online = st.list.map((e) => ({
      id: "c:" + e.id,
      e,
      t: e.t,
      title: whenLabel(e.t),
      sub: `${e.days} day${e.days === 1 ? "" : "s"} · ${e.wk} workout${e.wk === 1 ? "" : "s"}`,
      tag: e.id === "latest" ? "Most recent" : diffD(e.id, today_) >= 14 ? "Weekly" : "",
      week: e.id !== "latest" && diffD(e.id, today_) >= 14,
      load: () => bkLoad(e.id),
    }));
    return online.concat(DS.phone || []);
  }
  function openData(keep) {
    const sh = $("#sheet"),
      y = keep ? sh.scrollTop : 0,
      st = dsState(),
      R = DS.rec;
    sh.classList.add("full");
    sh.style.setProperty("--c", "var(--good)");
    const node = (k, ic, title, sub, kc) =>
      `<div class="dz-n ${k}" style="--k:${kc}"><span class="dz-i">${DZI[ic]}<span class="dz-b">${DZI[k === "ok" || k === "busy" ? "ok" : k === "warn" ? "warn" : "off"]}</span></span><b>${title}</b><small>${sub}</small></div>`;
    const accSub = {
      claude: "Claude account",
      none: "Not set up",
      out: "No account",
      away: "Offline",
      sending: "Sending…",
      ok: "Up to date",
    }[st.acc];
    const bkSub = {
      off: "Off",
      rules: "Needs a rule",
      big: "Too big",
      fail: "Can't reach",
      load: "Checking…",
      ok: st.list.length ? `${st.list.length} saved` : "First one soon",
    }[st.bk];
    const say =
      st.acc === "claude"
        ? "This page saves to your Claude account. It's separate from the app on your home screen."
        : !st.live && (st.acc === "out" || st.acc === "none")
          ? "Right now your data is only on this phone. With a free account, everything is also copied online and backed up every day."
          : st.acc === "away"
            ? "Your account can't be reached right now. Everything is safe on this phone and will be sent when you're back online."
            : st.bk === "rules"
              ? "Your changes reach your account, but daily backups can't be saved yet: Firebase needs one more rule."
              : "Your phone keeps the main copy. Every change reaches your account within seconds, and a full backup is saved online every day. If something ever goes missing, open a backup below to bring it back.";
    const L = dsSources(st);
    const online = L.filter((x) => x.id[0] === "c"),
      phone = L.filter((x) => x.id[0] !== "c");
    sh.innerHTML = `<div class="grab" style="margin-top:8px"></div><div class="sheet-h" style="padding-top:2px"><button class="linkb g-back" data-act="dsback" style="--c:var(--pull)"><svg class="i" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>Settings</button></div>
    <h2 class="g-title">Your data</h2>
    ${
      R
        ? `<section class="ds-rec"><b>Some of your data may be missing</b><p>${R.src === "online" ? `Your online backup from ${escH(whenLabel(R.e.t, true))}` : "An older copy on this phone"} has things this phone doesn't:</p>
      <ul class="dz-lost">${(R.list = R.list || dsDiff(R.docs))
        .slice(0, 4)
        .map((q) => `<li><b>${fShort(q.d)}</b><small>${escH(dayWords(q.c))}</small></li>`)
        .join(
          "",
        )}${R.list.length > 4 ? `<li class="more">and ${R.list.length - 4} more day${R.list.length > 5 ? "s" : ""}</li>` : ""}</ul>
      <div class="ds-btns"><button class="btn ghost" data-act="dsrecno">Keep as is</button><button class="btn" data-act="dsrecyes" style="--c:var(--good)">Bring it back</button></div>
      <button class="linkb ds-later" data-act="dsreclater">Decide later</button></section>`
        : ""
    }
    <section class="dz-flow${st.acc === "sending" ? " busy" : ""}">
      ${node("ok", "phone", "This phone", `${st.n} day${st.n === 1 ? "" : "s"}`, "var(--pull)")}
      <i class="dz-l${st.live ? " on" : ""}"></i>
      ${node(st.acc === "ok" || st.acc === "claude" ? "ok" : st.acc === "sending" ? "busy" : st.acc === "away" ? "warn" : "off", "cloud", "Your account", accSub, "var(--core)")}
      <i class="dz-l${st.bk === "ok" ? " on" : ""}"></i>
      ${node(st.bk === "ok" ? "ok" : st.bk === "load" ? "busy" : st.bk === "off" ? "off" : "warn", "stack", "Backups", bkSub, "var(--good)")}
    </section>
    <p class="dz-say">${say}</p>
    ${IN_SAFARI ? `<p class="dz-say warn">You're in Safari: it keeps its own data, separate from the app on your home screen. Open the app from your home screen.</p>` : ""}
    ${!st.live && (st.acc === "out" || st.acc === "none") && fbOK() ? `<button class="btn dz-cta" data-act="account" style="--c:var(--core)">Create an account or sign in</button>` : ""}
    ${
      st.bk === "rules"
        ? `<section class="dz-fix"><b>Turn on online backups</b><ol><li>Tap <b>Copy the rules</b>.</li><li>In the Firebase console, open <b>Firestore Database → Rules</b>, select everything, paste, then tap <b>Publish</b>.</li><li>Come back and tap <b>Check again</b>.</li></ol>
      <div class="ds-btns"><button class="btn ghost" data-act="bkrules">Copy the rules</button><button class="btn" data-act="bkretry" style="--c:var(--good)">Check again</button></div></section>`
        : ""
    }
    ${st.bk === "fail" ? `<section class="dz-fix"><b>Backups couldn't be reached</b><p>Your data is safe on this phone and in your account. The backups load again when the connection is back.</p><div class="ds-btns one"><button class="btn ghost" data-act="bkretry">Try again</button></div></section>` : ""}
    ${st.bk === "big" ? `<p class="dz-say warn">Your data is too big for one online backup. Every day is still copied to your account.</p>` : ""}
    ${
      st.live && st.bk !== "rules"
        ? `<div class="dz-h"><span><b>Online backups</b><small>One a day for 2 weeks, then one a week for 2 months</small></span>
      ${st.bk === "ok" ? `<button class="dz-now${DS.now ? " " + DS.now : ""}" data-act="bknow" ${DS.now === "busy" ? "disabled" : ""}>${DS.now === "done" ? DZI.ok + "Backed up" : DS.now === "busy" ? `<span class="dz-spin"></span>Saving` : DZI.back + "Back up now"}</button>` : ""}</div>
      <div class="dz-tl">${st.bk === "load" ? `<p class="dz-wait"><span class="dz-spin"></span>Loading your backups…</p>` : online.length ? online.map((x) => dsRow(x, true)).join("") : st.bk === "ok" ? `<p class="dz-wait">The first backup is being made. It shows up here in a moment.</p>` : ""}</div>`
        : ""
    }
    <button class="dz-more${DS.showPhone ? " on" : ""}" data-act="dsphone" aria-expanded="${DS.showPhone}"><span><b>Copies on this phone</b><small>${!DS.phone ? "…" : phone.length ? `${phone.length} kept` : "None yet"} · kept even without an account</small></span>${DZI.chev}</button>
    ${DS.showPhone ? `<div class="dz-tl ph">${phone.length ? phone.map((x) => dsRow(x, false)).join("") : `<p class="dz-wait">No copies yet. The first one is made tomorrow.</p>`}</div>` : ""}
    ${(() => {
      let L = [];
      try {
        L = JSON.parse(lsGet("aub.fixlog") || "[]");
      } catch (e) {}
      if (!Array.isArray(L) || !L.length) return "";
      return `<div class="dz-h"><span><b>Automatic repairs</b><small>When this phone's main copy missed something, the second copy put it back</small></span></div>
      <div class="dz-tl ph">${L.map((x) => `<div class="dz-item"><div class="dz-r"><span class="dz-dot"></span><span class="dz-rt"><b>${escH(whenLabel(x.t))}</b><small>${escH(x.w)}${x.d && x.d.length ? " · " + x.d.map(fShort).join(", ") : ""}</small></span></div></div>`).join("")}</div>`;
    })()}
    ${(() => {
      let n = 0,
        main = 0;
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i),
            v = localStorage.getItem(k) || "";
          n += k.length + v.length;
          if (k === LS) main = v.length;
        }
      } catch (e) {}
      const kb = (x) => (x > 1e6 ? (x / 1e6).toFixed(1) + " MB" : Math.round(x / 1000) + " KB");
      return `<p class="dz-store${SAVEFAIL ? " warn" : ""}">${SAVEFAIL ? "This phone's main copy couldn't be saved just now. The second copy has everything. " : ""}Storage used on this phone: ${kb(n * 2)} (your data ${kb(main * 2)}) of about 5 MB.</p>`;
    })()}
    <button class="linkb dz-txt" data-act="backup">Copy everything as text</button>`;
    sh.scrollTop = y;
    if (!sh.classList.contains("show")) showSheet();
  }
  const dsShown = () => !!$("#sheet.show .dz-flow");
  function dsRedraw() {
    try {
      if (dsShown()) openData(true);
    } catch (e) {}
  }
  async function dsApply(docs, why) {
    const inc = cleanAll(JSON.parse(JSON.stringify(docs || {}))),
      c = addCount(S.docs, inc);
    if (!c.total) return c;
    await idbSnap(why);
    for (const id in inc) {
      if (!/^d\d{4}-\d\d-\d\d$/.test(id)) continue;
      const m = addMerge(id, S.docs[id], inc[id]);
      if (stableStr(m) !== stableStr(S.docs[id])) {
        S.docs[id] = m;
        touch(id);
      }
    }
    dataChanged();
    saveNow();
    applySettings();
    render(false);
    return c;
  }
  // all the older copies on this phone, merged: what would they bring back?
  async function recoverable() {
    const all = {},
      srcs = await dsPhone();
    for (const x of srcs.reverse()) {
      try {
        const d = cleanAll(await x.load());
        for (const id in d) if (/^d\d{4}-\d\d-\d\d$/.test(id)) all[id] = addMerge(id, all[id], d[id]);
      } catch (e) {}
    }
    return { docs: all, cnt: addCount(S.docs, all) };
  }
  // show the "may be missing" question as soon as nothing else is on screen
  function dsOffer(rec) {
    const go = () => {
      if (dsShown()) {
        DS.rec = rec;
        return openData(true);
      }
      if ($("#sheet").classList.contains("show") || $("#ob") || $("#tour") || $("#crop") || $(".lv-up"))
        return setTimeout(go, 3000);
      DS.rec = rec;
      dsOpen();
    };
    go();
  }
  function dsOpen() {
    Object.assign(DS, { open: null, x: null, now: "" });
    openData();
    dsPhone().then((l) => {
      DS.phone = l;
      dsRedraw();
    });
    if (bkOn() && (!BK.idx || Date.now() - BK.at > 60000 || FB.bk !== "ok"))
      bkIndex(true).then(dsRedraw, (e) => {
        bkErr(e);
        dsRedraw();
      });
  }
  async function dsAct(a, b) {
    if (a === "datasafe") return dsOpen();
    if (a === "dsback") {
      DS.rec = null;
      return openSheet();
    }
    if (a === "dsphone") {
      DS.showPhone = !DS.showPhone;
      return openData(true);
    }
    if (a === "dsall") {
      if (DS.x) DS.x.all = true;
      return openData(true);
    }
    if (a === "dsopen") {
      const id = b.dataset.v;
      if (DS.open === id) {
        DS.open = null;
        DS.x = null;
        return openData(true);
      }
      const x = dsSources(dsState()).find((q) => q.id === id);
      if (!x) return;
      DS.open = id;
      DS.x = { id, st: "load" };
      openData(true);
      try {
        const docs = cleanAll(await x.load());
        if (DS.open !== id) return;
        DS.x = { id, st: "ready", docs, days: dsDiff(docs) };
      } catch (e) {
        if (DS.open === id) DS.x = { id, st: "err" };
      }
      return openData(true);
    }
    if (a === "dsday") {
      const q = DS.x && DS.x.days && DS.x.days.find((q) => q.d === b.dataset.v);
      if (q) q.on = !q.on;
      return openData(true);
    }
    if (a === "dsgo") {
      const X = DS.x;
      if (!X || !X.days) return;
      const pick = {};
      for (const q of X.days) if (q.on) pick["d" + q.d] = X.docs["d" + q.d];
      const got = await dsApply(pick, "restore " + X.id);
      DS.x = { id: X.id, st: "done", got };
      if (X.id.startsWith("c:") && !bkMore((BK.idx || []).find((e) => "c:" + e.id === X.id) || {}).length)
        await bkPin(X.id.slice(2), false);
      openData(true);
      toast(got.total ? `Brought back: ${addWords(got)}` : "Nothing was missing");
      return setTimeout(() => bkLatest(), 4000);
    }
    if (a === "bknow") {
      DS.now = "busy";
      openData(true);
      const ok = await bkLatest(true);
      DS.now = ok ? "done" : "";
      dsRedraw();
      if (!ok)
        toast(
          FB.bk === "rules"
            ? "Online backups need one more Firebase rule"
            : "The backup couldn't be saved. Try again in a moment.",
        );
      else
        setTimeout(() => {
          if (DS.now === "done") {
            DS.now = "";
            dsRedraw();
          }
        }, 4000);
      return;
    }
    if (a === "bkrules") {
      try {
        navigator.clipboard.writeText(FB_RULES).then(
          () => toast("Rules copied. Paste them in Firebase."),
          () => toast("Copy isn't allowed here"),
        );
      } catch (e) {
        toast("Copy isn't allowed here");
      }
      return;
    }
    if (a === "bkretry") {
      FB.bk = undefined;
      BK.idx = null;
      openData(true);
      await bkCheck();
      return dsRedraw();
    }
    if (a === "dsreclater") {
      lsSet("aub.recL", today());
      DS.rec = null;
      return openData(true);
    }
    if (a === "dsrecno") {
      const R = DS.rec;
      DS.rec = null;
      if (R && R.src === "online") {
        lsSet("aub.recC", R.e.id + "@" + R.e.t);
        await bkPin(R.e.id, false);
      } else lsSet("aub.rec1", "kept");
      toast("Kept as it is");
      return openData(true);
    }
    if (a === "dsrecyes") {
      const R = DS.rec;
      if (!R) return;
      DS.rec = null;
      const c = await dsApply(R.docs, R.src === "online" ? "restore c:" + R.e.id : "recover");
      if (R.src === "online") await bkPin(R.e.id, false);
      else lsSet("aub.rec1", "done");
      openData(true);
      toast(c.total ? `Brought back: ${addWords(c)}` : "Nothing was missing");
      return setTimeout(() => bkLatest(), 4000);
    }
  }
  // once, after an update: if older copies on the phone hold sets that are missing now, offer to bring them back
  setTimeout(async () => {
    if (lsGet("aub.rec1") || lsGet("aub.recL") === today() || !nDays(S.docs)) return;
    try {
      const r = await recoverable();
      if (!r.cnt.total) {
        lsSet("aub.rec1", "none");
        return;
      }
      dsOffer({ src: "phone", docs: r.docs, cnt: r.cnt });
    } catch (e) {}
  }, 4000);

  /* ================= holds: plank, side plank, suitcase hold (and timed stretches) =================
   A hold is timed, not counted. Each set has its own little timer: start it, hold as long as you can, tap to stop.
   The time is saved with the set ({ t } or, per side, { t, t2 }), the next target comes from your last session,
   and beating your best is a record like any other. Stretches use the same timer with a fixed 30 s. */
  const HOLD = {
    plk: { base: 30, max: 240 },
    spl: { base: 30, max: 150 },
    sch: { base: 30, max: 120 },
    lst: { fixed: 30 },
    hfs: { fixed: 30 },
    cst: { fixed: 30 },
    chp: { fixed: 30 },
  };
  const holdOf = (ex) => (ex && ex.chk && HOLD[ex.id] ? HOLD[ex.id] : null);
  const holdSides = (ex) => (ex.per === "/side" ? 2 : 1);
  const holdScore = (st, sides) =>
    !st ? 0 : sides === 2 ? (st.t != null && st.t2 != null ? Math.min(st.t, st.t2) : 0) : st.t || 0;
  const fmtS = (sec) =>
    sec >= 60
      ? `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, "0")}`
      : `${Math.round(sec)} s`;
  const fmtClock = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
  // your last session and your best ever on a hold, before day d
  function holdHist(id, d, sides) {
    return memo("hh|" + id + "|" + d + "|" + sides, () => {
      const all = [];
      let best = 0;
      for (const x of Object.values(S.docs)) {
        if (!x || !x.date || x.date >= d || !x.ex) continue;
        const sc = [],
          qs = [];
        for (const k in x.ex)
          if (k.split("@")[0] === id)
            for (const q of x.ex[k] || []) {
              const v = holdScore(q, sides);
              if (v > 0) {
                sc.push(v);
                qs.push(q);
              }
            }
        if (!sc.length) continue;
        best = Math.max(best, ...sc);
        all.push({ date: x.date, sets: sc, f: feelOf(x, qs) });
      }
      all.sort((a, b) => (a.date < b.date ? -1 : 1));
      return {
        last:
          feelMark(all)
            .filter((h) => !h.skip)
            .pop() || null,
        best,
      };
    });
  }
  // today's target: a little more than your best last time (the same in easy weeks); fixed for stretches
  function holdTarget(d, ex) {
    const h = holdOf(ex);
    if (!h) return 0;
    if (h.fixed) return h.fixed;
    const H = holdHist(ex.id, d, holdSides(ex));
    if (!H.last) return beginner() ? 20 : h.base;
    const lb = Math.max(...H.last.sets),
      easy = ["deload", "re", "pre"].includes(phase(d).key);
    return Math.min(h.max, Math.max(10, easy ? lb : lb + (lb < 60 ? 5 : 10)));
  }
  let HT = null,
    HTI = 0;
  const htId = (k, j, sd) => `ht-${k.replace(/[^\w-]/g, "_")}-${j}-${sd}`;
  function holdRow(d, ex, k, j, st, tg, nx, n) {
    const sides = holdSides(ex),
      lab = ["Left", "Right"];
    const pill = (sd) => {
      const v = st[sd ? "t2" : "t"],
        run = HT && HT.d === d && HT.k === k && HT.j === j && HT.s === sd,
        id = htId(k, j, sd);
      if (run && HT.cd)
        return `<button class="ht cd" id="${id}" data-act="hstop" data-v="${k}" data-i="${j}" data-s="${sd}" aria-label="${lab[sd]} side starts soon. Tap to start now"><span class="ht-ic">${lab[sd][0]}</span><span class="ht-t"><b class="num">${Math.max(1, Math.ceil((HT.cd - Date.now()) / 1000))}</b><small>${lab[sd]} side next</small></span></button>`;
      if (run) {
        const sec = (Date.now() - HT.t0) / 1000;
        return `<button class="ht run${sec >= HT.tg ? " hit" : ""}" id="${id}" data-act="hstop" data-v="${k}" data-i="${j}" data-s="${sd}" style="--p:${Math.min(1, sec / HT.tg)}" aria-label="Holding. Tap to stop"><span class="ht-ic"><i></i></span><span class="ht-t"><b class="num">${fmtClock(sec)}</b><small>${sec >= HT.tg ? "Target! Keep going" : `Goal ${fmtS(HT.tg)}${sides === 2 ? " · " + lab[sd] : ""} · tap to stop`}</small></span></button>`;
      }
      if (v != null) {
        const diff = Math.round(v - tg),
          ed = S.holdEdit === `${k}|${j}|${sd}`;
        return `<button class="ht done${ed ? " ed" : ""}" data-act="hed" data-v="${k}" data-i="${j}" data-s="${sd}" aria-label="${sides === 2 ? lab[sd] + ": " : ""}${fmtS(v)}. Tap to change"><span class="ht-ic">${sides === 2 ? lab[sd][0] : IC.check}</span><span class="ht-t"><b class="num">${fmtS(v)}</b><small class="${diff >= 0 ? "up" : ""}">${HOLD[ex.id].fixed ? (sides === 2 ? lab[sd] : "Done") : diff >= 0 ? `+${diff} s on goal` : `${-diff} s short`}</small></span></button>`;
      }
      return `<button class="ht idle" data-act="hstart" data-v="${k}" data-i="${j}" data-s="${sd}" aria-label="Start the ${sides === 2 ? lab[sd].toLowerCase() + " side " : ""}timer"><span class="ht-ic"><svg viewBox="0 0 10 10"><path d="M2.6 1.4v7.2l6-3.6z"/></svg></span><span class="ht-t"><b>${sides === 2 ? lab[sd] : "Start"}</b><small>Goal ${fmtS(tg)}</small></span></button>`;
    };
    const ed = S.holdEdit && S.holdEdit.startsWith(k + "|" + j + "|") ? +S.holdEdit.split("|")[2] : -1;
    return `<div class="set hset ${st.ok ? "ok" : ""} ${st.pr ? "pr" : ""} ${j >= n - nx ? "xset" : ""}" data-ex="${k}" data-i="${j}"><span class="sn">${st.pr ? "PR" : j + 1}</span>
    <div class="hts${sides === 2 ? " two" : ""}">${Array.from({ length: sides }, (_, sd) => pill(sd)).join("")}</div>
    <button class="chk" data-act="chk" aria-label="Set ${j + 1} done" aria-pressed="${!!st.ok}">${IC.check}</button></div>
    ${
      ed >= 0
        ? `<div class="ht-ed"><label>${sides === 2 ? ["Left", "Right"][ed] + " side" : "Time"}<input class="in" inputmode="numeric" data-hed="${k}|${j}|${ed}" value="${st[ed ? "t2" : "t"] ?? ""}" aria-label="Seconds"><span>s</span></label>
      <button class="linkb" data-act="hagain" data-v="${k}" data-i="${j}" data-s="${ed}">Time it again</button><button class="linkb" data-act="hedone">Done</button></div>`
        : ""
    }`;
  }
  function holdFoot(d, ex) {
    const h = holdOf(ex),
      H = holdHist(ex.id, d, holdSides(ex)),
      tg = holdTarget(d, ex),
      per = holdSides(ex) === 2 ? " per side" : "";
    if (h.fixed)
      return `<span class="hint">Tap a set to time it: ${fmtS(h.fixed)}${per}, relaxed and breathing slowly.</span>`;
    if (!H.last)
      return `<span>First time: start the timer and hold as long as you can with good form${per}. Aim for about ${fmtS(tg)}.</span>`;
    const lb = Math.max(...H.last.sets),
      easy = ["deload", "re", "pre"].includes(phase(d).key);
    return `<span>Last (${fDM(H.last.date)}): <span class="num">${H.last.sets.map(fmtS).join(", ")}</span>${H.best > lb ? ` · record ${fmtS(H.best)}` : ""}</span>
    <span class="hint">${easy ? `Easy week: hold ${fmtS(tg)}${per}, the same as last time` : `Goal ${fmtS(tg)}${per}: ${tg - lb} s more than your best last time. Keep going past it if you can.`}</span>`;
  }
  // the live timer: only the running pill is repainted
  function htLoop() {
    clearInterval(HTI);
    if (HT) {
      HTI = setInterval(htPaint, 200);
      htPaint();
    }
  }
  function htPaint() {
    if (!HT) return clearInterval(HTI);
    const el = document.getElementById(htId(HT.k, HT.j, HT.s)),
      now = Date.now();
    if (HT.cd) {
      if (now >= HT.cd) {
        HT.cd = 0;
        HT.t0 = now;
        SND.tick();
        if (el) replaceCard(HT.k) || refreshToday();
      } else if (el) el.querySelector("b").textContent = Math.ceil((HT.cd - now) / 1000);
      return;
    }
    if (!el) return;
    const sec = (now - HT.t0) / 1000;
    el.querySelector("b").textContent = fmtClock(sec);
    el.style.setProperty("--p", Math.min(1, sec / HT.tg));
    const sm = el.querySelector("small");
    if (!HT.hit && sec >= HT.tg) {
      HT.hit = true;
      el.classList.add("hit");
      SND.tick();
      try {
        navigator.vibrate && navigator.vibrate(40);
      } catch (e) {}
      if (sm) sm.textContent = "Target! Keep going";
    }
    if (HT.best && !HT.rec && sec > HT.best && sec >= HT.tg) {
      HT.rec = true;
      el.classList.add("rec");
      if (sm) sm.textContent = "New best! Keep going";
    }
  }
  function hStart(k, j, sd) {
    const d = S.sel,
      ex = slotEx(d, +k.split("@")[1]);
    if (!holdOf(ex)) return;
    if (HT && !(HT.k === k && HT.j === j && HT.s === sd)) hStop(true); // one hold at a time
    endTimer(); // no rest countdown over a hold
    unlockAudio();
    const doc = ensureDay(d);
    liveTick(doc, d);
    touch("d" + d);
    HT = {
      d,
      k,
      j,
      s: sd,
      t0: Date.now(),
      tg: holdTarget(d, ex),
      best: holdOf(ex).fixed ? 0 : holdHist(ex.id, d, holdSides(ex)).best,
    };
    S.holdEdit = null;
    SND.tick();
    replaceCard(k) || refreshToday();
    htLoop();
  }

  function hStop(quiet) {
    if (!HT) {
      return;
    }
    const H = HT;
    const d = H.d;
    const ex = slotEx(d, +H.k.split("@")[1]);
    const sides = holdSides(ex);
    if (H.cd) {
      H.cd = 0;
      H.t0 = Date.now();
      SND.tick();
      if (!replaceCard(H.k)) {
        refreshToday();
      }
      return;
    }
    const sec = Math.round((Date.now() - H.t0) / 1e3);
    HT = null;
    clearInterval(HTI);
    if (sec < 2) {
      if (!quiet) {
        toast("Too short to save. Tap Start to try again");
      }
      if (!replaceCard(H.k)) {
        refreshToday();
      }
      return;
    }
    const doc = ensureDay(d);
    const arr = doc.ex[H.k] || (doc.ex[H.k] = []);
    for (; arr.length <= H.j;) arr.push(null);
    const st = arr[H.j] || (arr[H.j] = {});
    st[H.s ? "t2" : "t"] = sec;
    if (!(sides === 1 || (st.t != null && st.t2 != null))) {
      touch("d" + d);
      if (!quiet) {
        HT = {
          ...H,
          s: H.s ? 0 : 1,
          cd: Date.now() + 5e3,
          hit: false,
          rec: false,
          t0: 0,
        };
        SND.tick();
      }
      if (!replaceCard(H.k)) {
        refreshToday();
      }
      if (HT) {
        htLoop();
      }
      return;
    }
    const sc = holdScore(st, sides);
    const prev = H.best;
    const others = arr.filter((x, i) => x && i !== H.j).map((x) => holdScore(x, sides));
    if (!holdOf(ex).fixed && prev > 0 && sc > prev && sc > Math.max(0, ...others)) {
      st.pr = true;
      setTimeout(() => {
        SND.pr();
        toast(`New record: ${ex.n.toLowerCase()} for ${fmtS(sc)}`);
      }, 350);
      funRecord(null);
      trackBoom(null, `Record \xB7 ${ex.n.split(" (")[0]} \xB7 ${fmtS(sc)}`, TYPES[wkOf(d).type]);
    }
    if (st.ok) {
      touch("d" + d);
      if (!replaceCard(H.k)) {
        refreshToday();
      }
      return;
    }
    if (!replaceCard(H.k)) {
      refreshToday();
    }
    const btn = view.querySelector(`.ex[data-card="${H.k}"] .set[data-i="${H.j}"] .chk`);
    if (btn && S.sel === d) {
      toggleSet(btn);
    } else {
      st.ok = true;
      touch("d" + d);
      refreshToday();
    }
  }
  function hAct(a, b) {
    const k = b && b.dataset.v,
      j = b ? +b.dataset.i : 0,
      sd = b ? +b.dataset.s : 0;
    if (a === "hstart") return hStart(k, j, sd);
    if (a === "hstop") return hStop();
    if (a === "hed") {
      S.holdEdit = S.holdEdit === `${k}|${j}|${sd}` ? null : `${k}|${j}|${sd}`;
      replaceCard(k) || refreshToday();
      setTimeout(() => {
        const i = document.querySelector(`[data-hed="${k}|${j}|${sd}"]`);
        if (i) i.focus();
      }, 60);
      return;
    }
    if (a === "hagain") {
      S.holdEdit = null;
      return hStart(k, j, sd);
    }
    if (a === "hedone") {
      const kk = (S.holdEdit || "").split("|")[0];
      S.holdEdit = null;
      return replaceCard(kk) || refreshToday();
    }
  }
  // typing a time by hand
  document.addEventListener("change", (e) => {
    const el = e.target;
    if (!el || !el.dataset || !el.dataset.hed) return;
    const [k, j, sd] = el.dataset.hed.split("|"),
      d = S.sel,
      doc = ensureDay(d),
      arr = doc.ex[k] || (doc.ex[k] = []),
      ex = slotEx(d, +k.split("@")[1]);
    while (arr.length <= +j) arr.push(null);
    const st = arr[+j] || (arr[+j] = {}),
      v = num(el.value);
    if (v == null || v <= 0) delete st[+sd ? "t2" : "t"];
    else st[+sd ? "t2" : "t"] = Math.min(3600, Math.round(v));
    if (!st.ok && (holdSides(ex) === 1 ? st.t != null : st.t != null && st.t2 != null)) st.ok = true;
    touch("d" + d);
    refreshToday();
  });

  /* ================= settings ================= */
  const DEFSET = {
    theme: "auto",
    palette: "classic",
    custom: "#FF6A2B",
    motion: "system",
    style: "track",
    bg: "soft",
    bgc: "mix",
    coach: "on",
    snd: {
      on: true,
      timer: true,
      tone: "chime",
      count: true,
      tick: true,
      done: true,
      vol: 0.7,
    },
    rest: {
      auto: true,
      adj: 0,
      hist: true,
      glow: true,
    },
    ui: {
      figs: true,
      confetti: true,
      intro: true,
      scroll: true,
      swipe: true,
      focus: false,
      tabs: null,
      hide: [],
      freeze: true,
      layout: "timeline",
    },
  };
  function SET() {
    const s = S.docs.settings || {};
    return {
      ...DEFSET,
      ...s,
      snd: { ...DEFSET.snd, ...(s.snd || {}) },
      rest: { ...DEFSET.rest, ...(s.rest || {}) },
      ui: { ...DEFSET.ui, ...(s.ui || {}) },
    };
  }
  function setPath(path, v) {
    const st = JSON.parse(JSON.stringify(S.docs.settings || {})),
      ks = path.split(".");
    let o = st;
    for (let i = 0; i < ks.length - 1; i++) o = o[ks[i]] = o[ks[i]] || {};
    o[ks[ks.length - 1]] = v;
    S.docs.settings = st;
    touch("settings");
    applySettings();
  }

  const getPath = (path) => path.split(".").reduce((o, k) => (o == null ? o : o[k]), SET());
  // Each palette: accent colors (d = dark mode, l = light mode) and a background family [page, card, raised, line, equipment].
  const PALS = {
    classic: {
      n: "Classic",
      d: ["#FF6A2B", "#4A90FF", "#35C46D", "#A182FF"],
      l: ["#E5560B", "#1B6FD6", "#22914B", "#6C47DE"],
      bd: ["#0C0F14", "#151920", "#1D222B", "#29303B", "#2E3542"],
      bl: ["#F2F3F6", "#FFFFFF", "#EBEDF1", "#DADEE5", "#D3D8E0"],
    },
    ocean: {
      n: "Ocean",
      d: ["#2EC4B6", "#4CC9F0", "#6C8CFF", "#B07CFF"],
      l: ["#0E8C80", "#0A7CA6", "#3352D6", "#7B45D6"],
      bd: ["#06131A", "#0C1E26", "#132830", "#1F3741", "#203943"],
      bl: ["#EDF5F7", "#FFFFFF", "#E0EDF0", "#C9DDE2", "#C5D9DE"],
    },
    sunset: {
      n: "Sunset",
      d: ["#FF5D5D", "#FF9F1C", "#FFCE3A", "#FF6FB5"],
      l: ["#D63333", "#C46A00", "#9C7400", "#C7307F"],
      bd: ["#150C0F", "#201418", "#2A1B20", "#3A262D", "#3C2830"],
      bl: ["#FBF3EF", "#FFFFFF", "#F4E7E1", "#E8D4CB", "#E5CFC5"],
    },
    forest: {
      n: "Forest",
      d: ["#8BC34A", "#26A69A", "#D4E157", "#FFB74D"],
      l: ["#4E7D1E", "#137A70", "#78820F", "#B26A00"],
      bd: ["#0A110C", "#121B14", "#19241B", "#253327", "#27362A"],
      bl: ["#F1F5EE", "#FFFFFF", "#E5ECE0", "#D1DCCA", "#CCD8C4"],
    },
    candy: {
      n: "Candy",
      d: ["#FF7AB6", "#7AA2FF", "#5EE6C8", "#C08BFF"],
      l: ["#D23A80", "#3C66D9", "#11937A", "#8A4FE0"],
      bd: ["#110C18", "#1A1424", "#231C30", "#322940", "#352B44"],
      bl: ["#F7F1FA", "#FFFFFF", "#EFE5F4", "#DFD1E8", "#DCCDE6"],
    },
    mono: {
      n: "Mono",
      d: ["#8AA4FF", "#8AA4FF", "#8AA4FF", "#8AA4FF"],
      l: ["#3D5BD9", "#3D5BD9", "#3D5BD9", "#3D5BD9"],
      bd: ["#0C0E16", "#151824", "#1D2130", "#2A2F42", "#2C3245"],
      bl: ["#F1F2F7", "#FFFFFF", "#E7E9F2", "#D5D8E6", "#D1D5E3"],
    },
    midnight: {
      n: "Midnight",
      d: ["#FF7A59", "#5B9DFF", "#3DDC97", "#B39DFF"],
      l: ["#D9522C", "#2560D9", "#1E8F5E", "#6E4BD8"],
      bd: ["#070B17", "#0E1424", "#151C30", "#222B44", "#263049"],
      bl: ["#EEF1F8", "#FFFFFF", "#E3E8F3", "#CDD5E6", "#C8D0E3"],
    },
    mocha: {
      n: "Mocha",
      d: ["#F28B4B", "#6FA8DC", "#8CC084", "#C79BD6"],
      l: ["#B8531A", "#2F6FA8", "#3F7F3A", "#8A4FA0"],
      bd: ["#120E0B", "#1C1713", "#251F1A", "#352D26", "#382F28"],
      bl: ["#F6F1EA", "#FFFDF9", "#EDE5DA", "#DDD1C2", "#D9CCBC"],
    },
    graphite: {
      n: "Graphite",
      d: ["#FF6A2B", "#4A90FF", "#35C46D", "#A182FF"],
      l: ["#E5560B", "#1B6FD6", "#22914B", "#6C47DE"],
      bd: ["#0E0E10", "#18181B", "#212124", "#2E2E32", "#333337"],
      bl: ["#F3F3F4", "#FFFFFF", "#EBEBED", "#DCDCDF", "#D5D5D9"],
    },
  };

  function bgTn(s, t) {
    if (t.bg !== "soft" && t.bg !== "vivid") {
      return s;
    }
    const v = t.bg === "vivid";
    const k = (c) => {
      const m = t.bgc || "mix";
      const i = {
        push: 0,
        pull: 1,
        legs: 2,
        core: 3,
      }[m];
      return i == null ? mixC(c[1], c[3], 50) : c[i];
    };
    const D = v ? [27, 19, 22, 29, 19] : [18, 13, 15, 21, 13];
    const L = v ? [22, 7, 16, 23, 14] : [14, 4, 11, 16, 10];
    const kd = k(s.d);
    const kl = k(s.l);
    return {
      ...s,
      bd: s.bd.map((x, i) => mixC(x, kd, D[i])),
      bl: s.bl.map((x, i) => mixC(x, kl, L[i])),
    };
  }
  function palVals(st) {
    if (st.palette === "custom") {
      const c = /^#[0-9a-f]{6}$/i.test(st.custom) ? st.custom : "#FF6A2B",
        mx = (p, base) => `color-mix(in srgb, ${c} ${p}%, ${base})`;
      return {
        d: [c, c, c, c],
        l: [0, 0, 0, 0].map(() => mx(80, "#000")),
        bd: [mx(7, "#0A0B0E"), mx(9, "#14161B"), mx(11, "#1C1F26"), mx(15, "#272B33"), mx(15, "#2C3038")],
        bl: [mx(6, "#F4F5F7"), "#FFFFFF", mx(8, "#ECEEF1"), mx(13, "#DCDFE4"), mx(13, "#D6DAE0")],
      };
    }
    return PALS[st.palette] || PALS.classic;
  }
  // Mix two colors: exact hex when both are hex (needed for the status bar color), CSS color-mix otherwise (custom palette).
  function mixC(a, b, p) {
    const H = /^#[0-9a-f]{6}$/i;
    if (!H.test(a) || !H.test(b)) return `color-mix(in srgb, ${a}, ${b} ${p}%)`;
    const ch = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
    return (
      "#" +
      [0, 1, 2]
        .map((i) =>
          Math.round(ch(a, i) * (1 - p / 100) + (ch(b, i) * p) / 100)
            .toString(16)
            .padStart(2, "0"),
        )
        .join("")
        .toUpperCase()
    );
  }
  // The two in-between background families, derived from each palette so the tint stays the same.
  const dimFam = (g) => [
    mixC(g[0], "#FFFFFF", 15),
    mixC(g[1], "#FFFFFF", 18),
    mixC(g[2], "#FFFFFF", 20),
    mixC(g[3], "#FFFFFF", 23),
    mixC(g[4], "#FFFFFF", 23),
  ];
  const softFam = (g) => [
    mixC(g[0], "#000000", 19),
    mixC(g[0], "#000000", 9),
    mixC(g[2], "#000000", 17),
    mixC(g[3], "#000000", 19),
    mixC(g[4], "#000000", 21),
  ];
  const THEME_MODE = () => {
    const r = document.documentElement,
      a = r.dataset.appTheme;
    if (a) return a;
    return r.matches("[data-theme=light]") ||
      (!r.matches("[data-theme=dark]") && matchMedia("(prefers-color-scheme: light)").matches)
      ? "light"
      : "dark";
  };
  const isLightNow = () => {
    const m = THEME_MODE();
    return m === "light" || m === "soft";
  };
  // Background family + accents for the mode currently shown.
  function famNow(v) {
    const m = THEME_MODE();
    return m === "soft"
      ? { g: softFam(v.bl), a: v.l }
      : m === "dim"
        ? { g: dimFam(v.bd), a: v.d }
        : m === "light"
          ? { g: v.bl, a: v.l }
          : { g: v.bd, a: v.d };
  }
  // the loading animation reads these next launch: accent, text on accent, background, raised surface, text
  // opening animation styles: "default" follows your theme; the others unlock with your titles
  const BOOTS = [
    ["default", "Theme", 1],
    ["iron", "Iron", 6, { ba: "#9AA6BA", bon: "#0B0E13", bbg: "#0A0C10", bs: "#20252E", bfg: "#E9EDF3" }],
    ["bronze", "Bronze", 9, { ba: "#CD7E3E", bon: "#1C0F05", bbg: "#0E0A07", bs: "#2B1E14", bfg: "#F7E8DB" }],
    [
      "silver",
      "Silver",
      12,
      { ba: "#CDD5E1", bon: "#10141B", bbg: "#0A0C10", bs: "#242A33", bfg: "#F4F6FA" },
      "sheen",
    ],
    ["steel", "Steel", 15, { ba: "#4F8BF0", bon: "#FFFFFF", bbg: "#050A14", bs: "#13223D", bfg: "#EAF1FF" }],
    [
      "gold",
      "Gold",
      19,
      { ba: "#F2B13A", bon: "#1E1404", bbg: "#0D0A04", bs: "#2C2310", bfg: "#FFF3D6" },
      "sheen",
    ],
    [
      "titan",
      "Titan",
      24,
      { ba: "#9B7BFF", bon: "#FFFFFF", bbg: "#07051A", bs: "#1D1542", bfg: "#EFEAFF" },
      "sheen",
    ],
    [
      "legend",
      "Legend",
      30,
      { ba: "#FF4F7B", bon: "#FFFFFF", bbg: "#0E0408", bs: "#2E0F1B", bfg: "#FFE6EE" },
      "sheen",
    ],
  ];
  function bootVars() {
    const cs = getComputedStyle(document.documentElement),
      g = (n) => cs.getPropertyValue(n).trim(),
      a = g("--push");
    const sty = BOOTS.find((b) => b[0] === SET().boot),
      L = levelNow().L;
    if (sty && sty[3] && L >= sty[2]) return { ...sty[3], cls: sty[4] || "" };
    const hex = /^#[0-9a-f]{6}$/i.test(a) ? parseInt(a.slice(1), 16) : null,
      lum = hex == null ? 1 : (0.299 * (hex >> 16) + 0.587 * ((hex >> 8) & 255) + 0.114 * (hex & 255)) / 255;
    return {
      ba: a,
      bon: lum > 0.45 ? "#0B0E13" : "#FFFFFF",
      bbg: g("--bg"),
      bs: g("--surface-2") || g("--surface"),
      bfg: g("--fg"),
      cls: "",
    };
  }
  function saveBootTheme() {
    try {
      localStorage.setItem("aub.boot2", JSON.stringify(bootVars()));
      return;
    } catch (e) {}
    try {
      const cs = getComputedStyle(document.documentElement),
        g = (n) => cs.getPropertyValue(n).trim(),
        a = g("--push");
      const hex = /^#[0-9a-f]{6}$/i.test(a) ? parseInt(a.slice(1), 16) : null,
        lum =
          hex == null ? 1 : (0.299 * (hex >> 16) + 0.587 * ((hex >> 8) & 255) + 0.114 * (hex & 255)) / 255;
      localStorage.setItem(
        "aub.boot2",
        JSON.stringify({
          ba: a,
          bon: lum > 0.45 ? "#0B0E13" : "#FFFFFF",
          bbg: g("--bg"),
          bs: g("--surface-2") || g("--surface"),
          bfg: g("--fg"),
        }),
      );
    } catch (e) {}
  }

  function applySettings() {
    applyProgram();
    const st = SET();
    const root = document.documentElement;
    buildTabs();
    if (["light", "soft", "dim", "dark"].includes(st.theme)) {
      root.dataset.appTheme = st.theme;
    } else {
      delete root.dataset.appTheme;
    }
    if (st.style === "track") {
      root.dataset.style = "track";
    } else {
      delete root.dataset.style;
    }
    if (st.bg === "soft" || st.bg === "vivid") {
      root.dataset.bg = st.bg;
    } else {
      delete root.dataset.bg;
    }
    root.dataset.lay = st.ui.layout === "list" || st.ui.layout === "tiles" ? st.ui.layout : "timeline";
    const v = bgTn(palVals(st), st);
    const css = (a, g) =>
      `--push:${a[0]};--pull:${a[1]};--legs:${a[2]};--core:${a[3]};--bg:${g[0]};--surface:${g[1]};--surface-2:${g[2]};--line:${g[3]};--eqpad:${g[4]};`;
    const D = css(v.d, v.bd);
    const Lt = css(v.l, v.bl);
    const So = css(v.l, softFam(v.bl));
    const Di = css(v.d, dimFam(v.bd));
    let el = document.getElementById("palette");
    if (!el) {
      el = document.createElement("style");
      el.id = "palette";
      document.body.appendChild(el);
    }
    el.textContent = `:root{${D}}@media (prefers-color-scheme: light){:root:not([data-theme="dark"]):not([data-app-theme]){${Lt}}}:root[data-theme="light"]:not([data-app-theme]){${Lt}}:root[data-app-theme="light"]{${Lt}}:root[data-app-theme="dark"]{${D}}:root[data-app-theme="soft"]{${So}}:root[data-app-theme="dim"]{${Di}}`;
    const bg = famNow(v).g[0];
    const tc = /^#/.test(bg) ? bg : isLightNow() ? "#F2F3F6" : "#0C0F14";
    if ($("#boot") && !$("#boot").classList.contains("gone")) {
      window.__tc = tc;
    } else {
      document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", tc));
    }
    if (typeof applyMotion == "function") {
      applyMotion();
    }
    requestAnimationFrame(saveBootTheme);
  }
  matchMedia("(prefers-color-scheme: light)").addEventListener?.("change", () => applySettings());

  (() => {
    const p = (e) => e.preventDefault();
    const o = {
      passive: false,
    };
    ["gesturestart", "gesturechange", "gestureend"].forEach((n) => document.addEventListener(n, p, o));
    document.addEventListener(
      "touchmove",
      (e) => {
        if ((e.touches && e.touches.length > 1) || (e.scale && e.scale !== 1)) {
          e.preventDefault();
        }
      },
      o,
    );
  })();

  /* ================= sound ================= */
  const SND = {
    ctx: null,
    unlock() {
      try {
        if (!this.ctx) {
          const A = window.AudioContext || window.webkitAudioContext;
          if (A) {
            this.ctx = new A();
          }
        }
        if (this.ctx && this.ctx.state === "suspended") {
          this.ctx.resume();
        }
      } catch {}
    },
    note(f, start, dur, type = "sine", gain = 0.3, glide) {
      const c = this.ctx;
      if (!c) {
        return;
      }
      const v = SET().snd.vol;
      const t0 = c.currentTime + start;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t0);
      if (glide) {
        o.frequency.exponentialRampToValueAtTime(glide, t0 + dur * 0.6);
      }
      g.gain.setValueAtTime(1e-4, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(2e-4, gain * v), t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(1e-4, t0 + dur);
      o.connect(g);
      g.connect(c.destination);
      o.start(t0);
      o.stop(t0 + dur + 0.05);
    },
    ok(kind) {
      const s = SET().snd;
      return s.on && s[kind] !== false;
    },
    tick() {
      if (this.ok("tick")) {
        this.note(520, 0, 0.09, "sine", 0.22, 900);
        this.note(1400, 0.03, 0.05, "triangle", 0.06);
      }
    },
    count() {
      if (this.ok("count")) {
        this.note(740, 0, 0.08, "sine", 0.22);
      }
    },
    timer(force) {
      if (!force && !this.ok("timer")) {
        return;
      }
      const t = SET().snd.tone;
      if (t === "beep") {
        this.note(1e3, 0, 0.12, "square", 0.1);
        this.note(1e3, 0.2, 0.12, "square", 0.1);
        this.note(1300, 0.4, 0.2, "square", 0.1);
      } else if (t === "bell") {
        this.note(660, 0, 1.4, "sine", 0.32);
        this.note(1320, 0, 1, "sine", 0.12);
        this.note(1980, 0, 0.6, "sine", 0.06);
      } else if (t === "soft") {
        this.note(440, 0, 0.35, "triangle", 0.3);
        this.note(554, 0.22, 0.5, "triangle", 0.3);
      } else {
        this.note(880, 0, 0.5, "sine", 0.3);
        this.note(1318.5, 0.14, 0.7, "sine", 0.26);
      }
    },
    pr() {
      if (this.ok("done")) {
        this.note(784, 0, 0.2, "triangle", 0.24);
        this.note(1174.7, 0.11, 0.45, "triangle", 0.24);
        this.note(1568, 0.22, 0.5, "sine", 0.1);
      }
    },
    hit() {
      if (this.ok("done")) {
        this.note(130, 0, 0.22, "sine", 0.45, 55);
        this.note(2200, 0, 0.03, "square", 0.03);
      }
    },
    go() {
      if (this.ok("done")) {
        this.note(196, 0, 0.5, "sawtooth", 0.09, 392);
        this.note(523.25, 0.02, 0.35, "triangle", 0.22);
        this.note(1046.5, 0.08, 0.55, "triangle", 0.2);
        this.note(1568, 0.14, 0.6, "sine", 0.08);
      }
    },
    done() {
      if (this.ok("done")) {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.note(f, i * 0.11, 0.45, "triangle", 0.22));
        this.note(1046.5, 0.44, 0.8, "sine", 0.12);
      }
    },
  };
  document.addEventListener("pointerdown", () => SND.unlock(), { capture: true });

  /* ================= model helpers ================= */
  const getStart = () => (S.docs.settings && S.docs.settings.start) || DEFAULT_START;
  const dayDoc = (d) => S.docs["d" + d] || null;
  function ensureDay(d) {
    const id = "d" + d;
    if (!S.docs[id]) S.docs[id] = { date: d, wk: wkKey(d), ex: {}, done: false };
    if (!S.docs[id].ex) S.docs[id].ex = {};
    return S.docs[id];
  }
  const wkOf = (d) => PROGRAM[wkKey(d)];
  function phase(d) {
    const w = Math.floor(diffD(mondayOf(getStart()), d) / 7) + 1;
    const P = (key, label, sets, eff, note) => ({ w, key, label, sets, eff, note });
    if (w < 1)
      return P(
        "pre",
        "Before week 1",
        (s) => s,
        null,
        `Program starts ${fShort(getStart())}. Weeks 1–2 are deliberately easy.`,
      );
    if (w <= 2)
      return beginner()
        ? P(
            "re",
            "Easy start",
            (s) => Math.min(2, s),
            "RIR 3–4",
            "2 sets per exercise with light weights, never to failure. Learn each movement.",
          )
        : P(
            "re",
            "Re-entry",
            (s) => Math.min(2, s),
            "RIR 3–4",
            "2 sets per exercise, about 70% of your old weights, never to failure.",
          );
    const ez = easyOn(d);
    if (ez)
      return P(
        "deload",
        "Easy week",
        (s) => Math.max(1, Math.ceil(s / 2)),
        "RIR 3–4",
        `Half the sets, same weights, until ${fDM(ez.to)}. Let your body catch up.`,
      );
    if (w <= 4)
      return P("build", "Build", (s) => s, "RIR 2–3", "Full sets. Add weight every week, still no failure.");
    if (w <= 8)
      return P("push", "Push phase", (s) => s, null, "Efforts as written. Double progression on every lift.");
    if (w === 9)
      return P(
        "deload",
        "Deload",
        (s) => Math.max(1, Math.ceil(s / 2)),
        "RIR 3–4",
        "Half the sets, same weights as week 8. Let your body catch up.",
      );
    const c = ((w - 10) % 7) + 1;
    if (c === 7)
      return P(
        "deload",
        "Deload",
        (s) => Math.max(1, Math.ceil(s / 2)),
        "RIR 3–4",
        "Half the sets, same weights as last week.",
      );
    return P(
      "push",
      `Push phase · cycle ${Math.floor((w - 10) / 7) + 2}`,
      (s) => s,
      null,
      "Efforts as written. Double progression on every lift.",
    );
  }
  // Dropsets: on or off per exercise (settings.drops, kept for next time). A day remembers what it was logged with (doc.drop).
  // With dropsets, an exercise of 3+ sets does one set less; every set gets a drop right after it, and a drop is worth half a set.
  const dropOK = (ex) => !!ex && !ex.chk && !ex.bw && !ex.injL && !holdOf(ex);
  const dropSet = (id) => !!((S.docs.settings || {}).drops || {})[id];
  const dropEasy = (d) => wkOf(d).light || ["deload", "re", "pre"].includes(phase(d).key);
  function dropOn(d, ex, k) {
    if (!k || !dropOK(ex) || dropEasy(d)) return false;
    const x = S.docs["d" + d];
    if (x && x.drop && k in x.drop) return !!x.drop[k];
    return d >= today() && dropSet(ex.id);
  }
  const snapDrop = (doc, d, ex, k) => {
    if (!doc.drop || !(k in doc.drop)) doc.drop = { ...(doc.drop || {}), [k]: dropOn(d, ex, k) };
  };
  const dropStep = (ex) =>
    /Dumbbell|lateral|curl|fly|Cable|cable|Face|extension|pushdown|raise|kickback/i.test(ex.n) ? 1 : 2.5;
  const dropW = (ex, w) => {
    if (w == null || !(w > 0)) return null;
    const st = dropStep(ex);
    return Math.max(st, Math.round((w * 0.75) / st) * st);
  };
  const setsFor = (d, ex, k) => {
    const b = wkOf(d).light ? ex.s : phase(d).sets(ex.s);
    return (b >= 3 && dropOn(d, ex, k) ? b - 1 : b) + (k ? xsets(d, k) : 0);
  };
  const xsets = (d, k) => {
    const x = S.docs["d" + d];
    return (x && x.xs && x.xs[k]) || 0;
  };
  const effFor = (d, ex) => (ex.injL ? "easy, pain-free" : (wkOf(d).light ? null : phase(d).eff) || ex.e);
  const expWeeks = () => (S.docs.settings && S.docs.settings.expressWeeks) || [];
  function isExpress(d) {
    const doc = dayDoc(d);
    if (doc && doc.mode === "express") return true;
    if (doc && doc.mode === "full") return false;
    return expWeeks().includes(mondayOf(d));
  }
  // full order of original exercise indices for a day (custom order, else express order first, else plan order)
  function fullOrder(d) {
    const wk = wkOf(d),
      doc = dayDoc(d),
      n = wk.ex.length,
      base = [...Array(n).keys()];
    if (doc && Array.isArray(doc.order) && doc.order.length === n && base.every((i) => doc.order.includes(i)))
      return doc.order.slice();
    if (isExpress(d)) {
      const e = expIdx(wkKey(d));
      return [...e, ...base.filter((i) => !e.includes(i))];
    }
    return base;
  }
  // Swap: is slot i of day d using its alternative exercise?
  // 1) the day's own choice, 2) whichever of the two was actually logged that day, 3) the "every time" setting (today and later).
  function swapOn(d, doc, ex, i) {
    const a = ALT[ex.id];
    if (!a) return false;
    const v = doc && doc.swap && doc.swap[i];
    if (v != null) return !!v;
    if (doc && doc.ex) {
      const has = (id) => (doc.ex[id + "@" + i] || []).some((q) => q && (q.ok || q.w != null || q.r != null));
      if (has(a[0])) return true;
      if (has(ex.id)) return false;
    }
    const pf = plFix()[ex.id];
    if (pf && pf.kind === "swap" && pf.d <= d && d <= pf.until) return true; // 4-week plateau swap, ends by itself
    return d >= today() && !!((S.docs.settings && S.docs.settings.swaps) || {})[ex.id];
  }
  // Travel mode: periods with only dumbbells, a bench and body weight → [{from, to}] (to null = still on)
  const travList = () => (S.docs.settings && S.docs.settings.trav) || [];

  const travelOn = (d) => travList().some((p) => p.from <= d && (!p.to || d <= p.to));
  // Injury mode: [{area, from, to, ext, done}] (the last one is the current one until it's done)
  const injList = () => (S.docs.settings && S.docs.settings.inj) || [];

  const injOn = (d) => {
    const p = injList().find((p) => p.from <= d && d <= p.to);
    return p ? p.area : null;
  };

  const injCur = () => {
    const L = injList();
    const p = L[L.length - 1];
    return p && !p.done ? p : null;
  };
  // Sick mode: [{from, to}] (to null = still sick). A sick day pauses the streak: it doesn't break it and doesn't add to it.
  const sickList = () => (S.docs.settings && S.docs.settings.sick) || [];

  const sickIn = (L, d) => L.some((p) => p.from <= d && (!p.to || d <= p.to));

  const sickOn = (d) => sickIn(sickList(), d);

  const sickNow = () => {
    const t = today();
    return sickList().find((p) => p.from <= t && !p.to) || null;
  };

  const sickEnding = () => {
    const t = today();
    return sickList().find((p) => p.from <= t && p.to === t) || null;
  };

  const SICK_SVG =
    '<svg class="i" viewBox="0 0 24 24"><path d="M10 13.9V5a2 2 0 0 1 4 0v8.9a3.6 3.6 0 1 1-4 0z"/><path d="M12 17V10"/></svg>';

  const plFix = () => (S.docs.settings && S.docs.settings.plFix) || {};
  // What slot i of day d shows: travel version, swap, plateau rep range, then the injury rule on top.
  // auto = "travel" | "injury" when the slot is skipped for you (doc.keep brings it back)
  function slotInfo(d, i, doc = dayDoc(d)) {
    const base = wkOf(d).ex[i];
    const kept = !!(doc && doc.keep && doc.keep.includes(i));
    const trav0 = travelOn(d);
    const has = (id) =>
      !!(
        doc &&
        doc.ex &&
        (doc.ex[id + "@" + i] || []).some((q) => q && (q.ok || q.w != null || q.r != null))
      );
    const tId = TRAVEL[base.id];
    const trav = tId
      ? has(tId) || (trav0 && !has(base.id) && !(ALT[base.id] && has(ALT[base.id][0])))
      : trav0;
    let ex = base;
    let auto = null;
    const pq = SWP_pick(d, doc, base, i);
    const pd = !!(doc && doc.pk && doc.pk[i]);
    const chose = !!(doc && doc.swap && doc.swap[i] != null) || pd;
    if (pq && (pd || !(trav && base.id in TRAVEL))) {
      ex = SWP_mk(base, pq);
    } else if (trav && base.id in TRAVEL) {
      const t = TRAVEL[base.id];
      if (t === null) {
        if (!kept) {
          auto = "travel";
        }
      } else {
        ex = mkEx(base, t, {
          travel: true,
        });
      }
    } else {
      if (swapOn(d, doc, base, i) && (!trav || chose || TRAVEL_OK.has(ALT[base.id][0]))) {
        ex = altOf(base);
      }
    }
    if (!ex.travel) {
      const pf = plFix()[ex.id];
      if (pf && pf.kind === "reps" && pf.d <= d && d <= pf.until && !wkOf(d).light) {
        ex = varEx(ex, {
          r: pf.r,
          plr: pf.until,
        });
      }
    }
    const area = injOn(d);
    if (area && !kept && !auto) {
      let r = injFor(d, i, area, ex.id, trav);
      if (r && r !== "light" && r !== "skip" && has(ex.id)) {
        r = null;
      }
      if (r === "skip" && has(ex.id)) {
        r = null;
      }
      if (r && chose) {
        r = "light";
      }
      if (r === "skip") {
        auto = "injury";
      } else if (r === "light") {
        ex = varEx(ex, {
          s: Math.min(ex.s, 2),
          injL: area,
        });
      } else if (r) {
        ex = mkEx(ex, r, {
          inj: area,
          injS: true,
        });
      }
    }
    return {
      ex,
      auto,
    };
  }
  const slotEx = (d, i, doc = dayDoc(d)) => slotInfo(d, i, doc).ex;
  // the exercises shown today, in order: [{ex, i, k, skip}]
  function plan(d) {
    const doc = dayDoc(d),
      keep = isExpress(d) ? new Set(expIdx(wkKey(d))) : null;
    const skip = new Set((doc && doc.skip) || []);
    return fullOrder(d)
      .filter((i) => !keep || keep.has(i))
      .map((i) => {
        const { ex, auto } = slotInfo(d, i, doc),
          sk = skip.has(i);
        return { ex, i, k: ex.id + "@" + i, skip: sk || !!auto, auto: sk ? null : auto };
      });
  }
  function counts(d) {
    const doc = dayDoc(d);
    let tot = 0,
      ok = 0;
    for (const it of plan(d)) {
      if (it.skip) continue;
      const n = setsFor(d, it.ex, it.k);
      tot += n;
      const arr = (doc && doc.ex && doc.ex[it.k]) || [];
      for (let i = 0; i < n; i++) if (arr[i] && arr[i].ok) ok++;
    }
    return { tot, ok };
  }
  // an exercise id can appear twice in a week (cable lateral raise), so log keys are id@position
  const idx = (wk, ex) => wk.ex.indexOf(ex);
  const key = (wk, ex) => ex.id + "@" + idx(wk, ex);
  const isDone = (d) => {
    const x = dayDoc(d);
    return !!(x && x.done);
  };
  function statusOf(d) {
    const t = today(),
      c = counts(d);
    if (isDone(d)) return "done";
    if (c.ok > 0) return "partial";
    if (d === t) return "today";
    if (d > t) return "upcoming";
    if (d < getStart() || wkOf(d).light) return "rest";
    return "missed";
  }
  const num = (v) => {
    if (v === "" || v == null) return null;
    const n = Number(String(v).replace(",", "."));
    return isFinite(n) ? n : null;
  };
  const kg = (n) => (n == null ? "" : String(Math.round(n * 100) / 100));
  const range = (r) => {
    const m = String(r).match(/(\d+)\s*[–-]\s*(\d+)/);
    return m ? [+m[1], +m[2]] : null;
  };

  // one pass over all logged days builds every exercise's history; reused until the logs change
  function allHistory() {
    return memo("H", () => {
      const H = {};
      for (const id of Object.keys(S.docs).sort()) {
        if (id[0] !== "d") continue;
        const doc = S.docs[id];
        if (!doc || !doc.ex) continue;
        const byEx = {};
        for (const k in doc.ex) {
          const exId = k.split("@")[0];
          for (const st of doc.ex[k] || [])
            if (st && st.ok && (st.w != null || st.r != null))
              (byEx[exId] || (byEx[exId] = [])).push({
                w: st.w ?? 0,
                r: st.r ?? 0,
                ...(st.dk ? { dw: st.dw ?? null, dr: st.dr ?? null } : {}),
                ...(st.h ? { h: st.h } : {}),
                ...(st.tg && st.tg[1] != null ? { tr: st.tg[1] } : {}), // the reps that were asked
                ...(st.pf != null ? { pf: st.pf } : {}),
                ...(st.w == null && !(EXBY[exId] || exInfo(exId)).bw ? { nw: 1 } : {}), // the weight was never typed
              });
        }
        for (const exId in byEx) {
          const sets = byEx[exId];
          let top = sets[0],
            e1 = 0,
            br = 0;
          for (const q of sets) {
            if (q.w > top.w || (q.w === top.w && q.r > top.r)) top = q;
            e1 = Math.max(e1, q.w * (1 + q.r / 30));
            br = Math.max(br, q.r);
          }
          (H[exId] || (H[exId] = [])).push({ date: doc.date, sets, top, e1, br, f: feelOf(doc, sets) });
        }
      }
      for (const exId in H) feelMark(H[exId]);
      return H;
    });
  }
  // every session of an exercise, weak ones too: for records and "has it been logged?"
  const exHistAll = (exId) => allHistory()[exId] || [];
  // the sessions that count: targets, stats, trend and plateaus are built on these
  const exHistory = (exId) =>
    memo("Hc|" + exId, () => exHistAll(exId).filter((h) => !h.skip && !h.sets.every((q) => q.nw)));
  const easyPh = (d) => ["deload", "re"].includes(phase(d).key);
  // the sessions a next target can start from: a deload or easy week isn't your level, so the last real session before
  // it is used (unless that one is more than 6 weeks older)
  const refHistory = (exId) =>
    memo("Hr|" + exId, () => {
      const H = exHistory(exId).map((h) => (h.sets.some((q) => q.nw) ? { ...h, sets: h.sets.filter((q) => !q.nw) } : h));
      return H.filter(
        (h, i) => !easyPh(h.date) || !H.slice(0, i).some((x) => !easyPh(x.date) && diffD(x.date, h.date) <= 42),
      );
    });
  const lastBefore = (exId, d) => {
    const h = refHistory(exId);
    for (let i = h.length - 1; i >= 0; i--) if (h[i].date < d) return h[i];
    return null;
  };

  /* ================= how you feel: weak / normal / strong =================
     doc.feel = your answer before the workout (1 weak, 2 normal, 3 strong)
     set.h    = how you felt on that set, same scale; set.ha = 1 when it was carried over, not tapped
     doc.fa   = your answer at the end of the day, when it differs from what the sets say; it wins over everything
     A weak session stays in the log and keeps its points and records, but it is never the reference for your next
     targets, stats or trend. The third weak one in a row counts again: by then it's your level, not a bad day. */
  const FEEL = ["", "Weak", "Normal", "Strong"];
  const FEEL_C = ["", "var(--warn)", "var(--c)", "var(--good)"];
  // how a group of sets felt as a whole (0 = you never said)
  function feelOf(doc, sets) {
    if (doc.fa) return doc.fa;
    const v = sets.map((q) => q.h || doc.feel || 0);
    if (!v.some(Boolean)) return 0;
    const n = (x) => v.filter((y) => y === x).length;
    return n(1) * 2 >= v.length ? 1 : n(3) * 2 > v.length ? 3 : 2;
  }
  const okSetsOf = (doc, k) => ((doc && doc.ex && doc.ex[k]) || []).filter((q) => q && q.ok);
  const feelEx = (doc, k) => (doc ? feelOf(doc, okSetsOf(doc, k)) : 0);
  const feelDay = (doc) =>
    doc
      ? feelOf(
          doc,
          Object.keys(doc.ex || {}).flatMap((k) => okSetsOf(doc, k)),
        )
      : 0;
  // marks what doesn't count in a list of sessions sorted by date ({f}): weak ones, unless there is nothing before them
  // or it's the third in a row
  function feelMark(list) {
    let run = 0,
      base = false;
    for (const h of list) {
      run = h.f === 1 ? run + 1 : 0;
      h.skip = h.f === 1 && base && run < 3;
      if (!h.skip) base = true;
    }
    return list;
  }
  // the weak session of this exercise that was left out just before day d (its date, or null)
  function feelSkipped(id, d) {
    const h = exHistAll(id).filter((x) => x.date < d);
    return h.length && h[h.length - 1].skip ? h[h.length - 1].date : null;
  }
  // how you feel right now on exercise k: its last set, else your last two exercises when they agree, else the answer
  // you gave before the workout
  function feelNow(d, k) {
    const doc = dayDoc(d);
    if (!doc) return 0;
    if (doc.done && doc.fa) return doc.fa;
    const own = okSetsOf(doc, k)
      .filter((q) => q.h)
      .pop();
    if (own) return own.h;
    const v = plan(d)
      .filter((x) => x.k !== k && okSetsOf(doc, x.k).some((q) => q.h && !q.ha))
      .map((x) => feelEx(doc, x.k))
      .slice(-2);
    return v.length === 2 && v[0] === v[1] ? v[0] : doc.feel || 0;
  }
  // the finished lifting days before d (d included when it's done), newest first, easy weeks left out
  function feelDays(d, n) {
    const out = [];
    for (let i = 0; i <= 120 && out.length < n; i++) {
      const x = addD(d, -i),
        doc = dayDoc(x);
      if (doc && doc.done && !wkOf(x).light && !["deload", "re", "pre"].includes(phase(x).key))
        out.push({ d: x, f: feelDay(doc) });
    }
    return out;
  }
  // easy week: [{from, to}], half the sets at the same weights, like a deload
  const easyList = () => (S.docs.settings && S.docs.settings.easy) || [];
  const easyOn = (d) => easyList().find((p) => p.from <= d && d <= p.to) || null;
  // three weak days in a row (and no easy week since): time to propose one. Returns the last weak day.
  function feelTired(d) {
    if (easyOn(d) || !["build", "push"].includes(phase(d).key)) return null;
    const L = feelDays(d, 3);
    if (L.length < 3 || L.some((x) => x.f !== 1) || diffD(L[0].d, d) > 10) return null;
    if (easyList().some((p) => p.to >= L[2].d)) return null;
    return L[0].d;
  }
  // what tends to come before your weak days, learned from the last 4 months: short nights, or training days in a row
  function feelLearn(d) {
    return memo("fll|" + d, () => {
      const R = feelDays(addD(d, -1), 60).filter((x) => x.f);
      const out = [];
      const test = (is, txt) => {
        const g = [0, 0],
          w = [0, 0];
        for (const x of R) {
          const v = is(x.d);
          if (v == null) continue;
          g[+v]++;
          if (x.f === 1) w[+v]++;
        }
        if (g[0] < 3 || g[1] < 3) return;
        const a = w[1] / g[1],
          b = w[0] / g[0];
        if (a >= 0.5 && a >= 2 * b) out.push({ gain: a - b, is, txt: txt(w[1], g[1]) });
      };
      for (const h of [6, 6.5, 7])
        test(
          (x) => {
            const s = sleepH((dayDoc(x) || {}).sleep);
            return s == null ? null : s < h;
          },
          (w, n) => `you felt weak after ${w} of your ${n} nights under ${fH(h)}`,
        );
      test(
        (x) => [1, 2].every((i) => isDone(addD(x, -i))),
        (w, n) => `you felt weak on ${w} of your ${n} third training days in a row`,
      );
      return out.sort((a, b) => b.gain - a.gain);
    });
  }
  // the learned warning that fits today, before you answer ("" when none does)
  function feelWarn(d) {
    const f = feelLearn(d).find((x) => x.is(d));
    return f ? f.txt[0].toUpperCase() + f.txt.slice(1) : "";
  }
  function bwSeries() {
    return memo("bw", () =>
      Object.values(S.docs)
        .filter((x) => x && x.date && x.bw != null)
        .map((x) => ({ date: x.date, v: x.bw }))
        .sort((a, b) => (a.date < b.date ? -1 : 1)),
    );
  }
  function weekAvgBW(mon) {
    const v = [];
    for (let i = 0; i < 7; i++) {
      const x = dayDoc(addD(mon, i));
      if (x && x.bw != null) v.push(x.bw);
    }
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
  }

  function sleepH(s) {
    if (!s || !s.bed || !s.wake) {
      return null;
    }
    if (typeof s.slp == "number" && s.slp > 0) {
      return s.slp / 60;
    }
    const [bh, bm] = s.bed.split(":").map(Number);
    const [wh, wm] = s.wake.split(":").map(Number);
    let m = wh * 60 + wm - (bh * 60 + bm);
    if (m <= 0) {
      m += 1440;
    }
    return m / 60;
  }
  const fH = (h) => {
    if (h == null) return "–";
    const m = Math.round(h * 60);
    return `${Math.floor(m / 60)} h ${pad(m % 60)}`;
  };
  // the scale table for each goal: [weekly change, what it means, what to do, needs action]
  const ADJ_ROWS = {
    bulk: [
      ["&lt; +0.1 kg", "Not enough food", "+150 kcal", 1],
      ["+0.2 to +0.35", "Perfect pace", "Change nothing", 0],
      ["&gt; +0.5 kg", "Too much fat gain", "−150 kcal", 1],
    ],
    keep: [
      ["&lt; −0.2 kg", "Losing weight", "+150 kcal", 1],
      ["−0.2 to +0.2", "Stable", "Change nothing", 0],
      ["&gt; +0.2 kg", "Gaining weight", "−150 kcal", 1],
    ],
    cut: [
      ["&gt; −0.2 kg", "Too slow", "−150 kcal", 1],
      ["−0.25 to −0.75", "Perfect pace", "Change nothing", 0],
      ["&lt; −0.9 kg", "Losing too fast", "+150 kcal", 1],
    ],
  };
  function weightAdvice(delta) {
    if (delta == null) return null;
    const g = nutT().goal;
    if (g === "keep") {
      if (delta < -0.2)
        return {
          t: "Losing weight",
          a: "Add about 150 kcal a day, for example a glass of milk.",
          c: "var(--warn)",
          row: 0,
        };
      if (delta > 0.2)
        return {
          t: "Gaining weight",
          a: "Remove about 150 kcal a day, for example one snack.",
          c: "var(--warn)",
          row: 2,
        };
      return { t: "Stable", a: "Your weight holds. Change nothing.", c: "var(--good)", row: 1 };
    }
    if (g === "cut") {
      if (delta > -0.2)
        return {
          t: "Too slow for a cut",
          a: "Remove about 150 kcal a day, for example one snack.",
          c: "var(--warn)",
          row: 0,
        };
      if (delta > -0.25)
        return {
          t: "Slightly slow",
          a: "Close to target. Keep going and check again next week.",
          c: "var(--pull)",
          row: -1,
        };
      if (delta >= -0.75)
        return { t: "Perfect pace", a: "About 1–3 kg a month. Change nothing.", c: "var(--good)", row: 1 };
      if (delta >= -0.9)
        return {
          t: "Slightly fast",
          a: "Fine for now. If it stays this fast, add 150 kcal.",
          c: "var(--pull)",
          row: -1,
        };
      return {
        t: "Losing too fast",
        a: "Add about 150 kcal a day so you keep your muscle.",
        c: "var(--warn)",
        row: 2,
      };
    }
    if (delta < 0.1)
      return {
        t: "Below lean-bulk pace",
        a: "Add about 150 kcal a day, for example a bowl of rice or a glass of milk.",
        c: "var(--warn)",
        row: 0,
      };
    if (delta < 0.2)
      return {
        t: "Slightly slow",
        a: "Close to target. Keep going and check again next week.",
        c: "var(--pull)",
        row: -1,
      };
    if (delta <= 0.35)
      return { t: "Perfect pace", a: "About 1–1.5 kg a month. Change nothing.", c: "var(--good)", row: 1 };
    if (delta <= 0.5)
      return {
        t: "Slightly fast",
        a: "Fine for now. If it stays above 0.5 kg, remove 150 kcal.",
        c: "var(--pull)",
        row: -1,
      };
    return {
      t: "Gaining too fast",
      a: "Remove about 150 kcal a day to limit fat gain.",
      c: "var(--warn)",
      row: 2,
    };
  }
  function streaks() {
    return memo("streaks|" + today(), streaksCalc);
  }
  // is there a finished workout just before d (Sundays skipped)? Keeps a freeze from bridging into nothing.
  function hasDoneBefore(d, start, SK) {
    let x = addD(d, -1),
      g = 0;
    while (x >= start && g++ < 60) {
      if (isDone(x)) return true;
      if (!wkOf(x).light && !(SK && SK(x))) return false;
      x = addD(x, -1);
    }
    return false;
  }
  // L: try a different list of sick periods (the sick mode sheet previews with it). y: only that calendar year.
  function streaksCalc(L, y) {
    const t = y && today() > y + "-12-31" ? y + "-12-31" : today(),
      SK = L ? (d) => sickIn(L, d) : sickOn;
    const dates = Object.values(S.docs)
      .filter((x) => x && x.date && x.done)
      .map((x) => x.date)
      .sort();
    let start = [getStart(), dates[0] || t].sort()[0];
    if (y && start < y + "-01-01") start = y + "-01-01";
    // Streak freeze: one missed training day (Mon–Sat) per week is forgiven automatically. Sundays never break a streak.
    const fz = SET().ui.freeze !== false,
      used = new Set(),
      frozen = [];
    // sick days pause the chain; they belong to this streak only if a workout sits behind them
    let d = isDone(t) ? t : addD(t, -1),
      cur = 0,
      guard = 0,
      pend = !isDone(t) && SK(t) ? 1 : 0,
      sickCur = 0;
    while (d >= start && guard++ < 1500) {
      if (isDone(d)) {
        cur++;
        sickCur += pend;
        pend = 0;
      } else if (SK(d)) pend++;
      else if (!wkOf(d).light) {
        const w = mondayOf(d);
        if (!fz || used.has(w) || !hasDoneBefore(d, start, SK)) break;
        /* only spend it if the chain really continues behind this day */ used.add(w);
        frozen.push(d);
      }
      d = addD(d, -1);
    }
    let best = 0,
      run = 0,
      used2 = new Set(),
      sickAll = 0;
    d = start;
    guard = 0;
    while (d <= t && guard++ < 1500) {
      if (isDone(d)) {
        run++;
        best = Math.max(best, run);
      } else if (SK(d)) {
        if (run) sickAll++;
      } // sick while a streak was running
      else if (!wkOf(d).light && d !== t) {
        const w = mondayOf(d);
        if (fz && run && !used2.has(w)) used2.add(w);
        else run = 0;
      }
      d = addD(d, 1);
    }
    const wk = mondayOf(t),
      left = fz && !frozen.some((x) => mondayOf(x) === wk);
    return {
      cur,
      best: Math.max(best, cur),
      total: dates.length,
      frozen,
      freezeLeft: left,
      freezeOn: fz,
      sickCur,
      sickAll: Math.max(sickAll, sickCur),
      paused: !isDone(t) && SK(t),
    };
  }

  /* ================= exercise figures (v3) =================
   Each exercise has a start pose A and an end pose B; the loop plays one rep at lifting tempo.
   Angles in degrees: 0 = up, 90 = the way the figure faces (right), 180 = down, 270 = back/left.
   hip = absolute hip position. t = torso, ua/fa = upper arm/forearm, th/sh = thigh/shin, ft = foot.
   foot/hand = a point the limb must reach (feet planted, hands on a bar); knees/elbows are solved.
   Suffix 2 = far-side limb. v:"f" = front view (far side mirrored). an = [joint, x, y] pins a joint instead. */
  const SEG = { t: 26, u: 15, f: 14, th: 19.5, sh: 19.5, ft: 6.5 };
  const dirv = (a) => {
    const r = (a * Math.PI) / 180;
    return [Math.sin(r), -Math.cos(r)];
  };
  const mvp = (p, a, l) => {
    const d = dirv(a);
    return [p[0] + d[0] * l, p[1] + d[1] * l];
  };
  const angOf = (a, b) => (Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180) / Math.PI;
  const lerp2 = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  function ik(R, T, a, b, s) {
    const d = Math.max(Math.abs(a - b) + 0.01, Math.min(a + b - 0.001, dist(R, T)));
    const A = (Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)))) * 180) / Math.PI;
    return mvp(R, angOf(R, T) + s * A, a);
  }
  const SEATF = { hip: [60, 62], t: 0, th: 150, ths: 0.55, sh: 180 };
  const STANDF = { hip: [60, 51], t: 0, foot: [65, 89] };
  const STAND = (x = 56) => ({ hip: [x, 50.5], t: 0, foot: [x + 1, 89], foot2: [x - 2, 89] });
  const FIGS = {
    sdp: {
      v: "f",
      A: { ...SEATF, ua: 100, fa: 2 },
      B: { ...SEATF, ua: 16, fa: -4 },
      p: [["backF"], ["seatF", 63], ["db"]],
      how: "Sit tall with your back against the pad. Press the dumbbells from ear height to straight overhead, then lower slowly back to ear height.",
    },
    idp: {
      A: { hip: [50, 66], t: -50, foot: [70, 89], ua: 205, fa: 40 },
      B: { hip: [50, 66], t: -50, foot: [70, 89], ua: 40, fa: 40 },
      p: [["back"], ["bench", 36, 68, 28], ["db"]],
      how: "Bench at about 30–45°. Lower the dumbbells to the sides of your upper chest, then press up and slightly in.",
    },
    clr: {
      v: "f",
      A: { ...STANDF, ua: 172, fa: 176, ua2: -140, fa2: 160 },
      B: { ...STANDF, ua: 92, fa: 98, ua2: -140, fa2: 160 },
      p: [["tower", 9, 13, 86, "wN"]],
      how: "Stand side-on to a low pulley, handle in the far hand. Raise the arm out to the side up to shoulder height, leading with the elbow. Lower in 2 seconds.",
    },
    pdk: {
      A: { hip: [44, 64], t: -4, foot: [62, 89], ua: 250, us: 0.6, fa: 2 },
      B: { hip: [44, 64], t: -4, foot: [62, 89], ua: 100, us: 0.85, fa: 2 },
      p: [["back"], ["bench", 30, 66, 30], ["fpads"]],
      how: "Sit with your back flat, forearms on the pads. Bring the pads together in front of your chest, squeeze, then open slowly until you feel the chest stretch.",
    },
    ote: {
      A: { hip: [60, 52], t: 20, foot: [70, 89], foot2: [48, 89], ua: 8, fa: 200 },
      B: { hip: [60, 52], t: 20, foot: [70, 89], foot2: [48, 89], ua: 16, fa: 28 },
      p: [["tower", 7, 11, 12, "wN"]],
      how: "Face away from a high pulley with the rope behind your head. Keep the elbows pointing forward and straighten your arms up and forward.",
    },
    ccr: {
      A: { hip: [56, 70], t: 12, foot: [37, 88.5], ft: 268, ua: 162, fa: 12 },
      B: { hip: [52, 70], t: 76, foot: [37, 88.5], ft: 268, ua: 226, fa: 76 },
      p: [["tower", 98, 92, 6, "wN"]],
      how: "Kneel facing a high pulley, rope next to your ears. Curl your ribs down toward your hips. The hips stay still, only the spine bends.",
    },
    pup: {
      v: "f",
      A: { hip: [60, 62], t: 0, hand: [78, 6], th: 178, ths: 0.85, sh: 184, shs: 0.5 },
      B: { hip: [60, 42], t: 0, hand: [78, 6], th: 176, ths: 0.85, sh: 186, shs: 0.5 },
      p: [["bar", 20, 100, 6]],
      how: "Hang with straight arms, hands a bit wider than your shoulders. Pull your chest toward the bar, then lower all the way down.",
    },
    csr: {
      A: { hip: [40, 56], t: 42, foot: [36, 89], ua: 180, fa: 180 },
      B: { hip: [40, 56], t: 42, foot: [36, 89], ua: 258, fa: 186 },
      p: [["chestpad"], ["db"]],
      how: "Chest on the pad, arms hanging. Row the handles to your lower ribs, squeeze the shoulder blades together, then lower with control.",
    },
    kpd: {
      v: "f",
      A: { hip: [58, 71], t: 0, th: 180, sh: 180, shs: 0.12, ua: 10, fa: 6, ua2: -172, fa2: -176 },
      B: { hip: [58, 71], t: 0, th: 180, sh: 180, shs: 0.12, ua: 165, fa: -22, ua2: -172, fa2: -176 },
      p: [["tower", 90, 86, 4, "wN"]],
      how: "Kneel under a high pulley with one handle. Pull the elbow down to your hip, then let the arm go all the way up for a full lat stretch.",
    },
    rpd: {
      v: "f",
      A: { ...SEATF, ua: 104, us: 0.3, fa: 100, fs: 0.28 },
      B: { ...SEATF, ua: 90, us: 1, fa: 90, fs: 1 },
      p: [["seatF", 63]],
      how: "Face the pad, arms straight in front of you. Sweep the arms out wide to the sides, then return slowly. Think “push the handles apart”.",
    },
    idc: {
      A: { hip: [54, 66], t: -40, foot: [72, 89], ua: 182, fa: 182 },
      B: { hip: [54, 66], t: -40, foot: [72, 89], ua: 178, fa: 18 },
      p: [["back"], ["bench", 40, 68, 26], ["db"]],
      how: "Lie back on a 45–60° incline, arms hanging behind your body. Curl without moving the upper arm, lower all the way.",
    },
    hsq: {
      A: { hip: [60, 50.5], t: 8, foot: [62, 89], ua: 205, fa: 30 },
      B: { hip: [46, 70], t: 42, foot: [62, 89], ua: 238, fa: 62 },
      p: [["plate", "back"]],
      how: "Feet shoulder-width. Sit down between your heels until the thighs are at least parallel, then stand up. Chest up, knees follow the toes.",
    },
    rdl: {
      A: { hip: [58.5, 50.5], t: 0, foot: [60, 89], ua: 180, fa: 180 },
      B: { hip: [40, 56], t: 76, foot: [60, 89], ua: 180, fa: 180 },
      p: [["plate", "hand"]],
      how: "Slight knee bend. Push your hips back and slide the bar down your thighs until the hamstrings stretch, then stand up by driving the hips forward.",
    },
    lex: {
      A: { hip: [44, 64], t: -12, th: 90, sh: 186, ua: 170, fa: 150 },
      B: { hip: [44, 64], t: -12, th: 90, sh: 95, ua: 170, fa: 150 },
      p: [["back"], ["bench", 30, 66, 30], ["lever"]],
      how: "Pad on your lower shins. Straighten the legs fully, squeeze for 1 second, lower slowly.",
    },
    slc: {
      A: { hip: [44, 64], t: -10, th: 90, sh: 100, ua: 170, fa: 150 },
      B: { hip: [44, 64], t: -10, th: 90, sh: 205, ua: 170, fa: 150 },
      p: [["back"], ["bench", 30, 66, 30], ["lever"], ["kneepad"]],
      how: "Pad just above the heels, thigh pad tight. Curl the heels under the seat, then let the legs straighten slowly.",
    },
    scf: {
      A: { t: 0, th: 180, sh: 180, ft: 66, ua: 205, fa: 30, an: ["toe", 66, 84] },
      B: { t: 0, th: 180, sh: 180, ft: 122, ua: 205, fa: 30, an: ["toe", 66, 84] },
      p: [["block", 56, 85.5, 24, 5.5]],
      how: "Balls of the feet on the edge of the step. Drop the heels as low as possible, pause, then rise as high as you can.",
    },
    hlr: {
      A: { t: 0, ua: 0, fa: 0, th: 180, sh: 182, an: ["hand", 58, 10] },
      B: { t: -12, ua: 0, fa: 0, th: 76, sh: 80, an: ["hand", 58, 10] },
      p: [["barc", 58, 10]],
      how: "Hang from a bar. Raise your legs to at least hip height by rolling the pelvis up. No swinging.",
    },
    bpr: {
      A: { hip: [74, 65], t: 270, foot: [96, 89], hand: [53, 60] },
      B: { hip: [74, 65], t: 270, foot: [96, 89], hand: [51, 37] },
      p: [
        ["bench", 30, 67, 50],
        ["plate", "hand"],
      ],
      how: "Shoulder blades pulled back and down, feet flat on the floor. Lower the bar to the middle of your chest, then press it back up.",
    },
    dlr: {
      v: "f",
      A: { ...STANDF, ua: 172, fa: 176 },
      B: { ...STANDF, ua: 90, fa: 96 },
      p: [["db"]],
      how: "Lean forward slightly. Raise the dumbbells out to the sides up to shoulder height, little fingers slightly up. Lower in 2 seconds.",
    },
    lhf: {
      v: "f",
      A: { ...STANDF, ua: 145, fa: 150 },
      B: { ...STANDF, ua: -40, us: 0.6, fa: -28, fs: 0.5 },
      p: [
        ["tower", 6, 9, 86, "wF"],
        ["tower", 114, 111, 86, "wN"],
      ],
      how: "Pulleys set low on both sides. Sweep the handles up and in so they meet at upper-chest height.",
    },
    trp: {
      A: { ...STAND(56), t: 8, ua: 178, fa: 45 },
      B: { ...STAND(56), t: 8, ua: 178, fa: 178 },
      p: [["tower", 106, 102, 8, "wN"]],
      how: "Face a high pulley, elbows pinned to your sides. Push the rope down until your arms are straight and spread it at the bottom.",
    },
    ngp: {
      v: "f",
      A: { ...SEATF, ua: 8, fa: -4 },
      B: { ...SEATF, ua: 160, fa: -16 },
      p: [["seatF", 63], ["kneepadF"], ["toppulley", 60, 3], ["handle"]],
      how: "Palms facing each other. Pull the handle to your upper chest with the elbows close to your body. Full stretch at the top.",
    },
    scr: {
      A: { hip: [34, 70], t: 25, foot: [70, 78], ua: 90, fa: 88 },
      B: { hip: [34, 70], t: -6, foot: [70, 78], ua: 215, fa: 88 },
      p: [
        ["bench", 20, 72, 28],
        ["footplate", 74, 70, 88],
        ["tower", 112, 108, 72, "wN"],
      ],
      how: "Wide grip, elbows out. Row to your lower chest and squeeze, then lean forward slightly to stretch.",
    },
    sap: {
      A: { hip: [50, 52], t: 35, foot: [52, 89], foot2: [49, 89], ua: 38, fa: 38 },
      B: { hip: [50, 52], t: 35, foot: [52, 89], foot2: [49, 89], ua: 172, fa: 170 },
      p: [["tower", 108, 104, 6, "wN"]],
      how: "Hinge forward a little, arms straight. Pull the bar down in an arc to your thighs using your lats.",
    },
    fpl: {
      A: { ...STAND(50), t: -5, ua: 80, fa: 82 },
      B: { ...STAND(50), t: -5, ua: -75, fa: 38 },
      p: [["tower", 110, 106, 26, "wN"]],
      how: "Rope at face height. Pull toward your eyes with the elbows high, hands finishing next to your ears.",
    },
    ccu: {
      A: { ...STAND(56), ua: 180, fa: 180 },
      B: { ...STAND(56), ua: 186, fa: 18 },
      p: [["db"]],
      how: "Elbows by your sides. Curl up without swinging, lower slowly. Hammer curl: thumbs pointing up.",
    },
    abw: {
      A: { hip: [38, 70], t: 55, foot: [18, 88.5], ft: 268, hand: [64, 84.5] },
      B: { hip: [54, 77], t: 95, foot: [18, 88.5], ft: 268, hand: [107, 84.5] },
      p: [["wheel"]],
      how: "Kneel with your hands on the wheel. Roll forward as far as you can while the lower back stays neutral, then pull back with your abs.",
    },
    lpr: {
      A: { hip: [34, 74], t: -62, foot: [50, 62], ua: 168, fa: 120 },
      B: { hip: [34, 74], t: -62, foot: [63, 47], ua: 168, fa: 120 },
      p: [["back"], ["bench", 20, 76, 24], ["sled"]],
      how: "Feet shoulder-width on the plate. Lower until the knees are near your chest, then push. Keep the lower back on the pad.",
    },
    bss: {
      A: { hip: [66, 51], t: 5, foot: [72, 89], foot2: [36, 68], ft2: 270, ua: 180, fa: 180 },
      B: { hip: [56, 70], t: 12, foot: [72, 89], foot2: [36, 68], ft2: 270, ua: 180, fa: 180 },
      p: [["bench", 14, 70.5, 28], ["db"]],
      how: "Back foot on a bench. Lower straight down until the front thigh is about parallel, then drive up through the front heel.",
    },
    llc: {
      A: { hip: [62, 64], t: 270, th: 90, sh: 92, ua: 190, fa: 180 },
      B: { hip: [62, 64], t: 270, th: 90, sh: 330, ua: 190, fa: 180 },
      p: [["bench", 18, 66, 76], ["lever"]],
      how: "Lie face down, pad just above the heels. Curl the heels toward your glutes. The hips stay pressed into the pad.",
    },
    sca: {
      A: { hip: [44, 64], t: -5, th: 92, sh: 182, ft: 75, ua: 160, fa: 110 },
      B: { hip: [44, 64], t: -5, th: 82, sh: 172, ft: 125, ua: 160, fa: 110 },
      p: [["bench", 30, 66, 26], ["kneepad"], ["block", 54, 87.5, 26, 3.5]],
      how: "Pad on your knees, balls of the feet on the plate. Drop the heels low, then push up as high as possible.",
    },
    mlr: {
      v: "f",
      A: { ...SEATF, ua: 170, fa: 172 },
      B: { ...SEATF, ua: 90, fa: 90 },
      p: [["backF"], ["seatF", 63], ["elbowpads"]],
      how: "Pads against the outside of your arms. Raise the elbows out to shoulder height, then lower slowly.",
    },
    dbg: {
      A: { hip: [72, 84], t: 270, ua: 0, fa: 0, ua2: 0, fa2: 0, th: 0, sh: 90, th2: 0, sh2: 90 },
      B: { hip: [72, 84], t: 270, ua: 285, fa: 285, ua2: 0, fa2: 0, th: 0, sh: 90, th2: 80, sh2: 84 },
      p: [["mat", 14, 106]],
      how: "Lie on your back, arms up, knees bent at 90°. Lower the opposite arm and leg toward the floor while your lower back stays flat.",
    },
    spl: {
      A: { t: -76, ua: 182, fa: 270, ua2: 120, fa2: 200, th: 104, sh: 104, an: ["foot", 100, 88] },
      B: { t: -80, ua: 182, fa: 270, ua2: 120, fa2: 200, th: 100, sh: 100, an: ["foot", 100, 88] },
      p: [["mat", 14, 108]],
      how: "On one forearm, elbow under the shoulder. Lift the hips so your body is one straight line. Hold and breathe.",
    },
    pal: {
      A: { ...STAND(60), ua: 190, fa: 60 },
      B: { ...STAND(60), ua: 88, fa: 90 },
      p: [["tower", 6, 10, 40, "wN"]],
      how: "Stand side-on to a cable at chest height. Press the handle straight out and resist the twist. Hold 2 seconds, bring it back.",
    },
    lst: {
      A: { hip: [52, 51], t: 70, foot: [50, 89], hand: [100, 46] },
      B: { hip: [44, 55], t: 95, foot: [50, 89], hand: [100, 46] },
      p: [["rack", 100, 46]],
      how: "Hold a bar or doorframe at hip height. Push your hips back and let your chest sink until you feel the lats stretch.",
    },
    thr: {
      A: {
        hip: [40, 70.5],
        t: 82,
        th: 180,
        sh: 270,
        ft: 268,
        ua: 180,
        us: 0.8,
        fa: 180,
        fs: 0.76,
        ua2: 180,
        us2: 0.8,
        fa2: 180,
        fs2: 0.76,
      },
      B: {
        hip: [40, 70.5],
        t: 82,
        th: 180,
        sh: 270,
        ft: 268,
        ua: 0,
        us: 1,
        fa: 0,
        fs: 1,
        ua2: 180,
        us2: 0.8,
        fa2: 180,
        fs2: 0.76,
      },
      p: [["mat", 10, 104]],
      how: "On hands and knees. Rotate one arm up toward the ceiling and follow it with your eyes, then thread it back under your body.",
    },
    hfs: {
      A: { hip: [60, 71], t: 0, foot: [78, 89], foot2: [38, 88.5], ft2: 268, ua: 150, fa: 120 },
      B: { hip: [65, 69], t: -8, foot: [78, 89], foot2: [38, 88.5], ft2: 268, ua: 150, fa: 120 },
      p: [["mat", 22, 98]],
      how: "Half-kneeling, back knee on the floor. Squeeze the back glute and shift your hips forward until the front of that hip stretches.",
    },
  };
  FIGS.msp = {
    ...FIGS.sdp,
    p: [["backF"], ["seatF", 63], ["handle2"]],
    how: "Seat height so the handles start at shoulder level. Press straight up, lower back to shoulder height.",
  };
  /* Figures for the alternative exercises (Swap). Same engine and conventions as above. */
  Object.assign(FIGS, {
    imp: {
      A: { hip: [46, 66], t: -25, foot: [66, 89], hand: [50, 45] },
      B: { hip: [46, 66], t: -25, foot: [66, 89], hand: [56, 26] },
      p: [["back"], ["bench", 30, 68, 26], ["marm", 72, 64]],
      how: "Seat height so the handles start level with your upper chest. Press up and slightly forward until your arms are straight, then lower slowly to the start.",
    },
    dfl: {
      A: { hip: [74, 65], t: 270, foot: [96, 89], ua: -8, us: 0.45, fa: -4, fs: 0.5 },
      B: { hip: [74, 65], t: 270, foot: [96, 89], ua: 0, us: 1, fa: 0, fs: 0.95 },
      p: [["bench", 30, 67, 50], ["db"]],
      how: "Lie on a flat bench, dumbbells above your chest, elbows slightly bent. Open the arms wide until the chest stretches, then bring them back together in a hugging arc.",
    },
    doe: {
      A: { hip: [48, 64], t: 0, foot: [66, 89], ua: 6, fa: 198 },
      B: { hip: [48, 64], t: 0, foot: [66, 89], ua: 8, fa: 366 },
      p: [["bench", 34, 66, 28], ["db"]],
      how: "Sit tall and hold one dumbbell overhead with both hands. Lower it behind your head by bending only the elbows, then straighten your arms. Elbows stay pointing up.",
    },
    mcr: {
      A: { hip: [44, 64], t: -10, foot: [62, 89], ua: 150, us: 0.8, fa: 22, fs: 0.8 },
      B: { hip: [44, 64], t: 40, foot: [62, 89], ua: 200, us: 0.8, fa: 72, fs: 0.8 },
      p: [["pad", 35, 60, 30, 34], ["bench", 30, 66, 30], ["chestpad"]],
      how: "Chest against the pad, hands on the handles. Curl your ribs toward your hips and breathe out, then return slowly. The hips stay on the seat, only the spine bends.",
    },
    lpd: {
      v: "f",
      A: { ...SEATF, ua: 28, fa: 14 },
      B: { ...SEATF, ua: 128, fa: 22 },
      p: [["seatF", 63], ["kneepadF"], ["toppulley", 60, 3], ["handle"]],
      how: "Grip the bar a bit wider than your shoulders. Pull it to your upper chest, driving the elbows down and back. Let the arms stretch fully at the top.",
    },
    scn: {
      A: { hip: [34, 70], t: 25, foot: [70, 78], ua: 90, fa: 88 },
      B: { hip: [34, 70], t: -6, foot: [70, 78], ua: 204, fa: 94 },
      p: [
        ["bench", 20, 72, 28],
        ["footplate", 74, 70, 88],
        ["tower", 112, 108, 72, "wN"],
      ],
      how: "Close, neutral grip. Row the handle to your belly button with the elbows brushing your sides, then lean forward slightly to stretch the lats.",
    },
    sdr: {
      A: { hip: [44, 54], t: 78, foot: [46, 89], foot2: [36, 89], hand2: [86, 65.5], ua: 180, fa: 180 },
      B: { hip: [44, 54], t: 78, foot: [46, 89], foot2: [36, 89], hand2: [86, 65.5], ua: 250, fa: 190 },
      p: [["bench", 79, 67, 34], ["db"]],
      how: "One hand on a bench, back flat, the other arm hanging. Row the dumbbell to your hip, elbow close to your body, then lower it all the way down.",
    },
    crf: {
      v: "f",
      A: { ...STANDF, ua: 104, us: 0.3, fa: 100, fs: 0.28 },
      B: { ...STANDF, ua: 92, us: 1, fa: 92, fs: 1 },
      p: [
        ["tower", 6, 9, 20, "wN"],
        ["tower", 114, 111, 20, "wF"],
      ],
      how: "Pulleys at head height, cables crossed: left handle in the right hand, right handle in the left. Sweep the arms out and back with almost straight elbows, then return slowly.",
    },
    drd: {
      A: { hip: [58.5, 50.5], t: 0, foot: [60, 89], ua: 180, fa: 180 },
      B: { hip: [40, 56], t: 76, foot: [60, 89], ua: 180, fa: 180 },
      p: [["db"]],
      how: "Dumbbells in front of your thighs, slight knee bend. Push your hips back and slide the dumbbells down your legs until the hamstrings stretch, then stand up by driving the hips forward.",
    },
    gsq: {
      A: { hip: [60, 50.5], t: 6, foot: [62, 89], ua: 150, fa: 330 },
      B: { hip: [46, 70], t: 34, foot: [62, 89], ua: 172, fa: 356 },
      p: [["db"]],
      how: "Hold one dumbbell against your chest. Sit down between your heels for 3 seconds, pause at the bottom, then stand up. Chest up, elbows inside the knees.",
    },
    cpr: {
      A: { hip: [34, 74], t: -62, foot: [61.5, 48.5], ft: 336, ua: 168, fa: 120 },
      B: { hip: [34, 74], t: -62, foot: [64, 46], ft: 382, ua: 168, fa: 120 },
      p: [["back"], ["bench", 20, 76, 24], ["sled"]],
      how: "Legs almost straight, only the balls of your feet on the bottom edge of the plate. Let the heels drop, pause, then push the plate away with your toes.",
    },
    ckr: {
      A: { hip: [56, 44], t: 0, ua: 180, fa: 90, th: 180, sh: 182 },
      B: { hip: [56, 44], t: -6, ua: 180, fa: 90, th: 78, sh: 172 },
      p: [["post", 45, 10], ["back"], ["armpad"]],
      how: "Forearms on the pads, back against the cushion. Raise your knees to at least hip height by rolling the pelvis up, then lower slowly. No swinging.",
    },
    mcp: {
      A: { hip: [42, 64], t: -8, foot: [60, 89], hand: [50, 46] },
      B: { hip: [42, 64], t: -8, foot: [60, 89], hand: [66, 42] },
      p: [["back"], ["bench", 28, 66, 28], ["marm", 60, 10]],
      how: "Seat height so the handles are level with the middle of your chest. Shoulder blades back, press until your arms are straight, then return slowly.",
    },
    idf: {
      A: { hip: [50, 66], t: -50, foot: [70, 89], ua: 36, us: 0.45, fa: 38, fs: 0.5 },
      B: { hip: [50, 66], t: -50, foot: [70, 89], ua: 40, us: 1, fa: 40, fs: 0.95 },
      p: [["back"], ["bench", 36, 68, 28], ["db"]],
      how: "Bench at about 30°. Open the arms wide with slightly bent elbows until the upper chest stretches, then bring the dumbbells together above your collarbones.",
    },
    chu: {
      v: "f",
      A: { hip: [60, 62], t: 0, hand: [70, 6], th: 178, ths: 0.85, sh: 184, shs: 0.5 },
      B: { hip: [60, 42], t: 0, hand: [70, 6], th: 176, ths: 0.85, sh: 186, shs: 0.5 },
      p: [["bar", 20, 100, 6]],
      how: "Palms facing you, hands shoulder-width. Pull until your chin is over the bar, then lower all the way to straight arms.",
    },
    mrw: {
      A: { hip: [40, 64], t: 6, foot: [60, 89], ua: 96, fa: 90 },
      B: { hip: [40, 64], t: 6, foot: [60, 89], ua: 218, fa: 96 },
      p: [["bench", 26, 66, 28], ["chestpad"], ["marm", 86, 70]],
      how: "Chest against the pad. Pull the handles back until your elbows pass your body, squeeze the shoulder blades together, then let the arms stretch forward.",
    },
    dpo: {
      A: { hip: [74, 65], t: 270, foot: [96, 89], ua: 268, fa: 262 },
      B: { hip: [74, 65], t: 270, foot: [96, 89], ua: 356, fa: 362 },
      p: [["bench", 30, 67, 50], ["db"]],
      how: "Lie on a bench holding one dumbbell above your chest with both hands. Lower it in an arc behind your head until the lats stretch, then pull it back over your chest with almost straight arms.",
    },
    bbc: {
      A: { ...STAND(56), ua: 180, fa: 180 },
      B: { ...STAND(56), ua: 186, fa: 18 },
      p: [["plate", "hand"]],
      how: "Shoulder-width grip, elbows by your sides. Curl the bar up without leaning back, then lower it in 2 seconds.",
    },
    dcr: {
      A: { hip: [62, 60], t: 246, th: 60, sh: 150, ua: 40, us: 0.6, fa: 290, fs: 0.55 },
      B: { hip: [62, 60], t: 296, th: 60, sh: 150, ua: 90, us: 0.6, fa: 340, fs: 0.55 },
      p: [
        ["pad", 28, 81.2, 68, 63.3, 1],
        ["roller", 80, 56, 3.2],
      ],
      how: "Hook your legs over the top of a decline bench, arms crossed on your chest. Curl your shoulders up toward your knees, then lower slowly without resting at the bottom.",
    },
    wlu: {
      A: { hip: [58, 51], t: 3, foot: [66, 89], foot2: [50, 89], ua: 180, fa: 180 },
      B: { hip: [58, 68], t: 6, foot: [76, 89], foot2: [38, 88.5], ft2: 268, ua: 180, fa: 180 },
      p: [["db"]],
      how: "Take a long step forward and lower until the back knee almost touches the floor. Push through the front heel and step straight into the next lunge.",
    },
    bdg: {
      A: {
        hip: [40, 70.5],
        t: 82,
        th: 180,
        sh: 270,
        ft: 268,
        th2: 180,
        sh2: 270,
        ft2: 268,
        ua: 180,
        us: 0.8,
        fa: 180,
        fs: 0.76,
        ua2: 180,
        us2: 0.8,
        fa2: 180,
        fs2: 0.76,
      },
      B: {
        hip: [40, 70.5],
        t: 82,
        th: 180,
        sh: 270,
        ft: 268,
        th2: 266,
        sh2: 266,
        ft2: 200,
        ua: 84,
        us: 1,
        fa: 84,
        fs: 1,
        ua2: 180,
        us2: 0.8,
        fa2: 180,
        fs2: 0.76,
      },
      p: [["mat", 6, 112]],
      how: "On hands and knees. Reach one arm forward and the opposite leg back until both are level with your body. Hold 2 seconds without letting the hips turn.",
    },
    sch: {
      v: "f",
      A: { ...STANDF, t: 4, ua: 174, fa: 177, ua2: -172, fa2: -176 },
      B: { ...STANDF, t: 0, ua: 174, fa: 177, ua2: -172, fa2: -176 },
      p: [["db1"]],
      how: "Hold one heavy dumbbell at your side like a suitcase. Stand perfectly upright and do not lean toward or away from the weight. Hold, then switch sides.",
    },
    plk: {
      A: { t: 82, ua: 178, fa: 92, th: 258, sh: 258, ft: 180, an: ["foot", 22, 84.5] },
      B: { t: 84, ua: 178, fa: 92, th: 259, sh: 259, ft: 180, an: ["foot", 22, 84.5] },
      p: [["mat", 10, 110]],
      how: "Forearms on the floor, elbows under the shoulders. Squeeze your glutes and keep one straight line from head to heels. Hold and breathe.",
    },
    chp: {
      A: { hip: [44, 78], t: 76, hd: 28, th: 108, sh: 268, ft: 268, hand: [97, 87] },
      B: { hip: [43, 79], t: 84, hd: 34, th: 110, sh: 268, ft: 268, hand: [101, 88] },
      p: [["mat", 20, 108]],
      how: "Kneel and sit back on your heels. Walk your hands forward as far as you can and let your chest sink toward the floor until the lats stretch.",
    },
    fre: {
      A: { hip: [72, 85], t: 282, foot: [94, 89], ua: 300, us: 0.6, fa: 250, fs: 0.6 },
      B: { hip: [72, 85], t: 275, hd: -28, foot: [94, 89], ua: 285, us: 0.6, fa: 240, fs: 0.6 },
      p: [
        ["mat", 14, 106],
        ["roller", 50, 87, 4.6],
      ],
      how: "Lie with a foam roller under your upper back, hands behind your head, hips on the floor. Lean back over the roller, breathe out, come back up. Move the roller a little and repeat.",
    },
    cst: {
      A: { hip: [58, 70], t: -4, foot: [76, 89], th2: 204, sh2: 318, ft2: 300, ua: 150, fa: 120 },
      B: { hip: [61, 71.7], t: -10, foot: [76, 89], th2: 214, sh2: 318, ft2: 300, ua: 150, fa: 120 },
      p: [
        ["mat", 30, 100],
        ["bench", 12, 74, 28],
      ],
      how: "Back knee on the floor with that foot up on a bench or couch behind you. Squeeze the glute of the back leg and bring your chest up until the front of the hip and thigh stretch.",
    },
  });
  FIGS.drf = {
    A: { hip: [44, 54], t: 76, foot: [48, 89], ua: 180, fa: 180 },
    B: { hip: [44, 54], t: 76, foot: [48, 89], ua: 196, us: 0.32, fa: 200, fs: 0.3 },
    p: [["db"]],
    how: "Hinge forward until your chest is almost parallel to the floor, dumbbells hanging under your shoulders. Raise them out to the sides with soft elbows, pause, then lower slowly.",
  };
  FIGS.sbp = {
    ...FIGS.trp,
    how: "Straight bar on a high pulley, elbows pinned to your sides. Push the bar down until your arms are straight, then let it rise to chest height.",
  };
  const EXM = {};
  for (const k in PROGRAM) for (const ex of PROGRAM[k].ex) EXM[ex.id] = ex.m;
  EXM.msp = "Front delts";
  /* Swap: every exercise has one alternative → [id, name, options].
   If the id is already an exercise of the plan, the swap uses that exercise's name, figure and logged history. */
  const ALT = {
    sdp: ["msp"],
    idp: ["imp", "Incline machine press"],
    clr: ["dlr"],
    pdk: [
      "dfl",
      "Dumbbell fly",
      { cue: "Think of hugging a big tree. The elbows keep the same slight bend the whole time." },
    ],
    ote: ["doe", "Dumbbell overhead extension"],
    ccr: ["mcr", "Machine crunch"],
    pup: [
      "lpd",
      "Lat pulldown",
      { cue: "Chest up, lean back only slightly. Start each rep by pulling the shoulder blades down." },
    ],
    csr: ["scn", "Seated cable row (close grip)"],
    kpd: [
      "sdr",
      "Single-arm dumbbell row",
      {
        per: "/side",
        cue: "Pull the elbow toward your hip, not straight up. That keeps the work in the lat.",
      },
    ],
    rpd: ["crf", "Cable rear-delt fly"],
    idc: ["ccu"],
    hsq: ["lpr"],
    rdl: ["drd", "Dumbbell RDL"],
    lex: [
      "gsq",
      "Goblet squat (slow)",
      { cue: "3 seconds down, 1 second pause. The slow tempo is what makes a light weight hard." },
    ],
    slc: ["llc"],
    scf: ["cpr", "Calf raise on leg press"],
    hlr: ["ckr", "Captain's chair knee raise", { bw: true }],
    bpr: ["mcp", "Machine chest press"],
    msp: ["sdp"],
    dlr: ["mlr"],
    lhf: ["idf", "Incline dumbbell fly"],
    trp: ["sbp", "Straight-bar pushdown"],
    ngp: [
      "chu",
      "Chin-ups",
      { bw: true, cue: "If you can't reach 8 reps yet, use a band or the assisted machine." },
    ],
    scr: ["mrw", "Machine row"],
    sap: [
      "dpo",
      "Dumbbell pullover",
      { cue: "Keep the elbows almost straight, so the lats do the work and not the triceps." },
    ],
    fpl: ["rpd"],
    ccu: ["bbc", "Barbell curl"],
    abw: ["dcr", "Decline crunch", { bw: true }],
    lpr: ["hsq"],
    bss: ["wlu", "Walking lunge", { per: "/side" }],
    llc: ["slc"],
    sca: ["scf"],
    mlr: ["clr"],
    dbg: ["bdg", "Bird dog", { per: "/side" }],
    spl: ["sch", "Suitcase hold", { per: "/side" }],
    pal: ["plk", "Plank"],
    lst: ["chp", "Child pose reach"],
    thr: ["fre", "Foam roller extension"],
    hfs: ["cst", "Couch stretch", { per: "/side" }],
  };
  const EX0 = {};
  for (const k in PROGRAM) for (const ex of PROGRAM[k].ex) if (!EX0[ex.id]) EX0[ex.id] = ex;
  for (const id in ALT) if (!EXM[ALT[id][0]]) EXM[ALT[id][0]] = EXM[id];
  const ALTC = {};
  // The alternative for a plan exercise. It keeps the slot's sets, reps, effort and rest; only the movement changes.
  function altOf(ex) {
    const a = ALT[ex.id];
    if (!a) return null;
    const ck = [ex.id, ex.s, ex.r, ex.e, ex.rest, ex.ss || ""].join("|");
    if (ALTC[ck]) return ALTC[ck];
    const base = EX0[a[0]],
      o = a[2] || {};
    return (ALTC[ck] = {
      ...ex,
      id: a[0],
      n: base ? base.n : a[1],
      cue: base ? base.cue : o.cue,
      bw: base ? !!base.bw : !!o.bw,
      per: base ? base.per : o.per,
      sw: ex.n,
      alt: true,
      orig: ex.id,
    });
  }
  // name, cue and options of any exercise id (plan exercise, alternative, or travel-only)
  const XINFO = {
    drf: {
      n: "Bent-over dumbbell rear-delt fly",
      cue: "Chest almost parallel to the floor, elbows slightly bent. Lead with the elbows and squeeze the shoulder blades only at the very top.",
    },
  };
  for (const id in ALT) {
    const a = ALT[id];
    if (!EX0[a[0]] && !XINFO[a[0]]) XINFO[a[0]] = { n: a[1], ...(a[2] || {}) };
  }
  const exInfo = (id) => EX0[id] || XINFO[id] || { n: id };
  EXM.drf = "Rear delts";
  // Travel mode: dumbbells, an adjustable bench and body weight. id → replacement id, null = nothing fits (skipped). Not listed = keep.
  const TRAVEL = {
    clr: "dlr",
    pdk: "dfl",
    ote: "doe",
    ccr: "dcr",
    pup: "sdr",
    kpd: "dpo",
    rpd: "drf",
    hsq: "gsq",
    rdl: "drd",
    lex: "wlu",
    slc: null,
    hlr: "dcr",
    msp: "sdp",
    lhf: "idf",
    trp: "doe",
    ngp: "sdr",
    scr: "csr",
    sap: "dpo",
    fpl: "drf",
    abw: "dcr",
    lpr: "gsq",
    llc: "drd",
    sca: "scf",
    mlr: "dlr",
    pal: "plk",
  };
  const TRAVEL_OK = new Set([
    ...Object.values(TRAVEL).filter(Boolean),
    "sdp",
    "idp",
    "csr",
    "idc",
    "scf",
    "bpr",
    "dlr",
    "bss",
    "ccu",
    "dbg",
    "spl",
    "lst",
    "thr",
    "hfs",
    "plk",
  ]);
  // An alternative used as a main exercise (in your own program) swaps back to the original, and travels like it.
  revAlt("");
  for (const id in XINFO) {
    const o = revAlt(id);
    if (!o || EX0[id]) continue;
    if (!ALT[id]) ALT[id] = [o];
    if (!(id in TRAVEL) && !TRAVEL_OK.has(id))
      TRAVEL[id] = TRAVEL_OK.has(o) ? o : TRAVEL[o] !== undefined ? TRAVEL[o] : null;
  }
  // Injury mode: what each sore area changes. swap → a gentler exercise, skip → hidden, light → 2 sets at about 60 %.
  const INJ = {
    Shoulder: {
      swap: { ote: "trp", doe: "trp", pup: "lpd", chu: "lpd", abw: "dcr", hlr: "dcr" },
      skip: ["sdp", "msp", "dpo", "pdk", "dfl", "lhf", "idf"],
      noLight: ["ote", "doe", "pup", "chu"],
      light: ["bpr", "mcp", "idp", "imp", "clr", "dlr", "mlr", "lpd", "ngp", "sap", "trp", "sbp"],
    },
    Elbow: {
      swap: { ote: "trp", doe: "trp", bbc: "ccu", pup: "lpd", chu: "lpd" },
      skip: [],
      light: ["trp", "sbp", "idc", "ccu", "lpd", "ngp", "kpd", "sap", "bpr", "mcp", "idp"],
    },
    Wrist: {
      swap: { bpr: "mcp", bbc: "ccu", abw: "dcr" },
      skip: [],
      light: ["idp", "sdp", "msp", "idc", "ccu", "doe", "dfl", "dlr", "rdl", "drd"],
    },
    "Lower back": {
      swap: { rdl: "slc", drd: "slc", hsq: "lpr", scf: "sca" },
      skip: ["abw"],
      noLight: ["rdl", "drd", "hsq"],
      light: ["lpr", "bss", "wlu", "gsq", "drf", "sdr", "hlr", "ckr", "dcr", "sca"],
    },
    Knee: { swap: { hsq: "lpr" }, skip: ["lex", "bss", "wlu"], light: ["lpr", "gsq", "slc", "llc"] },
  };
  const INJ_AREAS = Object.keys(INJ);
  function injRule(area, id, trav) {
    const R = INJ[area];
    if (!R) return null;
    if (R.skip.includes(id)) return "skip";
    const to = R.swap[id];
    if (to) {
      if (R.skip.includes(to)) return "skip";
      if (trav && !TRAVEL_OK.has(to)) return (R.noLight || []).includes(id) ? "skip" : "light";
      return to;
    } // no gentler option while travelling → lighter, or skipped if risky
    return R.light.includes(id) ? "light" : null;
  }
  // the rule for one slot: a swap that would repeat an exercise already in the day becomes a skip
  function injFor(d, i, area, id, trav) {
    const r = injRule(area, id, trav);
    if (
      r &&
      r !== "skip" &&
      r !== "light" &&
      wkOf(d).ex.some((e, j) => j !== i && ((trav && TRAVEL[e.id]) || e.id) === r)
    )
      return "skip";
    return r;
  }
  const XC = {};
  // a different movement in the same slot (keeps sets, reps, effort, rest)
  function mkEx(slot, id, extra) {
    const ck = [
      "mk",
      slot.id,
      slot.s,
      slot.r,
      slot.e,
      slot.rest,
      slot.ss || "",
      slot.alt ? 1 : 0,
      id,
      JSON.stringify(extra),
    ].join("|");
    if (XC[ck]) return XC[ck];
    const f = exInfo(id);
    return (XC[ck] = {
      ...slot,
      id,
      n: f.n,
      cue: f.cue,
      bw: !!f.bw,
      per: f.per,
      sw: slot.n,
      alt: false,
      orig: slot.orig || slot.id,
      ...extra,
    });
  }
  // the same movement with changed numbers (lighter, other rep range)
  function varEx(ex, extra) {
    const ck = [
      "v",
      ex.id,
      ex.s,
      ex.r,
      ex.e,
      ex.rest,
      ex.ss || "",
      ex.alt ? 1 : 0,
      ex.travel ? 1 : 0,
      ex.injS ? 1 : 0,
      ex.sw || "",
      JSON.stringify(extra),
    ].join("|");
    return XC[ck] || (XC[ck] = { ...ex, ...extra });
  }
  // ---- Plateau doctor: a lift with no progress for 3 sessions gets one concrete fix ----
  const lowRange = (r) => {
    const m = range(r);
    if (!m) return null;
    const g = Math.max(2, Math.ceil((m[1] - m[0]) / 2));
    return `${Math.max(4, m[0] - g)}–${m[0]}`;
  };
  function plReset(ex, w) {
    const st = /dumbbell/i.test(ex.n) && !BARBELL[ex.id] ? 2 : 2.5;
    let W = Math.round((w * 0.9) / st) * st;
    if (W >= w) W = w - st;
    return Math.max(st, Math.round(W * 10) / 10);
  }
  function plateauOf(ex, d) {
    return memo("pl|" + ex.id + "|" + d + "|" + (ex.alt ? 1 : 0), () => {
      if (ex.chk || ex.m === "Abs" || ex.travel || ex.inj || ex.injL || ex.plr) return null;
      const f = plFix()[ex.id],
        from = f ? f.d : "",
        inj = injList();
      // only normal training days count: no deloads, re-entry weeks, injury days or travel days
      const h = exHistory(ex.id).filter(
        (s) =>
          s.date < d &&
          s.date >= from &&
          !["deload", "re", "pre"].includes(phase(s.date).key) &&
          !inj.some((p) => p.from <= s.date && s.date <= p.to) &&
          !travelOn(s.date),
      );
      if (h.length < 4) return null;
      // progress = a better estimated max, a heavier top weight, or more reps at a weight you already used
      let best = -1,
        bi = -1,
        topW = -1;
      const repsAt = {};
      h.forEach((x, j) => {
        const sc = Math.max(...x.sets.map((q) => score(ex, q.w, q.r))),
          w = x.top.w,
          r = Math.max(...x.sets.filter((q) => q.w === w).map((q) => q.r));
        if (sc > best * 1.005 + 0.001 || w > topW + 0.01 || (repsAt[w] != null && r > repsAt[w])) bi = j;
        best = Math.max(best, sc);
        topW = Math.max(topW, w);
        repsAt[w] = Math.max(repsAt[w] ?? -1, r);
      });
      const stuck = h.length - 1 - bi;
      if (stuck < 3) return null;
      const last = h[h.length - 1],
        rr = range(ex.r);
      if (rr && last.sets.length && last.sets.every((q) => q.r >= rr[1])) return null; // top of the range: the "add weight" hint already covers it
      const sw = ex.alt ? null : altOf(ex),
        tried = (f && f.tried) || [];
      const opts = (ex.bw || !last.top.w ? ["reps", "swap"] : ["reset", "reps", "swap"]).filter(
        (x) => (x !== "swap" || sw) && (x !== "reps" || rr),
      );
      if (!opts.length) return null;
      const fix =
        stuck >= 7 && sw && !tried.includes("swap")
          ? "swap"
          : opts.find((x) => !tried.includes(x)) || opts[0];
      return { stuck, fix, last, sw };
    });
  }

  function joints(P, front) {
    const t = P.t || 0,
      H = P.hip ? P.hip.slice() : [0, 0];
    const m = (k, d) => P[k] ?? d;
    const S0 = mvp(H, t, SEG.t),
      head = mvp(S0, t + (P.hd || 0), 10.2);
    const shN = front ? mvp(S0, t + 90, 8.2) : S0,
      shF = front ? mvp(S0, t + 90, -8.2) : S0;
    const hpN = front ? mvp(H, t + 90, 4.6) : H,
      hpF = front ? mvp(H, t + 90, -4.6) : H;
    const mir = (p) => [2 * H[0] - p[0], p[1]];
    const far = (k) => P[k + "2"] ?? (front ? 2 * t - P[k] : P[k]);
    let eN, wN, eF, wF, kN, aN, kF, aF;
    if (P.hand) {
      eN = ik(shN, P.hand, SEG.u, SEG.f, m("eb", 1));
      wN = mvp(eN, angOf(eN, P.hand), SEG.f);
    } else {
      eN = mvp(shN, P.ua, SEG.u * m("us", 1));
      wN = mvp(eN, P.fa, SEG.f * m("fs", 1));
    }
    const h2 = P.hand2 || (P.hand && (front ? mir(P.hand) : P.hand));
    if (h2 && P.ua2 == null) {
      eF = ik(shF, h2, SEG.u, SEG.f, front ? -m("eb", 1) : m("eb", 1));
      wF = mvp(eF, angOf(eF, h2), SEG.f);
    } else {
      eF = mvp(shF, far("ua"), SEG.u * m("us2", m("us", 1)));
      wF = mvp(eF, far("fa"), SEG.f * m("fs2", m("fs", 1)));
    }
    if (P.foot) {
      kN = ik(hpN, P.foot, SEG.th, SEG.sh, m("kb", -1));
      aN = mvp(kN, angOf(kN, P.foot), SEG.sh);
    } else {
      kN = mvp(hpN, P.th, SEG.th * m("ths", 1));
      aN = mvp(kN, P.sh, SEG.sh * m("shs", 1));
    }
    const f2 = P.foot2 || (P.foot && (front ? mir(P.foot) : P.foot));
    if (f2 && P.th2 == null) {
      kF = ik(hpF, f2, SEG.th, SEG.sh, front ? -m("kb", -1) : m("kb", -1));
      aF = mvp(kF, angOf(kF, f2), SEG.sh);
    } else {
      kF = mvp(hpF, far("th"), SEG.th * m("ths", 1));
      aF = mvp(kF, far("sh"), SEG.sh * m("shs", 1));
    }
    const ftN = m("ft", front ? 168 : 90),
      ftF = P.ft2 ?? (front ? 2 * t - ftN : ftN);
    const tN = mvp(aN, ftN, front ? 3.4 : SEG.ft),
      tF = mvp(aF, ftF, front ? 3.4 : SEG.ft);
    const J = { hip: H, S: S0, head, shN, shF, hpN, hpF, eN, wN, eF, wF, kN, aN, kF, aF, tN, tF, ftN, ftF };
    if (P.an) {
      const map = { hip: "hip", foot: "aN", toe: "tN", hand: "wN", knee: "kN" },
        ref = J[map[P.an[0]]],
        dx = P.an[1] - ref[0],
        dy = P.an[2] - ref[1];
      for (const k in J) if (Array.isArray(J[k])) J[k] = [J[k][0] + dx, J[k][1] + dy];
    }
    return J;
  }
  function lerpPose(A, B, k) {
    const o = {};
    for (const key of new Set([...Object.keys(A), ...Object.keys(B)])) {
      const dflt = /^(us|fs|ths|shs)2?$/.test(key) ? 1 : undefined;
      const a = A[key] ?? dflt ?? B[key],
        b = B[key] ?? dflt ?? A[key];
      if (key === "an") o.an = [a[0], a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
      else if (Array.isArray(a)) o[key] = lerp2(a, b, k);
      else o[key] = a + (b - a) * k;
    }
    return o;
  }
  const posed = (F, k) => joints(lerpPose(F.A, F.B, k), F.v === "f");

  /* --- shape helpers --- */
  const f1 = (n) => Math.round(n * 10) / 10;
  function capsule(p1, r1, p2, r2) {
    const dx = p2[0] - p1[0],
      dy = p2[1] - p1[1],
      L = Math.hypot(dx, dy) || 0.001,
      ux = dx / L,
      uy = dy / L,
      nx = -uy,
      ny = ux;
    const a1 = [p1[0] + nx * r1, p1[1] + ny * r1],
      b1 = [p2[0] + nx * r2, p2[1] + ny * r2],
      b2 = [p2[0] - nx * r2, p2[1] - ny * r2],
      a2 = [p1[0] - nx * r1, p1[1] - ny * r1];
    return `M${f1(a1[0])},${f1(a1[1])}L${f1(b1[0])},${f1(b1[1])}A${r2},${r2} 0 0 0 ${f1(b2[0])},${f1(b2[1])}L${f1(a2[0])},${f1(a2[1])}A${r1},${r1} 0 0 0 ${f1(a1[0])},${f1(a1[1])}Z`;
  }
  function smooth(pts) {
    // closed Catmull-Rom spline through the points
    const n = pts.length;
    let d = `M${f1(pts[0][0])},${f1(pts[0][1])}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n],
        p1 = pts[i],
        p2 = pts[(i + 1) % n],
        p3 = pts[(i + 2) % n];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6],
        c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${f1(c1[0])},${f1(c1[1])} ${f1(c2[0])},${f1(c2[1])} ${f1(p2[0])},${f1(p2[1])}`;
    }
    return d + "Z";
  }
  const trailCache = {};
  function trailFor(id) {
    if (trailCache[id]) return trailCache[id];
    const F = FIGS[id],
      ja = posed(F, 0),
      jb = posed(F, 1);
    let best = "wN",
      bd = 0;
    for (const k of ["wN", "aN", "tN", "head", "hip"]) {
      const d = dist(ja[k], jb[k]);
      if (d > bd) {
        bd = d;
        best = k;
      }
    }
    let d = "";
    if (bd > 6)
      for (let i = 0; i <= 24; i++) {
        const p = posed(F, i / 24)[best];
        d += (i ? "L" : "M") + f1(p[0]) + "," + f1(p[1]);
      }
    return (trailCache[id] = { d: d || "M0,0", j: best, on: !!d, J0: ja });
  }

  function figPrims(F, J, id, k) {
    const front = F.v === "f",
      out = [],
      mus = EXM[id] || "",
      TR = trailFor(id),
      J0 = TR.J0;
    const PA = (d, c, extra) => out.push(["path", { d, ...(extra || {}) }, c]);
    const L = (a, b, c, w) =>
      out.push(["line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], "stroke-width": w || 2 }, c]);
    const C = (p, r, c, extra) => out.push(["circle", { cx: p[0], cy: p[1], r, ...(extra || {}) }, c]);
    const R = (x, y, w, h, c, rx = 1.8) =>
      out.push(["rect", { x, y, width: Math.max(0, w), height: Math.max(0, h), rx }, c]);
    const CAP = (a, ra, b, rb, c, extra) => PA(capsule(a, ra, b, rb), c, extra);
    const glow = { opacity: f1(0.38 + 0.62 * k) };
    // torso frame
    const H = J.hip,
      vx = J.S[0] - H[0],
      vy = J.S[1] - H[1],
      len = Math.hypot(vx, vy) || 1,
      ux = vx / len,
      uy = vy / len,
      nx = -uy,
      ny = ux;
    const tp = (f, q) => [H[0] + ux * len * f + nx * q, H[1] + uy * len * f + ny * q];
    const tps = (a) => a.map(([f, q]) => tp(f, q)),
      tpm = (a) => a.map(([f, q]) => tp(f, -q));
    const tAng = angOf(H, J.S);
    /* ----- equipment ----- */
    const stack = (x, lift) => {
      // cable tower with a weight stack that rises when the cable is pulled
      R(x - 5, 3, 2.4, 88, "eqf", 1);
      R(x + 2.6, 3, 2.4, 88, "eqf", 1);
      R(x - 5, 2, 10, 3, "eqf", 1.2);
      R(x - 6, 88.5, 12, 3, "eqf", 1);
      L([x - 1.2, 8], [x - 1.2, 88], "eqr", 0.6);
      L([x + 1.2, 8], [x + 1.2, 88], "eqr", 0.6);
      for (let i = 0; i < 3; i++) R(x - 3.6, 85.6 - i * 3, 7.2, 2.5, "stk", 0.6);
      for (let i = 3; i < 7; i++) R(x - 3.6, 85.6 - i * 3 - lift, 7.2, 2.5, i === 6 ? "stkt" : "stk", 0.6);
    };
    const pul = (p) => {
      C(p, 3.3, "pul");
      C(p, 1, "hub");
    };
    const props = F.p || [];
    const prop = (pr, layer) => {
      const [kind, a1, a2, a3, a4] = pr;
      if (layer === 0) {
        if (kind === "bench") {
          L([a1 + 4, a2 + 3], [a1 + 4, 90.5], "eqs", 2);
          L([a1 + a3 - 4, a2 + 3], [a1 + a3 - 4, 90.5], "eqs", 2);
          L([a1 + 1, 90.6], [a1 + 8, 90.6], "eqs", 2.4);
          L([a1 + a3 - 8, 90.6], [a1 + a3 - 1, 90.6], "eqs", 2.4);
          R(a1, a2, a3, 4.8, "eqp", 2.4);
        } else if (kind === "tower") {
          const hand = a4 === "wF" ? J.wF : J.wN,
            hand0 = a4 === "wF" ? J0.wF : J0.wN,
            pp = [a2, a3];
          const lift = Math.max(0, Math.min(15, (dist(pp, hand) - dist(pp, hand0)) * 0.6));
          stack(a1, lift);
          L(pp, hand, "cb", 1.1);
          pul(pp);
        } else if (kind === "toppulley") {
          R(a1 - 26, 1, 52, 2.6, "eqf", 1);
          L([a1, a2], lerp2(J.wN, J.wF, 0.5), "cb", 1.1);
          pul([a1, a2]);
        } else if (kind === "bar") {
          L([a1, 2], [a1, 91], "eqs", 2.4);
          L([a2, 2], [a2, 91], "eqs", 2.4);
          L([a1 - 3, a3], [a2 + 3, a3], "eqbar", 2.8);
        } else if (kind === "barc") {
          L([a1 - 16, 2], [a1 - 16, 91], "eqs", 2.2);
          L([a1 - 18, a2], [a1 + 6, a2], "eqs", 1.4);
          C([a1, a2], 2.8, "eqbarc");
        } else if (kind === "rack") {
          L([a1 + 4, a2], [a1 + 4, 91], "eqs", 2.4);
          C([a1, a2], 2.6, "eqbarc");
        } else if (kind === "block") R(a1, a2, a3, a4, "eqp", 1.4);
        else if (kind === "mat") R(a1, 89.6, a2 - a1, 2.2, "mat", 1.1);
        else if (kind === "seatF") {
          L([60, a1 + 4], [60, 89], "eqs", 3);
          L([47, 90.6], [73, 90.6], "eqs", 2.6);
          R(41, a1, 38, 4.8, "eqp", 2.4);
        } else if (kind === "backF") R(J.S[0] - 12, J.S[1] - 8, 24, J.hip[1] - J.S[1] + 7, "eqb", 5);
        else if (kind === "back") {
          const o = mvp(J.hip, tAng - 90, 5.4);
          PA(capsule(mvp(o, tAng, -3), 2.8, mvp(o, tAng, SEG.t + 7), 2.8), "eqpp");
        } else if (kind === "chestpad") {
          const o = mvp(J.hip, tAng + 90, 7.6),
            mid = mvp(o, tAng, 12);
          L([mid[0] + 1, mid[1]], [mid[0] + 5, 90.5], "eqs", 2);
          PA(capsule(mvp(o, tAng, 5), 2.8, mvp(o, tAng, SEG.t + 1), 2.8), "eqpp");
        } else if (kind === "fpads") {
          PA(capsule(lerp2(J.eN, J.wN, 0.05), 2.9, lerp2(J.eN, J.wN, 0.95), 2.9), "eqpp");
        } else if (kind === "footplate") L([a1, a2], [a1, a3], "eqbar", 3);
        else if (kind === "sled") {
          const d0 = J0.aN,
            an = angOf(J.hip, J.aN) + 90,
            dir = angOf(d0, posed(F, 1).aN);
          L(mvp(mvp(d0, dir, -6), an, 9), mvp(mvp(d0, dir, 34), an, 9), "eqs", 1.6);
          L(mvp(J.aN, an, 11), mvp(J.aN, an, -11), "eqbar", 3.4);
        } else if (kind === "plate" && a1 === "back") {
          const c = mvp(mvp(J.S, tAng - 90, 4.2), tAng, -1.5);
          C(c, 6.8, "plt");
          C(c, 4.3, "plt2");
          C(c, 1.4, "hub");
        } else if (kind === "lever") {
          const pv = mvp(J.kN, tAng + 90, 0),
            pad = mvp(J.aN, angOf(J.kN, J.aN), 1.5);
          L(pv, pad, "eqbar", 1.8);
          C(pv, 1.8, "eqbarc");
        } else if (kind === "marm") {
          L([a1, a2], J.wN, "eqbar", 2);
          C([a1, a2], 2.2, "eqbarc");
        } // machine lever from a pivot to the hands
        else if (kind === "pad") {
          if (pr[5]) {
            L([a1 + 2, a2], [a1 + 2, 90.5], "eqs", 2);
            L([a3 - 2, a4], [a3 - 2, 90.5], "eqs", 2);
          }
          PA(capsule([a1, a2], 2.8, [a3, a4], 2.8), "eqpp");
        } // fixed pad, optional legs
        else if (kind === "roller") {
          C([a1, a2], a3, "padc");
          C([a1, a2], a3 * 0.3, "hub");
        } else if (kind === "post") {
          L([a1, a2], [a1, 90.5], "eqs", 2.4);
          L([a1 - 5, 90.6], [a1 + 9, 90.6], "eqs", 2.4);
        } else if (kind === "armpad") PA(capsule(mvp(J.eN, 180, 3.4), 2.2, mvp(J.wN, 180, 3.4), 2.2), "eqpp"); // pad under the forearm
      } else {
        if (kind === "db") {
          for (const [e, w] of front
            ? [
                [J.eN, J.wN],
                [J.eF, J.wF],
              ]
            : [[J.eN, J.wN]]) {
            if (front) {
              const an = angOf(e, w) + 90,
                p1 = mvp(w, an, 5.2),
                p2 = mvp(w, an, -5.2);
              L(p1, p2, "dbh", 1.6);
              PA(capsule(mvp(p1, an, -1.4), 2.4, mvp(p1, an, 1.6), 2.4), "dbw");
              PA(capsule(mvp(p2, an, 1.4), 2.4, mvp(p2, an, -1.6), 2.4), "dbw");
            } else {
              C(w, 4.2, "dbw");
              C(w, 2.6, "dbr");
              C(w, 1.2, "hub");
            }
          }
        } else if (kind === "db1") {
          const an = angOf(J.eN, J.wN) + 90,
            p1 = mvp(J.wN, an, 5.2),
            p2 = mvp(J.wN, an, -5.2);
          L(p1, p2, "dbh", 1.6);
          PA(capsule(mvp(p1, an, -1.4), 2.6, mvp(p1, an, 1.6), 2.6), "dbw");
          PA(capsule(mvp(p2, an, 1.4), 2.6, mvp(p2, an, -1.6), 2.6), "dbw");
        } else if (kind === "marm") C(J.wN, 2.8, "padc");
        else if (kind === "plate" && a1 !== "back") {
          C(J.wN, 7.8, "plt");
          C(J.wN, 5, "plt2");
          C(J.wN, 1.5, "hub");
        } else if (kind === "lever") {
          C(mvp(J.aN, angOf(J.kN, J.aN), 1.5), 3.4, "padc");
        } else if (kind === "kneepad") {
          const p = mvp(J.kN, tAng - 180 + 180, 0);
          PA(capsule([p[0] - 5, p[1] - 4.6], 2.4, [p[0] + 3, p[1] - 4.6], 2.4), "padc");
        } else if (kind === "kneepadF") {
          R(46, 58.5, 28, 4.4, "padr", 2.2);
        } else if (kind === "elbowpads") {
          C(J.eN, 3.2, "padc");
          C(J.eF, 3.2, "padc");
        } else if (kind === "wheel") {
          const c = [J.wN[0], 85];
          C(c, 5, "whl");
          const r = c[0] * 9;
          L(mvp(c, r, 3.6), mvp(c, r + 180, 3.6), "spk", 1);
          L(mvp(c, r + 90, 3.6), mvp(c, r + 270, 3.6), "spk", 1);
          C(c, 1.4, "hub");
        } else if (kind === "handle") L(J.wN, J.wF, "eqbar", 2.2);
        else if (kind === "handle2") {
          C(J.wN, 2.8, "padc");
          C(J.wF, 2.8, "padc");
        }
      }
    };
    /* ----- scene ----- */
    const fx = front
      ? J.hip[0]
      : (Math.min(J.aN[0], J.aF[0], J.hip[0]) + Math.max(J.tN[0], J.tF[0], J.S[0])) / 2;
    out.push(["ellipse", { cx: fx, cy: 91.6, rx: 19, ry: 2 }, "shd"]);
    props.forEach((p) => prop(p, 0));
    PA(TR.d, "trl");
    /* ----- body ----- */
    const shoe = (a, ang, c) =>
      CAP(mvp(a, ang, front ? -0.4 : -1.6), front ? 1.7 : 2.1, mvp(a, ang, front ? 3.4 : SEG.ft), 1.5, c);
    const leg = (hp, kn, an, toeAng, c, sc, sho) => {
      CAP(hp, 4.2, kn, 2.8, c);
      CAP(kn, 2.9, an, 1.8, c);
      shoe(an, toeAng, sc);
      CAP(hp, 4.6, lerp2(hp, kn, 0.4), 3.9, sho);
    };
    const arm = (s, e, w, c) => {
      CAP(s, 3, e, 2.3, c);
      CAP(e, 2.4, w, 1.7, c);
      C(w, 2.2, c);
    };
    if (!front) {
      leg(J.hpF, J.kF, J.aF, J.ftF, "b2", "s2", "sh2");
      arm(J.shF, J.eF, J.wF, "b2");
    } else leg(J.hpF, J.kF, J.aF, J.ftF, "b1", "s1", "sho");
    // torso
    if (front)
      PA(
        smooth(
          tps([
            [-0.06, -6.8],
            [0.36, -6],
            [0.78, -9.4],
            [1.0, -10.6],
            [1.08, -4.5],
            [1.08, 4.5],
            [1.0, 10.6],
            [0.78, 9.4],
            [0.36, 6],
            [-0.06, 6.8],
          ]),
        ),
        "b1",
      );
    else
      PA(
        smooth(
          tps([
            [-0.06, -4.4],
            [0.38, -4.1],
            [0.74, -4.9],
            [1.02, -3.6],
            [1.08, 0.6],
            [0.98, 3.9],
            [0.78, 6.1],
            [0.46, 4.6],
            [0.1, 4.9],
            [-0.08, 1],
          ]),
        ),
        "b1",
      );
    // shorts
    if (front)
      PA(
        smooth(
          tps([
            [-0.12, -7.6],
            [0.17, -6.7],
            [0.17, 6.7],
            [-0.12, 7.6],
            [-0.22, 0],
          ]),
        ),
        "sho",
      );
    else
      PA(
        smooth(
          tps([
            [-0.12, -4.9],
            [0.17, -4.2],
            [0.17, 4.9],
            [-0.12, 5.4],
            [-0.2, 0.4],
          ]),
        ),
        "sho",
      );
    // torso muscles (glow brighter while lifting)
    if (mus === "Chest") {
      if (front) {
        const r = [
          [0.64, 0.8],
          [0.68, 8.4],
          [0.88, 9.2],
          [0.96, 0.8],
        ];
        PA(smooth(tps(r)), "hl", glow);
        PA(smooth(tpm(r)), "hl", glow);
      } else
        PA(
          smooth(
            tps([
              [0.6, 1.6],
              [0.64, 5.6],
              [0.84, 6.2],
              [0.98, 3.5],
              [0.9, 1.2],
            ]),
          ),
          "hl",
          glow,
        );
    }
    if (mus === "Lats") {
      if (front) {
        const r = [
          [0.4, 5.4],
          [0.86, 9.6],
          [0.82, 4.4],
        ];
        PA(smooth(tps(r)), "hl", glow);
        PA(smooth(tpm(r)), "hl", glow);
      } else
        PA(
          smooth(
            tps([
              [0.36, -1],
              [0.4, -4],
              [0.72, -4.8],
              [0.95, -3.3],
              [0.82, -0.6],
            ]),
          ),
          "hl",
          glow,
        );
    }
    if (mus === "Abs") {
      if (front) {
        PA(
          smooth(
            tps([
              [0.14, -3.4],
              [0.14, 3.4],
              [0.62, 3.6],
              [0.62, -3.6],
            ]),
          ),
          "hl",
          glow,
        );
        L(tp(0.14, 0), tp(0.62, 0), "ab", 0.7);
        L(tp(0.3, -3.4), tp(0.3, 3.4), "ab", 0.7);
        L(tp(0.46, -3.5), tp(0.46, 3.5), "ab", 0.7);
      } else {
        PA(
          smooth(
            tps([
              [0.12, 1.9],
              [0.13, 4.8],
              [0.58, 4.6],
              [0.6, 1.9],
            ]),
          ),
          "hl",
          glow,
        );
        L(tp(0.28, 2.2), tp(0.28, 4.7), "ab", 0.7);
        L(tp(0.44, 2.2), tp(0.44, 4.6), "ab", 0.7);
      }
    }
    // near leg
    leg(J.hpN, J.kN, J.aN, J.ftN, "b1", "s1", "sho");
    if (mus === "Quads" || mus === "Hamstrings") {
      const o = mus === "Quads" ? 1.1 : -1.1;
      for (const [h, kk] of front
        ? [
            [J.hpN, J.kN],
            [J.hpF, J.kF],
          ]
        : [[J.hpN, J.kN]]) {
        const a = angOf(h, kk) + (front ? 0 : 90);
        CAP(
          mvp(lerp2(h, kk, 0.42), a, front ? 0 : o),
          3,
          mvp(lerp2(h, kk, 0.9), a, front ? 0 : o),
          2.1,
          "hl",
          glow,
        );
      }
    }
    if (mus === "Calves")
      for (const [kk, a] of front
        ? [
            [J.kN, J.aN],
            [J.kF, J.aF],
          ]
        : [[J.kN, J.aN]])
        CAP(lerp2(kk, a, 0.1), 2.6, lerp2(kk, a, 0.58), 1.9, "hl", glow);
    // neck + head; the hair shows which way the figure faces
    CAP(J.S, 2.2, mvp(J.S, tAng, 5.2), 2, "b1");
    const hc = J.head;
    C(front ? mvp(hc, tAng, 0.9) : mvp(mvp(hc, tAng - 90, 1.2), tAng, 0.8), 6, "hair");
    C(front ? mvp(hc, tAng, -0.5) : mvp(hc, tAng + 90, 0.5), 5.5, "b1");
    if (!front) C(mvp(mvp(hc, tAng - 90, 0.6), tAng, -0.6), 1.3, "ear");
    // arms (front view: both visible)
    if (front) arm(J.shF, J.eF, J.wF, "b1");
    arm(J.shN, J.eN, J.wN, "b1");
    if (/delts/.test(mus))
      for (const [s, e] of front
        ? [
            [J.shN, J.eN],
            [J.shF, J.eF],
          ]
        : [[J.shN, J.eN]])
        CAP(s, 3.7, lerp2(s, e, 0.32), 2.8, "hl", glow);
    if (mus === "Biceps" || mus === "Triceps")
      for (const [s, e] of front
        ? [
            [J.shN, J.eN],
            [J.shF, J.eF],
          ]
        : [[J.shN, J.eN]])
        CAP(lerp2(s, e, 0.2), 2.4, lerp2(s, e, 0.82), 1.9, "hl", glow);
    props.forEach((p) => prop(p, 1));
    if (TR.on) {
      C(J[TR.j], 3.8, "dotg");
      C(J[TR.j], 1.8, "dot");
    } else {
      C([0, 0], 0, "dotg");
      C([0, 0], 0, "dot");
    }
    return out;
  }
  const NS = "http://www.w3.org/2000/svg";
  const vbCache = {};
  function thumbVB(id) {
    // zoom the card thumbnail onto the body across the whole rep
    if (vbCache[id]) return vbCache[id];
    const F = FIGS[id];
    let x0 = 1e9,
      y0 = 1e9,
      x1 = -1e9,
      y1 = -1e9;
    for (const k of [0, 0.5, 1]) {
      const J = posed(F, k);
      for (const n of [
        "hip",
        "S",
        "head",
        "shN",
        "shF",
        "eN",
        "wN",
        "eF",
        "wF",
        "kN",
        "aN",
        "kF",
        "aF",
        "tN",
        "tF",
      ]) {
        const q = J[n];
        x0 = Math.min(x0, q[0]);
        x1 = Math.max(x1, q[0]);
        y0 = Math.min(y0, q[1]);
        y1 = Math.max(y1, q[1]);
      }
    }
    x0 -= 8;
    x1 += 8;
    y0 -= 8;
    y1 = Math.max(y1 + 5, 93);
    let w = x1 - x0,
      h = y1 - y0;
    const ar = 86 / 72;
    if (w / h < ar) {
      const nw = h * ar;
      x0 -= (nw - w) / 2;
      w = nw;
    } else {
      const nh = w / ar;
      y0 -= nh - h;
      h = nh;
    }
    if (w < 64) {
      const s = 64 / w;
      x0 -= (64 - w) / 2;
      y0 -= h * s - h;
      w = 64;
      h *= s;
    }
    return (vbCache[id] = `${x0.toFixed(1)} ${y0.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`);
  }
  const THUMB = {};
  function thumbInner(id) {
    if (THUMB[id] == null) {
      const sv = document.createElementNS(NS, "svg");
      sv.dataset.fig = id;
      drawFig(sv, 1);
      THUMB[id] = sv.innerHTML;
    }
    return THUMB[id];
  }
  const figSVG = (id, big) =>
    !FIGS[id]
      ? ""
      : big
        ? `<svg class="fig big" data-fig="${id}" viewBox="0 0 120 96" aria-hidden="true"></svg>`
        : `<svg class="fig" data-fig="${id}" data-static="1" viewBox="${thumbVB(id)}" aria-hidden="true">${thumbInner(id)}</svg>`;
  function drawFig(svg, k) {
    const id = svg.dataset.fig,
      F = FIGS[id];
    if (!F) return;
    const pr = figPrims(F, posed(F, k), id, k);
    if (!svg._els || svg._els.length !== pr.length) {
      svg.innerHTML = '<line class="gr" x1="1" x2="119" y1="91.6" y2="91.6"/>';
      svg._els = pr.map(([tag, , c]) => {
        const e = document.createElementNS(NS, tag);
        e.setAttribute("class", c);
        svg.appendChild(e);
        return e;
      });
    }
    pr.forEach(([, a], i) => {
      const e = svg._els[i];
      for (const n in a) {
        const v = a[n];
        e.setAttribute(n, typeof v === "number" ? Math.round(v * 10) / 10 : v);
      }
    });
  }

  function figScan(root = document) {
    // cards get one still frame (the end of the movement); only the How-to card animates
    root.querySelectorAll("svg.fig.big").forEach((s) => {
      if (s._seen) return;
      s._seen = 1;
      s._time = 0;
      drawFig(s, s.classList.contains("big") && !REDUCED ? 0 : 1);
    });
  }
  // one rep: hold start, lift (~1 s), squeeze, lower slowly (~1.7 s)
  const TEMPO = [
      [350, "Get set"],
      [950, "Lift"],
      [400, "Squeeze"],
      [1700, "Lower slowly"],
    ],
    TEMPO_T = TEMPO.reduce((a, b) => a + b[0], 0);
  const easeOut = (x) => 1 - Math.pow(1 - x, 3),
    easeIO = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
  function tempoAt(ms) {
    let t = ms % TEMPO_T;
    if (t < TEMPO[0][0]) return [0, 0];
    t -= TEMPO[0][0];
    if (t < TEMPO[1][0]) return [easeOut(t / TEMPO[1][0]), 1];
    t -= TEMPO[1][0];
    if (t < TEMPO[2][0]) return [1, 2];
    t -= TEMPO[2][0];
    return [1 - easeIO(t / TEMPO[3][0]), 3];
  }
  let figRAF = 0,
    figPrev = 0,
    figLast = 0,
    FIG_PAUSE = false;
  function startFigLoop() {
    if (!figRAF && !REDUCED) {
      figPrev = 0;
      figRAF = requestAnimationFrame(figLoop);
    }
  }
  function figLoop(now) {
    const s = document.querySelector("#sheet.show svg.fig.big");
    if (!s || REDUCED) {
      figRAF = 0;
      return;
    } // the loop stops by itself when the card closes
    figRAF = requestAnimationFrame(figLoop);
    const dt = Math.min(100, now - (figPrev || now));
    figPrev = now;
    if (document.hidden || FIG_PAUSE) return;
    if (!s._paused) s._time = (s._time || 0) + dt * (s._speed || 1);
    if (now - figLast < 15) return;
    figLast = now;
    const [k, ph] = tempoAt(s._time || 0);
    drawFig(s, k);
    if (s._label) {
      const t = s._paused ? "Paused" : TEMPO[ph][1];
      if (s._label.textContent !== t) {
        s._label.textContent = t;
        s._label.dataset.ph = ph;
      }
    }
  }

  /* ================= icons ================= */
  const IC = {
    check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7"/></svg>',
    ok: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 12.3l2.7 2.7L16.2 9.4"/></svg>',
    half: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none"/></svg>',
    dot: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" stroke-dasharray="3 3"/></svg>',
    miss: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/></svg>',
    left: '<svg class="i" viewBox="0 0 24 24"><path d="M14.5 6l-6 6 6 6"/></svg>',
    right: '<svg class="i" viewBox="0 0 24 24"><path d="M9.5 6l6 6-6 6"/></svg>',
    flame:
      '<svg viewBox="0 0 24 24" stroke-linejoin="round"><path d="M12 21.5c-4 0-6.6-2.7-6.6-6.3 0-3.5 2.6-5.4 3.6-8.4.4 2 1.4 3.2 2.7 3.8.2-2.7 1.6-5.1 3.7-6.8-.3 3.3 3.2 5.7 3.2 10.5 0 4.3-2.8 7.2-6.6 7.2z"/></svg>',
  };

  /* ================= rendering ================= */
  const view = $("#view");

  const TAB_DEF = {
    today: ["Today", '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>'],
    progress: [
      "Progress",
      '<path d="M4 19.5h16"/><path d="M5 15.5l4.5-4.5 3.5 3L19 7.5"/><path d="M15 7.5h4v4"/>',
    ],
    food: [
      "Food",
      '<path d="M3.5 11.5h17a8.5 8.5 0 0 1-17 0z"/><path d="M9 8c0-1.6 1.2-2.1 1.2-3.7M13.6 8c0-1.6 1.2-2.1 1.2-3.7"/>',
    ],
    sleep: ["Sleep", '<path d="M19.5 14.6A8 8 0 1 1 9.4 4.5a6.4 6.4 0 0 0 10.1 10.1z"/>'],
    friends: [
      "Friends",
      '<circle cx="9" cy="8.5" r="3.3"/><path d="M3 19.5c.5-3.3 2.9-5.3 6-5.3s5.5 2 6 5.3"/><circle cx="16.8" cy="9.6" r="2.5"/><path d="M16.2 14.4c2.5-.1 4.4 1.6 4.8 4.6"/>',
    ],
  };

  const TAB_ALL = ["today", "progress", "food", "sleep", "friends"];
  let TABS = TAB_ALL.slice(),
    BOOTED = false;
  const tabOrder = () => {
    const o = (SET().ui.tabs || []).filter((t) => TAB_DEF[t]);
    return [...new Set([...o, ...TAB_ALL])].filter((t) => t !== "friends" || fbOK());
  }; // Friends only where accounts exist
  const tabHidden = () => (SET().ui.hide || []).filter((t) => TAB_DEF[t]);
  function buildTabs() {
    const box = document.querySelector(".tabs-in");
    if (!box) return;
    const hid = new Set(tabHidden());
    let vis = tabOrder().filter((t) => !hid.has(t));
    if (!vis.length) vis = ["today"];
    const key = vis.join(",");
    if (box.dataset.k !== key) {
      box.dataset.k = key;
      TABS = vis;
      box.querySelectorAll("[data-tab]").forEach((b) => b.remove());
      box.insertAdjacentHTML(
        "beforeend",
        vis
          .map(
            (t) =>
              `<button role="tab" data-tab="${t}" aria-selected="${t === S.tab}"><svg class="i" viewBox="0 0 24 24">${TAB_DEF[t][1]}</svg>${TAB_DEF[t][0]}</button>`,
          )
          .join(""),
      );
      box.style.setProperty("--tn", vis.length);
    }
    if (!TABS.includes(S.tab)) {
      S.tab = TABS[0];
      if (BOOTED) {
        if (location.hash !== "#" + S.tab) location.hash = S.tab;
        render(false);
      }
    }
    const ind = document.getElementById("ind");
    if (ind) ind.style.transform = `translateX(${TABS.indexOf(S.tab) * 100}%)`;
  }
  const CH = {};

  function syncTodayBtn() {
    const b = $("#gotoday"),
      show = S.tab === "today" && S.sel !== today();
    if (b.hidden === !show) return;
    b.hidden = !show;
    if (show && !REDUCED && b.animate)
      b.animate(
        [
          { opacity: 0, transform: "scale(.8)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 260, easing: "cubic-bezier(.3,1.4,.5,1)" },
      );
  }
  function goToday() {
    const t = today();
    if (S.sel === t) return;
    const fwd = S.sel < t;
    S.sel = t;
    S.edit = false;
    S.open.clear();
    render(false);
    scrollTo(0, 0);
    if (!REDUCED) view.classList.add(fwd ? "swipe-l" : "swipe-r");
    saveUI();
  }
  function setHeader(eyebrow, title) {
    $("#eyebrow").textContent = eyebrow;
    $("#title").textContent = title;
  }

  const ERRK = "aub.err";
  function logErr(msg) {
    try {
      const a = JSON.parse(localStorage.getItem(ERRK) || "[]");
      a.push({ t: new Date().toISOString(), tab: S.tab, m: String(msg).slice(0, 400) });
      localStorage.setItem(ERRK, JSON.stringify(a.slice(-15)));
    } catch (e) {}
  }
  const errLog = () => {
    try {
      return JSON.parse(localStorage.getItem(ERRK) || "[]");
    } catch (e) {
      return [];
    }
  };
  addEventListener("error", (e) =>
    logErr((e.message || "error") + (e.lineno ? " @" + e.lineno + ":" + e.colno : "")),
  );
  // Freeze detector: a heartbeat every 250 ms; if it arrives late while the app is on screen,
  // the app was stuck. Logged with the screen and the last taps, so a freeze can be traced.
  const TAPS = [];
  document.addEventListener(
    "click",
    (e) => {
      const b = e.target.closest("[data-act],[data-tab]");
      if (!b) return;
      TAPS.push(
        (b.dataset.act || "tab") +
          (b.dataset.tab ? ":" + b.dataset.tab : "") +
          (b.dataset.v ? ":" + String(b.dataset.v).slice(0, 12) : "") +
          (b.closest(".set") ? ":set" : ""),
      );
      if (TAPS.length > 8) TAPS.shift();
    },
    true,
  );
  let hbAt = performance.now(),
    hbSkip = false;
  document.addEventListener("visibilitychange", () => {
    hbSkip = true;
  });
  addEventListener("pageshow", () => {
    hbSkip = true;
  });
  setInterval(() => {
    const now = performance.now(),
      gap = now - hbAt;
    hbAt = now;
    if (hbSkip || document.hidden) {
      hbSkip = document.hidden;
      return;
    }
    if (gap > 1500)
      logErr(
        `Freeze: the app was stuck for ${(gap / 1000).toFixed(1)} s on ${S.tab}. Last taps: ${TAPS.join(", ") || "none"}`,
      );
  }, 250);
  addEventListener("unhandledrejection", (e) =>
    logErr("promise: " + ((e.reason && (e.reason.stack || e.reason.message)) || e.reason)),
  );

  function render(anim = true, dir = 0) {
    SWP_reg();
    try {
      renderView(anim, dir);
    } catch (e) {
      logErr((e && e.stack) || e);
      view.className = "view";
      view.innerHTML = `<section class="card"><h2 class="sec-t">This screen didn't load</h2><p class="small muted" style="margin-bottom:12px">Your data is safe. Try again, and if it keeps happening, copy the error log in Settings and send it to Claude.</p><button class="btn" data-act="retry">Try again</button></section>`;
    }
  }

  function renderView(anim = true, dir = 0) {
    const fn =
      {
        today: vToday,
        progress: vProgress,
        food: vFood,
        sleep: vSleep,
        friends: () => vFriends(anim),
      }[S.tab] || vToday;
    syncLevelBadge();
    for (const k in CH) delete CH[k];
    view.innerHTML = fn();
    fxPage();
    syncStw();
    view.querySelectorAll(".note-pill").forEach((b) => {
      b.querySelector("span").textContent = notes()[b.dataset.v] || "";
    });
    if (S.tab === "sleep" || S.tab === "today") {
      setTimeout(garAuto, 400);
    }
    figScan(view);
    view.className = "view";
    if (anim && !REDUCED) {
      [...view.children].forEach((c, i) =>
        c.style.setProperty("--d", S.tab === "friends" ? 0 : Math.min(i, 9)),
      );
      view.offsetWidth;
      view.classList.add("enter");
      if (dir) {
        view.classList.add(dir > 0 ? "in-r" : "in-l");
      }
      countUp();
      growBars(view);
      tlReveal();
    } else {
      view.querySelectorAll("[data-count]").forEach((el) => (el.textContent = el.dataset.count));
    }
    document
      .querySelectorAll(".tabs [data-tab]")
      .forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === S.tab));
    document.documentElement.style.setProperty(
      "--glow",
      {
        home: TYPES[wkOf(today()).type],
        today: TYPES[wkOf(S.sel).type],
        week: "var(--pull)",
        progress: "var(--push)",
        food: "var(--legs)",
        sleep: "var(--core)",
        friends: "var(--push)",
      }[S.tab],
    );
    $("#ind").style.transform = `translateX(${TABS.indexOf(S.tab) * 100}%)`;
    syncTodayBtn();
  }
  let pendingSoft = false;
  function softRender() {
    const a = document.activeElement;
    if (a && view.contains(a) && (a.tagName === "INPUT" || a.tagName === "SELECT")) {
      pendingSoft = true;
      return;
    }
    pendingSoft = false;
    const y = scrollY;
    render(false);
    scrollTo(0, y);
  }
  view.addEventListener("focusout", () =>
    setTimeout(() => {
      if (pendingSoft) softRender();
    }, 50),
  );

  let tlRevealObs = null;

  function tlReveal() {
    view.querySelectorAll(".tln.done").forEach((e, s) => e.style.setProperty("--ri", s));
    if (REDUCED || !("IntersectionObserver" in window)) {
      return;
    }
    if (tlRevealObs) {
      tlRevealObs.disconnect();
    }
    tlRevealObs = new IntersectionObserver(
      (e) =>
        e.forEach((s) => {
          if (s.isIntersecting) {
            s.target.classList.add("rv-in");
            tlRevealObs.unobserve(s.target);
            setTimeout(() => s.target.classList.remove("rv", "rv-in"), 800);
          }
        }),
      {
        rootMargin: "0px 0px -6% 0px",
      },
    );
    const t = innerHeight;
    view
      .querySelectorAll(
        ":scope > section, :scope > .card, :scope > button.card, .tlist .tln, .fold, .ptiles > .pt",
      )
      .forEach((e) => {
        if (!(e.closest(".rv") || e.getBoundingClientRect().top < t + 10)) {
          e.classList.add("rv");
          tlRevealObs.observe(e);
        }
      });
  }

  {
    let t = false;
    addEventListener(
      "scroll",
      () => {
        const e = scrollY > 4;
        if (e !== t) {
          t = e;
          const s = document.querySelector(".top");
          if (s) {
            s.classList.toggle("sc", e);
          }
        }
      },
      {
        passive: true,
      },
    );
  }

  function countUp(t = view) {
    t.querySelectorAll("[data-count]").forEach((el) => {
      const end = parseFloat(el.dataset.count);
      const dec = (el.dataset.count.split(".")[1] || "").length;
      if (!isFinite(end)) {
        el.textContent = el.dataset.count;
        return;
      }
      const t0 = performance.now();
      const D = 750;
      const step = (t) => {
        const p = Math.min(1, (t - t0) / D);
        const e = 1 - Math.pow(1 - p, 3);
        el.textContent = (end * e).toFixed(dec);
        if (p < 1) {
          requestAnimationFrame(step);
        }
      };
      requestAnimationFrame(step);
    });
  }

  /* ---------- TODAY ---------- */
  function strip(sel) {
    const mon = mondayOf(sel);
    const t = today();
    let h = '<div class="strip">';
    for (let i = 0; i < 7; i++) {
      const d = addD(mon, i);
      const wk = wkOf(d);
      const st = statusOf(d);
      const dot = st === "done" ? "full" : st === "partial" ? "half" : "";
      h += `<button data-act="day" data-d="${d}" style="--c:${TYPES[wk.type]}" ${d === sel ? 'aria-current="date"' : ""} class="${d === t ? "is-today" : ""}" aria-label="${fLong(d)}, ${wk.name}">
      <span class="dl">${WD[dow(d)].slice(0, 2).toUpperCase()}</span><span class="dn">${parse(d).getDate()}</span><span class="dot ${dot}"></span></button>`;
    }
    return h + "</div>";
  }
  function ring(ok, tot, size = 86) {
    const r = 36,
      C = 2 * Math.PI * r,
      off = C * (1 - (tot ? ok / tot : 0));
    return `<div class="ring" aria-label="${ok} of ${tot} sets done"><svg viewBox="0 0 86 86"><circle class="trk" cx="43" cy="43" r="${r}" fill="none" stroke-width="8"/>
    <circle class="val" id="rval" cx="43" cy="43" r="${r}" fill="none" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/></svg>
    <div class="rt"><div><b class="num" id="rok">${ok}/${tot}</b><small>sets</small></div></div></div>`;
  }
  // a rest day: no exercises, the weigh-in stays
  const restRing = () =>
    `<div class="ring rest-ring" aria-hidden="true"><svg class="i" viewBox="0 0 24 24">${TAB_DEF.sleep[1]}</svg></div>`;
  function restBody(d) {
    const doc = dayDoc(d),
      avg = weekAvgBW(mondayOf(d));
    return `<section class="card small muted rest-c" style="--c:var(--core)">Rest days are part of the plan: muscle is built while you recover. A walk, stretching or nothing at all are all fine.</section>
    <section class="card"><div class="field"><div><div class="sec-t" style="margin:0">Morning weight</div>
      <div class="small muted">After the toilet, before eating${avg ? ` · week avg <b class="num">${avg.toFixed(1)}</b> kg` : ""}</div></div>
      <div style="display:flex;align-items:center"><input class="in" id="bw" data-f="bw" inputmode="decimal" placeholder="${(() => {
        const pv = bwSeries()
          .filter((x) => x.date < d)
          .pop();
        return pv ? kg(pv.v) : "kg";
      })()}" value="${doc && doc.bw != null ? kg(doc.bw) : ""}" aria-label="Body weight in kg"><span class="unit">kg</span></div></div></section>`;
  }

  function modeBar(t) {
    const e = wkOf(t);
    const s = TYPES[e.type];
    const a = isExpress(t);
    const n = expWeeks().includes(mondayOf(t));
    const o = travelOn(t);
    return `<div class="tbar mode" style="--c:${s}"><div class="seg" role="group" aria-label="Workout length">
        <button data-act="mode" data-v="full" aria-pressed="${!a}">Full</button><button data-act="mode" data-v="express" aria-pressed="${a}">Express</button></div>
        <span class="tb-r"><button class="linkb" data-act="progedit">Edit plan</button><button class="linkb" data-act="edit">${S.edit ? "Done" : "Reorder"}</button></span></div>
      <div class="tbar chips" style="--c:${s}"><button class="tchip ${n ? "on" : ""}" data-act="expweek" aria-pressed="${n}"><span class="tick">${IC.check}</span>Exam week</button>
        <button class="tchip ${o ? "on" : ""}" data-act="travel" aria-pressed="${o}"><span class="tick">${IC.check}</span>Travel</button>
        <button class="tchip ${sickOn(t) ? "on" : ""}" data-act="sickopen" aria-pressed="${sickOn(t)}" style="--c:var(--sick)"><span class="tick">${IC.check}</span>Sick</button></div>
      ${a ? `<p class="small muted exp-note"><b style="color:var(--fg)">Express \xB7 about ${e.light ? 8 : 25} min.</b> ${expWhy(t)}${n ? " On for this whole week." : ""}</p>` : ""}
      ${o ? `<p class="small muted exp-note"><b style="color:var(--fg)">Travel mode.</b> ${e.light ? "Nothing to change today: it's all body weight." : `Dumbbells, a bench and body weight only.${travSum(t)} On until you switch it off.`}</p>` : ""}`;
  }

  const setsShort = (t, e, s) => {
    const a = setsText(t, e, s);
    return /^✓( · ✓)*$/.test(a) ? `${e.length} ${e.length === 1 ? "set" : "sets"} done` : a;
  };

  const setsText = (t, e, s) =>
    holdOf(t)
      ? e
          .map((a) =>
            a && (a.t != null || a.t2 != null)
              ? holdSides(t) === 2
                ? `${fmtS(a.t || 0)} / ${fmtS(a.t2 || 0)}`
                : fmtS(a.t)
              : "\u2713",
          )
          .join(" \xB7 ") + (e.some((a) => a && a.pr) ? " \u2605" : "")
      : t.chk
        ? `${s} \xD7 ${t.r}${t.per ? " " + t.per : ""}`
        : e
            .map((a) =>
              a.w != null || a.r != null
                ? `${a.w ? kg(a.w) + "\xD7" : ""}${a.r ?? "\u2013"}${a.dk && (a.dw != null || a.dr != null) ? ` \u2198 ${a.dw ? kg(a.dw) + "\xD7" : ""}${a.dr ?? "max"}` : ""}${a.pr ? " \u2605" : ""}`
                : "\u2713",
            )
            .join(" \xB7 ");

  const notTiles = () => SET().ui.layout !== "tiles";

  const trackOn = () => SET().style === "track";

  function trackBand(t, e) {
    if (!trackOn() || REDUCED) {
      return;
    }
    const s = $("#tband");
    if (s) {
      s.remove();
    }
    const a = document.createElement("div");
    a.id = "tband";
    a.setAttribute("aria-hidden", "true");
    if (e) {
      a.style.setProperty("--tbc", e);
    }
    a.innerHTML = `<div>${`<span>${escH(t)}</span><i>///</i>`.repeat(5)}</div>`;
    document.body.appendChild(a);
    setTimeout(() => a.classList.add("out"), 2700);
    setTimeout(() => a.remove(), 3150);
  }

  function trackBoom(t, e, s) {
    if (!(!trackOn() || REDUCED)) {
      setTimeout(() => {
        if (t && t.isConnected) {
          t.classList.remove("tshake");
          t.offsetWidth;
          t.classList.add("tshake");
          setTimeout(() => t.classList.remove("tshake"), 500);
        }
        trackBand(e, s);
      }, 260);
    }
  }

  const funOn = () => !trackOn() && !REDUCED;

  function fxEl(t, e, s) {
    const a = document.createElement("div");
    a.className = t;
    a.setAttribute("aria-hidden", "true");
    a.style.left = Math.round(e) + "px";
    a.style.top = Math.round(s) + "px";
    document.body.appendChild(a);
    return a;
  }

  const clampX = (t, e = 24) => Math.max(e, Math.min(innerWidth - e, t));

  function funTick(t, e, s) {
    if (!funOn() || !t) {
      return;
    }
    const a = t.getBoundingClientRect();
    if (a.bottom < 0 || a.top > innerHeight) {
      return;
    }
    const n = fxEl("fbub", clampX(a.left + a.width / 2, 34), a.top - 4);
    n.style.setProperty("--c", s);
    n.textContent = `${e.ok}/${e.tot}`;
    setTimeout(() => n.remove(), 1e3);
  }

  function funRecord(t) {
    if (!funOn()) {
      return;
    }
    const e = t
      ? t.getBoundingClientRect()
      : {
          left: 0,
          width: innerWidth,
          top: innerHeight * 0.4,
          height: 0,
        };
    const s = t && t.closest(".ex");
    const a = fxEl("fstk", clampX(e.left + e.width / 2, 80), e.top - 6);
    a.innerHTML =
      '<svg viewBox="0 0 24 24"><path d="M12 2.8l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.6l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/></svg>New record';
    setTimeout(() => a.remove(), 1900);
    const n = t && t.querySelector(".chk");
    const o = n ? n.getBoundingClientRect() : e;
    const i = o.left + o.width / 2;
    const l = o.top + o.height / 2;
    for (let r = 0; r < 14; r++) {
      const c = fxEl("fstar", i, l);
      const d = (r / 14) * Math.PI * 2 + Math.random() * 0.3;
      const p = 46 + Math.random() * 40;
      const h = Math.max(8 - i, Math.min(innerWidth - 8 - i, Math.cos(d) * p));
      const f = Math.sin(d) * p;
      c.animate(
        [
          {
            transform: "translate(-50%,-50%) scale(.2) rotate(0)",
            opacity: 1,
          },
          {
            transform: `translate(calc(-50% + ${h}px),calc(-50% + ${f}px)) scale(1) rotate(${140 + r * 20}deg)`,
            opacity: 1,
            offset: 0.55,
          },
          {
            transform: `translate(calc(-50% + ${h * 1.15}px),calc(-50% + ${f * 1.15 + 26}px)) scale(.4) rotate(${260 + r * 20}deg)`,
            opacity: 0,
          },
        ],
        {
          duration: 900 + Math.random() * 300,
          easing: "cubic-bezier(.2,.8,.3,1)",
          delay: 120,
        },
      ).onfinish = () => c.remove();
    }
    if (s) {
      s.classList.remove("fgold");
      s.offsetWidth;
      s.classList.add("fgold");
      setTimeout(() => s.classList.remove("fgold"), 1500);
    }
  }

  function funStamp(t, e) {
    if (!funOn() || !t) {
      return;
    }
    const s = t.getBoundingClientRect();
    if (s.bottom < 0 || s.top > innerHeight) {
      return;
    }
    const a = fxEl("fstamp", clampX(innerWidth / 2, 60), s.top + s.height / 2);
    a.style.setProperty("--c", e);
    a.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    setTimeout(() => a.remove(), 1300);
  }

  function funFireworks() {
    if (!funOn()) {
      return;
    }
    const t = ["var(--push)", "var(--pull)", "var(--legs)", "var(--core)", "#FFC53D"];
    for (let e = 0; e < 4; e++)
      setTimeout(
        () => {
          const s = 110 + Math.random() * Math.max(10, innerWidth - 220);
          const a = innerHeight * (0.18 + Math.random() * 0.3);
          const n = t[e % t.length];
          const o = fxEl("fflash", s, a);
          o.style.setProperty("--c", n);
          setTimeout(() => o.remove(), 600);
          for (let i = 0; i < 18; i++) {
            const l = fxEl("fspark", s, a);
            const r = (i / 18) * Math.PI * 2;
            const c = 60 + Math.random() * 26;
            const d = Math.cos(r) * c;
            const p = Math.sin(r) * c;
            l.style.background = n;
            l.animate(
              [
                {
                  transform: "translate(-50%,-50%) scale(1)",
                  opacity: 1,
                },
                {
                  transform: `translate(calc(-50% + ${d}px),calc(-50% + ${p}px)) scale(.9)`,
                  opacity: 1,
                  offset: 0.5,
                },
                {
                  transform: `translate(calc(-50% + ${d * 1.1}px),calc(-50% + ${p * 1.1 + 40}px)) scale(.2)`,
                  opacity: 0,
                },
              ],
              {
                duration: 1100,
                easing: "cubic-bezier(.15,.75,.35,1)",
              },
            ).onfinish = () => l.remove();
          }
        },
        250 + e * 330,
      );
  }

  function fxWait(t, e = 0) {
    if (e < 40 && document.querySelector("#lvfx,.qchest,.trfx,.yrx")) {
      return setTimeout(() => fxWait(t, e + 1), 500);
    }
    t();
  }

  let xpLandAt = 0;

  let xpBadgeT = 0;

  let xpRingAt = 0;

  function xpFly(t, e, s = {}) {
    const a = $("#lvlbtn");
    if (REDUCED || !a || !e) {
      return;
    }
    const n = a.getBoundingClientRect();
    if (!n.width || n.bottom < 0) {
      return;
    }
    let o;
    let i;
    if (t && t.getBoundingClientRect) {
      const f = t.getBoundingClientRect();
      o = f.left + f.width / 2;
      i = f.top + f.height / 2;
    } else {
      if (t && t.x != null) {
        o = t.x;
        i = t.y;
      } else {
        o = innerWidth / 2;
        i = innerHeight * 0.45;
      }
    }
    if (i < -30 || i > innerHeight + 30) {
      return;
    }
    o = clampX(o, 14);
    const l = n.left + n.width / 2;
    const r = n.top + n.height / 2;
    const c = trackOn();
    const d = s.col || "#FFC53D";
    const p = Math.min(24, e <= 1 ? 6 : e <= 5 ? 11 : 12 + Math.round(e / 3));
    let h = 1e9;
    for (let f = 0; f < p; f++) {
      const m = fxEl("xpo" + (c ? " t" : "") + (f % 3 === 0 ? " big" : ""), o, i);
      m.style.setProperty("--t", d);
      const y = clampX(o + (Math.random() - 0.5) * (e > 5 ? 150 : 80), 10);
      const g = Math.max(8, i - 20 - Math.random() * (e > 5 ? 110 : 60));
      const w = clampX((y + l) / 2 + (Math.random() - 0.5) * 180, 12);
      const k = Math.max(0, Math.min(g, r) - 30 - Math.random() * 90);
      const b = [
        {
          transform: "translate(-50%,-50%) scale(.2)",
          opacity: 0,
          offset: 0,
        },
        {
          transform: `translate(calc(-50% + ${(y - o).toFixed(1)}px),calc(-50% + ${(g - i).toFixed(1)}px)) scale(1.2)`,
          opacity: 1,
          offset: 0.2,
        },
      ];
      for (let T = 1; T <= 10; T++) {
        const M = T / 10;
        const I = 1 - M;
        const E = I * I * y + 2 * I * M * w + M * M * l;
        const v = I * I * g + 2 * I * M * k + M * M * r;
        b.push({
          transform: `translate(calc(-50% + ${(E - o).toFixed(1)}px),calc(-50% + ${(v - i).toFixed(1)}px)) scale(${(1.15 - 0.75 * M).toFixed(2)}) rotate(${Math.round(M * 280)}deg)`,
          opacity: 1,
          offset: +(0.2 + 0.8 * M).toFixed(3),
        });
      }
      const F = 900 + Math.random() * 300;
      const L = f * (p > 10 ? 38 : 55) + Math.random() * 40;
      h = Math.min(h, L + F);
      const A = m.animate(b, {
        duration: F,
        delay: L,
        easing: "cubic-bezier(.5,0,.6,1)",
        fill: "both",
      });
      A.onfinish = () => {
        m.remove();
        xpRingPulse(a, d);
      };
      if (f % 2 === 0) {
        for (const T of [45, 90]) {
          const M = fxEl("xpo tr" + (c ? " t" : ""), o, i);
          M.style.setProperty("--t", d);
          M.style.opacity = T > 45 ? 0.35 : 0.6;
          M.animate(b, {
            duration: F,
            delay: L + T,
            easing: "cubic-bezier(.5,0,.6,1)",
            fill: "both",
          }).onfinish = () => M.remove();
        }
      }
    }
    if (s.label !== false && e > 1) {
      const f = fxEl("xpl" + (c ? " t" : ""), o, i - 18);
      f.style.setProperty("--t", d);
      f.innerHTML = `+${e}<small>${s.label || "XP"}</small>`;
      setTimeout(() => f.remove(), 1500);
    }
    xpLandAt = Math.max(xpLandAt, Date.now() + h);
    setTimeout(() => {
      const f = fxEl("xpn" + (c ? " t" : ""), l, n.bottom + 10);
      f.style.setProperty("--t", d);
      f.textContent = `+${e}`;
      setTimeout(() => f.remove(), 1300);
    }, h);
  }

  function xpRingPulse(t, e) {
    const s = Date.now();
    if (s - xpRingAt < 110) {
      return;
    }
    xpRingAt = s;
    const a = t.getBoundingClientRect();
    const n = fxEl("xpr" + (trackOn() ? " t" : ""), a.left + a.width / 2, a.top + a.height / 2);
    n.style.setProperty("--t", e);
    setTimeout(() => n.remove(), 650);
    t.getAnimations().forEach((o) => o.cancel());
    t.animate(
      [
        {
          transform: "scale(1)",
        },
        {
          transform: "scale(1.22) rotate(-6deg)",
        },
        {
          transform: "scale(.96) rotate(3deg)",
        },
        {
          transform: "scale(1)",
        },
      ],
      {
        duration: 420,
        easing: "cubic-bezier(.3,1.5,.5,1)",
      },
    );
  }

  let kcW = 0;

  function lvPendX() {
    if (xpLandAt > Date.now()) {
      return true;
    }
    try {
      return !!LVK && +LVK.split(":")[0] < levelNow().L;
    } catch {
      return false;
    }
  }

  function questChest() {
    if (REDUCED) {
      return toast(`Bonus quest done \xB7 +${QUEST_PTS} points`);
    }
    if ($(".qchest")) {
      return;
    }
    if ($("#lvfx,.trfx")) {
      return setTimeout(questChest, 900);
    }
    if (kcW < 8 && lvPendX()) {
      kcW++;
      return setTimeout(questChest, 900);
    }
    kcW = 0;
    const t = document.createElement("div");
    t.className = "qchest" + (trackOn() ? " t" : "");
    t.setAttribute("role", "dialog");
    t.setAttribute("aria-label", `Bonus quest done. ${QUEST_PTS} points. Tap to collect`);
    t.innerHTML = `<div class="qc-bg"></div><div class="qc-rays"></div><div class="qc-box">${CHEST_SVG}</div><div class="qc-txt"><span class="qc-l">Bonus quest done</span><b class="num">+${QUEST_PTS}</b><small>points</small></div><div class="lvfx-hint">Tap to collect</div>`;
    document.body.appendChild(t);
    SND.tick();
    let e = false;
    let s = false;
    const a = () => {
      if (!e) {
        e = true;
        t.classList.add("open");
        SND.pr();
        chestBurst(t);
      }
    };
    const n = () => {
      if (!s) {
        s = true;
        a();
        xpFly(t.querySelector(".qc-box"), QUEST_PTS, {
          col: "#FFC53D",
          label: false,
        });
        t.classList.add("out");
        setTimeout(() => t.remove(), 500);
      }
    };
    setTimeout(a, 1300);
    setTimeout(n, 3300);
    t.addEventListener("click", () => (e ? n() : a()));
  }

  function chestBurst(t) {
    const e = t.querySelector(".qc-box").getBoundingClientRect();
    const s = e.left + e.width / 2;
    const a = e.top + e.height * 0.45;
    for (let n = 0; n < 26; n++) {
      const o = document.createElement("i");
      o.className = n % 4 === 0 ? "qc-gem" : "qc-coin";
      o.style.left = s + "px";
      o.style.top = a + "px";
      t.appendChild(o);
      const i = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
      const l = 120 + Math.random() * 170;
      const r = Math.cos(i) * l;
      const c = Math.sin(i) * l;
      const d = 140 + Math.random() * 120;
      const p = Math.max(-s + 10, Math.min(innerWidth - s - 10, r));
      const h = Math.max(-s + 10, Math.min(innerWidth - s - 10, r * 1.3));
      o.animate(
        [
          {
            transform: "translate(-50%,-50%) scale(.3) rotateY(0)",
            opacity: 1,
          },
          {
            transform: `translate(calc(-50% + ${p}px),calc(-50% + ${c}px)) scale(1) rotateY(540deg)`,
            opacity: 1,
            offset: 0.45,
          },
          {
            transform: `translate(calc(-50% + ${h}px),calc(-50% + ${c + d}px)) scale(.8) rotateY(1080deg)`,
            opacity: 0,
          },
        ],
        {
          duration: 1500 + Math.random() * 500,
          delay: Math.random() * 120,
          easing: "cubic-bezier(.2,.7,.4,1)",
          fill: "both",
        },
      );
    }
  }

  function fightIntro(t) {
    if (REDUCED || SET().ui.intro === false || $(".fi")) {
      return;
    }
    const e = wkOf(t);
    const s = TYPES[e.type];
    const a = counts(t);
    const n = plan(t).filter((f) => !f.skip).length;
    const o = prevTime(t);
    const i =
      Object.values(S.docs).filter((f) => f && f.done && f.date && f.date < t && wkKey(f.date) === wkKey(t))
        .length + 1;
    const l = document.createElement("div");
    l.className = "fi" + (trackOn() ? " t" : "");
    l.style.setProperty("--c", s);
    l.setAttribute("role", "dialog");
    l.setAttribute("aria-label", `${e.name}. Starting. Tap to skip`);
    l.innerHTML = `<div class="fi-bg"></div><div class="fi-sl"><i></i><i></i><i></i></div><div class="fi-c"><span class="fi-r">Round ${i}</span><b class="fi-nm">${escH(e.name)}</b>
    <span class="fi-m num">${n} exercises \xB7 ${a.tot} sets${o ? ` \xB7 beat ${fmtDur(o.ms)}` : ""}</span><div class="fi-n" aria-hidden="true"></div></div><div class="lvfx-hint">Tap to skip</div>`;
    document.body.appendChild(l);
    SND.hit();
    const r = l.querySelector(".fi-n");
    const c = [];
    const d = (f, m) => {
      r.innerHTML = `<span class="${m ? "go" : ""}">${f}</span>`;
      l.classList.remove("bang");
      l.offsetWidth;
      l.classList.add("bang");
      if (m) {
        SND.go();
      } else {
        SND.count();
        SND.hit();
      }
    };
    [
      ["3", 1150],
      ["2", 1850],
      ["1", 2550],
      ["GO!", 3250, 1],
    ].forEach(([f, m, y]) => c.push(setTimeout(() => d(f, y), m)));
    let p = false;
    const h = () => {
      if (!p) {
        p = true;
        c.forEach(clearTimeout);
        l.classList.add("out");
        setTimeout(() => l.remove(), 520);
      }
    };
    c.push(setTimeout(h, 4e3));
    l.addEventListener("click", h);
  }

  let glowEl = null;

  function restGlow(t) {
    if (REDUCED || SET().rest.glow === false) {
      if (glowEl) {
        glowEl.className = "rglow";
      }
      return;
    }
    if (!glowEl) {
      glowEl = document.createElement("div");
      glowEl.className = "rglow";
      glowEl.setAttribute("aria-hidden", "true");
      document.body.appendChild(glowEl);
    }
    if (t == null) {
      glowEl.className = "rglow" + (trackOn() ? " t" : "");
      return;
    }
    const e = t / 1e3;
    const s = e <= 0 ? "over" : e <= 10 ? "end" : e <= 30 ? "warn" : "calm";
    const a = "rglow on " + s + (trackOn() ? " t" : "");
    if (glowEl.className !== a) {
      glowEl.className = a;
      glowEl.style.setProperty("--c", $("#timer").style.getPropertyValue("--c") || "var(--push)");
    }
    if (s === "over") {
      setTimeout(() => {
        if ((!T || T.over) && glowEl) {
          glowEl.className = "rglow";
        }
      }, 1400);
    }
  }

  const FRAMES = [
    ["none", "None", 1],
    ["glow", "Glow", 3],
    ["orbit", "Orbit", 7],
    ["flames", "Flames", 11],
    ["rainbow", "Rainbow", 16],
    ["electric", "Electric", 22],
  ];

  const CFX = [
    ["classic", "Classic", 1],
    ["stars", "Stars", 4],
    ["coins", "Gold coins", 8],
    ["fire", "Embers", 13],
    ["hearts", "Hearts", 18],
    ["emoji", "Emoji", 25],
  ];

  const cosmPick = (t, e) => {
    const s = t.find((a) => a[0] === e);
    return s && levelNow().L >= s[2] ? s[0] : t[0][0];
  };

  function applyFrame() {
    const t = $("#lvlbtn");
    if (!t) {
      return;
    }
    const e = cosmPick(FRAMES, SET().frame);
    FRAMES.forEach(([s]) => t.classList.toggle("fr-" + s, s === e && s !== "none"));
  }

  function cosmPicker(t) {
    const e = t === "frame" ? FRAMES : CFX;
    const s = cosmPick(e, SET()[t === "frame" ? "frame" : "cfx"]);
    const a = levelNow().L;
    const n = levelNow();
    const o =
      '<svg class="i" viewBox="0 0 24 24"><rect x="5.5" y="10.5" width="13" height="9" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>';
    const i = {
      classic:
        '<i style="background:var(--push)"></i><i style="background:var(--pull)"></i><i style="background:var(--legs)"></i>',
      stars: "\u2605\u2605\u2605",
      coins: '<i class="cc"></i><i class="cc"></i>',
      fire: '<i class="ce"></i><i class="ce"></i><i class="ce"></i>',
      hearts: "\u2665\u2665",
      emoji: "\u{1F4AA}\u{1F525}",
    };
    return `<div class="cosm">${e
      .map(([l, r, c]) => {
        const d = a < c;
        return `<button class="cos${d ? " lock" : ""}" data-act="cosm" data-k="${t}" data-v="${l}" aria-pressed="${s === l}" aria-label="${r}${d ? `, unlocks at level ${c}` : ""}">
      ${t === "frame" ? `<span class="cos-b fr-${l}" style="--t:${n.col}">${d ? o : lvlBadge(n, 30)}</span>` : `<span class="cos-c ${l}">${d ? o : i[l]}</span>`}<span class="cos-n">${r}</span><small>${d ? `Level ${c}` : s === l ? "On" : ""}</small></button>`;
      })
      .join("")}</div>`;
  }

  function cosmUnlocks(t, e) {
    return [...FRAMES.map((a) => ["badge frame", a]), ...CFX.map((a) => ["confetti", a])]
      .filter(([, a]) => a[2] > t && a[2] <= e && a[2] > 1)
      .map(([a, n]) => `New ${a}: ${n[1]}`)
      .join("<br>");
  }

  function slotRoll(t) {
    if (REDUCED) {
      t.querySelectorAll("[data-count]").forEach((s) => (s.textContent = s.dataset.count));
      return;
    }
    [...t.querySelectorAll(".tile [data-count]")].forEach((s, a) => {
      const n = String(s.dataset.count);
      const o = s.closest(".tile");
      const i = [...n];
      s.setAttribute("aria-label", n);
      s.innerHTML = `<span class="slot" aria-hidden="true">${i
        .map((c) =>
          /\d/.test(c)
            ? `<span class="reel"><span class="rs">${"0123456789"
                .repeat(3)
                .split("")
                .map((d) => `<i>${d}</i>`)
                .join("")}</span></span>`
            : `<i>${c}</i>`,
        )
        .join("")}</span>`;
      let l = 0;
      [...s.querySelectorAll(".rs")].forEach((c, d) => {
        const p = +i.filter((m) => /\d/.test(m))[d];
        const h = 20 + p;
        const f = 1100 + a * 420 + d * 140;
        l++;
        c.animate(
          [
            {
              transform: "translateY(0)",
              filter: "blur(2px)",
            },
            {
              transform: `translateY(-${h + 0.3}em)`,
              filter: "blur(0)",
              offset: 0.9,
            },
            {
              transform: `translateY(-${h}em)`,
              filter: "blur(0)",
            },
          ],
          {
            duration: f,
            easing: "cubic-bezier(.2,.55,.3,1)",
            fill: "forwards",
          },
        ).onfinish = () => {
          if (!--l) {
            SND.count();
            if (o) {
              o.classList.remove("hit");
              o.offsetWidth;
              o.classList.add("hit");
            }
            setTimeout(() => {
              s.textContent = n;
            }, 400);
          }
        };
      });
    });
  }

  async function shareCard(t) {
    const e = dayDoc(t);
    const s = wkOf(t);
    const a = counts(t);
    const n = streaks();
    const o = levelNow();
    const i = getComputedStyle(document.documentElement);
    let l = 0;
    let r = 0;
    for (const A in (e && e.ex) || {})
      for (const T of e.ex[A] || []) {
        if (T && T.ok) {
          if (T.w > 0 && T.r > 0) {
            l += T.w * T.r;
          }
          if (T.pr) {
            r++;
          }
        }
      }
    const c = sessionMin(e);
    const d = i.getPropertyValue(TYPES[s.type].replace(/^var\((.*)\)$/, "$1")).trim() || TYPES[s.type];
    const p = i.getPropertyValue("--display").trim() || "sans-serif";
    const h = 1080;
    const f = 1350;
    const m = document.createElement("canvas");
    m.width = h;
    m.height = f;
    const y = m.getContext("2d");
    try {
      await document.fonts.ready;
    } catch {}
    const g = y.createLinearGradient(0, 0, h, f);
    g.addColorStop(0, d);
    g.addColorStop(0.55, "#14171C");
    g.addColorStop(1, "#0B0D11");
    y.fillStyle = g;
    y.fillRect(0, 0, h, f);
    y.save();
    y.globalAlpha = 0.08;
    y.fillStyle = "#fff";
    for (let A = -f; A < h; A += 46) {
      y.beginPath();
      y.moveTo(A, 0);
      y.lineTo(A + 18, 0);
      y.lineTo(A + 18 + f * 0.5, f);
      y.lineTo(A + f * 0.5, f);
      y.fill();
    }
    y.restore();
    const w = trackOn() ? "italic " : "";
    y.fillStyle = "#ffffffcc";
    y.font = `700 34px ${p}`;
    y.fillText(`${fLong(t).toUpperCase()}`, 80, 130);
    y.fillStyle = "#fff";
    y.font = `${w}900 130px ${p}`;
    y.fillText(s.name.toUpperCase(), 76, 260, h - 150);
    y.font = `700 44px ${p}`;
    y.fillStyle = "#ffffffdd";
    y.fillText(s.light ? "SESSION COMPLETE" : "WORKOUT COMPLETE", 80, 330);
    const k = (A, T, M, I, E) => {
      y.fillStyle = "#ffffff14";
      y.beginPath();
      if (y.roundRect) {
        y.roundRect(A, T, 440, 300, trackOn() ? 0 : 36);
      } else {
        y.rect(A, T, 440, 300);
      }
      y.fill();
      y.fillStyle = "#ffffff99";
      y.font = `700 32px ${p}`;
      y.fillText(M.toUpperCase(), A + 40, T + 70);
      y.fillStyle = "#fff";
      y.font = `${w}900 120px ${p}`;
      y.fillText(I, A + 36, T + 210, 360);
      const v = y.measureText(I).width;
      y.font = `700 40px ${p}`;
      y.fillStyle = "#ffffffaa";
      y.fillText(E, A + 46 + Math.min(360, v), T + 210);
    };
    k(80, 420, "Time", c != null ? String(c) : "\u2013", c != null ? "min" : "");
    k(560, 420, "Sets", String(a.ok), `/ ${a.tot}`);
    k(80, 760, "Volume", l ? Math.round(l).toLocaleString("en") : "\u2013", l ? "kg" : "");
    k(560, 760, "Records", String(r), r === 1 ? "PR" : "PRs");
    y.fillStyle = "#fff";
    y.font = `${w}800 50px ${p}`;
    y.fillText(`${n.cur}-day streak  \xB7  Level ${o.L} ${o.name}`, 80, 1170, h - 160);
    y.fillStyle = d;
    y.fillRect(80, 1210, 160, 10);
    const b = await new Promise((A) => m.toBlob(A, "image/png"));
    if (!b) {
      return toast("Couldn't make the card");
    }
    await shareFile(new File([b], `workout-${t}.png`, { type: "image/png" }), "Card saved");
  }

  // the phone's share sheet, or a download where it can't share files
  async function shareFile(F, msg) {
    try {
      if (navigator.canShare && navigator.canShare({ files: [F] })) {
        await navigator.share({ files: [F] });
        return;
      }
    } catch (A) {
      if (A && A.name === "AbortError") return;
    }
    const L = document.createElement("a");
    L.href = URL.createObjectURL(F);
    L.download = F.name;
    document.body.appendChild(L);
    L.click();
    L.remove();
    setTimeout(() => URL.revokeObjectURL(L.href), 4e3);
    toast(msg);
  }

  /* ================= your year =================
     Five full-screen stories about one calendar year, from the log only: workouts, tonnes, the lift that grew the most,
     the hour you train and a summary card to share. Nothing is stored except "aub.yr" (which card on Today you already
     opened or hid). Sleep, weight, food and pain are never in it. Short years get weeks or sessions instead of months. */
  const YR_MIN = 3; // finished workouts a year needs before it gets its stories
  const YR_WHALE = 100; // tonnes, the same blue whale as the "100 tonnes" trophy
  const YR_HIPPO = 1.5;

  const YR_ART = {
    whale: [
      120,
      60,
      '<path d="M84 34c8-2 14-8 16-16-6 0-9-3-11-8 6 0 10 2 13 6 2-5 6-8 12-9 0 7-3 11-8 13 2 18-14 34-44 34C28 54 6 44 6 30 6 16 22 10 40 12c20 2 28 20 44 22z" fill="#0E3A8A"/><path d="M8 36c10 6 30 8 46 6 2 6 6 9 11 11C32 55 12 47 8 36z" fill="#fff" opacity=".45"/><circle cx="24" cy="28" r="2.2" fill="#0B1526"/><path d="M34 8c0-5-3-7-7-7M34 8c0-5 3-7 7-7" fill="none" stroke="#0E3A8A" stroke-width="2.5" stroke-linecap="round"/>',
    ],
    hippo: [
      186,
      108,
      '<path d="M26 58c-8 0-12 6-10 13" fill="none" stroke="#6E5F8E" stroke-width="5" stroke-linecap="round"/><rect x="50" y="74" width="20" height="34" rx="7" fill="#6E5F8E"/><rect x="106" y="74" width="20" height="34" rx="7" fill="#6E5F8E"/><path d="M22 60C18 30 48 12 88 12c30 0 48 10 52 30 3 22-6 48-34 50-14 1-44 1-56 0C32 90 24 78 22 60z" fill="#9C8BC0"/><path d="M27 72c10 12 34 13 52 13s38 0 50-12c-6 13-14 18-24 19-14 1-44 1-56 0-10-1-18-9-22-20z" fill="#7F6EA6"/><rect x="30" y="76" width="22" height="32" rx="7" fill="#8A79B0"/><rect x="88" y="78" width="22" height="30" rx="7" fill="#8A79B0"/><path d="M33 108v-4a3 3 0 0 1 6 0v4M42 108v-4a3 3 0 0 1 6 0v4M91 108v-4a3 3 0 0 1 6 0v4M100 108v-4a3 3 0 0 1 6 0v4" fill="#E9E2F6"/><ellipse cx="124" cy="15" rx="6" ry="8" fill="#8A79B0"/><ellipse cx="124" cy="16" rx="3" ry="4.5" fill="#E7A9BE"/><ellipse cx="143" cy="13" rx="6" ry="8" fill="#9C8BC0"/><ellipse cx="143.5" cy="14" rx="3" ry="4.5" fill="#E7A9BE"/><path d="M114 34c2-14 14-19 26-17 9 2 12 9 18 14 8 5 24 6 26 22 2 17-10 25-28 25-22 0-36-8-41-22-2-7-2-15-1-22z" fill="#AC9BCE"/><path d="M183 56c-8 8-28 10-44 5" fill="none" stroke="#5E4F7D" stroke-width="3" stroke-linecap="round"/><path d="M158 63l2 8 5-1 1-7zM172 61l2 7 4-2v-6z" fill="#fff"/><ellipse cx="166" cy="41" rx="3" ry="2.2" fill="#5E4F7D"/><ellipse cx="176" cy="43" rx="2.6" ry="2" fill="#5E4F7D"/><circle cx="138" cy="30" r="5.5" fill="#fff"/><circle cx="139.5" cy="28.5" r="2.9" fill="#241B36"/>',
    ],
    owl: [
      200,
      210,
      '<path d="M40 34c12 5 26 9 38 8 14-2 30-2 44 0 12 1 26-3 38-8-2 14-6 22-8 28 10 20 14 40 14 62 0 48-28 74-66 74s-66-26-66-74c0-22 4-42 14-62-2-6-6-14-8-28z" fill="#6B4BB8"/><path d="M100 92c30 0 44 20 44 50 0 34-18 52-44 52s-44-18-44-52c0-30 14-50 44-50z" fill="#C9B4F5"/><path d="M76 128q8 9 16 0M108 128q8 9 16 0M92 146q8 9 16 0M70 148q6 9 14 0M116 148q8 9 14 0M80 166q8 9 16 0M104 166q8 9 16 0" fill="none" stroke="#8C6BD6" stroke-width="4" stroke-linecap="round"/><path d="M46 62c30-14 78-14 108 0v14c-30-14-78-14-108 0z" fill="#FF6A2B"/><path d="M46 67c30-14 78-14 108 0" stroke="#fff" stroke-width="3" fill="none"/><circle cx="74" cy="92" r="27" fill="#fff"/><circle cx="126" cy="92" r="27" fill="#fff"/><circle cx="78" cy="93" r="13" fill="#1B1236"/><circle cx="122" cy="93" r="13" fill="#1B1236"/><circle cx="83" cy="88" r="4.5" fill="#fff"/><circle cx="127" cy="88" r="4.5" fill="#fff"/><path d="M90 106h20l-10 17z" fill="#F2B441"/><path d="M34 116c-16 14-18 44-4 62 10-14 14-38 10-62zM166 116c16 14 18 44 4 62-10-14-14-38-10-62z" fill="#54389A"/><path d="M80 196v10M70 206h20M120 196v10M110 206h20" stroke="#F2B441" stroke-width="7" stroke-linecap="round"/>',
    ],
    duck: [
      146,
      122,
      '<path d="M54 98v14M80 98v14" stroke="#F28A2B" stroke-width="6" stroke-linecap="round"/><path d="M46 116h16M72 116h16" stroke="#F28A2B" stroke-width="7" stroke-linecap="round"/><path d="M8 52c10 6 16 6 26 4 14-4 30 2 42-2 6-2 6-10 4-18-4-20 8-32 24-32s26 12 24 30c-1 12-6 18-6 28 0 26-18 42-50 42C34 104 10 88 8 52z" fill="#FFD23D"/><path d="M34 70c16-8 38-4 44 4-6 16-34 18-44-4z" fill="#E8AE1E"/><path d="M124 26l18 5c1 6-6 11-19 9z" fill="#F28A2B"/><circle cx="110" cy="26" r="6" fill="#fff"/><circle cx="112" cy="26" r="3.2" fill="#1C1626"/><path d="M84 12c12-8 32-8 42 2" stroke="#E5303F" stroke-width="7" fill="none" stroke-linecap="round"/>',
    ],
    shark: [
      210,
      112,
      '<path d="M92 30C96 14 108 3 122 0c-3 11-1 22 6 32z" fill="#5F7FA3"/><path d="M30 46C20 36 12 22 4 14c12 0 26 8 36 22 26-10 60-14 92-12 34 2 58 12 70 26-12 14-38 24-74 24-34 0-62-8-88-22-8 8-18 18-34 24 4-10 12-22 24-30z" fill="#7597BD"/><path d="M40 52c30 6 56 8 86 8 32 0 58-4 75-11-12 15-38 25-73 25-34 0-62-8-88-22z" fill="#EAF1F8"/><path d="M104 60c-2 10-12 18-24 22 0-8 2-17 8-23z" fill="#5F7FA3"/><path d="M136 34c4 7 4 15 0 22M128 34c4 7 4 15 0 22M120 34c4 7 4 14 0 21" fill="none" stroke="#44607F" stroke-width="2.2" stroke-linecap="round"/><path d="M152 61c12 0 27-3 37-9-6 10-24 16-37 9z" fill="#7A2438"/><path d="M156 61.500l4 5 3.500-6 4 5 3-6.500 4 4.500 2.500-6.500 4 3 2-5" fill="#fff"/><circle cx="166" cy="40" r="4.8" fill="#fff"/><circle cx="167.5" cy="40.5" r="2.7" fill="#10182A"/><path d="M160 34l11 3" stroke="#44607F" stroke-width="2.4" stroke-linecap="round"/><g transform="translate(2 72)"><path d="M8 8c10 8 14 8 24 8h146c10 0 14 0 24-8" fill="none" stroke="#F2B441" stroke-width="10" stroke-linecap="round"/><circle cx="50" cy="29" r="10" fill="#F4F6FA"/><circle cx="50" cy="29" r="4" fill="#7A8698"/><circle cx="160" cy="29" r="10" fill="#F4F6FA"/><circle cx="160" cy="29" r="4" fill="#7A8698"/></g>',
    ],
    cat: [
      100,
      92,
      '<path d="M18 44L20 12l22 16zM82 44L80 12 58 28z" fill="#4B5270"/><path d="M23 34l2-14 11 9zM77 34l-2-14-11 9z" fill="#E59BAA"/><path d="M16 52c0-18 14-28 34-28s34 10 34 28-14 30-34 30-34-12-34-30z" fill="#5A6284"/><path d="M50 58c10 0 18 5 18 12s-8 12-18 12-18-5-18-12 8-12 18-12z" fill="#E9ECF2"/><path d="M26 49c3-7 14-7 17 0-3 7-14 7-17 0zM57 49c3-7 14-7 17 0-3 7-14 7-17 0z" fill="#F2D34B"/><path d="M24 48.500c4-7 17-7 21 0zM55 48.500c4-7 17-7 21 0z" fill="#4B5270"/><ellipse cx="35" cy="50.500" rx="2" ry="3" fill="#10131C"/><ellipse cx="66" cy="50.500" rx="2" ry="3" fill="#10131C"/><path d="M46 62h8l-4 5z" fill="#E59BAA"/><path d="M50 67v4M42 75c3 0 6-1 8-4 2 3 5 4 8 4" stroke="#33384A" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M30 67l-20-3M30 72l-19 4M70 67l20-3M70 72l19 4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>',
    ],
  };
  const yrArt = (k) =>
    `<svg viewBox="0 0 ${YR_ART[k][0]} ${YR_ART[k][1]}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${YR_ART[k][2]}</svg>`;

  // the hour you usually start decides your animal: [picture, name, from hour, to hour, when, the joke]
  const YR_ZOO = [
    ["duck", "The early duck", 5, 9, "before 9:00", "The early bird was already taken."],
    ["shark", "The lunch shark", 9, 14, "between 9:00 and 14:00", "Others eat. You circle the lat pulldown."],
    ["cat", "The siesta cat", 14, 18, "between 14:00 and 18:00", "Cats nap at that hour. You don't."],
    ["owl", "The night owl", 18, 29, "after 18:00", "The gym lights know you by now."],
  ];

  // years with enough finished workouts, oldest first
  function yrList() {
    return memo("yrl", () => {
      const n = {};
      for (const k in S.docs) {
        const x = S.docs[k];
        if (x && x.date && x.done) n[x.date.slice(0, 4)] = (n[x.date.slice(0, 4)] || 0) + 1;
      }
      return Object.keys(n)
        .filter((y) => n[y] >= YR_MIN)
        .sort();
    });
  }
  // from 20 December the year counts as told; before that its stories say "so far"
  const yrSoFar = (y) => today() < y + "-12-20";

  // the lift whose top weight grew the most, with its bars: months for a long year, else weeks, else sessions
  function yrLift(y) {
    let best = null;
    for (const id in allHistory()) {
      const ex = EXBY[id];
      if (!ex || ex.chk || ex.bw) continue;
      const h = exHistory(id).filter((x) => x.date.slice(0, 4) === y && x.top.w > 0);
      if (h.length < 3) continue;
      const from = h[0].top.w;
      const to = Math.max(...h.map((x) => x.top.w));
      if (to > from && (!best || to - from > best.to - best.from)) best = { id, ex, h, from, to };
    }
    if (!best) return null;
    const by = (f) => {
      const m = new Map();
      for (const x of best.h) m.set(f(x.date), Math.max(m.get(f(x.date)) || 0, x.top.w));
      return [...m].map(([k, w]) => ({ k, w }));
    };
    const mo = by((d) => d.slice(0, 7));
    const we = by(mondayOf);
    best.unit = mo.length >= 5 ? "month" : we.length >= 4 ? "week" : "session";
    best.bars = best.unit === "month" ? mo : best.unit === "week" ? we : by((d) => d);
    const nm = (k) =>
      best.unit === "month"
        ? MNL[+k.slice(5) - 1]
        : best.unit === "week"
          ? `The week of ${fDM(k)}`
          : `The ${fDM(k)} session`;
    let dip = null;
    best.bars.forEach((b, i) => {
      const loss = i ? best.bars[i - 1].w - b.w : 0;
      if (loss > 0 && (!dip || loss > dip.loss)) dip = { n: nm(b.k), loss };
    });
    best.dip = dip && dip.n;
    return best;
  }

  function yrStats(y) {
    return memo("yr|" + y + "|" + today(), () => {
      const R = { y, wo: 0, t: 0, sets: 0, reps: 0, pr: 0, ms: 0, first: null };
      const hours = [];
      const bySets = {};
      const skips = {};
      for (const k in S.docs) {
        const x = S.docs[k];
        if (!x || !x.date || x.date.slice(0, 4) !== y) continue;
        if (x.done) {
          R.wo++;
          if (!R.first || x.date < R.first) R.first = x.date;
          if (x.start) hours.push(new Date(x.start).getHours());
          for (const i of x.skip || []) {
            const ex = slotEx(x.date, i, x);
            if (ex) skips[ex.id] = (skips[ex.id] || 0) + 1;
          }
        }
        for (const s in x.ex || {})
          for (const q of x.ex[s] || []) {
            if (!q || !q.ok) continue;
            const id = s.split("@")[0];
            R.sets++;
            R.reps += q.r || 0;
            if (q.w > 0) R.t += (q.w * (q.r || 0)) / 1e3;
            if (q.pr) R.pr++;
            if (EXBY[id] && !EXBY[id].chk) bySets[id] = (bySets[id] || 0) + 1;
          }
      }
      for (const w of workoutTimes()) if (w.d.slice(0, 4) === y) R.ms += w.ms;
      const most = (o, min) => {
        const id = Object.keys(o).sort((a, b) => o[b] - o[a])[0];
        return id && o[id] >= min && EXBY[id] ? id : null;
      };
      R.fav = most(bySets, 1);
      R.meh = most(skips, 2);
      if (R.meh === R.fav) R.meh = null;
      R.best = streaksCalc(null, y).best;
      R.lift = yrLift(y);
      if (hours.length >= YR_MIN) {
        const share = YR_ZOO.map((z) => hours.filter((h) => (h < 5 ? h + 24 : h) >= z[2] && (h < 5 ? h + 24 : h) < z[3]).length);
        const i = share.indexOf(Math.max(...share));
        const pc = Math.round((share[i] / hours.length) * 100);
        const z = YR_ZOO[i];
        R.zoo =
          pc >= 40
            ? { a: z[0], n: z[1], s: `${pc}% of your workouts started ${z[4]}.`, j: z[5] }
            : { a: "hippo", n: "The wild hippo", s: "Morning, noon, night: you train at any hour.", j: "Nobody can predict a hippo." };
      }
      return R;
    });
  }

  const yrT = (t) => (t < 10 ? kg(Math.round(t * 10) / 10) : Math.round(t).toLocaleString("en"));
  const yrRows = (R) =>
    [
      ["Workouts", R.wo],
      ["Lifted", R.t >= 0.1 ? yrT(R.t) + " t" : ""],
      ["Time", R.ms ? (R.ms < 36e5 ? fMin(R.ms) : Math.round(R.ms / 36e5) + " h") : ""],
      ["Records", R.pr || ""],
      ["Best streak", R.best > 1 ? R.best + " days" : ""],
      ["Favourite", R.fav ? liftName(R.fav) : ""],
      ["Least favourite", R.meh ? liftName(R.meh) : ""],
    ].filter((r) => r[1]);

  // tonnes as animals: hippos for a start, blue whales from 100 t
  function yrHerd(t) {
    if (t >= YR_WHALE) {
      const n = t / YR_WHALE;
      const s = n < 10 ? kg(Math.round(n * 10) / 10) : String(Math.round(n));
      const full = Math.min(24, Math.floor(+s));
      const part = full < 24 ? +s - full : 0;
      const cols = full + (part ? 1 : 0) > 12 ? 4 : full + (part ? 1 : 0) > 4 ? 3 : 2;
      return {
        h: `<div class="yr-herd" style="--n:${cols}">${`<span>${yrArt("whale")}</span>`.repeat(full)}${part ? `<span style="clip-path:inset(0 ${Math.round((1 - part) * 100)}% 0 0)">${yrArt("whale")}</span>` : ""}</div>`,
        txt: +s === 1 ? "That's a whole blue whale." : `That's ${s} blue whales.`,
        j: +s === 1 ? "It never saw it coming." : "None of them saw it coming.",
      };
    }
    const n = Math.round(t / YR_HIPPO);
    if (!n) return null;
    return {
      h: `<div class="yr-herd" style="--n:${n > 30 ? 8 : n > 12 ? 6 : n > 4 ? 4 : 2}">${`<span>${yrArt("hippo")}</span>`.repeat(n)}</div>`,
      txt: n === 1 ? "That's one hippo." : `That's ${n} hippos.`,
      j: n === 1 ? "It would like to be put down now." : "They'd like to be put down now.",
    };
  }

  // the stories: background, text colour, HTML
  function yrSlides(R) {
    // a headline as large as its length allows (w = room, max = cap, both in % of the width)
    const big = (t, w, max, html = t) =>
      `<div class="yr-big" style="--w:${Math.min(max, w / t.length).toFixed(1)}">${html}</div>`;
    const L = [];
    L.push([
      "#FF6A2B",
      "#1C0A00",
      `<p>Your year in the gym${yrSoFar(R.y) ? ", so far" : ""}</p><div class="yr-yy" aria-label="${R.y}">${`<b aria-hidden="true">${R.y}</b>`.repeat(3)}</div><p class="yr-l">${R.wo} workouts since ${fDM(R.first)}.<br>Tap to see how heavy it was.</p>`,
    ]);
    const herd = yrHerd(R.t);
    const num = herd ? yrT(R.t) : R.reps.toLocaleString("en");
    L.push([
      "#7FB4FF",
      "#071B40",
      `<p>You ${herd ? "lifted" : "did"}</p><div>${big(num, 200, 46, `<span data-up="${num}">${num}</span>`)}<div class="yr-big" style="--w:21">${herd ? (yrT(R.t) === "1" ? "tonne" : "tonnes") : "reps"}</div></div>${herd ? herd.h : ""}<p class="yr-l">${herd ? `${herd.txt}<br>${herd.j}` : "Each one counted. We counted them."}</p>`,
    ]);
    const l = R.lift;
    if (l) {
      const lo = Math.min(...l.bars.map((b) => b.w));
      const hi = l.to;
      const top = l.bars.findIndex((b) => b.w === hi);
      L.push([
        "#F8C64B",
        "#1B1200",
        `<p>${escH(l.ex.n.split(" (")[0])}, ${l.unit} by ${l.unit}</p><div>${big(`+${kg(l.to - l.from)} kg`, 205, 36)}<p class="yr-sub">From ${kg(l.from)} to ${kg(l.to)} kg</p></div><div class="yr-bars" role="img" aria-label="Heaviest set per ${l.unit}: ${l.bars.map((b) => kg(b.w)).join(", ")} kg">${l.bars
          .map(
            (b, i) =>
              `<i class="${i === top ? "yr-hi" : ""}" style="--h:${(30 + 70 * ((b.w - lo) / (hi - lo))).toFixed(1)}%;--d:${(i * 0.04).toFixed(2)}s"></i>`,
          )
          .join("")}</div><p class="yr-l">${l.dip ? `${l.dip} was a dip.<br>We don't talk about it.` : "Not a single step back.<br>Suspicious, but impressive."}</p>`,
      ]);
    }
    const z = R.zoo;
    if (z)
      L.push([
        "#24154D",
        "#F1EAFF",
        `<div><p>Your gym animal is</p>${big(z.n, 290, 23)}</div><div class="yr-pet">${yrArt(z.a)}</div><p class="yr-l">${z.s}<br>${z.j}</p>`,
      ]);
    L.push([
      "#141A2D",
      "#EEF1F6",
      `${big("My " + R.y, 200, 28)}<dl class="yr-rows">${yrRows(R)
        .map(([a, b]) => `<div><dt>${a}</dt><dd>${escH(String(b))}</dd></div>`)
        .join("")}</dl><button class="yr-go">Share my year</button>`,
    ]);
    return L;
  }

  // the picture you share: 1080 × 1350, drawn on this phone
  async function yrCard(R) {
    const cv = document.createElement("canvas");
    const W = (cv.width = 1080);
    const H = (cv.height = 1350);
    const c = cv.getContext("2d");
    const f = getComputedStyle(document.documentElement).getPropertyValue("--display").trim() || "sans-serif";
    const it = trackOn() ? "italic " : "";
    try {
      await document.fonts.ready;
    } catch {}
    c.fillStyle = "#141A2D";
    c.fillRect(0, 0, W, H);
    c.fillStyle = "#FF6A2B";
    c.fillRect(0, 0, W, 430);
    c.fillStyle = "#1C0A00";
    c.font = `700 44px ${f}`;
    c.fillText(yrSoFar(R.y) ? "My year in the gym, so far" : "My year in the gym", 72, 104);
    c.font = `${it}900 330px ${f}`;
    c.fillText(R.y, 60, 372, 560);
    const pet = yrArt(R.zoo ? R.zoo.a : "hippo");
    const [pw, ph] = YR_ART[R.zoo ? R.zoo.a : "hippo"];
    const img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(pet.replace("<svg ", `<svg width="${pw * 4}" height="${ph * 4}" `));
    try {
      await img.decode();
      const k = Math.min(370 / pw, 330 / ph);
      c.drawImage(img, 1020 - pw * k, 430 - ph * k + (ph > 150 ? 6 : -24), pw * k, ph * k);
    } catch {}
    const rows = yrRows(R);
    const step = Math.min(124, 720 / rows.length);
    rows.forEach(([a, b], i) => {
      const y = 440 + step * (i + 1);
      c.fillStyle = "#EEF1F6";
      c.textAlign = "right";
      c.font = `${it}800 72px ${f}`;
      c.fillText(String(b), 1008, y - step * 0.26, 600);
      c.textAlign = "left";
      c.fillStyle = "#C9D0DD";
      c.font = `600 44px ${f}`;
      c.fillText(a, 72, y - step * 0.3);
      c.fillStyle = "rgba(238,241,246,.2)";
      c.fillRect(72, y, 936, 3);
    });
    const herd = yrHerd(R.t);
    c.fillStyle = "#FF9A6B";
    c.font = `700 50px ${f}`;
    c.fillText(herd ? `${herd.txt} ${herd.j}` : `${R.reps.toLocaleString("en")} reps, all counted.`, 72, 1270, 936);
    const b = await new Promise((r) => cv.toBlob(r, "image/png"));
    return b ? new File([b], `my-${R.y}.png`, { type: "image/png" }) : null;
  }

  function openYear(y) {
    if (!yrList().includes(y)) return;
    const R = yrStats(y);
    const L = yrSlides(R);
    const back = document.activeElement;
    const el = document.createElement("div");
    let i = -1;
    let card = null;
    let raf = 0;
    $("#yrx")?.remove();
    el.id = "yrx";
    el.className = "yrx";
    el.tabIndex = -1;
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", `Your ${y}`);
    el.innerHTML = `<div class="yr-in"><div class="yr-seg" aria-hidden="true">${"<i></i>".repeat(L.length)}</div><div class="yr-s" aria-live="polite"></div>
      <button class="yr-nav p" aria-label="Previous story"></button><button class="yr-nav n" aria-label="Next story"></button>
      <button class="yr-x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>`;
    const size = () => {
      el.style.setProperty("--u", Math.min(innerWidth, 480) / 100 + "px");
      el.style.setProperty("--v", innerHeight / 100 + "px");
    };
    // headlines are sized by letter count; this catches the ones that still don't fit (other font, narrow phone)
    const fit = () =>
      el.querySelectorAll(".yr-big").forEach((x) => {
        const over = x.scrollWidth / x.clientWidth;
        if (over > 1) x.style.setProperty("--w", (+x.style.getPropertyValue("--w") / over).toFixed(1));
      });
    const show = (n) => {
      if (n < 0 || n >= L.length || n === i) return;
      i = n;
      cancelAnimationFrame(raf);
      const [bg, fg, h] = L[i];
      el.style.background = bg;
      el.style.color = fg;
      el.classList.toggle("last", i === L.length - 1);
      $(".yr-s", el).innerHTML = h;
      fit();
      [...$(".yr-seg", el).children].forEach((x, k) => x.classList.toggle("on", k <= i));
      $(".yr-nav.p", el).hidden = !i;
      $(".yr-nav.n", el).hidden = i === L.length - 1;
      if (i === L.length - 1 && !card) card = yrCard(R).catch(() => null);
      const up = $("[data-up]", el);
      if (up && !REDUCED) {
        const to = up.dataset.up;
        const v = +to.replace(/,/g, "");
        const t0 = performance.now();
        const tick = (t) => {
          const p = Math.min(1, Math.max(0, (t - t0) / 900));
          up.textContent = p < 1 ? yrT(v * (1 - (1 - p) ** 3)) : to;
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      }
    };
    const close = () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", size);
      document.removeEventListener("keydown", key, true);
      el.classList.add("out");
      setTimeout(() => el.remove(), REDUCED ? 0 : 220);
      if (back && back.isConnected) back.focus({ preventScroll: true });
      if (S.tab === "today") softRender();
    };
    const key = (e) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") show(i + 1);
      else if (e.key === "ArrowLeft") show(i - 1);
      else return;
      e.preventDefault();
      e.stopPropagation();
    };
    el.addEventListener("click", async (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.classList.contains("yr-x")) return close();
      if (b.classList.contains("p")) return show(i - 1);
      if (b.classList.contains("n")) return show(i + 1);
      const F = await card;
      if (!F) {
        card = null;
        return toast("Couldn't make the picture");
      }
      shareFile(F, "Picture saved");
    });
    addEventListener("resize", size);
    document.addEventListener("keydown", key, true);
    size();
    document.body.appendChild(el);
    show(0);
    el.focus({ preventScroll: true });
    yrSeen(y);
  }

  // the card on Today: 20 Dec to 15 Jan, until you open or hide it; once more in January, when the year is complete
  const yrKey = (y) => y + (today() > y + "-12-31" ? "f" : "p");
  function yrSeen(y) {
    lsSet("aub.yr", yrKey(y));
  }
  function yrToday() {
    const t = today();
    const md = t.slice(5);
    const y = md >= "12-20" ? t.slice(0, 4) : md <= "01-15" ? String(+t.slice(0, 4) - 1) : "";
    if (!y || !yrList().includes(y) || lsGet("aub.yr") === yrKey(y) || liveNow(t) || sickNow()) return "";
    return `<div class="yr-c">${yrBtn(y)}<button class="yr-h" data-act="yrhide" data-v="${y}" aria-label="Hide">${'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>'}</button></div>`;
  }
  const yrBtn = (y) =>
    `<button class="yr-b" data-act="yropen" data-v="${y}"><span><b>Your ${y}${yrSoFar(y) ? " so far" : ""}</b><small>${yrStats(y).wo} workouts, one very tired hippo</small></span>${yrArt("hippo")}</button>`;

  const TR_IC = {
    dumb: '<path d="M6 8v8M18 8v8M3.5 10v4M20.5 10v4M6 12h12"/>',
    flame: '<path d="M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-3 2-4 2-7 1.5 1 2.4 2.3 2.6 3.6C13 9 13 6 12 3z"/>',
    star: '<path d="M12 3.2l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.5l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>',
    stack: '<path d="M12 4l8 4-8 4-8-4z"/><path d="M4 12l8 4 8-4"/><path d="M4 16l8 4 8-4"/>',
    kb: '<path d="M9 8a3 3 0 0 1 6 0"/><path d="M7.5 9h9l1.5 6a6 6 0 0 1-12 0z"/>',
    plate: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.2"/><path d="M12 4v3M12 17v3"/>',
    chest: '<path d="M4 11h16v8H4z"/><path d="M4 11a8 5 0 0 1 16 0"/><path d="M11 13.5h2"/>',
    crown: '<path d="M4 17l-1-9 5 4 4-7 4 7 5-4-1 9z"/><path d="M4 20h16"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
    arm: '<path d="M5 18c1.6-2 2.2-5 2.4-8L9.6 5l3.2 1.2-1.6 3.4c3.4-1.2 7.4.4 8.2 4 .8 3.4-2.4 5.4-6.4 5.4-3 0-5.8-.4-8-1z"/>',
    all: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  };

  const TR_SER = [
    [
      "wo",
      "dumb",
      "var(--push)",
      "workouts done",
      [
        [1, "First step", "Your first workout"],
        [10, "Getting serious", "10 workouts"],
        [50, "Dedicated", "50 workouts"],
        [100, "Centurion", "100 workouts"],
        [250, "Iron will", "250 workouts"],
      ],
    ],
    [
      "sk",
      "flame",
      "#FF7A3D",
      "days, best streak",
      [
        [7, "On fire", "A 7-day streak"],
        [30, "Unbreakable", "A 30-day streak"],
        [100, "Eternal flame", "A 100-day streak"],
      ],
    ],
    [
      "pr",
      "star",
      "#F0AE2E",
      "records",
      [
        [1, "First record", "Your first record"],
        [25, "Record breaker", "25 records"],
        [100, "Record machine", "100 records"],
      ],
    ],
    [
      "sets",
      "stack",
      "var(--pull)",
      "sets",
      [
        [100, "100 sets", "100 sets ticked"],
        [1e3, "1,000 sets", "1,000 sets ticked"],
        [5e3, "Set factory", "5,000 sets ticked"],
      ],
    ],
    [
      "vol",
      "kb",
      "var(--legs)",
      "tonnes lifted",
      [
        [10, "10 tonnes", "Heavier than an elephant"],
        [100, "100 tonnes", "About a blue whale"],
        [1e3, "1,000 tonnes", "Two and a half jumbo jets"],
      ],
    ],
    [
      "top",
      "plate",
      "var(--core)",
      "kg, heaviest set",
      [
        [60, "60 kg club", "A set at 60 kg or more"],
        [100, "100 kg club", "A set at 100 kg or more"],
        [140, "140 kg club", "A set at 140 kg or more"],
      ],
    ],
    [
      "q",
      "chest",
      "#FFC53D",
      "bonus quests",
      [
        [1, "Quester", "Your first bonus quest"],
        [10, "Adventurer", "10 bonus quests"],
        [50, "Hero", "50 bonus quests"],
      ],
    ],
    [
      "lv",
      "crown",
      "#9B7BFF",
      "level",
      [
        [10, "Level 10", "Reach level 10"],
        [20, "Level 20", "Reach level 20"],
        [30, "Level 30", "Reach level 30"],
      ],
    ],
    [
      "gm",
      "arm",
      "#F0AE2E",
      "muscles at Gold",
      [
        [1, "Golden muscle", "One muscle at Gold rank"],
        [5, "Golden body", "Five muscles at Gold rank"],
      ],
    ],
    [
      "am",
      "all",
      "#2BB3A3",
      "muscles ranked",
      [[MUSCLES.length, "All-rounder", "Every muscle trained at least once"]],
    ],
    [
      "early",
      "sun",
      "#FFB020",
      "workouts before 7:00",
      [
        [1, "Early bird", "A workout started before 7:00"],
        [10, "Sunrise crew", "10 workouts before 7:00"],
      ],
    ],
    [
      "late",
      "moon",
      "#7A6BFF",
      "workouts after 21:00",
      [
        [1, "Night owl", "A workout started after 21:00"],
        [10, "Midnight iron", "10 workouts after 21:00"],
      ],
    ],
  ];

  function trophyStats() {
    return memo("trst", () => {
      const t = xpParts();
      const e = streaks();
      const s = muscleRanks();
      let a = 0;
      let n = 0;
      let o = 0;
      let i = 0;
      for (const r in S.docs) {
        const c = S.docs[r];
        if (!(!c || !c.date)) {
          for (const d in c.ex || {})
            for (const p of c.ex[d] || []) {
              if (p && p.ok && p.w > 0) {
                a += p.w * (p.r || 0);
                if (p.w > n) {
                  n = p.w;
                }
              }
            }
          if (c.done && c.start) {
            const d = new Date(c.start).getHours();
            if (d < 7) {
              o++;
            }
            if (d >= 21) {
              i++;
            }
          }
        }
      }
      const l = Object.values(s);
      return {
        wo: e.total,
        sk: e.best,
        pr: t.prs,
        sets: t.sets,
        vol: a / 1e3,
        top: n,
        q: t.q,
        lv: levelNow().L,
        gm: l.filter((r) => r.ti >= 3).length,
        am: l.filter((r) => r.pts > 0).length,
        early: o,
        late: i,
      };
    });
  }

  function trophies() {
    const t = trophyStats();
    let e = {};
    try {
      e = JSON.parse(lsGet("aub.troph") || "{}") || {};
    } catch {}
    const s = [];
    TR_SER.forEach(([a, n, o, i, l]) =>
      l.forEach(([r, c, d], p) => {
        s.push({
          id: a + r,
          k: a,
          ic: n,
          rc: o,
          unit: i,
          goal: r,
          n: c,
          how: d,
          met: l.length === 1 ? 2 : l.length === 2 ? p + 1 : p,
          cur: t[a] || 0,
          got: (t[a] || 0) >= r,
          at: e[a + r],
          i: p,
          last: p === l.length - 1,
        });
      }),
    );
    return s;
  }

  const METALS = [
    ["Bronze", "#FFE3C4", "#E3A06A", "#B8692E", "#7A3E12", "#4A230A"],
    ["Silver", "#FFFFFF", "#E4EAF2", "#B3BECC", "#7A8697", "#4A5462"],
    ["Gold", "#FFF8D2", "#FFD866", "#EEAA22", "#A8700A", "#634000"],
    ["Platinum", "#F2FFFD", "#BDF2EA", "#7FD3C7", "#3E9488", "#1F5B53"],
    ["Diamond", "#F6FBFF", "#C9E6FF", "#86C2FF", "#3F78D8", "#1D3F8A"],
  ];

  const METAL_LOCKED = ["Locked", "#C5CCD5", "#98A1AC", "#6D7682", "#4A525C", "#2C3238"];

  let medalSeq = 0;

  function medal(t, e = 56, s) {
    const a = "md" + (medalSeq++).toString(36);
    const n = s ? METAL_LOCKED : METALS[t.met] || METALS[2];
    const [, o, i, l, r, c] = n;
    const d = 50;
    const p = 90;
    const h = (L) => +L.toFixed(2);
    const f = (L, A, T, M, I) => {
      const E = (S, q, O) => [S[0] + (q[0] - S[0]) * O, S[1] + (q[1] - S[1]) * O];
      const v = (S, q) =>
        [E(L, A, S), E(L, A, q), E(M, T, q), E(M, T, S)].map((O) => O.map(h).join(",")).join(" ");
      return `<g${I ? ' opacity=".92"' : ""}><polygon points="${v(0, 1)}" fill="${s ? "#5C646E" : t.rc}"/><polygon points="${v(0.22, 0.34)}" fill="#fff" opacity="${s ? 0.25 : 0.85}"/><polygon points="${v(0.66, 0.78)}" fill="#fff" opacity="${s ? 0.25 : 0.85}"/>
      <polygon points="${v(0, 1)}" fill="url(#${a}wv)"/><polygon points="${v(0, 1)}" fill="url(#${a}rs)"/><polygon points="${v(0, 0.06)}" fill="#000" opacity=".22"/><polygon points="${v(0.94, 1)}" fill="#000" opacity=".22"/></g>`;
    };
    const m = f([56, 0], [80, 0], [66, 56], [42, 56], 1) + f([20, 0], [44, 0], [58, 56], [34, 56]);
    let y = "";
    for (let L = 0; L < 72; L++) {
      const A = (L / 72) * Math.PI * 2;
      const T = L % 2 ? 33.2 : 34.6;
      y += `${h(d + Math.cos(A) * T)},${h(p + Math.sin(A) * T)} `;
    }
    let g = "";
    for (const L of [-1, 1])
      for (let A = 0; A < 8; A++) {
        const T = ((L < 0 ? 200 - A * 15 : -20 + A * 15) * Math.PI) / 180;
        const M = 21.6;
        const I = d + Math.cos(T) * M;
        const E = p + Math.sin(T) * M;
        const v = (T * 180) / Math.PI + (L < 0 ? -122 : 122);
        g += `<ellipse cx="${h(I)}" cy="${h(E)}" rx="3.6" ry="1.55" transform="rotate(${h(v)} ${h(I)} ${h(E)})" fill="url(#${a}lf)" stroke="${c}" stroke-opacity=".35" stroke-width=".35"/>`;
      }
    const w = s ? 0 : Math.min(5, (t.met || 0) + 1);
    let k = "";
    for (let L = 0; L < w; L++) {
      const A = ((90 + (L - (w - 1) / 2) * 11) * Math.PI) / 180;
      const T = d + Math.cos(A) * 30.4;
      const M = p + Math.sin(A) * 30.4;
      k += `<path d="M${h(T)} ${h(M - 2.3)}l.68 1.5 1.62.17-1.22 1.08.36 1.6-1.44-.84-1.44.84.36-1.6-1.22-1.08 1.62-.17z" fill="${o}" stroke="${c}" stroke-width=".3"/>`;
    }
    const b = TR_IC[t.ic];
    const F = (L, A, T, M, I) =>
      `<g transform="translate(${h(d - 14.4 + L)} ${h(p - 14.4 + A)}) scale(1.2)" fill="none" stroke="${T}" stroke-width="${M}" stroke-linecap="round" stroke-linejoin="round" opacity="${I}">${b}</g>`;
    return `<svg class="md${s ? " lock" : ""}" viewBox="0 0 100 128" width="${e}" height="${Math.round(e * 1.28)}" aria-hidden="true"><defs>
    <linearGradient id="${a}rs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>
    <linearGradient id="${a}o" x1=".15" y1=".05" x2=".85" y2=".95"><stop offset="0" stop-color="${o}"/><stop offset=".35" stop-color="${i}"/><stop offset=".7" stop-color="${l}"/><stop offset="1" stop-color="${r}"/></linearGradient>
    <linearGradient id="${a}i" x1=".15" y1=".05" x2=".85" y2=".95"><stop offset="0" stop-color="${r}"/><stop offset=".5" stop-color="${l}"/><stop offset="1" stop-color="${o}"/></linearGradient>
    <radialGradient id="${a}f" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="${o}"/><stop offset=".35" stop-color="${i}"/><stop offset=".8" stop-color="${l}"/><stop offset="1" stop-color="${r}"/></radialGradient>
    <linearGradient id="${a}lf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${i}"/><stop offset="1" stop-color="${r}"/></linearGradient>
    <linearGradient id="${a}cl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${o}"/><stop offset=".5" stop-color="${l}"/><stop offset="1" stop-color="${c}"/></linearGradient>
    <pattern id="${a}wv" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="2" height=".7" fill="#000" opacity=".16"/><rect y="1" width="2" height=".35" fill="#fff" opacity=".12"/></pattern>
    <linearGradient id="${a}bv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".45" stop-color="#fff" stop-opacity=".1"/><stop offset=".6" stop-color="#000" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>
    <linearGradient id="${a}bi" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".9"/></linearGradient>
    <linearGradient id="${a}an" x1="0" y1="0" x2="1" y2="0"><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".46" stop-color="#fff" stop-opacity=".5"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset=".54" stop-color="#fff" stop-opacity=".5"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <radialGradient id="${a}gl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <linearGradient id="${a}gm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F2FBFF"/><stop offset=".5" stop-color="${t.met === 4 ? "#7FC4FF" : "#8FF0DE"}"/><stop offset="1" stop-color="${t.met === 4 ? "#1D4FB8" : "#167A6C"}"/></linearGradient>
    <clipPath id="${a}c"><circle cx="${d}" cy="${p}" r="26.4"/></clipPath></defs>
    ${m}
    <rect x="31" y="50" width="38" height="8" rx="2.5" fill="url(#${a}cl)" stroke="${c}" stroke-width=".5"/><rect x="33" y="51.2" width="34" height="1.4" rx=".7" fill="#fff" opacity=".55"/>
    <circle cx="${d}" cy="60.5" r="3.6" fill="none" stroke="url(#${a}cl)" stroke-width="2.2"/>${!s && t.met >= 3 ? `<path d="M${d - 4} 54l2-2.4h4l2 2.4-4 4.4z" fill="url(#${a}gm)" stroke="${c}" stroke-width=".4"/><path d="M${d - 4} 54h8M${d - 2} 51.6l-.4 2.4 2.4 4.4 2.4-4.4-.4-2.4" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width=".3"/>` : ""}
    <circle cx="${d + 1.2}" cy="${p + 2.2}" r="34.6" fill="#000" opacity=".28"/>
    <polygon points="${y}" fill="${r}"/>
    <circle cx="${d}" cy="${p}" r="32.6" fill="url(#${a}o)"/>
    <circle cx="${d}" cy="${p}" r="28.6" fill="url(#${a}i)"/>
    <circle cx="${d}" cy="${p}" r="26.4" fill="url(#${a}f)"/>
    <g fill="none" clip-path="url(#${a}c)">${Array.from(
      {
        length: 15,
      },
      (L, A) =>
        `<circle cx="${d}" cy="${p}" r="${h(2.5 + A * 1.65)}" stroke="${A % 2 ? "#fff" : r}" stroke-opacity="${A % 2 ? 0.16 : 0.1}" stroke-width=".45"/>`,
    ).join("")}
      <rect x="${d - 40}" y="${p - 9}" width="80" height="18" fill="url(#${a}an)" opacity="${s ? 0.15 : 0.42}" transform="rotate(-38 ${d} ${p})"/></g>
    <circle cx="${d}" cy="${p}" r="32.1" fill="none" stroke="url(#${a}bv)" stroke-width="1"/>
    <circle cx="${d}" cy="${p}" r="28.9" fill="none" stroke="url(#${a}bi)" stroke-width=".8"/>
    <circle cx="${d}" cy="${p}" r="26.9" fill="none" stroke="url(#${a}bv)" stroke-width=".7" opacity=".8"/>
    <circle cx="${d}" cy="${p}" r="26.4" fill="none" stroke="${c}" stroke-opacity=".45" stroke-width=".7"/>
    ${g}
    <path d="M${d - 4} ${p + 22.6}q4 -2.6 8 0" stroke="${r}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    ${F(0.9, 1, c, 2.6, s ? 0.35 : 0.55)}${F(-0.55, -0.6, o, 2.1, s ? 0.25 : 0.9)}${F(0, 0, r, 2.1, s ? 0.7 : 1)}
    ${k}
    ${
      s
        ? '<g transform="translate(66 106)"><circle r="9" fill="#2C3238" stroke="#5C646E" stroke-width="1.2"/><rect x="-4.4" y="-1.6" width="8.8" height="6.6" rx="1.4" fill="#C5CCD5"/><path d="M-2.6 -1.6v-2a2.6 2.6 0 0 1 5.2 0v2" stroke="#C5CCD5" stroke-width="1.5" fill="none"/></g>'
        : `<g clip-path="url(#${a}c)"><ellipse cx="${d - 9}" cy="${p - 12}" rx="22" ry="11" transform="rotate(-28 ${d - 9} ${p - 12})" fill="#fff" opacity=".32"/></g>
    <g class="md-sp"><circle cx="${d + 21}" cy="${p - 20.4}" r="5" fill="url(#${a}gl)" opacity=".7"/><path d="M${d + 21} ${p - 27}l.9 5.6 5.6.9-5.6.9-.9 5.6-.9-5.6-5.6-.9 5.6-.9z" fill="#fff"/></g>`
    }</svg>`;
  }

  const CHEST_SVG = (() => {
    const t = (n) => +n.toFixed(2);
    const e = (n, o) =>
      `<circle cx="${n}" cy="${o}" r="1.7" fill="url(#qcR)"/><circle cx="${n - 0.5}" cy="${o - 0.5}" r=".55" fill="#FFF8D8"/>`;
    const s = (n, o, i) => {
      let l = "";
      for (let r = 0; r < 4; r++) {
        const c = n + 3 + (r * (o - 6)) / 3;
        const d = (i * 7 + r * 13) % 9;
        l += `<path d="M16 ${c}c18 ${-1.6 + d * 0.3} 30 ${1.8 - d * 0.2} 52 ${-0.6}s34 ${1.4 - d * 0.2} 56 0" stroke="#3A1A06" stroke-opacity=".28" stroke-width=".7" fill="none"/>`;
      }
      return l;
    };
    return `<svg class="qc-svg" viewBox="0 0 140 120" aria-hidden="true"><defs>
  <linearGradient id="qcW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B8662F"/><stop offset=".5" stop-color="#93491D"/><stop offset="1" stop-color="#5E2A0D"/></linearGradient>
  <linearGradient id="qcWl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C97A3D"/><stop offset=".7" stop-color="#9A4E20"/><stop offset="1" stop-color="#6E3311"/></linearGradient>
  <linearGradient id="qcG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF4B8"/><stop offset=".3" stop-color="#FFD24A"/><stop offset=".65" stop-color="#E69A12"/><stop offset="1" stop-color="#8A5806"/></linearGradient>
  <linearGradient id="qcGv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9A6408"/><stop offset=".3" stop-color="#FFE27A"/><stop offset=".55" stop-color="#F2B12C"/><stop offset="1" stop-color="#8A5806"/></linearGradient>
  <radialGradient id="qcR" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#FFF4B8"/><stop offset=".6" stop-color="#D99210"/><stop offset="1" stop-color="#6E4304"/></radialGradient>
  <radialGradient id="qcL" cx=".5" cy=".6" r=".5"><stop offset="0" stop-color="#FFFBE6"/><stop offset=".45" stop-color="#FFD55A" stop-opacity=".95"/><stop offset="1" stop-color="#FFB020" stop-opacity="0"/></radialGradient>
  <radialGradient id="qcJ" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#FFD0DE"/><stop offset=".5" stop-color="#E8285A"/><stop offset="1" stop-color="#7A0A2A"/></radialGradient>
  <linearGradient id="qcAO" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient>
  <filter id="qcN" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .42" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .04  0 0 0 0 0  0 0 0 -2.6 1.75"/></filter>
  <filter id="qcN2" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".02 .5" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .85  0 0 0 0 .6  0 0 0 -3 2.1"/></filter>
  <radialGradient id="qcS" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".6" stop-color="#000" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <linearGradient id="qcSp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <clipPath id="qcCb"><rect x="14" y="56" width="112" height="52" rx="4"/></clipPath><clipPath id="qcCl"><path d="M14 56V41C14 19 40 12 70 12s56 7 56 29v15z"/></clipPath></defs>
  <ellipse cx="70" cy="110" rx="72" ry="11" fill="url(#qcS)"/><ellipse class="qc-sh" cx="70" cy="109.5" rx="56" ry="4"/>
  <ellipse class="qc-in" cx="70" cy="48" rx="66" ry="30" fill="url(#qcL)"/>
  <g class="qc-tre"><path d="M16 58c10-8 98-8 108 0z" fill="#2A1206"/>${[
    [44, 50],
    [54, 46],
    [64, 44],
    [74, 45],
    [86, 48],
    [96, 51],
    [50, 52],
    [60, 50],
    [70, 49],
    [82, 51],
    [92, 53],
    [57, 47],
    [78, 47],
  ]
    .map(
      ([n, o], i) =>
        `<ellipse cx="${n}" cy="${o}" rx="5.4" ry="2.4" fill="url(#qcG)" stroke="#8A5806" stroke-width=".5"/><ellipse cx="${n - 1}" cy="${o - 0.6}" rx="2.6" ry=".8" fill="#FFF6C8" opacity=".7"/>`,
    )
    .join("")}
    <g transform="translate(52 30) rotate(-12)"><path d="M0 16l-1-12 6 6 5-9 5 9 6-6-1 12z" fill="url(#qcG)" stroke="#8A5806" stroke-width=".6"/><rect x="-1" y="15" width="22" height="3.4" rx="1" fill="url(#qcGv)" stroke="#8A5806" stroke-width=".4"/><circle cx="10" cy="10.5" r="1.8" fill="url(#qcJ)"/><circle cx="-1" cy="4" r="1" fill="#FFF6C8"/><circle cx="10" cy="1" r="1" fill="#FFF6C8"/><circle cx="21" cy="4" r="1" fill="#FFF6C8"/></g>
    ${Array.from(
      {
        length: 9,
      },
      (n, o) =>
        `<circle cx="${80 + o * 3}" cy="${t(52.5 - Math.sin((o / 8) * Math.PI) * 4.5)}" r="1.5" fill="#FBF6EE" stroke="#B9AE9C" stroke-width=".3"/>`,
    ).join("")}
    <path d="M66 40l4-5 4 5-4 6z" fill="#5BC8FF" stroke="#1D4F9A" stroke-width=".6"/><path d="M84 44l3-4 3 4-3 4z" fill="#FF5C9A" stroke="#7A0A2A" stroke-width=".6"/><path d="M48 45l3-3.6 3 3.6-3 4z" fill="#3FE08A" stroke="#0B6A36" stroke-width=".6"/></g>
  <g class="qc-base">
    <rect x="14" y="56" width="112" height="52" rx="4" fill="url(#qcW)"/>
    <path d="M14 73.5h112M14 91h112" stroke="#2E1404" stroke-opacity=".6" stroke-width="1.1"/><path d="M14 74.6h112M14 92.1h112" stroke="#E7A06A" stroke-opacity=".25" stroke-width=".6"/>
    <g clip-path="url(#qcCb)"><rect x="14" y="56" width="112" height="17.5" fill="#000" opacity=".06"/><rect x="14" y="91" width="112" height="17" fill="#fff" opacity=".04"/>
      <rect x="14" y="56" width="112" height="52" filter="url(#qcN)" opacity=".6"/><rect x="14" y="56" width="112" height="52" filter="url(#qcN2)" opacity=".07"/>
      <g fill="none" stroke="#2A1004" stroke-opacity=".45" stroke-width=".6"><ellipse cx="50" cy="83" rx="4" ry="1.8"/><ellipse cx="50" cy="83" rx="2" ry=".8"/><ellipse cx="90" cy="66" rx="3.2" ry="1.4"/><ellipse cx="78" cy="100" rx="3.6" ry="1.5"/></g></g>
    ${s(56, 17, 1)}${s(74, 17, 2)}${s(92, 16, 3)}
    <rect x="14" y="56" width="112" height="52" rx="4" fill="url(#qcAO)"/>
    <rect x="27" y="56" width="11" height="52" fill="url(#qcGv)"/><rect x="102" y="56" width="11" height="52" fill="url(#qcGv)"/><path d="M28.6 58v48M36.4 58v48M103.6 58v48M111.4 58v48" stroke="#6E4304" stroke-opacity=".45" stroke-width=".4"/><rect x="29.5" y="56" width="2" height="52" fill="url(#qcSp)"/><rect x="104.5" y="56" width="2" height="52" fill="url(#qcSp)"/>
    ${e(32.5, 64)}${e(32.5, 100)}${e(107.5, 64)}${e(107.5, 100)}
    <path d="M14 96v8a4 4 0 0 0 4 4h12v-6h-10v-6z" fill="url(#qcG)" stroke="#6E4304" stroke-width=".5"/><path d="M126 96v8a4 4 0 0 1-4 4h-12v-6h10v-6z" fill="url(#qcG)" stroke="#6E4304" stroke-width=".5"/>
    ${e(19, 103)}${e(121, 103)}
    <rect x="12" y="54" width="116" height="7" rx="2.5" fill="url(#qcG)" stroke="#6E4304" stroke-width=".5"/><rect x="14" y="55" width="112" height="1.3" rx=".6" fill="#FFF6C8" opacity=".75"/>
    <path d="M56 61h28v16c0 7-7 12-14 15-7-3-14-8-14-15z" fill="url(#qcG)" stroke="#6E4304" stroke-width=".8"/>
    <path d="M59 63.5h22v13c0 5.5-5.5 9.6-11 12-5.5-2.4-11-6.5-11-12z" fill="none" stroke="#FFF4B8" stroke-opacity=".6" stroke-width=".8"/>
    <circle cx="70" cy="74" r="3.6" fill="#2A1206"/><path d="M68.4 75.5h3.2l1.4 7.5h-6z" fill="#2A1206"/>
    <circle cx="70" cy="66.5" r="2.6" fill="url(#qcJ)" stroke="#6E4304" stroke-width=".5"/><circle cx="69.2" cy="65.7" r=".8" fill="#fff" opacity=".85"/></g>
  <g class="qc-lid">
    <path d="M14 56V41C14 19 40 12 70 12s56 7 56 29v15z" fill="url(#qcWl)"/>
    <path d="M17 33c16-7 90-7 106 0M15 45c18-4 92-4 110 0" stroke="#2E1404" stroke-opacity=".5" stroke-width="1" fill="none"/>
    <g clip-path="url(#qcCl)"><rect x="14" y="12" width="112" height="44" filter="url(#qcN)" opacity=".55"/><rect x="14" y="12" width="112" height="44" filter="url(#qcN2)" opacity=".08"/><ellipse cx="52" cy="22" rx="34" ry="8" fill="#fff" opacity=".12"/></g>
    <path d="M24 24c14-6 78-6 92 0M18 39c16-5 88-5 104 0" stroke="#3A1A06" stroke-opacity=".22" stroke-width=".7" fill="none"/>
    <path d="M27 56V20c3-3 7-5 11-6v42z" fill="url(#qcGv)"/><path d="M113 56V20c-3-3-7-5-11-6v42z" fill="url(#qcGv)"/>
    ${e(32.5, 24)}${e(32.5, 48)}${e(107.5, 24)}${e(107.5, 48)}
    <path d="M20 22c14-9 86-9 100 0" stroke="#FFE7B0" stroke-opacity=".35" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <rect x="12" y="51" width="116" height="7" rx="2.5" fill="url(#qcG)" stroke="#6E4304" stroke-width=".5"/><rect x="14" y="52" width="112" height="1.3" rx=".6" fill="#FFF6C8" opacity=".75"/>
    <path d="M62 50h16v12a8 6 0 0 1-16 0z" fill="url(#qcG)" stroke="#6E4304" stroke-width=".7"/><circle cx="70" cy="60" r="1.6" fill="#6E4304"/></g></svg>`;
  })();

  function phyShape(t, e = "ph") {
    const s = (L) => (+L).toFixed(1);
    const a = 44 + 22 * t.sh;
    const n = 30 - 4 * t.lat;
    const o = a - 8 + 6 * t.lat;
    const i = 12 + 8 * t.arm;
    const l = 10 + 3 * t.g;
    const r = t.ch;
    const c = t.ab;
    const d = 97 + 3 * r;
    const p = 2 + 5 * t.sh;
    const h = (L) => {
      const A = (wt) => s(100 + L * wt);
      const T = (wt) => (wt - 86) * (0.05 + 0.04 * t.lat);
      const M = (wt, Pt) => `${A(wt)} ${s(Pt)}`;
      const I = (wt, Pt) => `${A(wt + T(Pt))} ${s(Pt)}`;
      const E = `M${M(0, 46)} L${M(l - 0.5, 44)} C${M(l, 50)} ${M(l + 4, 54)} ${M(l + 9, 56 - p * 0.3)} C${M(a - 22, 58 - p * 0.4)} ${M(a - 15, 58)} ${M(a - 10, 59.5)}
      C${M(a - 2, 58)} ${M(a + 6, 63)} ${M(a + 6.5, 73)} C${M(a + 7, 82)} ${M(a + 4, 90)} ${M(a - 1, 95)} C${M(a - 4, 97)} ${M(a - 6, 98)} ${M(a - 7, 99)}
      C${M(o + 1, 104)} ${M(o + 1, 111)} ${M(o - 3, 120)} C${M(n + 6, 132)} ${M(n, 142)} ${M(n, 152)} C${M(n + 0.5, 162)} ${M(n + 3, 170)} ${M(n + 5, 178)} L${M(n + 7, 208)} L${M(0, 208)}Z`;
      const v = a + 2;
      const S = i * 0.5;
      const q = `M${M(a - 12, 61)} C${M(a - 3, 56.5)} ${M(a + 6.5, 61)} ${M(a + 7, 72)} C${I(v + S + 1.5, 80)} ${I(v + S + 2.5, 96)} ${I(v + S * 0.9, 110)} C${I(v + S * 0.55, 121)} ${I(v + S * 0.5, 126)} ${I(v + S * 0.7, 132)}
      C${I(v + S * 0.95, 140)} ${I(v + S * 0.6, 152)} ${I(v + 2.5, 160)} C${I(v + 3.5, 164)} ${I(v + 3.5, 172)} ${I(v - 1.5, 175)} C${I(v - 6, 177)} ${I(v - 9, 172)} ${I(v - 8, 166)}
      C${I(v - 7.5, 160)} ${I(v - S * 0.75 - 4, 150)} ${I(v - S * 0.7 - 5, 139)} C${I(v - S * 0.6 - 5, 132)} ${I(v - S * 0.55 - 4.5, 128)} ${I(v - S * 0.7 - 5, 122)}
      C${I(v - S - 6, 112)} ${I(v - S - 5, 100)} ${I(v - 10, 93)} C${M(a - 7, 86)} ${M(a - 9, 72)} ${M(a - 12, 61)}Z`;
      const O = `M${M(1, 88 + 3 * r)} C${M(a * 0.3, 95 + 4 * r)} ${M(a * 0.62, 93 + 3 * r)} ${M(a - 11, 84 + r)} C${M(a - 9, 90)} ${M(a * 0.62, 99 + 4 * r)} ${M(a * 0.3, 100 + 4 * r)} C${M(10, 100 + 3 * r)} ${M(4, 96 + 3 * r)} ${M(1, 94 + 3 * r)}Z`;
      const Y = `M${M(a - 13, 66)} C${M(a - 10, 76)} ${M(a - 8, 86)} ${I(v - 10, 93)}`;
      const nt = `M${I(v + S + 1.5, 84)} C${I(v + S * 0.4, 90)} ${I(v - 2, 92)} ${I(v - 6, 92)}`;
      const K = n * 0.46;
      const U = [0, 1, 2]
        .map((wt) => {
          const Pt = d + 13.5 + wt * 14;
          return `M${M(1.5, Pt + 1)} C${M(K * 0.4, Pt - 0.6)} ${M(K * 0.8, Pt - 1)} ${M(K + 1, Pt + 0.4)}`;
        })
        .join(" ");
      const G = `M${M(K + 1.5, d + 2)} C${M(K + 3, d + 22)} ${M(K + 2.5, d + 44)} ${M(K - 1, d + 60)}`;
      const R = `M${M(o - 2, 116)} C${M(n + 4, 130)} ${M(n - 1, 142)} ${M(n - 1, 154)} C${M(n - 1, 164)} ${M(n + 1, 172)} ${M(n + 3, 178)} L${M(n - 8, 178)} C${M(n - 9, 160)} ${M(n - 9, 140)} ${M(o - 10, 116)}Z`;
      const _ = [0, 1, 2].map((wt) => `M${M(a - 13 - wt * 2.4, 101 + wt * 6)} l${s(L * 4.2)} 2.6`).join(" ");
      const D = `M${M(a - 7, 99)} C${M(o, 106)} ${M(o - 1, 114)} ${M(o - 4, 121)} L${M(o - 9, 118)} C${M(o - 6, 112)} ${M(a - 9, 104)} ${M(a - 11, 100)}Z`;
      const B = `M${I(v + S * 0.2, 92)} C${I(v + S * 0.55, 104)} ${I(v + S * 0.45, 116)} ${I(v + S * 0.25, 124)}`;
      const W = `M${I(v - S * 0.5 - 3, 126)} C${I(v - 1, 129)} ${I(v + S * 0.3, 129)} ${I(v + S * 0.55, 127)}`;
      const rt = `M${M(l - 1, 44)} C${M(l - 4, 48)} ${M(4, 52)} ${M(0, 53)}`;
      const vt = `M${M(l + 1, 51)} C${M(l + 6, 56)} ${M(a - 22, 60)} ${M(a - 14, 61.5)}`;
      const H = `<path d="${O}"/><path d="${R}"/><path d="${D}" opacity=".8"/>`;
      const $ = `<path d="${Y}" opacity=".7"/><path d="${nt}" opacity=".4"/><path d="${rt}"/><path d="${B}" opacity=".5"/><path d="${W}"/>`;
      const C = `<g opacity="${s(0.35 + 0.65 * c)}"><path d="${U}"/><path d="${G}"/></g>`;
      const Z = L < 0 ? 1 : 0.55;
      const xt = `<ellipse cx="${A(a * 0.42)}" cy="${s(73 + r)}" rx="${s(a * 0.25)}" ry="${s(4.2 + 1.5 * r)}" transform="rotate(${s(L * 6)} ${A(a * 0.42)} ${s(73 + r)})" opacity="${s(0.42 * Z)}"/>
      <ellipse cx="${A(a + 1.5)}" cy="70" rx="${s(4 + 1.5 * t.sh)}" ry="6.5" opacity="${s(0.55 * Z)}"/>
      <ellipse cx="${A(l + 8)}" cy="${s(55 - p * 0.2)}" rx="8" ry="2.6" opacity="${s(0.4 * Z)}"/>
      <ellipse cx="${A(v + S * 0.05 + T(104))}" cy="104" rx="${s(S * 0.55)}" ry="8" opacity="${s(0.5 * Z)}"/>
      <ellipse cx="${A(v + S * 0.1 + T(140))}" cy="140" rx="${s(S * 0.45)}" ry="7" opacity="${s(0.38 * Z)}"/>
      <ellipse cx="${A(a + 0.5)}" cy="64" rx="3" ry="1.6" opacity="${s(0.9 * Z)}" filter="none"/><ellipse cx="${A(a * 0.36)}" cy="${s(70 + r)}" rx="${s(a * 0.1)}" ry="1.4" opacity="${s(0.7 * Z)}"/>
      <g opacity="${s((0.25 + 0.5 * c) * Z)}">${[0, 1, 2, 3].map((wt) => `<ellipse cx="${A(K * 0.48)}" cy="${s(d + 6 + wt * 14)}" rx="${s(K * 0.3)}" ry="3.6"/>`).join("")}</g>`;
      return {
        torso: E,
        arm: q,
        shadow: H,
        lines: $,
        fine: C,
        hi: xt,
        rim: `M${M(a - 6, 57.8)} C${M(a + 1, 57.5)} ${M(a + 6.5, 62)} ${M(a + 7, 72)} C${I(v + S + 1.5, 80)} ${I(v + S + 2.5, 96)} ${I(v + S * 0.9, 110)}`,
      };
    };
    const f = h(-1);
    const m = h(1);
    const y =
      "M100 5c-10.5 0-17 7.8-17 18.8 0 6.4 1.7 11.6 4.4 15.6 2.6 3.9 6.9 7.8 12.6 7.8s10-3.9 12.6-7.8c2.7-4 4.4-9.2 4.4-15.6C117 12.8 110.5 5 100 5z";
    const w = `<path d="${f.torso}"/><path d="${m.torso}"/><path d="${y}"/><ellipse cx="82.8" cy="26.5" rx="2.7" ry="4.8"/><ellipse cx="117.2" cy="26.5" rx="2.7" ry="4.8"/><path d="${f.arm}"/><path d="${m.arm}"/>`;
    const k = `<path d="M${s(100 - n - 7)} 175 Q100 170.5 ${s(100 + n + 7)} 175 L${s(100 + n + 9)} 208 L${s(100 - n - 9)} 208Z" fill="url(#${e}s)"/>
    <path d="M${s(100 - n - 7)} 175 Q100 170.5 ${s(100 + n + 7)} 175 L${s(100 + n + 7.3)} 179.5 Q100 175 ${s(100 - n - 7.3)} 179.5Z" style="fill:color-mix(in srgb,var(--t) 70%,#000)"/>
    <path d="M${s(100 - n - 6)} 175.6 Q100 171.2 ${s(100 + n + 6)} 175.6" stroke="#fff" stroke-opacity=".35" stroke-width=".8" fill="none"/>
    <path d="M${s(100 + n * 0.35)} 186 q2 9 1 22M${s(100 - n * 0.5)} 188 q-1.5 8 -.5 20" stroke="#000" stroke-opacity=".35" stroke-width="1.4" fill="none"/>`;
    const b = `<defs><clipPath id="${e}cl">${w}</clipPath></defs>
    <g fill="url(#${e}g)">${w}</g>
    <g clip-path="url(#${e}cl)">
      <rect x="20" y="0" width="160" height="210" fill="url(#${e}L)"/>
      <g filter="url(#${e}b)" style="fill:color-mix(in srgb,var(--t) 28%,#000)" opacity=".5">${f.shadow}${m.shadow}</g>
      <g filter="url(#${e}b1)" fill="none" style="stroke:color-mix(in srgb,var(--t) 22%,#000)" stroke-width="2.2" stroke-linecap="round" opacity=".42">${f.lines}${m.lines}${f.fine}${m.fine}
        <path d="M100 ${s(d - 30)}V${s(d - 8)}" stroke-width="1.6"/><path d="M100 ${s(d - 2)}V${s(d + 58)}" stroke-width="2.4" opacity="${s(0.5 + 0.5 * c)}"/></g>
      <g filter="url(#${e}b2)" fill="#fff">${f.hi}${m.hi}
        <path d="M91 10c4-3 10-3.6 15-1-6 0-11 2.5-14 8.5-1.5-2.4-1.8-5.3-1-7.5z" opacity=".55"/></g>
      <path d="M83.6 22c-.6-10 6.6-17 16.4-17s17 7 16.4 17c-2.4-5.6-8-8.4-16.4-8.4s-14 2.8-16.4 8.4z" style="fill:color-mix(in srgb,var(--t) 35%,#000)" opacity=".55" filter="url(#${e}b0)"/>
      <path d="M86 40c3 5 8.5 8.5 14 8.5s11-3.5 14-8.5c-3 7-8 11-14 11s-11-4-14-11z" style="fill:color-mix(in srgb,var(--t) 25%,#000)" opacity=".45" filter="url(#${e}b1)"/>
    </g>
    <g fill="none" stroke="#fff" stroke-linecap="round" clip-path="url(#${e}cl)" filter="url(#${e}b0)"><path d="${m.rim}" stroke-opacity=".35" stroke-width="2"/><path d="${f.rim}" stroke-opacity=".7" stroke-width="2.4"/></g>
    ${k}`;
    const F = `<path d="${f.torso}"/><path d="${m.torso}"/><path d="${f.arm}"/><path d="${m.arm}"/><path d="${y}"/>`;
    return {
      body: b,
      ghost: F,
      ratio: (a + 6) / n,
    };
  }

  let phySeq = 0;

  function phySVG(t, e, s = "") {
    const a = "ph" + (phySeq++).toString(36);
    const n = phyShape(t, a);
    const o = e ? phyShape(e, a + "x") : null;
    return `<svg class="phy ${s}" viewBox="0 0 200 210" data-u="${a}" aria-hidden="true"><defs>
    <linearGradient id="${a}g" gradientUnits="userSpaceOnUse" x1="70" y1="0" x2="130" y2="210"><stop offset="0" style="stop-color:color-mix(in srgb,var(--t) 55%,#fff)"/><stop offset=".42" style="stop-color:var(--t)"/><stop offset="1" style="stop-color:color-mix(in srgb,var(--t) 50%,#000)"/></linearGradient>
    <linearGradient id="${a}L" gradientUnits="userSpaceOnUse" x1="40" y1="20" x2="170" y2="120"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient>
    <linearGradient id="${a}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#14171D"/><stop offset=".32" stop-color="#3B424D"/><stop offset=".55" stop-color="#262B33"/><stop offset="1" stop-color="#0E1014"/></linearGradient>
    <filter id="${a}b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.4"/></filter>
    <filter id="${a}b0" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".5"/></filter>
    <filter id="${a}b1" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".85"/></filter>
    <filter id="${a}b2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.8"/></filter>
    <linearGradient id="${a}f" x1="0" y1="0" x2="0" y2="1"><stop offset=".8" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="${a}k"><rect width="200" height="210" fill="url(#${a}f)"/></mask><clipPath id="${a}c"><rect width="200" height="171"/></clipPath></defs>
    ${o ? `<g class="ph-gh" clip-path="url(#${a}c)">${o.ghost}</g>` : ""}<g class="ph-b" mask="url(#${a}k)">${n.body}</g></svg>`;
  }

  function trNum(t, e) {
    return e === "vol" && t < 10 ? t.toFixed(1) : Math.floor(t).toLocaleString("en");
  }

  function trophiesCard() {
    const t = trophies();
    const e = t.filter((a) => a.got).length;
    const s = TR_SER.map(([a, , n, o]) => {
      const i = t.filter((c) => c.k === a);
      const l = i.find((c) => !c.got);
      const r = i[0].cur;
      return `<div class="trs" style="--rc:${n}"><div class="trs-h"><b>${l ? l.n : i[i.length - 1].n}</b><span class="small muted num">${l ? `${trNum(r, a)} / ${trNum(l.goal, a)} ${o}` : "All earned"}</span></div>
      ${l ? `<div class="trs-bar"><i style="width:${Math.min(100, (r / l.goal) * 100).toFixed(1)}%"></i></div>` : ""}
      <div class="trs-m">${i.map((c, d) => `<button class="trm${c.got ? " got" : ""}" data-act="trinfo" data-v="${c.id}" style="--j:${d}" aria-label="${c.n}: ${c.how}${c.got ? ", earned" : ", locked"}">${medal(c, 40, !c.got)}<span>${c.n}</span></button>`).join("")}</div></div>`;
    }).join("");
    return `<section class="card trc"><h2 class="sec-t">Trophy case</h2><p class="small muted">${e} of ${t.length} earned. Tap a medal to see what it takes.</p>${s}</section>`;
  }

  function trophyInfo(t) {
    const e = trophies().find((s) => s.id === t);
    if (e) {
      toast(
        e.got
          ? `${e.n}: ${e.how}${e.at ? `. Earned ${fShort(new Date(e.at).toISOString().slice(0, 10))}` : ""}`
          : `${e.n}: ${e.how}. You're at ${trNum(e.cur, e.k)} of ${trNum(e.goal, e.k)}`,
      );
    }
  }

  function checkTrophies(t) {
    const e = trophies();
    let s = null;
    try {
      s = JSON.parse(lsGet("aub.troph") || "null");
    } catch {}
    const a = !s;
    s = s || {};
    const n = e.filter((i) => i.got && !(i.id in s));
    if (!n.length) {
      if (a) {
        lsSet("aub.troph", "{}");
      }
      return;
    }
    n.forEach((i) => (s[i.id] = a || !t ? 0 : Date.now()));
    lsSet("aub.troph", JSON.stringify(s));
    if (a || !t || S.mode === "loading") {
      return;
    }
    const o = n.slice().sort((i, l) => l.met - i.met)[0];
    setTimeout(() => fxWait(() => trophyFX(o, n.length - 1)), 1600);
  }

  function trophyFX(t, e) {
    if (REDUCED || focusOn()) {
      return toast(`Trophy unlocked: ${t.n}`);
    }
    const s = document.createElement("div");
    s.className = "trfx" + (trackOn() ? " t" : "");
    s.setAttribute("role", "dialog");
    s.setAttribute("aria-label", `Trophy unlocked: ${t.n}. Tap to close`);
    s.style.setProperty("--m", (METALS[t.met] || METALS[2])[3]);
    s.innerHTML = `<div class="tr-bg"></div><div class="tr-rays"></div><div class="tr-c"><span class="tr-l">Trophy unlocked</span><div class="tr-m"><div class="tr-spin">${medal(t, 150)}</div></div>
    <b class="tr-n">${t.n}</b><span class="tr-d">${t.how}</span><span class="tr-t">${(METALS[t.met] || METALS[2])[0]}</span>${e > 0 ? `<span class="tr-more">+${e} more in your trophy case</span>` : ""}</div><div class="lvfx-hint">Tap to continue</div>`;
    document.body.appendChild(s);
    setTimeout(() => SND.pr(), 500);
    const a = () => s.querySelector(".tr-m").getBoundingClientRect();
    setTimeout(() => {
      const l = a();
      const r = l.left + l.width / 2;
      const c = l.top + l.height / 2;
      for (let d = 0; d < 22; d++) {
        const p = document.createElement("i");
        p.className = "fstar";
        p.style.left = r + "px";
        p.style.top = c + "px";
        p.style.position = "absolute";
        s.appendChild(p);
        const h = (d / 22) * Math.PI * 2;
        const f = 110 + Math.random() * 70;
        const m = Math.max(10 - r, Math.min(innerWidth - 10 - r, Math.cos(h) * f));
        const y = Math.sin(h) * f;
        p.animate(
          [
            {
              transform: "translate(-50%,-50%) scale(.2)",
              opacity: 1,
            },
            {
              transform: `translate(calc(-50% + ${m}px),calc(-50% + ${y}px)) scale(1.3) rotate(${200 + d * 15}deg)`,
              opacity: 1,
              offset: 0.6,
            },
            {
              transform: `translate(calc(-50% + ${m * 1.1}px),calc(-50% + ${y * 1.1 + 30}px)) scale(.3)`,
              opacity: 0,
            },
          ],
          {
            duration: 1300,
            easing: "cubic-bezier(.2,.8,.3,1)",
            fill: "both",
          },
        );
      }
      if (SET().ui.confetti) {
        confetti();
      }
    }, 1250);
    const n = Date.now();
    let o = false;
    const i = () => {
      if (!(o || Date.now() - n < 600)) {
        o = true;
        s.classList.add("out");
        setTimeout(() => s.remove(), 380);
      }
    };
    s.addEventListener("click", i);
    setTimeout(() => {
      if (!o) {
        o = true;
        s.classList.add("out");
        setTimeout(() => s.remove(), 380);
      }
    }, 5200);
  }

  function phyParams(t, e) {
    const s = Math.min(1, Math.max(0, (t - 1) / 34));
    const a = (o) => (e && e[o] ? Math.min(1, (e[o].L - 1) / 22) : 0);
    const n = (...o) => o.reduce((i, l) => i + l, 0) / o.length;
    return e
      ? {
          sh: 0.5 * s + 0.5 * n(a("Side delts"), a("Front delts"), a("Rear delts")),
          lat: 0.5 * s + 0.5 * a("Lats"),
          arm: 0.5 * s + 0.5 * n(a("Biceps"), a("Triceps")),
          ch: 0.5 * s + 0.5 * a("Chest"),
          ab: 0.5 * s + 0.5 * a("Abs"),
          g: s,
        }
      : {
          sh: s,
          lat: s,
          arm: s,
          ch: s,
          ab: s,
          g: s,
        };
  }

  const phyLerp = (t, e, s) => {
    const a = {};
    for (const n in t) a[n] = t[n] + (e[n] - t[n]) * s;
    return a;
  };

  function phyState() {
    const t = levelNow();
    const e = muscleRanks();
    const s = phyParams(t.L, e);
    return {
      v: t,
      R: e,
      p: s,
      r: phyShape(s).ratio,
      r0: phyShape(phyParams(1)).ratio,
    };
  }

  function phyCard() {
    const { v: t, p: e, r: s, r0: a } = phyState();
    const n = (o, i) =>
      `<div class="ph-r"><span>${o}</span><i><b style="width:${Math.max(4, Math.round(i * 100))}%"></b></i></div>`;
    return `<section class="card phc" style="--t:${t.col}"><h2 class="sec-t">Your physique</h2><p class="small muted">It grows with your level and with the ranks of the muscles that build each part. The dashed outline is you at level 1.</p>
    <div class="ph-stage"><div class="ph-rays"></div><div class="ph-spot"></div><div class="ph-fig" data-p='${JSON.stringify(e)}'>${phySVG(e, phyParams(1), "big")}</div><div class="ph-ped"></div>
      <span class="ph-tag"><b class="num">${s.toFixed(2)}</b> V-ratio</span><span class="ph-st">${t.name}</span></div>
    <div class="ph-rs">${n("Shoulders", e.sh)}${n("Lats (V-taper)", e.lat)}${n("Arms", e.arm)}${n("Chest", e.ch)}${n("Abs", e.ab)}</div>
    <p class="small muted" style="margin-top:10px">Shoulder-to-waist ratio went from ${a.toFixed(2)} to <b>${s.toFixed(2)}</b>. Side and rear delts and lats widen the V the most.</p></section>`;
  }

  function phyGrow(t) {
    const e = t && t.querySelector(".ph-fig");
    if (!e || REDUCED) {
      return;
    }
    const s = JSON.parse(e.dataset.p);
    const a = phyParams(1);
    const n = e.querySelector(".ph-b");
    const o = e.querySelector("svg").dataset.u;
    const i = performance.now();
    const l = 1500;
    const r = (c) => {
      const d = Math.min(1, (c - i) / l);
      const p = d < 1 ? 1 - Math.pow(1 - d, 3) : 1;
      n.innerHTML = phyShape(phyLerp(a, s, p), o).body;
      if (d < 1 && n.isConnected) {
        requestAnimationFrame(r);
      } else {
        e.classList.add("grown");
      }
    };
    requestAnimationFrame(r);
  }

  const IC_MORE =
    '<svg class="i" viewBox="0 0 24 24"><circle cx="5.5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18.5" cy="12" r="1.4"/></svg>';

  function vTodayTL(t, e) {
    const s = wkOf(t);
    const a = phase(t);
    const n = dayDoc(t);
    const o = counts(t);
    const i = TYPES[s.type];
    const l = today();
    const r = isExpress(t);
    const c = expWeeks().includes(mondayOf(t));
    const d = travelOn(t);
    const p = injOn(t);
    const h = [
      r && "Express",
      c && "Exam week",
      d && "Travel",
      sickOn(t) && "Sick",
      p && p + " injury",
    ].filter(Boolean);
    let f = `<section class="tlh" style="--c:${i}"><div class="tlh-t"><div class="tlh-l">${a.w >= 1 ? "Week " + a.w : "Before week 1"} \xB7 ${s.light ? "Optional" : a.label.split(" \xB7 ")[0]}</div>
      <h2>${s.name}</h2><div class="tlh-m"><span id="bmeta">${bannerMeta(t)}</span>${h.map((m) => `<span class="tlh-tag">${escH(m)}</span>`).join("")}</div></div>
      <button class="tlh-o" data-act="dayopts" aria-label="Day options: express, travel, exam week, sick, edit plan">${IC_MORE}</button>
      <div class="tlh-p"><div class="tlh-bar"><i id="tlbar" style="width:${o.tot ? ((o.ok / o.tot) * 100).toFixed(1) : 0}%"></i></div><span class="small muted"><b class="num" id="rok">${o.ok}/${o.tot}</b> sets</span></div>
      ${tmrHTML(t)}</section>`;
    f += feelCard(t) + e + sickDayCard(t) + injCard(t);
    f += `<div id="exlist" class="exlist tlist">${exList(t)}</div>`;
    if (t === l) {
      f += CZ_zone(t);
    }
    (() => {
      const q = tlNote(t);
      if (t === l || q) {
        f += `<div class="tday">${t === l ? '<div class="lbl tday-h">Your day</div>' : ""}${q}${t === l ? tlStats(t) : ""}</div>`;
      }
    })();
    if (t !== l) {
      const m = weekAvgBW(mondayOf(t));
      f += `<section class="card"><div class="field"><div><div class="sec-t" style="margin:0">Morning weight</div>
      <div class="small muted">After the toilet, before eating${m ? ` \xB7 week avg <b class="num">${m.toFixed(1)}</b> kg` : ""}</div></div>
      <div style="display:flex;align-items:center"><input class="in" id="bw" data-f="bw" inputmode="decimal" placeholder="${m ? m.toFixed(1) : "\u2013"}" value="${n && n.bw != null ? kg(n.bw) : ""}" aria-label="Body weight in kg"><span class="unit">kg</span></div></div></section>`;
    }
    if (MQ.matches && motionPref() === "system") {
      f =
        '<section class="card motion-note" style="--c:var(--pull)"><p class="small">Your iPhone has <b>Reduce Motion</b> on, so the exercise animations and effects are paused.</p><button class="btn" data-act="motion" data-v="on" style="width:auto;padding:0 16px;height:42px;font-size:14px">Turn on</button></section>' +
        f;
    }
    return f;
  }

  function CZ_on(t) {
    return SET().coach !== "off" && t >= today() && !isDone(t);
  }

  // the smallest weight step: 2 kg for dumbbells, 2.5 kg for the rest, unless your logged weights show another one
  function CZ_step(l) {
    const st = /dumbbell/i.test(l.n) && !BARBELL[l.id] ? 2 : 2.5;
    if (l.bw) {
      return st;
    }
    return memo("czs|" + l.id + "|" + st, () => {
      const W = exHistAll(l.id)
        .slice(-4)
        .flatMap((h) => h.sets.map((q) => q.w))
        .filter((w) => w > 0);
      const fits = (x) => W.every((w) => Math.abs(w / x - Math.round(w / x)) < 0.01);
      return [st, st === 2 ? 2.5 : 2, 1.25, 1].find(fits) || st;
    });
  }

  function CZ_rd(w, s) {
    return Math.max(0, Math.round(w / s) * s);
  }

  function CZ_wf(l, w) {
    return l.bw ? (w ? "+" + kg(w) + " kg" : "body weight") : kg(w) + " kg";
  }

  function CZ_wn(l, w) {
    return l.bw ? (w ? "+" + kg(w) : "BW") : kg(w);
  }

  function CZ_e1(l, S) {
    return Math.max(0, ...S.map((x) => score(l, x.w, x.r)));
  }

  /* ---- the coach's model of you ----
     Every lift has a level: the most you could lift once, on a normal day. From it come the reps to expect at any weight.
     - CZ_k: how fast reps drop when the weight goes up. The base curve is the one fitted on 303,494 sets (arXiv 2603.17495):
       on light weights a rep is worth more than Epley says. CZ_m then bends it to your own logs, per lift.
     - CZ_fat: the reps you usually lose from set to set. CZ_level: your level, updated by every session, so one bad or
       lucky day doesn't decide alone. CZ_shift: what today changes (short night, same muscle yesterday, other order).
     - CZ_guess: a first weight for a lift you never did, from the ones you know.
     - CZ_check: the model replays your history and compares what it would have said with what you did. */
  const CZ_BODY = { pup: 0.95, chu: 0.95 }; // the share of your body you lift; half of it on the other body weight lifts
  function CZ_load(l, w) {
    if (!l.bw) {
      return w || 0;
    }
    const b = memo("czbw", () => {
      const L = bwSeries();
      return L.length ? L[L.length - 1].v : 77;
    });
    return (w || 0) + b * (CZ_BODY[l.id] || 0.5);
  }
  const CZ_k = (load) => Math.max(4, 4.58 * Math.log(Math.max(1, load)) - 2.55);
  const CZ_g = (r) => (r > 1 ? (r - 1) ** 0.85 : r - 1);

  // your own curve: m > 1 = you lose reps slower than most people when the weight goes up. Learned from sessions close
  // to each other at different weights; it stays near 1 until there is enough of them
  function CZ_m(l) {
    return memo("czmm|" + l.id, () => {
      const H = refHistory(l.id).slice(-16);
      const P = [];
      for (let i = 1; i < H.length; i++) {
        const a = H[i - 1].sets[0];
        const b = H[i].sets[0];
        if (diffD(H[i - 1].date, H[i].date) <= 21 && Math.abs(a.w - b.w) > 0.01 && a.r > 0 && b.r > 0) {
          P.push([a, b]);
        }
      }
      let best = 1;
      let min = Infinity;
      for (const m of P.length ? [0.6, 0.7, 0.8, 0.9, 1, 1.12, 1.25, 1.4, 1.6] : []) {
        const c =
          (Math.log(m) / 0.2) ** 2 +
          P.reduce((n, [a, b]) => n + (Math.log(CZ_e(l, b.w, b.r, m) / CZ_e(l, a.w, a.r, m)) / 0.04) ** 2, 0);
        if (c < min) {
          min = c;
          best = m;
        }
      }
      return best;
    });
  }

  // the level a set shows, and back: the reps a level gives at weight w (with decimals)
  function CZ_e(l, w, r, m = CZ_m(l)) {
    const L = CZ_load(l, w);
    return L * (1 + (CZ_g(r) / CZ_k(L)) / m);
  }
  function CZ_atF(l, e, w) {
    const L = CZ_load(l, w);
    if (!(L > 0)) {
      return 0;
    }
    const x = (e / L - 1) * CZ_k(L) * CZ_m(l);
    return Math.max(0, x > 0 ? 1 + x ** (1 / 0.85) : 1 + x);
  }

  // the heaviest weight that still gives you `aim` reps
  function CZ_fit(l, e, aim) {
    const st = CZ_step(l);
    const min = l.bw ? 0 : st;
    let w = Math.max(min, Math.floor((l.bw ? e - CZ_load(l, 0) : e) / st) * st);
    while (w > min && CZ_atF(l, e, w) + 0.25 < aim) {
      w -= st;
    }
    return Math.max(min, w);
  }

  // the reps lost between set 1 and set j + 1 (0 = first), from your last 5 sessions
  function CZ_fat(l, t) {
    return memo("czf|" + l.id + "|" + t, () => {
      const per = (l.rest || 90) >= 120 ? 0.7 : 1;
      const H = refHistory(l.id)
        .filter((h) => h.date < t)
        .slice(-5)
        .reverse();
      const F = [0];
      for (let j = 1; j < 8; j++) {
        let sum = F[j - 1] + per;
        let n = 1;
        H.forEach((h, a) => {
          const [x, y] = [h.sets[0], h.sets[j]];
          if (y && Math.abs(x.w - y.w) < 0.01) {
            const g = 0.75 ** a;
            sum += g * Math.max(-1, Math.min(6, x.r - y.r));
            n += g;
          }
        });
        F.push(Math.max(F[j - 1], sum / n));
      }
      return F;
    });
  }

  // what one session says about your level, all sets together, the first ones first
  function CZ_obs(l, h, F) {
    let a = 0;
    let n = 0;
    h.sets.slice(0, 4).forEach((q, j) => {
      const g = 0.7 ** j;
      a += g * CZ_e(l, q.w, q.r + F[j]);
      n += g;
    });
    return a / n;
  }

  // your level on day t. K = how much a session moves it (learned, see CZ_check). Going up is proof, going down can be
  // a bad day, so it moves less; and doing exactly what was asked doesn't show how much more you had
    function CZ_level(l, t, K = CZ_check().K) {
    return memo("czlv|" + l.id + "|" + t + "|" + K, () => {
      const H = refHistory(l.id)
        .filter((h) => h.date < t)
        .slice(-14);
      if (!H.length) {
        return null;
      }
      const F = CZ_fat(l, t);
      let e = 0;
      let prev = null;
      let hits = 0;
      for (const h of H) {
        const o = CZ_obs(l, h, F);
        if (prev == null) {
          e = o;
        } else {
          const days = diffD(prev, h.date);
          const x = e * (1 + 0.0004 * Math.min(21, days));
          let g = o > x ? Math.min(1, K * 1.3) : K;
          if (days > 35 || h.f === 1) {
            g = 0.9; // a long break, or a third weak session in a row: that's your level now
          } else if (h.f === 3 && o > x) {
            g *= 0.6;
          } else if (o < x && h.sets.every((q) => q.tr != null && q.r >= q.tr)) {
            g *= 0.4;
          }
          e = x + g * (o - x);
        }
        // every target reached: there was probably more in you. A bit extra each time in a row, until a set misses
        hits = h.sets.length > 1 && h.sets.every((q) => q.tr != null && q.r >= q.tr) ? hits + 1 : 0;
        e *= 1 + 0.006 * Math.min(3, hits);
        prev = h.date;
      }
      return { e, F, n: H.length };
    });
  }

  // replay: for each past session, the reps the model would have expected on set 1 against the reps you did
  function CZ_check() {
    return memo("czck", () => {
      const T0 = addD(today(), -150);
      const jobs = [];
      for (const id in allHistory()) {
        const l = EXBY[id];
        if (!l || l.chk || holdOf(l)) {
          continue;
        }
        const H = refHistory(id);
        H.forEach((h, i) => {
          if (i >= 2 && h.date >= T0 && h.date < today() && diffD(H[i - 1].date, h.date) <= 21 && !easyPh(h.date)) {
            jobs.push([l, h, H[i - 1]]);
          }
        });
      }
      const J = jobs.sort((a, b) => (a[1].date < b[1].date ? -1 : 1)).slice(-120);
      let out = { K: 0.6, n: 0, R: [] };
      let min = Infinity;
      for (const K of J.length >= 12 ? [0.6, 0.35, 0.85] : [0.6]) {
        const R = J.map(([l, h]) => {
          const q = h.sets[0];
          return { d: h.date, m: l.m, v: Math.max(-6, Math.min(6, q.r - CZ_atF(l, CZ_level(l, h.date, K).e, q.w))) };
        });
        const err = R.reduce((a, x) => a + Math.abs(x.v), 0) / (R.length || 1);
        if (err < min - 0.02) {
          min = err;
          out = { K, n: R.length, R, err, in1: R.filter((x) => Math.abs(x.v) < 1.5).length };
        }
      }
      return out;
    });
  }

  // what something costs you in reps, learned from the replay: days where it was true against the others. `prior` is
  // the usual cost, worth 4 days of yours
  function CZ_cost(key, is, prior) {
    return memo("czco|" + key, () => {
      const D = {};
      for (const x of CZ_check().R) {
        (D[x.d] || (D[x.d] = [])).push(x);
      }
      const s = [0, 0];
      const n = [0, 0];
      for (const d in D) {
        for (const [i, v] of [[1, D[d].filter((x) => is(d, x))], [0, D[d].filter((x) => is(d, x) === false)]]) {
          if (v.length) {
            s[i] += v.reduce((a, x) => a + x.v, 0) / v.length;
            n[i]++;
          }
        }
      }
      const base = n[0] ? s[0] / n[0] : 0;
      return { v: Math.max(-3, Math.min(0.3, (prior * 4 + s[1] - n[1] * base) / (4 + n[1]))), n: n[1] };
    });
  }
  const CZ_short = (d) => {
    const h = sleepH((dayDoc(d) || {}).sleep);
    return h == null ? null : h < 6.5;
  };

  // how much another muscle's sets tire this one
  const CZ_REL = {
    Chest: { "Front delts": 0.5, Triceps: 0.4 },
    "Front delts": { Chest: 0.6, Triceps: 0.4, "Side delts": 0.2 },
    Triceps: { Chest: 0.4, "Front delts": 0.4 },
    Lats: { Biceps: 0.4, "Rear delts": 0.2 },
    Biceps: { Lats: 0.4 },
    "Rear delts": { Lats: 0.3 },
    Quads: { Hamstrings: 0.2 },
    Hamstrings: { Quads: 0.3 },
  };
  // hard sets already in the muscle when you start exercise k on day t: the ones done, and the ones planned before it
  function CZ_pre(t, k) {
    const doc = dayDoc(t);
    const P = plan(t).filter((x) => !x.skip && !x.ex.chk);
    const me = P.findIndex((x) => x.k === k);
    if (me < 0) {
      return null;
    }
    const past = t < today() || isDone(t);
    const now = focusOn() && S.fxK === k; // you jumped to it: only what's done counts
    return P.reduce((a, x, i) => {
      const g = x.k === k ? 0 : x.ex.m === P[me].ex.m ? 1 : (CZ_REL[P[me].ex.m] || {})[x.ex.m] || 0;
      if (!g || (past && i > me)) {
        return a;
      }
      const ok = okSetsOf(doc, x.k).length;
      return a + g * (past || now || i > me ? ok : Math.max(ok, setsFor(t, x.ex, x.k)));
    }, 0);
  }

  // what today changes, in reps: {r, why: ["…"]}
  function CZ_shift(t, s, g, mu) {
    const out = { r: 0, why: [], s: "" };
    const add = (r, txt, short) => {
      if (Math.abs(r) >= 0.25) {
        out.r += r;
        out.s = r <= -0.4 && !out.s ? short : out.s;
        out.why.push(`${txt} (${r > 0 ? "+" : "−"}${Math.abs(r).toFixed(1)} rep)`);
      }
    };
    const own = okSetsOf(dayDoc(t), s.k);
    const pre = own.length && own[0].pf != null ? own[0].pf : CZ_pre(t, s.k);
    const was = g.sets[0].pf != null ? g.sets[0].pf : CZ_pre(g.date, s.k);
    if (pre != null && was != null && Math.abs(pre - was) >= 1.5) {
      const n = Math.abs(Math.round(pre - was));
      add(
        Math.max(-3, Math.min(1.5, -0.35 * (pre - was))),
        `${n} ${pre > was ? "more" : "fewer"} sets for this muscle before it than last time`,
        "More sets before it than last time",
      );
    }
    // saying you feel normal or strong wins over the sleep numbers
    if (CZ_short(t) && !(feelNow(t, s.k) >= 2)) {
      const c = CZ_cost("sleep", (d) => CZ_short(d), -0.4);
      add(c.v, c.n >= 4 ? `short night, learned from ${c.n} of yours` : "short night", "Short night");
    }
    if (mu && mu.days <= 1 && mu.sets >= 4) {
      const hard = (d, x) => {
        const y = dayDoc(addD(d, -1));
        let n = 0;
        for (const k in (y && y.ex) || {}) {
          const e = EXBY[k.split("@")[0]];
          if (e && e.m === x.m) {
            n += okSetsOf(y, k).length;
          }
        }
        return n >= 4;
      };
      const c = CZ_cost("yest", hard, -0.6);
      add(c.v, `${String(s.ex.m).toLowerCase()} trained yesterday${c.n >= 4 ? `, learned from ${c.n} of yours` : ""}`, "Same muscle yesterday");
    }
    out.r = Math.max(-3, Math.min(1.5, out.r));
    return out;
  }

  // Typical strength on each exercise, in kg as you type it (one dumbbell, one side for one-arm lifts, body included for
  // pull-ups). Only the ratios matter: they turn the lifts you know into a first guess for one you never did.
  // Rounded from strengthlevel.com (intermediate men); [kg, 1] = a rougher guess, so the start is lighter.
  const CZ_TYP = {
    sdp: 32, msp: 73, idp: 37.5, imp: [80, 1], bpr: 96, mcp: 86, pdk: 85, dfl: 27, lhf: [22, 1], idf: 25,
    clr: 15, dlr: 16, mlr: [45, 1], ote: 41, doe: [30, 1], trp: 44, sbp: 54, lpd: 82, ngp: 82, kpd: [42, 1],
    sdr: 41, csr: [72, 1], scn: 84, scr: [74, 1], mrw: [82, 1], sap: [42, 1], dpo: [32, 1], rpd: [60, 1],
    crf: [15, 1], drf: [15, 1], fpl: 45, idc: 18, ccu: [42, 1], bbc: 45, hsq: 152, lpr: 227, rdl: 122, drd: [42, 1],
    lex: 99, gsq: 40, slc: 80, llc: 63, scf: 137, cpr: [190, 1], sca: [95, 1], bss: [28, 1], wlu: [26, 1],
    pup: 100, chu: 103,
  };
  const CZ_kind = (id) =>
    ["sdp", "idp", "dfl", "idf", "dlr", "doe", "sdr", "dpo", "drf", "idc", "drd", "gsq", "bss", "wlu"].includes(id)
      ? "db"
      : "";

  // {w, r, e, from: [names]} or null
  function CZ_guess(l, t) {
    return memo("czgs|" + l.id + "|" + l.r + "|" + t, () => {
      const ty = CZ_TYP[l.id];
      const R = range(l.r);
      if (!ty || !R || l.chk || l.injL) {
        return null;
      }
      const D = [];
      for (const id in CZ_TYP) {
        const x = id === l.id ? null : EXBY[id];
        const h = x && lastBefore(id, t);
        if (!h || diffD(h.date, t) > 120 || (!x.bw && !(h.top.w > 0))) {
          continue;
        }
        const same = x.m === l.m ? 1 : (CZ_REL[l.m] || {})[x.m] || 0;
        if (!same) {
          continue;
        }
        const g =
          same ** 2 * (CZ_kind(id) === CZ_kind(l.id) ? 1 : 0.6) * (Array.isArray(CZ_TYP[id]) ? 0.6 : 1) * 0.5 ** (diffD(h.date, t) / 60);
        D.push({ n: x.n.split(" (")[0], g, same, v: Math.log(CZ_level(x, t).e / [].concat(CZ_TYP[id])[0]) });
      }
      if (!D.some((x) => x.same === 1)) {
        return null;
      }
      const G = D.reduce((a, x) => a + x.g, 0);
      const v = D.reduce((a, x) => a + x.g * x.v, 0) / G;
      const sd = Math.sqrt(D.reduce((a, x) => a + x.g * (x.v - v) ** 2, 0) / G);
      // on purpose a bit light: machines and cables differ from gym to gym, and set 2 corrects it
      const e = Math.exp(v - Math.min(0.2, sd / 2)) * [].concat(ty)[0] * (Array.isArray(ty) ? 0.82 : 0.88);
      const w = l.bw ? 0 : CZ_fit(l, e, (R[0] + R[1]) / 2);
      const r = Math.min(R[1], Math.floor(CZ_atF(l, e, w)));
      if (r < Math.max(1, l.bw ? 1 : R[0] - 2)) {
        return null;
      }
      D.sort((a, b) => b.g - a.g);
      return { w, r, e, from: D.slice(0, 2).map((x) => x.n) };
    });
  }

  function CZ_trend(id, l, t) {
    return memo("czt|" + id + "|" + t, () => {
      const H = exHistory(id).filter(
        (h) => h.date < t && diffD(h.date, t) <= 56 && !["deload", "re", "pre"].includes(phase(h.date).key),
      );
      if (H.length < 3) {
        return null;
      }
      const xs = H.map((h) => -diffD(h.date, t));
      const ys = H.map((h) => CZ_e1(l, h.sets));
      const n = xs.length;
      const mx = xs.reduce((a, b) => a + b) / n;
      const my = ys.reduce((a, b) => a + b) / n;
      let sxy = 0;
      let sxx = 0;
      for (let i = 0; i < n; i++) {
        sxy += (xs[i] - mx) * (ys[i] - my);
        sxx += (xs[i] - mx) ** 2;
      }
      if (!sxx || !(my > 0)) {
        return null;
      }
      return {
        n,
        from: ys[0],
        to: ys[n - 1],
        wk: (((sxy / sxx) * 7) / my) * 100,
        days: -xs[0],
        first: H[0].date,
      };
    });
  }

  function CZ_trTxt(l, tr) {
    if (!tr) {
      return "";
    }
    const w = Math.max(1, Math.round(tr.days / 7));
    const s = (tr.wk >= 0 ? "+" : "−") + Math.abs(tr.wk).toFixed(1);
    return ` Your estimated max went ${kg(Math.round(tr.from * 2) / 2)} → ${kg(Math.round(tr.to * 2) / 2)}${l.bw ? "" : " kg"} over ${w} week${w > 1 ? "s" : ""} (${s}% a week): ${tr.wk > 0.4 ? "healthy progress." : tr.wk > -0.3 ? "flat lately." : "going down, so recovery (sleep, food) is the first thing to check."}`;
  }

  function CZ_ready(t) {
    return memo("czr|" + t, () => {
      const d = dayDoc(t);
      const h0 = sleepH(d && d.sleep);
      const hs = [0, 1, 2].map((i) => sleepH((dayDoc(addD(t, -i)) || {}).sleep)).filter((x) => x != null);
      const avg = hs.length >= 2 ? hs.reduce((a, b) => a + b) / hs.length : null;
      const en = [];
      for (let i = 1; i <= 14 && en.length < 2; i++) {
        const x = dayDoc(addD(t, -i));
        if (x && x.done && x.rate && x.rate.e) {
          en.push(x.rate.e);
        }
      }
      const eAvg = en.length === 2 ? (en[0] + en[1]) / 2 : null;
      let last = null;
      for (let i = 1; i <= 60; i++) {
        const x = dayDoc(addD(t, -i));
        if (x && x.done && !wkOf(addD(t, -i)).light) {
          last = i;
          break;
        }
      }
      const why = [];
      let lv = 2;
      if (sickOn(t)) {
        lv = 0;
        why.push("you are marked as sick");
      }
      if (h0 != null && h0 < 6) {
        lv = 0;
        why.push(`only ${fH(h0)} of sleep last night`);
      } else if (avg != null && avg < 6.3) {
        lv = 0;
        why.push(`${fH(avg)} a night over the last ${hs.length} nights`);
      } else if (h0 != null && h0 < 7) {
        lv = Math.min(lv, 1);
        why.push(`a short night (${fH(h0)})`);
      }
      if (eAvg != null && eAvg <= 2) {
        lv = Math.min(lv, 1);
        why.push(`low energy in your last 2 sessions (${eAvg}/5)`);
      }
      const fl = feelDays(addD(t, -1), 2);
      if (fl.length === 2 && fl.every((x) => x.f === 1)) {
        lv = Math.min(lv, 1);
        why.push("you felt weak in your last 2 sessions");
      }
      return {
        lv,
        h0,
        avg,
        n: hs.length,
        eAvg,
        last,
        why,
      };
    });
  }

  function CZ_ch(t, k) {
    const d = dayDoc(t);
    return (d && d.cz && d.cz[k]) || null;
  }

  function CZ_learn(l, t) {
    return memo("czl|" + l.id + "|" + t, () => {
      const R = range(l.r);
      const H = exHistory(l.id).filter((h) => h.date < t);
      let j = 0;
      let ok = 0;
      let ses = [];
      let last = 0;
      for (let i = 1; i < H.length; i++) {
        if (H[i].top.w > H[i - 1].top.w + 0.01 && H[i - 1].top.w > 0) {
          j++;
          const m = Math.min(...H[i].sets.filter((x) => x.w === H[i].top.w).map((x) => x.r));
          if (!R || m >= R[0]) {
            ok++;
          }
          ses.push(i - last);
          last = i;
        }
      }
      return {
        j,
        ok,
        rate: j ? ok / j : null,
        every: ses.length ? ses.reduce((a, b) => a + b, 0) / ses.length : null,
      };
    });
  }

  function CZ_musc(l, t) {
    return memo("czm|" + l.m + "|" + t, () => {
      if (!l.m) {
        return null;
      }
      for (let i = 1; i <= 10; i++) {
        const d = addD(t, -i);
        const x = dayDoc(d);
        if (!x || !x.ex) {
          continue;
        }
        let n = 0;
        for (const k in x.ex) {
          const e = EXBY[k.split("@")[0]];
          if (e && e.m === l.m) {
            n += (x.ex[k] || []).filter((y) => y && y.ok).length;
          }
        }
        if (n) {
          return {
            days: i,
            sets: n,
            d,
          };
        }
      }
      return null;
    });
  }

  // how far a ticked set landed from the target it was shown with (q.tg), in reps; a changed weight is converted with
  // the estimated max
  function CZ_dev(l, q) {
    if (!q || !q.ok || q.r == null || !q.tg || q.tg[0] == null || q.tg[1] == null) {
      return null;
    }
    const [w, r] = q.tg;
    if (Math.abs((q.w || 0) - w) < 0.01) {
      return q.r - r;
    }
    return l.bw || (q.w > 0 && w > 0) ? Math.round(CZ_atF(l, CZ_e(l, q.w, q.r), w)) - r : null;
  }

  // today so far: the first set of each lift against your level on it, as a share of your strength (-0.04 = 4 % under).
  // A target reached is never a bad sign. One lift that goes badly says nothing about the others, so it takes two.
  function CZ_today(t, ex) {
    const x = dayDoc(t);
    if (!x || !x.ex) {
      return null;
    }
    const D = [];
    let dev = 0;
    for (const s of plan(t)) {
      const q = s.k === ex || s.skip || s.ex.chk ? null : okSetsOf(x, s.k)[0];
      const LV = q && q.r != null && (s.ex.bw || q.w > 0) && lastBefore(s.ex.id, t) ? CZ_level(s.ex, t) : null;
      const d = LV ? CZ_dev(s.ex, q) : null;
      if (d == null) {
        continue;
      }
      const v = Math.log(CZ_e(s.ex, q.w, q.r) / LV.e);
      D.push(d >= 0 && v < 0 ? 0 : Math.max(-0.12, Math.min(0.06, v)));
      dev += Math.max(-5, Math.min(5, d));
    }
    if (D.length < 2) {
      return null;
    }
    const f = (D.reduce((a, b) => a + b, 0) / (D.length + 1)) * (D.length > 2 ? 1 : 0.8);
    return { f: Math.max(-0.08, Math.min(0.02, f)), dev: dev / D.length, lifts: D.length };
  }

  function feelDev(t, it, i) {
    if (!lastBefore(it.ex.id, t)) {
      return 0; // a first guess that was wrong says nothing about your day
    }
    return CZ_dev(it.ex, (((dayDoc(t) || {}).ex || {})[it.k] || [])[i]) || 0;
  }

  // the one question after a set: {q, v (the answer shown as chosen), all (it's about the whole exercise)}
  function feelAsk(t, k, i) {
    const it = plan(t).find((x) => x.k === k);
    const a = (((dayDoc(t) || {}).ex || {})[k] || [])[i];
    if (!it || !a || !a.ok) {
      return null;
    }
    const n = setsFor(t, it.ex, k);
    const all = okSetsOf(dayDoc(t), k).length >= n && n > 1;
    const v = all ? feelEx(dayDoc(t), k) : a.h || 0;
    let q = all ? `How was ${it.ex.n.split(" (")[0]}?` : `How did set ${i + 1} feel?`;
    if (a.h && !a.ha) {
      if (v === 1) {
        q = all ? "Noted. It won't count for next time" : "Noted. Lighter from here";
      }
    } else if (!it.ex.chk) {
      const dv = feelDev(t, it, i);
      if (dv <= -2 && v !== 1) {
        q = `${-dv} reps under plan. Weak today?`;
      } else if (dv >= 2 && v !== 3) {
        q = v === 1 ? "Stronger than you said?" : `${dv} reps over plan. Strong today?`;
      }
    }
    return { q, v, all };
  }

  const feelBtns = (act, v, on) =>
    [1, 2, 3]
      .map(
        (f) =>
          `<button data-act="${act}" data-v="${v ? v + "|" : ""}${f}" aria-pressed="${on === f}" style="--f:${FEEL_C[f]}">${FEEL[f]}</button>`,
      )
      .join("");

  // the question under the set you just ticked (exercise cards)
  function feelRow(t, k, i) {
    if (SET().coach === "off" || t !== wkDay() || isDone(t) || wkOf(t).light) {
      return "";
    }
    const arr = ((dayDoc(t) || {}).ex || {})[k] || [];
    if (arr.reduce((l, y, j) => (y && y.ok ? j : l), -1) !== i) {
      return "";
    }
    const A = feelAsk(t, k, i);
    return A
      ? `<div class="cz-ef"><span>${escH(A.q)}</span>${feelBtns("feelset", k + "|" + i, A.v)}</div>`
      : "";
  }

  // the last set of an exercise closes its card, so its question moves to the top of the next one
  function feelPend(t, k) {
    const l = S.lastTick;
    return l && l.d === t && l.k !== k && Date.now() - l.at < 10 * 60000 ? feelRow(t, l.k, l.i) : "";
  }

  function feelRowDom(row, d, k, i) {
    const ex = row.closest(".ex");
    if (ex) {
      ex.querySelectorAll(".cz-ef").forEach((x) => x.remove());
      row.insertAdjacentHTML("afterend", feelRow(d, k, i));
    }
  }

  // new targets need a clean slate: forget the options picked before for exercises that aren't finished
  function feelFresh(d) {
    const doc = ensureDay(d);
    if (!doc.cz) {
      return;
    }
    const cz = { ...doc.cz };
    for (const it of plan(d)) {
      if (okSetsOf(doc, it.k).length < setsFor(d, it.ex, it.k)) {
        delete cz[it.k];
      }
    }
    doc.cz = cz;
  }

  // Weak / Normal / Strong tapped after a set
  function feelSetAct(b) {
    const [k, i, f] = b.dataset.v.split("|");
    const d = S.sel;
    const doc = ensureDay(d);
    const A = feelAsk(d, k, +i);
    if (!A) {
      return;
    }
    const was = feelNow(d, "");
    for (const q of A.all ? okSetsOf(doc, k) : [doc.ex[k][+i]]) {
      q.h = +f;
      delete q.ha;
    }
    feelFresh(d);
    touch("d" + d);
    const now = feelNow(d, "");
    if (now !== was && now) {
      toast(
        now === 1
          ? "Two weak exercises in a row, so the rest is lighter today"
          : now === 3
            ? "Two strong exercises in a row, so the rest goes up"
            : "Back to normal targets for the rest",
      );
    }
    if (b.closest("#sheet")) closeSheet();
    feelDraw(k);
  }

  // Weak / Normal / Strong tapped before the workout (tap it again to take it back)
  function feelDayAct(b) {
    const d = S.sel;
    const doc = ensureDay(d);
    const f = +b.dataset.v;
    if (doc.feel === f) {
      delete doc.feel;
    } else {
      doc.feel = f;
    }
    feelFresh(d);
    touch("d" + d);
    feelDraw();
  }

  // the answer at the end: it wins over what the sets say, unless it's the same thing
  function feelEndAct(b) {
    const d = b.dataset.d;
    const doc = ensureDay(d);
    const f = +b.dataset.v;
    delete doc.fa;
    if (feelDay(doc) !== f) {
      doc.fa = f;
    }
    touch("d" + d);
    document.querySelectorAll(`.feel-end[data-d="${d}"]`).forEach((x) => (x.outerHTML = feelEnd(d)));
    if (focusOn()) {
      fxDraw();
    }
  }

  function feelDraw(k) {
    if (focusOn()) {
      return fxDraw();
    }
    const y = scrollY;
    if (!k) {
      render(false);
      scrollTo(0, y);
      return;
    }
    const c = view.querySelector(`.ex[data-card="${k}"]:not(.fold) .cz-ef`);
    if (!c || !replaceCard(k)) {
      flipList();
    }
  }

  // what the end answer means for next time
  function feelEndTxt(d) {
    const doc = dayDoc(d);
    const f = feelDay(doc);
    if (!f) {
      return "Weak days don't count for next time.";
    }
    const weak = plan(d).filter((it) => feelEx(doc, it.k) === 1);
    if (f === 1) {
      const good = plan(d).filter((it) => feelEx(doc, it.k) > 1);
      if (good.length) {
        return `Saved. Only <b>${escH(good.map((it) => it.ex.n.split(" (")[0]).join(", "))}</b> count${good.length > 1 ? "" : "s"} for next time.`;
      }
      const skip = Object.values(allHistory()).some((H) => H.some((h) => h.date === d && h.skip));
      const prev = CZ_lastSess(d);
      return skip
        ? `Saved, but <b class="fe-w">not counted</b>. ${prev ? `Next time starts from <b>${fDM(prev)}</b>.` : ""}`
        : "Saved. It counts this time: there is nothing better to start from yet.";
    }
    if (weak.length) {
      return `Saved and counted, except <b class="fe-w">${escH(weak.map((it) => it.ex.n.split(" (")[0]).join(", "))}</b>.`;
    }
    return "Saved and counted. Next time builds on today.";
  }

  const feelEnd = (d) =>
    `<div class="feel-end" data-d="${d}"><div class="feel-b">${feelBtns("feelend", "", feelDay(dayDoc(d))).replaceAll("<button", `<button data-d="${d}"`)}</div><p>${feelEndTxt(d)}</p></div>`;

  // the question before the workout (Today), and the easy week when you need one
  function feelLine(t) {
    const f = (dayDoc(t) || {}).feel || 0;
    if (f === 1) {
      return `<b class="fe-w">Lighter today</b>, and it won't count`;
    }
    if (f === 3) {
      return `<b class="fe-s">Heavier</b> where it makes sense`;
    }
    const w = f ? "" : feelWarn(t);
    if (w) {
      return escH(w);
    }
    const ph = phase(t);
    if (ph.key === "deload" || ph.key === "re") {
      return `${ph.label}: ${ph.key === "deload" ? "same weights, half the sets" : "light weights, 2 sets each"}`;
    }
    const c = {};
    let sk = null;
    for (const it of plan(t)) {
      const P = it.skip ? null : CZ_plan(t, it);
      if (P && P.opts.length) {
        c[P.rec] = (c[P.rec] || 0) + 1;
      }
      sk = sk || (P && feelSkipped(it.ex.id, t));
    }
    if (sk) {
      return `<b class="fe-w">${fDM(sk)}</b> was a weak day, so it's skipped`;
    }
    const n = (x) => `${x} exercise${x === 1 ? "" : "s"}`;
    const p = [c.reps && `<b>+1 rep</b> on ${n(c.reps)}`, c.up && `<b>more weight</b> on ${n(c.up)}`].filter(
      Boolean,
    );
    return p.length ? `Today: ${p.join(", ")}` : "Today: same weights as last time";
  }

  function feelCard(t) {
    if (SET().coach === "off" || t !== wkDay() || isDone(t) || wkOf(t).light || wkOf(t).rest) {
      return "";
    }
    return (
      feelEasy(t) +
      (counts(t).ok || (liveNow(t) && (dayDoc(t) || {}).feel)
        ? ""
        : `<section class="card feel" style="--c:${TYPES[wkOf(t).type]}"><b>How do you feel today?</b><div class="feel-b">${feelBtns("feelday", "", (dayDoc(t) || {}).feel || 0)}</div><p>${feelLine(t)}</p></section>`)
    );
  }

  function feelEasy(t) {
    const on = easyOn(t);
    if (on) {
      return `<section class="card feel ez"><p><b>Easy week</b> until ${fDM(on.to)}: same weights, half the sets.</p><button class="linkb" data-act="easyend">End it</button></section>`;
    }
    const w = feelTired(t);
    if (!w || lsGet("aub.easyno") === w) {
      return "";
    }
    return `<section class="card feel ez"><p><b>3 weak days in a row.</b> That's fatigue, not bad luck. An easy week (same weights, half the sets) usually brings your strength back.</p><div class="feel-ez"><button class="btn sm" data-act="easygo">Easy week from today</button><button class="linkb" data-act="easyno" data-v="${w}">Not now</button></div></section>`;
  }

  function easyAct(a, b) {
    const t = today();
    if (a === "easygo") {
      setPath("easy", [...easyList(), { from: t, to: addD(t, 6) }]);
      toast(`Easy week until ${fDM(addD(t, 6))}`);
    } else if (a === "easyend") {
      setPath(
        "easy",
        easyList()
          .map((p) => (p.from <= t && t <= p.to ? { ...p, to: addD(t, -1) } : p))
          .filter((p) => p.from <= p.to),
      );
      lsSet("aub.easyno", (feelDays(t, 1)[0] || {}).d || "");
      toast("Back to the normal plan");
    } else {
      lsSet("aub.easyno", b.dataset.v);
    }
    feelDraw();
  }

  function CZ_hide() {
    setPath("coach", "quiet");
    const y = scrollY;
    render(false);
    scrollTo(0, y);
    toast("Coach card hidden. Settings → Smart coach brings it back");
  }

  function CZ_plan(t, s) {
    return memo("czp|" + t + "|" + s.k + "|" + s.ex.r + "|" + (focusOn() ? S.fxK || "" : ""), () => {
      try {
        return CZ_plan0(t, s);
      } catch (e) {
        return null;
      }
    });
  }

  function CZ_plan0(t, s) {
    const l = s.ex;
    const k = s.k;
    if (!l || s.skip || l.chk || holdOf(l)) {
      return null;
    }
    const R = range(l.r);
    const lo = R ? R[0] : null;
    const hi = R ? R[1] : null;
    const p = setsFor(t, l, k);
    const H = refHistory(l.id).filter((h) => h.date < t);
    const g = H[H.length - 1] || null;
    const ph = phase(t);
    const day = dayDoc(t);
    const fe = feelNow(t, k);
    const rd0 = CZ_ready(t);
    // you know better than the sleep numbers: "normal" or "strong" lifts the hold (never when you're sick)
    const felt = fe >= 2 && rd0.lv === 0 && !sickOn(t);
    const rd = felt ? { ...rd0, lv: 1 } : rd0;
    const st = CZ_step(l);
    const rir = effFor(t, l) || "RIR 1–2";
    const rest = l.restL ? l.restL : "2 min";
    const P = {
      k,
      l,
      lo,
      hi,
      p,
      g,
      st,
      opts: [],
      rec: null,
      why: "",
      how: "",
      goal: "",
      basis: "",
      tag: "",
      head: "",
      c: "var(--pull)",
    };
    if (!g) {
      P.tag = "New";
      P.head = "First time: find your working weight";
      P.why = "There is no history for this exercise yet, so there is nothing to build on.";
      P.how = `Start light. Add weight each set until ${hi ? hi + " reps" : "the target"} feels like ${rir.replace("RIR ", "")} reps left in the tank. Log what you used.`;
      P.goal = "Today sets your baseline. From next time the coach can plan every set from it.";
      const G = CZ_guess(l, t);
      if (G) {
        const n = Array.from({ length: p }, () => 0);
        P.est = G;
        P.rec = "est";
        P.opts = [
          {
            id: "est",
            label: l.bw ? "First try" : `Try ${kg(G.w)} kg`,
            ws: n.map(() => G.w),
            rs: n.map(() => G.r),
            sub: `${CZ_wn(l, G.w)} × ${G.r}`,
          },
        ];
        P.head = `First time: try ${CZ_wf(l, G.w)} × ${G.r}`;
        P.why = `You never logged this one, so the coach estimates it from what you lift on ${escH(G.from.join(" and "))}. It starts a bit light on purpose, because every machine is different.`;
        P.how = `Do set 1 with ${CZ_wf(l, G.w)}, about ${G.r} reps. Too easy or too heavy? Just log what you did: the next sets follow.`;
      }
      return P;
    }
    let S = g.sets.slice(0, Math.max(p, 1));
    const same = (a) => a.every((x) => Math.abs(x.w - a[0].w) < 0.01);
    // weights that went down during the last session were a repair, not a plan: start again from the top one, or from the
    // one of the session before when your level says you can (your own back-off sets, same two weeks in a row, stay)
    const g2 = H[H.length - 2];
    const lv0 = CZ_level(l, t);
    const can = (w) => !lo || CZ_atF(l, lv0.e, w) >= lo;
    const habit = g2 && !same(S) && !same(g2.sets.slice(0, S.length));
    let W = Math.max(...S.map((x) => x.w));
    if (!habit && R) {
      const up2 = [g2, H[H.length - 3]].filter((h) => h && diffD(h.date, t) <= 28).map((h) => h.top.w);
      const w = Math.max(W, ...(lv0.n >= 3 ? up2.filter((x) => x > W && x <= W * 1.12 && can(x)) : []));
      if (w > W || (!same(S) && can(W))) {
        S = S.map((x, j) =>
          Math.abs(x.w - w) < 0.01 ? x : { ...x, w, r: Math.max(1, Math.round(CZ_atF(l, lv0.e, w) - lv0.F[Math.min(j, 7)])) },
        );
        W = w;
        P.back = g.sets[0].w < w ? w : 0;
      }
    }
    const e1 = CZ_e1(l, g.sets.slice(0, Math.max(p, 1)));
    const tr = CZ_trend(l.id, l, t);
    // days since you really did it: a weak day or a deload counts here, even if the targets don't start from it
    const gap = diffD((exHistAll(l.id).filter((h) => h.date < t).pop() || g).date, t);
    const list = setsLine(g.sets.slice(0, 4), l);
    P.tr = tr;
    P.gap = gap;
    P.skip = feelSkipped(l.id, t);
    P.basis =
      (P.back ? `Back to ${CZ_wf(l, P.back)}: your level allows it. ` : "") +
      `Last time (${fDM(g.date)}): ${list}.` +
      (P.skip ? ` ${fDM(P.skip)} was a weak day, so it doesn't count.` : "") +
      (tr ? ` Trend from ${tr.n} sessions since ${fDM(tr.first)}.` : "");
    const plw = day && day.plw && day.plw[k] != null ? day.plw[k] : null;
    const trT = CZ_trTxt(l, tr);
    const info = (tag, head, why, how, goal, c) => {
      Object.assign(P, {
        tag,
        head,
        why,
        how,
        goal,
        c: c || "var(--core)",
      });
      return P;
    };
    if (plw != null) {
      return info(
        "Reset",
        `Reset day: ${CZ_wf(l, plw)} on every set`,
        `This lift stalled, so you chose a reset. Dropping about 10% clears the accumulated fatigue that hides your real strength.${trT}`,
        `Use ${CZ_wf(l, plw)} on every set and stop at ${rir}. Move fast and clean, no grinding.`,
        "Build back up over the next sessions and pass your old best with fresher muscles.",
      );
    }
    if (l.injL) {
      const b = lightW(l, g);
      return info(
        "Injury",
        `Go light${b != null ? `: about ${CZ_wf(l, b)}` : ""}`,
        `You flagged ${String(l.injL).toLowerCase()} pain. Light, pain-free sets keep blood flowing and keep the movement pattern without irritating it.`,
        `About 60% of your usual weight, 2 sets, slow and controlled. Stop at the first sign of pain.`,
        "Heal while you keep most of your muscle.",
        "var(--warn)",
      );
    }
    if (ph.key === "deload") {
      return info(
        "Deload",
        "Deload: same weight, half the sets",
        `Week ${ph.w} is a deload. After weeks of hard sets, fatigue masks your real strength. Cutting the sets lets it come back (supercompensation).`,
        `Same weight as last time (${list}), only ${p} set${p > 1 ? "s" : ""}, and stop 3 reps earlier.`,
        "Start the next block fresh. Most people hit new records in the week after a deload.",
      );
    }
    if (reFrom(l, t, g)) {
      return info(
        "Re-entry",
        `Re-entry: about ${CZ_wf(l, reW(l, W))}`,
        "You are coming back from a break. Muscle comes back fast, but tendons and joints need a few weeks to catch up.",
        `About 70% of your old weight, ${p} sets, stop 3–4 reps before failure.`,
        "Come back without injuries. You will be at your old numbers within a few weeks.",
      );
    }
    if (ph.key === "re") {
      return info(
        "Easy weeks",
        "Easy week: same weight, no failure",
        `Weeks 1–2 are deliberately easy.${trT}`,
        `Keep ${CZ_wf(l, W)}, stop 3–4 reps before failure.`,
        "Learn the movements and let your body adapt before the hard weeks.",
      );
    }
    const pl =
      ["build", "push"].includes(ph.key) &&
      t === today() &&
      !(day && day.plw && k in day.plw) &&
      fe !== 1 && // a weak day goes lighter first; focus mode has no room for the plateau doctor
      !focusOn()
        ? plateauOf(l, t)
        : null;
    if (pl) {
      return info(
        "Plateau",
        `No progress in ${pl.stuck} sessions`,
        `Your best on this lift has not moved in ${pl.stuck} sessions.${trT}`,
        "The plateau doctor below suggests a fix. Pick it or tap Not now.",
        "Get the lift moving again before months go by at the same weight.",
        "var(--warn)",
      );
    }
    const ws_ = S.map((x) => x.w);
    const rs_ = S.map((x) => x.r);
    const pad = (a) => {
      const o = a.slice(0, p);
      for (; o.length < p;) o.push(o[o.length - 1]);
      return o;
    };
    // the reps to expect today at last time's weights, from your level and what's different today
    const mu = CZ_musc(l, t);
    const LV = CZ_level(l, t);
    const sh = CZ_shift(t, s, g, mu);
    // how the other lifts went moves the level for the day. It's settled at the first set (q.df), so the target can't
    // jump between two sets of the same exercise
    const own = okSetsOf(day, k);
    const lv_ = t === today() && !own.length ? CZ_today(t, k) : null;
    const df = own.length ? own[0].df || 0 : lv_ ? lv_.f : 0;
    const slow = df <= -0.02;
    P.df = df;
    const eD = LV.e * Math.exp(df);
    const F = (j) => LV.F[Math.min(j, LV.F.length - 1)];
    const X = S.map((x, j) => CZ_atF(l, eD, x.w) - F(j));
    const avg = (a) => a.reduce((n, x) => n + x, 0) / a.length;
    const off = avg(X) - avg(rs_); // above 0: last time was under your level
    const offLow = LV.n >= 3 && off >= 1.3;
    const R_ = offLow ? X.map((x) => Math.max(1, Math.round(x))) : rs_;
    P.lv = LV;
    P.sh = sh;
    const minR = Math.min(...R_);
    const allTop = hi && S.length >= Math.min(p, l.s) && R_.every((x) => x >= hi);
    const drop = S.length >= 3 ? S[0].r - S[S.length - 1].r : 0;
    const dropTxt =
      drop >= 4
        ? ` Your reps fell from ${S[0].r} to ${S[S.length - 1].r} across the sets, so rest the full ${rest} (30 s more is fine): longer rests keep more reps in the later sets.`
        : "";
    const mk = (id, label, ws, rs, sub) => ({
      id,
      label,
      ws: pad(ws),
      rs: pad(rs),
      sub: sub || `${CZ_wn(l, ws[0])} × ${pad(rs).slice(0, 3).join("/")}`,
    });
    // the reps to expect at weight w, set by set; never more than you can do, even when that's under the range
    const low = Math.max(1, (lo || 1) - 2);
    const expR = (e, w) =>
      to(w).map((v, j) => Math.max(low, Math.min(hi || 99, Math.floor(CZ_atF(l, e, v) - F(j) + sh.r + 0.3))));
    // all sets moved by the same share, so that the heaviest one goes from W to w
    const to = (w) => ws_.map((x) => (x === W || !(W > 0) ? w : Math.max(0, CZ_rd((x * w) / W, st))));
    const minus = (w, pc) => {
      const v = CZ_rd(w * (1 - pc / 100), st);
      return v >= w ? Math.max(0, w - st) : v;
    };
    // the last session was done in another rep range (swapped in from another day, plateau fix): the old weight means
    // nothing here, so it's worked out from the estimated max
    const best_ = Math.max(...S.map((x) => x.r));
    const eF = fe === 1 ? eD * 0.95 : eD;
    let refit = 0;
    if (lo && W > 0) {
      const w = best_ < lo - 2 ? CZ_fit(l, eF, lo + 1) : minR > hi + 2 ? CZ_fit(l, eF, Math.round((lo + hi) / 2)) : W;
      refit = best_ < lo - 2 ? (w < W ? w : 0) : w > W ? Math.min(w, Math.max(W + st, CZ_rd(W * 1.15, st))) : 0;
    }
    const upW = refit > W ? to(refit) : ws_.map((w) => Math.round((w + st) * 100) / 100);
    const pr = Math.min(hi || 99, Math.floor(CZ_atF(l, eD, upW[0]) + sh.r + 0.3));
    // on light weights one step can be a jump of 20 % or more: then reps go past the range until the step is realistic
    const upOk = !lo || pr >= lo || minR >= hi + 6;
    const past = allTop && !upOk && W > 0;
    const up = W > 0 || l.bw ? mk("up", `+${kg(Math.round((upW[0] - ws_[0]) * 100) / 100)} kg`, upW, expR(eD, Math.max(...upW))) : null;
    const more = (n) => S.map((x) => (past ? x.r + n : Math.max(x.r, Math.min(hi || 99, x.r + n))));
    // a bit more than what your level gives today: one rep better after a normal session, back to your level after a bad
    // one, no more than a match after a lucky one
    const aim = S.map((x, j) => {
      const v = Math.max(1, Math.round(X[j] + sh.r + 0.6));
      return past ? Math.max(x.r, Math.min(v, x.r + 1)) : Math.min(Math.max(hi || 99, offLow ? 0 : Math.min(x.r, v)), v);
    });
    const gain = aim.reduce((n, v, j) => n + v - rs_[j], 0);
    const d0 = aim[0] - rs_[0];
    const reps = hi
      ? mk(
          "reps",
          gain > 0 && d0 <= 1 ? "+1 rep" : d0 > 0 ? `+${d0} reps` : gain < 0 ? "Your level" : "Same reps",
          ws_,
          aim,
        )
      : null;
    const keep = offLow
      ? mk("keep", "Your level", ws_, R_.map((x) => Math.min(hi || 99, x)))
      : mk("keep", "Same", ws_, rs_);
    const pct = gap > 90 ? 20 : gap > 21 ? 10 : 5;
    let dn = 0;
    if (refit && refit < W) {
      dn = gap > 21 ? minus(refit, pct) : refit;
    } else if (W > 0) {
      dn = minus(W, pct);
      if (gap <= 21 && lo && CZ_atF(l, eD, dn) < lo) {
        dn = Math.min(dn, CZ_fit(l, eD, lo));
      }
    }
    const dW = to(dn);
    const down =
      W > 0
        ? mk(
            "down",
            refit && refit < W ? `−${kg(Math.round((ws_[0] - dW[0]) * 100) / 100)} kg` : `−${pct}%`,
            dW,
            // after a long break: lighter and not to the limit, so the same reps as last time
            gap > 21 && !refit ? S.map((x) => Math.min(hi || 99, x.r)) : expR(eF, Math.max(...dW)),
          )
        : null;
    const lr = CZ_learn(l, t);
    P.pf = own.length && own[0].pf != null ? own[0].pf : CZ_pre(t, k);
    const fd = nutT();
    const goal_ = (fd && fd.goal) || "bulk";
    const exam = expWeeks().includes(mondayOf(t));
    const trav = travelOn(t);
    const best = bestBefore(l, t);
    const prevTop =
      H.length >= 2 && hi && H[H.length - 2].sets.slice(0, Math.max(p, 1)).every((x) => x.r >= hi);
    const fac = [`last session ${fDM(g.date)}`];
    if (fe) {
      fac.push(`you feel ${FEEL[fe].toLowerCase()} today`);
    }
    if (g.f) {
      fac.push(`you felt ${FEEL[g.f].toLowerCase()} last time`);
    }
    if (tr) {
      fac.push(`trend ${tr.wk >= 0 ? "+" : "−"}${Math.abs(tr.wk).toFixed(1)}%/week`);
    }
    if (rd.h0 != null) {
      fac.push(`sleep ${fH(rd.h0)}`);
    }
    if (rd.eAvg != null) {
      fac.push(`energy ${rd.eAvg}/5`);
    }
    if (LV.n >= 3) {
      fac.push(`your level over ${LV.n} sessions`);
    }
    if (LV.n >= 2 && F(1) > 0) {
      fac.push(`you lose about ${F(1).toFixed(1)} rep from set 1 to 2`);
    }
    fac.push(...sh.why);
    if (mu) {
      fac.push(
        `${String(l.m).toLowerCase()} trained ${mu.days === 1 ? "yesterday" : mu.days + " days ago"} (${mu.sets} sets)`,
      );
    }
    if (lr.j) {
      fac.push(`weight jumps that held: ${lr.ok}/${lr.j}`);
    }
    if (lv_) {
      fac.push(`today so far ${lv_.dev >= 0 ? "+" : "−"}${Math.abs(lv_.dev).toFixed(1)} reps vs plan`);
    }
    fac.push(`goal ${goal_}`);
    fac.push(`${ph.label.split(" · ")[0].toLowerCase()} week ${ph.w}`);
    if (l.plr) {
      fac.push(`plateau fix: ${l.r} reps for a few weeks`);
    }
    if (exam) {
      fac.push("exam week");
    }
    if (trav) {
      fac.push("travel");
    }
    P.basis = `${P.basis} Factors used: ${fac.join(" · ")}.`;
    const jumpBad = lr.j >= 3 && lr.rate < 0.5;
    const muFresh = mu && mu.days <= 1 && mu.sets >= 4;
    // short nights: if your own logs show they don't cost you reps, they don't hold you back
    const sleepOk = rd.lv === 0 && !sickOn(t) && rd.h0 != null && rd.h0 >= 4.5 && (() => {
      const c = CZ_cost("sleep", (d) => CZ_short(d), -0.4);
      return c.n >= 5 && c.v > -0.25;
    })();
    const shTxt = sh.why.length ? ` Counted for today: ${sh.why.join(", ")}.` : "";
    const downTh = goal_ === "cut" ? 2 : 1;
    // really too heavy: the first set or most sets well under the range. One tired last set is normal, and so are a few
    // reps less in the first session after adding weight
    const far = lo ? R_.filter((x) => x < lo - downTh).length : 0;
    const justUp = H.length >= 2 && W > H[H.length - 2].top.w + 0.01 && R_[0] >= (lo || 1) - 1;
    const tooHeavy = lo && !justUp && (R_[0] < lo - downTh || far * 2 > S.length);
    let rec;
    let why;
    let how;
    let goal;
    let pain = null;
    for (let i = 1; i <= 14 && !pain; i++) {
      const x = dayDoc(addD(t, -i));
      if (x && x.pain) {
        for (const q in x.pain)
          if (q.split("@")[0] === l.id) {
            pain = {
              d: addD(t, -i),
              a: x.pain[q],
            };
            break;
          }
      }
    }
    const restoreTxt = `Rest ${rest}, ${rir}.`;
    if (gap > 21 && down) {
      rec = "down";
      why = `${gap} days since you last did this exercise. Strength holds for 2–3 weeks, but after that tendons and technique need a short ramp.${trT}`;
      how = `About ${100 - pct}%: ${CZ_wf(l, dW[0])} for ${down.rs.join("/")} reps, nothing to failure. If it feels easy, go back to ${CZ_wf(l, W)} next time.`;
      goal = "Return without aches. You should be back at your best within 1–2 sessions.";
    } else if (pain) {
      rec = "keep";
      why = `You flagged ${painName(pain.a).toLowerCase()} on this exercise on ${fDM(pain.d)}. Adding load to an irritated joint is the fastest way to turn a niggle into an injury.${trT}`;
      how = `Same weights as last time (${list}), slow 2-second lowering, and stop the set if it hurts. If it hurts on set 1, tap Swap or use injury mode.`;
      goal = "Train around it so it settles, then progress again once two sessions go by pain-free.";
    } else if (refit) {
      rec = refit > W ? "up" : "down";
      const o = refit > W ? up : down;
      why = `Last time you did this one with ${best_ < lo ? "fewer" : "more"} reps (${list}), and today the range is ${l.r}. So the coach works out a new weight from your estimated max of ${kg(Math.round(e1 * 2) / 2)}${l.bw ? "" : " kg"} instead of copying the old one.${trT}`;
      how = `Start with ${CZ_wf(l, o.ws[0])} for about ${o.rs[0]} reps. If set 1 lands far from that, the next sets adjust by themselves. ${restoreTxt}`;
      goal = `Find the right weight for ${l.r} reps, then progress from there.`;
    } else if ((rd.lv === 0 && !sleepOk) || (exam && !allTop)) {
      rec = "keep";
      if (exam && (rd.lv !== 0 || sleepOk)) {
        why = `It's an exam week. Stress and short nights eat into recovery, so this week is about keeping your strength, not chasing records.${trT}`;
        how = `Repeat last time (${list}), 1 rep further from failure than usual.`;
        goal = "Hold your gains with minimal fatigue, then progress again after the exams.";
      } else {
        why = `Your recovery is low today: ${rd.why.join(", ")}. Short sleep mainly lowers how many good reps you can do, so chasing a record today is a bad bet.${trT}`;
        how = `Repeat last time (${list}) and keep 1 more rep in reserve than usual. Skip extra sets today.`;
        goal =
          "Keep the habit and the muscle signal without digging a deeper hole. You come back stronger next session.";
      }
    } else if (slow && reps) {
      rec = lo && Math.min(...X) + sh.r < lo - 1 && down ? "down" : "reps";
      const o = rec === "down" ? down : reps;
      why = `Your earlier lifts today came in under your level${lv_ ? ` (${lv_.lifts} exercises, ${Math.abs(lv_.dev).toFixed(1)} reps under plan)` : ""}, about ${Math.round(-df * 100)}% less strength than usual. That is today's real readiness, better than any guess from sleep.${trT}`;
      how = `Aim for ${CZ_wf(l, o.ws[0])} × ${o.rs.join("/")}. If the first set flies, do more: the next ones follow.`;
      goal = "Get quality sets in on a below-par day instead of grinding failed reps.";
    } else if (gap > 10) {
      rec = "keep";
      why = `${gap} days since you last did this one. A small break does not cost strength, but the first session back should not be a max effort.${trT}`;
      how = `Same weights and reps as last time (${list}). ${restoreTxt}`;
      goal = "Get your rhythm back, then progress again next time.";
    } else if (allTop && jumpBad && !prevTop) {
      rec = "keep";
      why = `All sets hit ${hi} last time (${list}), but your history says weight jumps on this lift often fail: only ${lr.ok} of ${lr.j} held in range the session after.${trT}`;
      how = `Repeat ${CZ_wf(l, W)} once more and hit ${hi} on every set again, ideally with a rep to spare. Then add weight.`;
      goal = "Two top-of-range sessions in a row make the next jump stick, instead of bouncing back down.";
    } else if (past) {
      rec = "reps";
      why = `Every set reached the top of the ${l.r} range last time (${list}), but the next weight is ${kg(st)} kg more, a jump of ${Math.round((st / W) * 100)}%. You would only get about ${pr} reps with it.${trT}`;
      how = `Stay at ${CZ_wf(l, W)} and go past the range: ${reps.rs.join(", ")} reps. ${restoreTxt}`;
      goal = `Build enough strength first, so that ${CZ_wf(l, upW[0])} lands in the ${l.r} range when you get there.`;
    } else if (allTop && up) {
      rec = "up";
      why = `All ${S.length} sets reached the top of the ${l.r} range last time (${list}). In double progression that is the signal: the weight has become too light for this range.${trT}`;
      how = `Use ${CZ_wf(l, upW[0])}${upW.some((w) => w !== upW[0]) ? " (each set " + kg(st) + " kg heavier than last time)" : ""}. Expect about ${pr} reps on set 1, based on your estimated max of ${kg(Math.round(e1 * 2) / 2)}${l.bw ? "" : " kg"}. ${restoreTxt}${rd.lv === 1 ? " Recovery is a bit low (" + rd.why.join(", ") + "), so if set 1 lands under " + lo + ", go back to " + CZ_wf(l, W) + "." : ""}${shTxt}${best && score(l, upW[0], pr) > best * 1.002 ? ` Hitting ${pr} reps would be a new record (estimated max ${kg(Math.round(score(l, upW[0], pr) * 2) / 2)} vs best ${kg(Math.round(best * 2) / 2)}).` : ""}${lr.j >= 2 && lr.rate >= 0.75 ? ` Your jumps on this lift usually hold (${lr.ok}/${lr.j}).` : ""}`;
      goal = `Heavier weight in the same rep range is the main driver of muscle growth over months. When all sets hit ${hi} again, the coach adds weight again.`;
    } else if (tooHeavy && down) {
      rec = "down";
      why = `Last time some sets dropped to ${minR} reps, ${lo - minR} under the ${l.r} range (${list}). Sets that far under the range add more fatigue and form risk than growth.${trT}`;
      how = `Use ${CZ_wf(l, dW[0])} (${Math.round((1 - dW[0] / ws_[0]) * 100)}% less) and aim for ${down.rs.join("/")} reps.${dropTxt || " " + restoreTxt}`;
      goal = `Get every set back in the ${l.r} range, where you can add reps again. One small step back, then steady progress.`;
    } else if (lo && minR < lo) {
      rec = "reps";
      why = `Some sets landed under ${lo} reps last time (${list}). ${justUp ? "That's normal right after adding weight" : "The weight is right at your limit for this range"}, so it stays.${trT}`;
      how = `Keep ${CZ_wf(l, W)} and win back a rep where you can: ${reps.rs.join(", ")}.${dropTxt || " " + restoreTxt}`;
      goal = "Own this weight first. Once all sets are in range, add reps, then weight.";
    } else if (g.f === 3 && reps) {
      rec = "keep";
      why = `Last time was one of your strong days (${list}). Matching a strong day on a normal one is already progress.${trT}`;
      how = `Same weights and reps as last time. If you feel strong today too, say so and the coach goes up. ${restoreTxt}`;
      goal = "Turn your best days into your normal level, instead of chasing a peak every week.";
    } else if (reps && offLow) {
      rec = "reps";
      why = `Last time (${list}) was under your level: over your last ${LV.n} sessions you usually get about ${R_.join("/")} at this weight. One bad day doesn't change the plan.${trT}`;
      how = `Same weight, back to your level: ${reps.rs.join(", ")} reps. ${restoreTxt}${shTxt}`;
      goal = "Judge a lift on the trend, not on its last session.";
    } else if (reps && gain <= 0) {
      rec = "reps";
      why = `Last time: ${list}.${sh.r <= -0.5 ? `${shTxt} So a rep record is unlikely today.` : ` That was a bit above your usual level (about ${X.map((x) => Math.max(1, Math.round(x))).join("/")} over ${LV.n} sessions), so matching it is already progress.`}${trT}`;
      how = `Same weight, aim for ${reps.rs.join(", ")} reps. If set 1 feels easy, do more: the next sets follow. ${restoreTxt}`;
      goal = "Keep the stimulus high without grinding failed reps, then add reps next time.";
    } else if (reps) {
      rec = "reps";
      why = `Last time: ${list}. Not every set reached ${hi} yet, so the weight is still the right one.${trT}`;
      how = `Same weight. Aim for ${reps.rs.join(", ")}. ${restoreTxt}${dropTxt}${shTxt}${rd.lv === 1 ? " Recovery is a bit low today (" + rd.why.join(", ") + "): matching last time is fine too." : ""}`;
      goal = `Double progression: add reps first, then weight once all sets reach ${hi}. Small wins every session add up to big gains.`;
    } else {
      rec = "keep";
      why = `Last time: ${list}.${trT}`;
      how = `Match last time, then add a rep where you can. ${restoreTxt}`;
      goal = "Keep progressing one small step at a time.";
    }
    if (rec === "keep" && reps && !offLow && gain < 0) {
      rec = "reps"; // your level and today's fatigue say a bit less than last time
      how += ` Today that means about ${reps.rs.join(", ")} reps.${shTxt}`;
    }
    // today's feeling on top of the normal plan
    const norm = { up, reps, keep, down }[rec];
    let mood = null;
    if (fe === 1 && rec !== "down" && !refit) {
      // about 5% off your estimated max, or what today's sets show if that's less
      const now = Math.max(0, ...okSetsOf(day, k).map((q, j) => CZ_e(l, q.w, q.r + F(j))));
      const e = Math.min(eD * 0.95, now || eD);
      const wW = ws_.map((w) => {
        const v = CZ_rd(w * 0.95, st);
        return Math.max(0, v >= w ? w - st : v);
      });
      // one plate step can be far more than 5% on light weights: then the reps go down instead
      const byReps = !(W > 0) || (st / W > 0.08 && minR - 2 >= low);
      mood = byReps
        ? mk(
            "weak",
            "−2 reps",
            ws_,
            S.map((x, j) =>
              Math.max(1, Math.min(R_[j] - 2, now && now < eD * 0.95 ? Math.round(CZ_atF(l, now, x.w) - F(j)) : 99)),
            ),
          )
        : mk(
            "weak",
            `−${kg(ws_[0] - wW[0])} kg`,
            wW,
            wW.map((w, j) =>
              Math.max(low, Math.min(hi || 99, Math.max(R_[j], 1), Math.floor(CZ_atF(l, e, w) - F(j) + 0.3))),
            ),
          );
      why = `You feel weak today, so the coach takes about 5% off instead of asking for more. A lighter set done well still keeps the muscle.${trT}`;
      how = `Use ${CZ_wf(l, mood.ws[0])} for ${mood.rs.join("/")} reps, and rest the full time. If it goes better than expected, tap Normal or Strong after a set and the targets go back up.${pain ? " Stop the set if it hurts." : ""}`;
      goal = `Keep the habit without digging a deeper hole. A weak session doesn't count: next time starts again from ${fDM(g.date)} (${list}).`;
    } else if (
      fe === 3 &&
      !felt &&
      !pain &&
      gap <= 14 &&
      !offLow &&
      rec !== "down" &&
      !refit &&
      !slow &&
      !(rd.lv === 0) &&
      minR >= (lo || 1)
    ) {
      // a real step above the normal target; after a strong day the normal step is already enough
      const eN = rec === "up" ? CZ_e(l, upW[0], pr) : CZ_e(l, ws_[0], rs_[0] + 1);
      const e = g.f === 3 ? Math.max(eD, eN) : Math.max(eD * 1.025, eN * 1.01);
      const heavier = up && ((allTop && upOk) || (lo && CZ_atF(l, e, upW[0]) >= lo && !(l.bw && !W)));
      const add = heavier ? 0 : g.f === 3 ? 1 : 2;
      mood = heavier
        ? mk(
            "strong",
            `+${kg(st)} kg`,
            upW,
            expR(e, Math.max(...upW)),
          )
        : mk(
            "strong",
            `+${add} rep${add > 1 ? "s" : ""}`,
            ws_,
            more(add),
          );
      why = `You feel strong today, and good days are when records happen. Last time: ${list}.${trT}`;
      how = `Go for ${CZ_wf(l, mood.ws[0])} and ${mood.rs.join("/")} reps. ${restoreTxt} If set 1 lands well under that, tap Normal and the targets come back down.`;
      goal = "Use the good days to move your level up. This session counts for next time.";
    } else if (felt) {
      how += ` You feel ${FEEL[fe].toLowerCase()} despite ${rd0.why.join(" and ")}, so the coach keeps the normal plan. If set 1 feels heavy, tap Weak.`;
    }
    if (mood) {
      rec = mood.id;
    }
    const all = [
      ["up", up],
      ["reps", reps],
      ["keep", keep],
      ["down", down],
    ].filter((x) => x[1] && !(x[0] === "reps" && allTop && !past));
    let o = all.map((x) => x[1]);
    if (o.length > 3) {
      const ri = o.findIndex((x) => x.id === rec);
      o = ri <= 1 ? o.slice(0, 3) : o.slice(1);
    }
    if (mood) {
      o = [mood, norm, norm === keep ? null : keep].filter(Boolean);
    }
    if (trav) {
      how += " Travel day: if the equipment is different, keep the same effort and ignore the exact weights.";
    }
    if (goal_ === "cut" && rec !== "down") {
      goal += " On a cut, holding your weights is already a win: it tells your body to keep the muscle.";
    }
    Object.assign(P, {
      opts: o,
      rec,
      why,
      how,
      goal,
      c:
        rec === "up" || rec === "strong"
          ? "var(--good)"
          : rec === "down" || rec === "weak"
            ? "var(--warn)"
            : rec === "keep"
              ? "var(--core)"
              : "var(--pull)",
    });
    const ro = o.find((x) => x.id === rec);
    P.tag =
      (refit && !mood && rec !== "keep" && "New range") ||
      { up: "Add weight", reps: "Add reps", down: "Ease off", weak: "Go lighter", strong: "Go for it" }[rec] ||
      "Hold";
    P.head = ro ? `${ro.label === "Same" ? "Repeat last time" : ro.label}: ${ro.sub}` : "";
    return P;
  }

  // once you've said how you feel (or in focus mode) the coach's pick applies by itself; your own pick always wins
  function CZ_auto(t) {
    const d = dayDoc(t);
    if (focusOn() || (d && d.feel)) {
      return true;
    }
    return !!d && Object.values(d.ex || {}).some((a) => (a || []).some((q) => q && q.ok && q.h && !q.ha));
  }

  function CZ_opt(t, s) {
    if (!CZ_on(t)) {
      return null;
    }
    const P = CZ_plan(t, s);
    if (!P || !P.opts.length) {
      return null;
    }
    const by = (id) => (id && P.opts.find((o) => o.id === id)) || null;
    return by(CZ_ch(t, s.k)) || (CZ_auto(t) ? by(P.rec) : null);
  }

  function CZ_w(t, s, i, d) {
    const o = CZ_opt(t, s);
    return o ? o.ws[Math.min(i, o.ws.length - 1)] : d;
  }

  function CZ_r(t, s, i, d) {
    const o = CZ_opt(t, s);
    return o ? o.rs[Math.min(i, o.rs.length - 1)] : d;
  }

  // The next set follows the sets you just did, not only last week's numbers. j = the set to come, w and r = its planned
  // weight and reps (w null = never done before). Each ticked set keeps the target it was shown with:
  // q.tg = [weight, reps, planned weight]. Returns {w, r, c: 1 heavier, -1 lighter, 0 same weight, q, i} or null.
  function CZ_next(t, s, j, w, r) {
    const l = s.ex;
    const a = ((dayDoc(t) || {}).ex || {})[s.k] || [];
    let i = j - 1;
    for (; i >= 0; i--) {
      const x = a[i];
      if (x && x.ok && x.r != null && (l.bw || x.w > 0)) {
        break;
      }
    }
    if (i < 0 || l.chk) {
      return null;
    }
    const q = a[i];
    const qw = q.w || 0;
    const base = q.tg && q.tg[2] != null ? q.tg[2] : w;
    const off = w == null ? 0 : Math.round((qw - base) * 100) / 100;
    // the weight you changed yourself stays changed
    let nw = w == null ? qw : Math.max(0, w + off);
    const R = range(l.r);
    const day = dayDoc(t);
    const easy =
      l.injL || easyPh(t) || wkOf(t).light || (day.plw && day.plw[s.k] != null) || !CZ_on(t);
    if (easy) {
      return { w: nw, r: r == null ? q.r : r, c: 0, q, i };
    }
    const fresh = !lastBefore(l.id, t);
    const FF = CZ_fat(l, t);
    const tired = Math.max(0, FF[Math.min(j, 7)] - FF[Math.min(i, 7)]);
    const e = CZ_e(l, qw, q.r);
    const st = CZ_step(l);
    const at = (x) => Math.round((Math.abs(x - qw) < 0.01 ? q.r : l.bw || x > 0 ? CZ_atF(l, e, x) : 0) - tired);
    const [lo, hi] = R || [1, 99];
    const weak = feelNow(t, s.k) === 1;
    // your own "same" or "lighter" pick, or a painful lift, never goes up by itself
    const noUp = weak || ["keep", "down"].includes(CZ_ch(t, s.k)) || !!(day.pain && day.pain[s.k]);
    let x = at(nw);
    let c = 0;
    if (x < lo - 1 && nw > 0) {
      const v = Math.min(nw - st, CZ_fit(l, e, lo));
      if (v > 0 || (l.bw && v >= 0)) {
        nw = v;
        c = -1;
        x = Math.min(hi, at(nw));
      }
    } else if (x >= hi + 2 && !noUp && !(r > hi)) {
      const cap = Math.max(nw + st, l.bw ? nw + 2 * st : CZ_rd(nw * (fresh ? 1.3 : 1.1), st));
      const v = Math.max(nw + st, Math.min(cap, CZ_fit(l, e, Math.round((lo + hi) / 2) + tired)));
      if (at(v) >= lo - 1) {
        nw = v;
        c = 1;
        x = Math.min(hi, at(nw));
      }
    }
    if (!c && r != null && !off) {
      // on plan, or about one rep off while you did what was asked: nothing changes
      if (x === r - 1 && CZ_dev(l, q) >= 0) {
        x = r;
      }
      x = x < r ? x : x > r + 1 && !noUp ? Math.max(r, Math.min(hi, x)) : r;
    } else if (!c) {
      x = Math.min(Math.max(hi, q.r), x);
    }
    return { w: nw, r: Math.max(1, x), c, q, i };
  }

  // what the coach says about the set to come, once a set is ticked
  function CZ_live(t, P) {
    const it = plan(t).find((x) => x.k === P.k);
    const n = it ? setsFor(t, it.ex, P.k) : 0;
    const a = ((dayDoc(t) || {}).ex || {})[P.k] || [];
    let j = -1;
    a.forEach((x, i) => (j = x && x.ok ? i : j));
    j++;
    if (!it || !j || j >= n) {
      return "";
    }
    const g = setGoal(t, it, j);
    if (!g.nx) {
      return "";
    }
    const { q, i, c } = g.nx;
    const dv = CZ_dev(it.ex, q);
    const had = `Set ${i + 1}: ${q.r} reps${dv ? `, ${Math.abs(dv)} ${dv < 0 ? "under" : "over"} plan` : dv === 0 ? ", right on plan" : ""}.`;
    return `${had} Next: <b class="num">${CZ_wf(P.l, g.nx.w)} × ${g.nx.r}</b>${c < 0 ? ", lighter to stay in the range" : c > 0 ? ", heavier because that was easy" : ""}.`;
  }

  // exercise cards: after a ticked, unticked or corrected set, the boxes of the sets to come and the coach line follow,
  // without redrawing the card
  function CZ_sync(d, k) {
    const card = view.querySelector(`.ex[data-card="${k}"]:not(.fold)`);
    const it = card && !focusOn() ? plan(d).find((x) => x.k === k) : null;
    if (!it || it.ex.chk) {
      return;
    }
    const arr = ((dayDoc(d) || {}).ex || {})[k] || [];
    card.querySelectorAll(".sets .set").forEach((row) => {
      const j = +row.dataset.i;
      if (arr[j] && arr[j].ok) {
        return;
      }
      const g = setGoal(d, it, j);
      for (const f of ["w", "r"]) {
        const inp = row.querySelector(`[data-f="${f}"]`);
        if (inp) {
          inp.placeholder = g[f];
        }
      }
      const di = row.querySelector('[data-f="dw"]');
      if (di) {
        const q = dropGoal(d, it, j, (arr[j] || {}).w);
        di.placeholder = q.w != null ? kg(q.w) : "kg";
      }
    });
    const box = card.querySelector(".cz-x");
    const P = box && CZ_on(d) ? CZ_plan(d, it) : null;
    if (!P) {
      return;
    }
    const txt = CZ_live(d, P);
    let el = box.querySelector(".cz-live");
    if (!txt) {
      if (el) {
        el.remove();
      }
      return;
    }
    if (!el) {
      el = document.createElement("p");
      el.className = "cz-live";
      box.insertBefore(el, box.querySelector(":scope > details:last-child"));
    }
    el.innerHTML = txt;
  }

  function CZ_body(P) {
    return `<div class="cz-b"><p><b>Why</b>${P.why}</p><p><b>How</b>${P.how}</p><p><b>Goal</b>${P.goal}</p>${P.basis ? `<p class="cz-src">${P.basis}</p>` : ""}</div>`;
  }

  function CZ_ex(t, s) {
    if (!CZ_on(t)) {
      return "";
    }
    const P = CZ_plan(t, s);
    if (!P) {
      return "";
    }
    const co = CZ_opt(t, s);
    const c = co && co.id;
    const lv = CZ_live(t, P);
    const opt = P.opts.length
      ? `<div class="cz-o" role="group" aria-label="Coach choices">${P.opts.map((o) => `<button data-act="czpick" data-v="${s.k}|${o.id}" aria-pressed="${c === o.id}"${o.id === P.rec ? ' class="rec"' : ""}><b>${o.label}</b><span class="num">${o.sub}</span>${o.id === P.rec ? "<i>Coach pick</i>" : ""}</button>`).join("")}</div>`
      : "";
    return `<div class="cz-x" style="--k:${P.c}">${P.g ? `<p class="cz-lt">Last time (${fDM(P.g.date)}): <b class="num">${setsLine(P.g.sets.slice(0, 4), P.l)}</b>${P.skip ? ` · <span class="fe-w">${fDM(P.skip)} was weak, skipped</span>` : ""}</p>` : ""}<div class="cz-h"><span class="cz-tag">${COACH_IC && COACH_IC.star ? `<svg class="i" viewBox="0 0 24 24">${COACH_IC.star}</svg>` : ""}Coach</span><b>${co ? "Today: " + co.sub : P.head}</b>${co ? '<span class="cz-ok">Applied</span>' : P.opts.length ? '<span class="cz-q">Pick one</span>' : ""}</div>${co ? `<details class="cz-d cz-chg"><summary>Change</summary>${opt}</details>` : opt}${lv ? `<p class="cz-live">${lv}</p>` : ""}<details class="cz-d"><summary>Why, how and goal</summary>${CZ_body(P)}</details></div>`;
  }

  function CZ_row(t, s) {
    if (!CZ_on(t)) {
      return "";
    }
    const o = CZ_opt(t, s);
    if (o) {
      return ` <span class="cz-arr">→ ${o.sub}</span>`;
    }
    const P = CZ_plan(t, s);
    return P && P.opts.length && P.rec !== "keep"
      ? ` <span class="cz-pend">${P.opts.find((x) => x.id === P.rec).label}?</span>`
      : "";
  }

  function CZ_pick(e) {
    const [k, id] = String(e.dataset.v).split("|");
    const n = S.sel;
    const o = ensureDay(n);
    o.cz = {
      ...(o.cz || {}),
    };
    const was = o.cz[k] === id;
    const auto = CZ_auto(n);
    if (was) {
      delete o.cz[k];
    } else {
      o.cz[k] = id;
    }
    touch("d" + n);
    const y = scrollY;
    render(false);
    scrollTo(0, y);
    toast(
      was
        ? auto
          ? "Back to the coach's pick"
          : "Back to last time's numbers"
        : "Applied. Today's targets are updated",
    );
  }

  function CZ_all(e) {
    const n = S.sel;
    const o = ensureDay(n);
    const cl = e && e.dataset.v === "clear";
    o.cz = {
      ...(o.cz || {}),
    };
    let c = 0;
    for (const s of plan(n)) {
      const p = CZ_plan(n, s);
      if (!p || !p.opts.length) {
        continue;
      }
      if (cl) {
        delete o.cz[s.k];
        if (CZ_auto(n) && p.opts.some((x) => x.id === "keep")) {
          o.cz[s.k] = "keep";
        }
      } else {
        o.cz[s.k] = p.rec;
        c++;
      }
    }
    touch("d" + n);
    const y = scrollY;
    render(false);
    scrollTo(0, y);
    toast(cl ? "Coach targets cleared" : `Coach plan applied to ${c} exercise${c === 1 ? "" : "s"}`);
  }

  function CZ_card(ic, c, lbl, head, line, body, open, extra) {
    return `<details class="cz-c" style="--k:${c}"${open ? " open" : ""}><summary><span class="cz-i"><svg class="i" viewBox="0 0 24 24">${ic}</svg></span><span class="cz-t"><small>${lbl}</small><b>${head}</b>${line ? `<span>${line}</span>` : ""}</span><span class="cz-ch" aria-hidden="true"><svg class="i" viewBox="0 0 24 24"><path d="M6 9.5l6 6 6-6"/></svg></span></summary>${body}${extra || ""}</details>`;
  }

  const CZ_IC = {
    plan: '<path d="M4 18l5-6 4 3 7-9"/><path d="M15 6h5v5"/>',
    moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
    vol: '<path d="M5 20V10M10 20V4M15 20v-7M20 20v-4"/>',
    up: '<path d="M4 17l6-6 4 4 6-7"/><path d="M15 8h5v5"/>',
    food: '<path d="M7 3v8a3 3 0 0 0 3 3v7M13 3v18M17 3c2 2 2 7 0 9v9"/>',
    last: '<path d="M12 7v5l3 2"/><circle cx="12" cy="12" r="8.5"/>',
  };

  function CZ_lastSess(t) {
    const nm = wkOf(t).name;
    const weak = [];
    for (let i = 1; i <= 70; i++) {
      const d = addD(t, -i);
      const x = dayDoc(d);
      if (x && x.done && !wkOf(d).light && wkOf(d).name === nm) {
        if (feelDay(x) !== 1) {
          return weak.length >= 3 ? weak[0] : d;
        }
        weak.push(d);
      }
    }
    return weak[0] || null;
  }

  function CZ_sessStats(d) {
    const x = dayDoc(d);
    const ex = x.ex || {};
    let sets = 0;
    let vol = 0;
    let prs = 0;
    const lifts = [];
    const weak = [];
    const seen = new Set();
    for (const k in ex) {
      const id = k.split("@")[0];
      const l = EXBY[id] || {
        n: id,
      };
      const S = (ex[k] || []).filter((s) => s && s.ok);
      if (seen.has(id)) {
        continue;
      }
      seen.add(id);
      if (!S.length) {
        continue;
      }
      if (feelOf(x, S) === 1 && feelDay(x) !== 1) {
        weak.push(l.n.split(" (")[0]);
        continue;
      }
      sets += S.length;
      for (const s of S) {
        if (s.pr) {
          prs++;
        }
        if (!l.bw && s.w && s.r) {
          vol += s.w * s.r;
        }
      }
      if (l.chk || holdOf(l) || S.every((s) => s.w == null && s.r == null)) {
        continue;
      }
      const W = S.filter((s) => s.w != null || s.r != null);
      if (!W.length) {
        continue;
      }
      const e1 = CZ_e1(
        l,
        W.map((s) => ({
          w: s.w || 0,
          r: s.r || 0,
        })),
      );
      const pv = lastBefore(id, d);
      const pe1 = pv ? CZ_e1(l, pv.sets) : null;
      lifts.push({
        l,
        S: W,
        e1,
        d1: pe1 ? ((e1 - pe1) / pe1) * 100 : null,
        pr: W.some((s) => s.pr),
      });
    }
    const z_ = counts(d);
    return {
      sets,
      tot: weak.length ? 0 : z_.tot,
      weak,
      vol,
      prs,
      dur: x.start && x.end ? x.end - x.start : null,
      lifts,
      rate: x.rate,
    };
  }

  function CZ_week(t) {
    return memo("czw|" + t, () => {
      const w0 = mondayOf(t);
      const pl = {};
      const ex = {};
      const dn = {};
      const td = {};
      for (let i = 0; i < 7; i++) {
        const d = addD(w0, i);
        if (wkOf(d).light) {
          continue;
        }
        const x = dayDoc(d);
        for (const s of plan(d)) {
          if (s.skip || !s.ex || s.ex.chk || holdOf(s.ex)) {
            continue;
          }
          const m = s.ex.m;
          if (!m || m === "Abs") {
            continue;
          }
          const q = setsFor(d, s.ex, s.k);
          pl[m] = (pl[m] || 0) + q;
          if (d <= t) {
            ex[m] = (ex[m] || 0) + q;
          }
          if (d === t) {
            (td[m] = td[m] || []).push(s);
          }
        }
        if (x && x.ex && d <= t) {
          for (const k in x.ex) {
            const e = EXBY[k.split("@")[0]];
            const m = e && e.m;
            if (!m || m === "Abs") {
              continue;
            }
            const S = (x.ex[k] || []).filter((y) => y && y.ok).length;
            if (S) {
              dn[m] = (dn[m] || 0) + S;
            }
          }
        }
      }
      return {
        pl,
        ex,
        dn,
        td,
      };
    });
  }

  function CZ_zone(t) {
    try {
      return CZ_zone0(t);
    } catch (e) {
      return "";
    }
  }

  function CZ_zone0(t) {
    if (SET().coach !== "on" && SET().coach != null) {
      return "";
    }
    const day = wkOf(t);
    const done = isDone(t);
    const slots = day.light ? [] : plan(t).filter((s) => !s.skip);
    const plans = slots.map((s) => [s, CZ_plan(t, s)]).filter((x) => x[1]);
    const ch = plans.filter((x) => x[1].opts.length);
    const applied = ch.filter((x) => CZ_opt(t, x[0]));
    const rd = CZ_ready(t);
    const ph = phase(t);
    let h = "";
    let cards = []; // plan card
    if (!done && !day.light && plans.length) {
      const cnt = {
        up: 0,
        reps: 0,
        keep: 0,
        down: 0,
        weak: 0,
        strong: 0,
      };
      let info = 0;
      for (const [, p] of plans) {
        if (p.opts.length) {
          cnt[p.rec]++;
        } else {
          info++;
        }
      }
      let nw = 0;
      for (const [, p] of plans) {
        if (p.tag === "New") {
          nw++;
        }
      }
      const parts = [
        cnt.up && `${cnt.up} add weight`,
        cnt.reps && `${cnt.reps} add reps`,
        cnt.keep && `${cnt.keep} hold`,
        cnt.down && `${cnt.down} ease off`,
        cnt.weak && `${cnt.weak} lighter`,
        cnt.strong && `${cnt.strong} go for it`,
        nw && `${nw} new`,
        info - nw && `${info - nw} special`,
      ]
        .filter(Boolean)
        .join(" · ");
      const lvT = CZ_today(t, null);
      const ck = CZ_check();
      const nx = phase(addD(t, 7));
      const phT =
        ph.key === "push" && nx.key === "deload"
          ? ` Week ${ph.w} is the last hard week before the deload: a good week to go for records.`
          : ph.key === "build"
            ? " Build weeks: add weight steadily but stay 2–3 reps from failure."
            : "";
      const fd_ = (dayDoc(t) || {}).feel;
      const rdT =
        (fd_ === 1
          ? "You feel weak today: every lift is about 5% lighter, and this session won't count for next time. "
          : fd_ === 3
            ? "You feel strong today: the coach goes up where your last session allows it. "
            : "") +
        (rd.lv === 0
          ? `Recovery is low: ${rd.why.join(", ")}. ${fd_ ? "" : "The coach holds weights today and keeps 1 rep in reserve."}`
          : rd.lv === 1
            ? `Recovery is OK but not great: ${rd.why.join(", ")}.`
            : rd.h0 != null
              ? `Recovery looks good (${fH(rd.h0)} of sleep).`
              : "Log your sleep and the coach can also adjust for recovery.") +
        phT +
        (lvT
          ? lvT.f <= -0.02
            ? ` So far today you're about ${Math.round(-lvT.f * 100)}% under your level, so the coach lowers the next lifts a bit.`
            : lvT.dev >= 1.5
              ? ` So far today you're beating the plan by ${lvT.dev.toFixed(1)} reps a set. Good day: go for it.`
              : " So far today you're right on plan."
          : "") +
        (ck.n >= 8
          ? ` How well it knows you: replayed on your last ${ck.n} first sets, its forecast is within 1 rep on ${Math.round((ck.in1 / ck.n) * 100)}% of them.`
          : "") +
        (expWeeks().includes(mondayOf(t)) ? " Exam week: the coach holds weights." : "");
      const list = plans
        .map(([s, p]) => {
          const a = CZ_opt(t, s);
          const o = a || p.opts.find((x) => x.id === p.rec);
          return `<li><span>${escH(s.ex.n.split(" (")[0])}</span><b class="num">${o ? o.sub : p.tag === "New" ? "Find weight" : "–"}</b><i class="${a ? "on" : ""}">${a ? "Applied" : p.tag}</i></li>`;
        })
        .join("");
      const btn = ch.length
        ? applied.length === ch.length
          ? `<div class="cz-btns"><span class="cz-done"><svg class="i" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Plan applied</span><button class="linkb" data-act="czall" data-v="clear">Undo</button></div>`
          : `<div class="cz-btns"><button class="btn sm cz-apply" data-act="czall">Apply all ${ch.length} suggestions</button>${applied.length ? `<button class="linkb" data-act="czall" data-v="clear">Clear</button>` : ""}</div><p class="cz-note">Or choose per exercise: open it and pick one of the coach's options.</p>`
        : "";
      h += `<section class="cz-plan" style="--k:var(--good)"><div class="cz-ph"><span class="cz-tag"><svg class="i" viewBox="0 0 24 24">${CZ_IC.plan}</svg>Coach</span><small>${ph.w >= 1 ? "Week " + ph.w + " · " : ""}${ph.label.split(" · ")[0]}</small></div><h3>Today's plan</h3><p class="cz-sum num">${parts}</p><p class="cz-rd">${rdT}</p><ul class="cz-list">${list}</ul>${btn}<details class="cz-d"><summary>How the coach decides</summary><div class="cz-b"><p><b>Why</b>Each lift has a level, learned from all your sessions, so one bad or lucky day doesn't decide alone. The coach also learns how fast your reps drop from set to set and when the weight goes up, and what a short night or training the same muscle two days in a row costs you. How you feel, the order of the exercises and the training phase count too. Weak sessions are left out: only normal and strong ones set your next targets.</p><p><b>How</b>Double progression. When every set reaches the top of the rep range, add the smallest weight step. Otherwise keep the weight and add a rep. Under the range, or after a long break, ease off. Weak today: about 5% lighter. Strong: a step up. Bad sleep or sickness means hold, unless you say you feel fine. Plateaus go to the plateau doctor. During the workout, each next set follows the ones you just did, and a weight you change yourself stays changed. For an exercise you never did, it guesses a first weight from the ones you know.</p><p><b>Goal</b>Steady progressive overload close to failure (1–2 reps in reserve), the most reliable way to build muscle, without the fatigue that causes stalls and injuries.</p></div></details></section>`;
    }
    // last session
    const ld = CZ_lastSess(t);
    const skd = ld && (feelDays(addD(t, -1), 40).find((x) => x.d > ld && x.f === 1 && wkOf(x.d).name === day.name) || {}).d;
    if (ld && !day.light) {
      const S = CZ_sessStats(ld);
      const bst = S.lifts.filter((x) => x.d1 != null).sort((a, b) => b.d1 - a.d1);
      const chip = (l, v) => `<div class="cz-k"><small>${l}</small><b class="num">${v}</b></div>`;
      const rows = S.lifts
        .slice(0, 7)
        .map((x) => {
          const top = x.S.reduce((a, b) =>
            (b.w || 0) > (a.w || 0) || ((b.w || 0) === (a.w || 0) && (b.r || 0) > (a.r || 0)) ? b : a,
          );
          return `<li><span>${escH(x.l.n.split(" (")[0])}</span><b class="num">${x.l.bw ? (top.w ? "+" + kg(top.w) : "BW") : kg(top.w || 0)}${x.l.bw ? "" : " kg"} × ${top.r || 0}</b>${x.d1 == null ? "<i></i>" : `<i class="${x.d1 > 0.5 ? "up" : x.d1 < -0.5 ? "dn" : ""}">${x.d1 > 0.5 ? "↑" : x.d1 < -0.5 ? "↓" : "="} ${Math.abs(x.d1).toFixed(1)}%</i>`}${x.pr ? "<em>PR</em>" : ""}</li>`;
        })
        .join("");
      const up = bst.filter((x) => x.d1 > 0.5).length;
      const dn = bst.filter((x) => x.d1 < -0.5).length;
      h += `<section class="cz-last"><div class="cz-ph"><span class="cz-tag"><svg class="i" viewBox="0 0 24 24">${CZ_IC.last}</svg>Last ${escH(day.name)}</span><small>${fShort(ld)}</small></div><div class="cz-ks">${chip("Sets", S.sets + (S.tot ? " / " + S.tot : ""))}${chip("Volume", S.vol ? (S.vol >= 1e4 ? (S.vol / 1e3).toFixed(1) + " t" : Math.round(S.vol) + " kg") : "–")}${chip("Time", S.dur ? fMin(S.dur) : "–")}${chip("Records", S.prs)}</div><ul class="cz-list cz-ll">${rows}</ul><p class="cz-note">${up || dn ? `${up} lift${up === 1 ? "" : "s"} up, ${dn} down vs the session before (estimated max).` : "Estimated max per lift vs the session before."}${S.rate && S.rate.e ? ` Energy ${S.rate.e}/5${S.rate.p ? ", pump " + S.rate.p + "/5" : ""}.` : ""}${S.weak.length ? ` Left out because you felt weak: ${escH(S.weak.join(", "))}.` : ""}${skd ? ` <span class="fe-w">${fDM(skd)} was a weak day, so it's skipped.</span>` : ""}</p></section>`;
    }
    // insights
    if (rd.h0 != null || rd.avg != null || rd.eAvg != null) {
      const lv = rd.lv;
      const c = lv === 0 ? "var(--warn)" : lv === 1 ? "var(--orng, var(--warn))" : "var(--good)";
      cards.push([
        lv === 0 ? 3 : lv === 1 ? 1 : 0,
        CZ_card(
          CZ_IC.moon,
          c,
          "Recovery",
          lv === 0 ? "Low today" : lv === 1 ? "OK, not great" : "Good to go",
          rd.h0 != null
            ? `Last night ${fH(rd.h0)}${rd.avg != null ? ` · ${rd.n}-night avg ${fH(rd.avg)}` : ""}`
            : `Energy ${rd.eAvg}/5 lately`,
          `<div class="cz-b"><p><b>Why</b>${lv === 0 ? `Low because of ${rd.why.join(" and ")}.` : lv === 1 ? `Slightly low because of ${rd.why.join(" and ")}.` : "Sleep and energy are in a good range."} Muscle is built while you recover, mostly during sleep. Short sleep lowers the reps you can do and slows recovery between sessions.</p><p><b>How</b>${lv === 0 ? "Today: hold your weights, keep 1 more rep in reserve, skip extra sets. Tonight: lights out 45 min earlier." : lv === 1 ? "Train as planned, but don't force a record if set 1 feels heavy. Aim for lights out 30 min earlier tonight." : `Train as planned. Keep the same bedtime to aim for ${SLEEP_L} again tonight.`}</p><p><b>Goal</b>${SLEEP_L} of sleep most nights, so every session can be a progress session.</p></div>`,
        ),
      ]);
    }
    const wk = CZ_week(t);
    const beh = Object.keys(wk.pl)
      .map((m) => ({
        m,
        pl: wk.pl[m],
        ex: wk.ex[m] || 0,
        dn: wk.dn[m] || 0,
      }))
      .filter((x) => x.pl > 0);
    if (beh.length) {
      beh.sort((a, b) => b.ex - b.dn - (a.ex - a.dn));
      const worst = beh[0];
      const gapS = Math.max(
        0,
        worst.ex -
          worst.dn -
          (wk.td[worst.m] ? wk.td[worst.m].reduce((a, s) => a + setsFor(t, s.ex, s.k), 0) : 0),
      );
      const fix = !done && gapS >= 3 && (dayDoc(t) || {}).feel !== 1 && wk.td[worst.m] ? wk.td[worst.m].find((s) => xsets(t, s.k) < 3) : null;
      const bars = beh
        .sort((a, b) => b.pl - a.pl)
        .slice(0, 8)
        .map(
          (x) =>
            `<li><span>${escH(x.m)}</span><span class="cz-bar"><i style="width:${Math.min(100, (x.dn / x.pl) * 100).toFixed(0)}%"></i></span><b class="num">${x.dn}/${x.pl}</b></li>`,
        )
        .join("");
      cards.push([
        gapS >= 3 ? 2 : 0,
        CZ_card(
          CZ_IC.vol,
          gapS >= 3 ? "var(--warn)" : "var(--pull)",
          "Weekly volume",
          gapS >= 3 ? `${escH(worst.m)}: ${gapS} sets behind` : "On schedule this week",
          "Hard sets done / planned, Monday to Sunday",
          `<div class="cz-b"><ul class="cz-list cz-bars">${bars}</ul><p><b>Why</b>Growth tracks the number of hard sets per muscle per week. Research (Schoenfeld 2017 and later reviews) finds about 10–20 hard sets a week per muscle works best for most people. Missed days leave a muscle short.</p><p><b>How</b>${gapS >= 3 ? (fix ? `Add 1 extra set to ${escH(fix.ex.n.split(" (")[0].toLowerCase())} today. One or two extra sets per session catch up without wrecking recovery.` : `Add 1–2 extra sets to the next ${escH(worst.m.toLowerCase())} exercise.`) : "Nothing to fix. Just do today's sets."}</p><p><b>Goal</b>Hit your planned sets for each muscle every week. Consistency beats perfect sessions.</p></div>`,
          false,
          fix
            ? `<div class="cz-btns cz-in"><button class="btn sm" data-act="xset" data-v="${fix.k}">Add 1 set to ${escH(fix.ex.n.split(" (")[0])}</button></div>`
            : "",
        ),
      ]);
    }
    const ids = new Set();
    for (let i = 0; i < 56; i++) {
      const x = dayDoc(addD(t, -i));
      if (x && x.ex) {
        Object.keys(x.ex).forEach((k) => ids.add(k.split("@")[0]));
      }
    }
    const trs = [...ids]
      .map((id) => {
        const l = EXBY[id];
        if (!l || l.chk || holdOf(l)) {
          return null;
        }
        const r = CZ_trend(id, l, t);
        return r && r.n >= 3
          ? {
              l,
              r,
            }
          : null;
      })
      .filter(Boolean)
      .sort((a, b) => b.r.wk - a.r.wk);
    if (trs.length >= 2) {
      const top = trs.slice(0, 3);
      const low = trs
        .filter((x) => x.r.wk < 0.2 && x.r.n >= 4)
        .slice(-3)
        .reverse();
      const f = (x) =>
        `<li><span>${escH(x.l.n.split(" (")[0])}</span><b class="num">${x.r.wk >= 0 ? "+" : "−"}${Math.abs(x.r.wk).toFixed(1)}%</b><i>a week</i></li>`;
      const avg = trs.reduce((a, x) => a + x.r.wk, 0) / trs.length;
      cards.push([
        low.length >= 2 ? 2 : 0,
        CZ_card(
          CZ_IC.up,
          avg > 0.3 ? "var(--good)" : "var(--warn)",
          "Progress, last 8 weeks",
          `${avg >= 0 ? "+" : "−"}${Math.abs(avg).toFixed(1)}% a week on average`,
          `${trs.length} lifts · ${low.length ? low.length + " flat or down" : "all moving"}`,
          `<div class="cz-b"><p class="cz-lh">Fastest</p><ul class="cz-list">${top.map(f).join("")}</ul>${low.length ? `<p class="cz-lh">Flat or down</p><ul class="cz-list">${low.map(f).join("")}</ul>` : ""}<p><b>Why</b>Estimated max (Epley: weight × (1 + reps/30)) combines weight and reps, so it shows progress even when you only add reps. The rate is a best-fit line through your sessions, so one bad day doesn't spoil it.</p><p><b>How</b>${low.length ? `For flat lifts: check that you actually beat last time each session, rest long enough, and stay 1–2 reps from failure. If a lift stays flat for 4+ sessions, the plateau doctor steps in.` : "Keep doing what you do: beat last time by a rep or a small weight step."} Beginners often gain 1–2% a week. It slows to 0.5–1% after a year or two, which is still great.</p><p><b>Goal</b>Every lift trending up over months, even if single sessions go up and down.</p></div>`,
        ),
      ]);
    }
    if (TABS.includes("food")) {
      let pg = 0;
      let pn_ = 0;
      for (let i = 1; i <= 7; i++) {
        const x = dayDoc(addD(t, -i));
        if (x && x.food && (x.food.log || []).length) {
          pg += dayProtein(x);
          pn_++;
        }
      }
      const tg = nutT().prot;
      const p0 = weekAvgBW(addD(mondayOf(t), -14));
      const p1 = weekAvgBW(addD(mondayOf(t), -7));
      const dw = p0 != null && p1 != null ? p1 - p0 : null;
      const goal = nutT().goal || "bulk";
      if (pn_ >= 3 || dw != null) {
        const pavg = pn_ ? pg / pn_ : null;
        const low = pavg != null && pavg < tg * 0.85;
        const bwA =
          dw == null
            ? null
            : BODY()
              ? weightAdvice(dw)
              : goal === "bulk"
                ? dw < 0.1
                  ? {
                      t: "Below lean-bulk pace",
                      a: "Add about 150 kcal a day, like a glass of milk and a banana.",
                    }
                  : dw > 0.5
                    ? {
                        t: "Gaining fast",
                        a: "Remove about 150 kcal a day to keep the bulk lean.",
                      }
                    : {
                        t: "Perfect lean-bulk pace",
                        a: "Change nothing.",
                      }
                : null;
        const bad = low || (bwA && !/Perfect|Stable|Change nothing/.test(bwA.t + bwA.a));
        cards.push([
          bad ? 1 : 0,
          CZ_card(
            CZ_IC.food,
            bad ? "var(--warn)" : "var(--good)",
            "Food",
            pavg != null ? `Protein ${Math.round(pavg)} g a day` : bwA.t,
            `${pavg != null ? `Target ${tg} g` : ""}${pavg != null && dw != null ? " · " : ""}${dw != null ? `Weight ${dw >= 0 ? "+" : "−"}${Math.abs(dw).toFixed(2)} kg/week` : ""}`,
            `<div class="cz-b"><p><b>Why</b>${pavg != null ? `Over the last ${pn_} logged days you averaged ${Math.round(pavg)} g of protein against a target of ${tg} g. ` : ""}${dw != null ? `Your weekly average weight changed by ${dw >= 0 ? "+" : "−"}${Math.abs(dw).toFixed(2)} kg: ${bwA.t.toLowerCase()}. ` : ""}Muscle needs both enough protein (about 1.6 g per kg of body weight a day, Morton 2018) and, to grow, a small calorie surplus.</p><p><b>How</b>${low ? `Add one protein-rich meal or snack (Greek yogurt, a shake, eggs, chicken): about 25–40 g. ` : ""}${bwA ? bwA.a : ""}${!low && !bwA ? "Keep logging." : ""}</p><p><b>Goal</b>${goal === "cut" ? "Lose fat at 0.25–0.75 kg a week while keeping your strength." : goal === "keep" ? "Keep your weight stable while getting stronger." : "Gain about 0.2–0.35 kg a week, mostly muscle."}</p></div>`,
          ),
        ]);
      }
    }
    cards.sort((a, b) => b[0] - a[0]);
    if (cards.length) {
      h += `<div class="cz-cs">${cards.map((x) => x[1]).join("")}</div>`;
    }
    return h
      ? `<div class="cz-zone"><div class="cz-zh"><div class="lbl tday-h">Coach</div><button class="linkb cz-hide" data-act="czhide">Hide</button></div>${h}</div>`
      : "";
  }

  function SWP_ok(id) {
    return typeof id == "string" && !!id && !!EXM[id] && !!(EX0[id] || XINFO[id]);
  }

  function SWP_lg(s, id, e) {
    return !!(s && s.ex && (s.ex[id + "@" + e] || []).some((c) => c && (c.ok || c.w != null || c.r != null)));
  }

  function SWP_sug(id) {
    return ALT[id] ? ALT[id][0] : null;
  }

  function SWP_pick(t, s, a, e) {
    if (s && s.pk && Object.prototype.hasOwnProperty.call(s.pk, e)) {
      const d = s.pk[e];
      return d && d !== a.id && SWP_ok(d) ? d : null;
    }
    if (s && s.swap && s.swap[e] != null) {
      return null;
    }
    const g = ((S.docs.settings && S.docs.settings.picks) || {})[a.id];
    if (!g || !SWP_ok(g.id) || g.id === a.id) {
      return null;
    }
    if (SWP_lg(s, g.id, e)) {
      return g.id;
    }
    if (SWP_lg(s, a.id, e) || (ALT[a.id] && SWP_lg(s, ALT[a.id][0], e))) {
      return null;
    }
    return t >= today() && t >= (g.from || "") ? g.id : null;
  }

  function SWP_mk(a, id) {
    const k = libDef(id);
    try {
      if (!EXBY[id]) {
        EXBY[id] = k;
      }
    } catch {}
    const same = !!k.chk === !!a.chk && EXM[id] === EXM[a.id];
    return mkEx(a, id, {
      pick: true,
      m: k.m,
      ...(same
        ? {}
        : {
            r: k.r,
            e: k.e,
            rest: k.rest,
            restL: k.restL,
            chk: k.chk,
          }),
    });
  }

  function SWP_ex(a, id) {
    return id === a.id ? a : id === SWP_sug(a.id) ? altOf(a) : SWP_mk(a, id);
  }

  function SWP_reg() {
    try {
      for (const id in allHistory()) {
        if (!EXBY[id] && SWP_ok(id)) {
          EXBY[id] = libDef(id);
        }
      }
    } catch {}
  }

  const SWP_gl = (m) => (m === "Abs" ? "Abs & core" : m === "Lats" ? "Back & lats" : m);

  const SWP_sn = (n) => String(n).split(" (")[0];

  function SWP_chips(st) {
    return ["", ...libList().map(([g]) => g)]
      .map(
        (g) =>
          `<button class="pl-c${st.g === g ? " on" : ""}" data-act="swpg" data-v="${escH(g)}" aria-pressed="${st.g === g}">${g ? escH(g) : "All"}</button>`,
      )
      .join("");
  }

  function SWP_rows(st) {
    const q = (st.q || "").trim().toLowerCase();
    const out = [];
    const pin = [];
    const mid = [];
    for (const [g, ids] of libList()) {
      if (!q && st.g && g !== st.g) {
        continue;
      }
      for (const id of ids) {
        if (id === st.cur) {
          continue;
        }
        const n = exInfo(id).n;
        if (q && !n.toLowerCase().includes(q) && !g.toLowerCase().includes(q)) {
          continue;
        }
        const tag =
          id === st.sug
            ? "Suggested"
            : id === st.plan
              ? "Your plan"
              : st.day.includes(id)
                ? "Already in this workout"
                : exInfo(id).mine
                  ? "Your exercise"
                  : "";
        const r = [id, n, g, tag];
        if (id === st.sug || id === st.plan) {
          pin.push(r);
        } else if (g === st.mg && !q) {
          mid.push(r);
        } else {
          out.push(r);
        }
      }
    }
    const all = [...pin, ...mid, ...out];
    return all.length
      ? all
          .map(([id, n, g, tag]) => {
            const on = id === st.sel;
            return `<button class="pl-r${on ? " on" : ""}" data-act="swppick" data-v="${id}" aria-pressed="${on}"><span class="pl-t"><b>${escH(n)}</b><small>${escH(g)}${tag ? ` \xB7 <span class="${tag === "Suggested" ? "swp-tag" : ""}">${tag}</span>` : ""}</small></span><span class="pl-a" aria-hidden="true">${on ? IC.check : ""}</span></button>`;
          })
          .join("")
      : `<p class="pl-none">No exercise matches${q ? ` “${escH(st.q)}”` : ""}.</p>`;
  }

  function SWP_fill() {
    const st = S.swpSt;
    if (!st) {
      return;
    }
    const c = $("#swp-ch");
    const l = $("#swp-l");
    if (c) {
      c.innerHTML = SWP_chips(st);
    }
    if (l) {
      l.innerHTML = SWP_rows(st);
    }
  }

  let SWP_on = false;

  function SWP_prep(t, a, l) {
    if (!SWP_on) {
      SWP_on = true;
      document.addEventListener("input", (ev) => {
        const q = ev.target;
        if (!q || !q.matches || !q.matches("input[data-swq]") || !S.swpSt) {
          return;
        }
        S.swpSt.q = q.value;
        if (q.value.trim()) {
          S.swpSt.g = "";
        }
        SWP_fill();
      });
    }
    const st = S.swpSt || (S.swpSt = {});
    const sug = SWP_sug(a.id);
    const cur = l.id;
    st.cur = cur;
    st.sug = sug && sug !== cur ? sug : null;
    st.plan = cur !== a.id ? a.id : null;
    st.an = a.n;
    st.day = plan(t).map((r) => r.ex.id);
    if (st.g == null) {
      st.g = "";
    }
    st.mg = SWP_gl(EXM[a.id]);
    return st;
  }

  function SWP_ed(t, i, a, l) {
    const st = SWP_prep(t, a, l);
    const sug = SWP_sug(a.id);
    const cur = l.id;
    const sel = st.sel != null ? st.sel : cur !== a.id ? a.id : st.sug;
    let top = "";
    if (sel) {
      const C = SWP_ex(a, sel);
      const Z = C.chk ? null : lastBefore(C.id, addD(t, 1));
      const gs = Z || C.chk || SET().coach === "off" ? null : CZ_guess(C, t);
      const lab = sel === a.id ? "Back to your plan" : sel === sug ? "Suggested" : "Your choice";
      const same = !!C.chk === !!a.chk && EXM[C.id] === EXM[a.id];
      top = `<div class="swap-top"><button class="thumb" data-act="swapdemo" data-v="${C.id}" aria-label="Show how to do ${escH(C.n)}" ${SET().ui.figs ? "" : "hidden"}>${figSVG(C.id)}</button>
<div class="swap-t"><span class="lbl">${lab}</span><b>${escH(C.n)}</b>
<span class="small muted">${C.chk && same ? "Same sets and time" : Z ? `Last (${fDM(Z.date)}): <span class="num">${setsLine(Z.sets.slice(0, 4), C)}</span>` : same ? `Not logged yet.${gs ? ` Start around <b class="num">${CZ_wf(C, gs.w)} × ${gs.r}</b>.` : " Same sets and reps as this one."}` : `Not logged yet \xB7 ${C.s} \xD7 ${C.r}${C.per ? " " + C.per : ""}${gs ? ` \xB7 start around <b class="num">${CZ_wf(C, gs.w)}</b>` : ""}`}</span></div></div>
<div class="swap-btns"><button class="btn sm" data-act="swapset" data-v="${i}" data-m="day">${t === today() ? "Just today" : "Just this day"}</button><button class="btn sm ghost" data-act="swapset" data-v="${i}" data-m="always">Every time</button></div>`;
    }
    const cnt = libList().reduce((n, [, ids]) => n + ids.length, 0);
    return `<div class="swap-ed"><div class="swp-h"><span class="lbl">Instead of ${escH(SWP_sn(a.n))}</span><button class="linkb" data-act="swapcancel">Cancel</button></div>${top}<button class="swp-more" data-act="swpmore"><span>${sel ? "Choose another exercise" : "Choose an exercise"}<small>Search all ${cnt} exercises</small></span><svg class="i" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button></div>`;
  }

  function SWP_sheet() {
    const st = S.swpSt;
    const e = $("#sheet");
    if (!st || !e) {
      return;
    }
    const cnt = libList().reduce((n, [, ids]) => n + ids.length, 0);
    e.classList.add("full");
    e.style.setProperty("--c", TYPES[wkOf(S.sel).type] || "var(--pull)");
    e.innerHTML = `<div class="grab" style="margin-top:8px"></div><div class="sheet-h swp-sh"><span class="lbl">Instead of ${escH(SWP_sn(st.an || ""))}</span><button class="linkb" data-act="close">Cancel</button></div>
<h2 class="g-title">Choose an exercise</h2><p class="g-lead">${focusOn() ? "Tap one to do it today instead." : "Tap one, then pick Just today or Every time."}</p>
<div class="pl-s"><svg class="i" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg><input class="in" data-swq type="search" value="${escH(st.q || "")}" placeholder="Search ${cnt} exercises" aria-label="Search exercises" autocomplete="off" enterkeyhint="search"></div>
<div class="pl-ch" id="swp-ch">${SWP_chips(st)}</div>
<div class="pl-l" id="swp-l">${SWP_rows(st)}</div>`;
    e.scrollTop = 0;
    showSheet();
  }

  function SWP_set(e) {
    const a = S.sel;
    const n = +e.dataset.v;
    const o = wkOf(a).ex[n];
    const st = S.swpSt || {};
    const cur = slotEx(a, n);
    const sug = SWP_sug(o.id);
    const tg = st.sel != null ? st.sel : cur.id !== o.id ? o.id : sug && sug !== cur.id ? sug : null;
    if (!tg) {
      return;
    }
    const al = e.dataset.m === "always";
    const l = ensureDay(a);
    const r = SWP_ex(o, tg);
    const sw = {
      ...(l.swap || {}),
    };
    const pk = {
      ...(l.pk || {}),
    };
    if (tg === o.id) {
      sw[n] = false;
      pk[n] = "";
    } else if (tg === sug) {
      sw[n] = true;
      delete pk[n];
    } else {
      delete sw[n];
      pk[n] = tg;
    }
    l.swap = sw;
    l.pk = pk;
    if (al) {
      const S2 = S.docs.settings || {};
      const c = {
        ...(S2.swaps || {}),
      };
      const g = {
        ...(S2.picks || {}),
      };
      delete c[o.id];
      delete g[o.id];
      if (tg !== o.id) {
        if (tg === sug) {
          c[o.id] = true;
        } else {
          g[o.id] = {
            id: tg,
            from: today(),
          };
        }
      }
      setPath("swaps", c);
      setPath("picks", g);
    }
    const c = plFix();
    if (c[o.id] && c[o.id].kind === "swap") {
      const d = {
        ...c,
      };
      d[o.id] = {
        ...d[o.id],
        kind: "snooze",
      };
      setPath("plFix", d);
    }
    S.swapEdit = null;
    S.swpSt = null;
    touch("d" + a);
    if (focusOn()) {
      // stay on the exercise you just changed, wherever it is in the list
      const it = plan(a).find((x) => x.i === n);
      S.fxK = it ? it.k : null;
      S.fxTap = !!it;
    }
    flipList();
    refreshToday();
    toast(`${SWP_sn(r.n)} ${al ? "from now on" : a === today() ? "for today" : "for this day"}`);
  }

  function SWP_act(s, e) {
    const st = S.swpSt;
    if (s === "swpg") {
      if (!st) {
        return true;
      }
      st.g = e.dataset.v;
      SWP_fill();
      return true;
    }
    if (!S.swapEdit) {
      return false;
    }
    const a = S.sel;
    const n = +S.swapEdit.split(":")[1];
    if (s === "swpmore") {
      const p = S.swpSt || (S.swpSt = {});
      p.q = "";
      SWP_prep(a, wkOf(a).ex[n], slotEx(a, n));
      SWP_sheet();
      return true;
    }
    if (s === "swppick") {
      const p = S.swpSt || (S.swpSt = {});
      p.sel = e.dataset.v;
      p.q = "";
      if (focusOn()) {
        closeSheet();
        S.fxK = null;
        SWP_set({ dataset: { v: n, m: "day" } });
        return true;
      }
      if ($("#sheet").classList.contains("show")) {
        closeSheet();
      }
      if (!replaceCard(slotEx(a, n).id + "@" + n)) {
        flipList();
      }
      setTimeout(() => {
        const d = $(".swap-ed");
        if (!d) {
          return;
        }
        const b = d.getBoundingClientRect();
        if (b.top < 70 || b.bottom > innerHeight - 90) {
          d.scrollIntoView({
            block: "center",
            behavior: REDUCED ? "auto" : "smooth",
          });
        }
      }, 60);
      return true;
    }
    return false;
  }

  const PN_DEF = "";

  const PN_URL = () =>
    (
      (() => {
        try {
          return localStorage.getItem("aub.pushurl");
        } catch {
          return null;
        }
      })() || PN_DEF
    ).replace(/\/+$/, "");

  const PN = {
    job: null,
    busy: false,
  };

  function PN_st() {
    try {
      return JSON.parse(localStorage.getItem("aub.push") || "{}") || {};
    } catch {
      return {};
    }
  }

  function PN_save(o) {
    try {
      localStorage.setItem(
        "aub.push",
        JSON.stringify({
          ...PN_st(),
          ...o,
        }),
      );
    } catch {}
  }

  const PN_ok = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

  const PN_ios = () => /iPhone|iPad|iPod/.test(navigator.userAgent);

  const PN_on = () => {
    const s = PN_st();
    return !!(s.on && s.sub && PN_URL() && PN_ok() && Notification.permission === "granted");
  };

  function PN_status() {
    if (!PN_URL()) {
      return "noserver";
    }
    if (!PN_ok()) {
      return PN_ios() ? "install" : "nosupport";
    }
    if (Notification.permission === "denied") {
      return "denied";
    }
    return "ok";
  }

  const PN_why = {
    ok: "On your lock screen when the rest ends, with your next set",
    install:
      "On iPhone, add the app to your Home Screen first (Share › Add to Home Screen), then turn this on from there",
    nosupport: "This browser can't show notifications",
    denied: "Notifications are blocked. Allow them in iPhone Settings › Notifications › Upper Body",
    noserver: "Paste your notification server address once. It ends in .workers.dev",
  };

  function PN_row() {
    const st = PN_status();
    const on = PN_on();
    if (st === "noserver") {
      return `<div class="srow stack"><span>Notify when rest is over<small>${PN_why.noserver}</small></span><div style="display:flex;gap:8px;margin-top:8px"><input id="pnurl" type="url" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://\u2026.workers.dev" aria-label="Notification server address" style="flex:1;min-width:0;height:38px;padding:0 12px;border-radius:10px;border:1px solid var(--line);background:var(--surface-2);color:var(--fg);font:inherit;font-size:15px"><button class="btn ghost" data-act="pnurl" style="width:auto;height:38px;padding:0 14px;font-size:14px">Save</button></div></div>`;
    }
    setTimeout(PN_key, 0); // have the key ready, so turning on needs no wait after the permission prompt
    return (
      `<div class="srow"><span>Notify when rest is over<small>${PN_why[on ? "ok" : st]}</small></span><button class="sw" role="switch" aria-checked="${on}" data-act="pnset" aria-label="Notify when rest is over"></button></div>` +
      (on
        ? `<div class="srow"><span><small style="margin:0">Tap Test, then lock your phone: it arrives in 5 seconds.</small></span><button class="btn ghost" data-act="pntest" style="width:auto;height:38px;padding:0 14px;font-size:14px">Test</button></div>`
        : "")
    );
  }

  const PN_u8 = (s) => {
    s = s.replace(/-/g, "+").replace(/_/g, "/");
    const b = atob(s + "===".slice((s.length + 3) % 4));
    return Uint8Array.from(b, (c) => c.charCodeAt(0));
  };

  async function PN_key(fresh) {
    if (!PN_URL()) {
      return null;
    }
    let k = null;
    try {
      k = localStorage.getItem("aub.pushkey");
    } catch {}
    if (k && !fresh) {
      return k;
    }
    const r = await fetch(PN_URL() + "/key", {
      cache: "no-store",
    });
    k = (await r.json()).key;
    try {
      localStorage.setItem("aub.pushkey", k);
    } catch {}
    return k;
  }

  async function PN_sub(fresh) {
    const reg = await navigator.serviceWorker.ready;
    const key = await PN_key(fresh);
    let s = await reg.pushManager.getSubscription();
    if (s && PN_st().key !== key) {
      await s.unsubscribe().catch(() => {});
      s = null;
    }
    s =
      s ||
      (await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: PN_u8(key),
      }));
    PN_save({
      sub: s.toJSON(),
      key,
    });
    return s;
  }

  function PN_post(path, body) {
    // text/plain = no CORS preflight, so it still leaves when the phone locks right away
    return fetch(PN_URL() + path, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain",
      },
      body: JSON.stringify(body),
      keepalive: true,
    });
  }

  async function PN_saveUrl() {
    const el = $("#pnurl");
    let v = ((el && el.value) || "").trim().replace(/\/+$/, "");
    if (v && !/^https?:\/\//i.test(v)) {
      v = "https://" + v;
    }
    if (!/^https:\/\/[a-z0-9.-]+\.workers\.dev$/i.test(v)) {
      toast("That doesn't look like a .workers.dev address");
      return;
    }
    try {
      const j = await (
        await fetch(v + "/key", {
          cache: "no-store",
        })
      ).json();
      if (!j || !j.key) {
        throw 0;
      }
      localStorage.setItem("aub.pushurl", v);
      localStorage.setItem("aub.pushkey", j.key);
      toast("Server found \u2713 Now turn the notification on");
      openSheet();
    } catch {
      toast("Can't reach that server yet. Check the address, or try again once it's deployed");
    }
  }

  async function PN_toggle() {
    if (PN_on()) {
      PN_cancel();
      PN_save({
        on: false,
      });
      try {
        const reg = await navigator.serviceWorker.ready;
        const s = await reg.pushManager.getSubscription();
        if (s) {
          await s.unsubscribe();
        }
      } catch {}
      PN_save({
        sub: null,
      });
      toast("Rest notifications off");
      openSheet();
      return;
    }
    const st = PN_status();
    if (st !== "ok") {
      toast(PN_why[st]);
      return;
    }
    let perm = "default";
    try {
      perm = await Notification.requestPermission();
    } catch {
      perm = Notification.permission;
    }
    if (perm !== "granted") {
      toast(perm === "denied" ? PN_why.denied : "Notifications weren't allowed");
      openSheet();
      return;
    }
    try {
      await PN_sub();
      PN_save({
        on: true,
      });
      toast("Rest notifications on \u{1F4AA}");
    } catch (e) {
      if (logErr) {
        logErr("push on: " + ((e && e.message) || e));
      }
      toast("Couldn't turn on notifications. Check your connection and try again");
    }
    openSheet();
  }

  function PN_next(hx) {
    try {
      if (!hx) {
        return null;
      }
      const d = hx.d;
      const list = plan(d);
      const it = list.find((o) => o.ex.id === hx.id && !o.skip);
      if (!it) {
        return null;
      }
      const ex = it.ex;
      const n = setsFor(d, ex, it.k);
      const doc = dayDoc(d);
      const done = ((doc && doc.ex && doc.ex[it.k]) || []).slice(0, n);
      let j = 0;
      for (; j < n && done[j] && done[j].ok;) j++;
      const name = String(ex.n).split(" (")[0];
      if (j >= n) {
        return {
          name,
          set: 0,
          of: n,
          load: "",
        };
      }
      let load = "";
      const tp = document.createElement("template");
      tp.innerHTML = exCard(d, wkOf(d), it, list.indexOf(it), doc, list, false);
      const row = tp.content.querySelector(`.set[data-i="${j}"]`);
      if (row) {
        const w = row.querySelector('[data-f="w"]');
        const r = row.querySelector('[data-f="r"]');
        const c = row.querySelector(".chk-txt");
        if (c) {
          load = c.textContent.trim();
        } else if (w && r) {
          const wv = (w.value || w.placeholder || "").trim();
          const rv = (r.value || r.placeholder || "").trim();
          const W =
            !wv || wv === "kg"
              ? ""
              : ex.bw
                ? /^\+?0$/.test(wv)
                  ? "Body weight"
                  : "+" + wv.replace(/^\+/, "") + " kg"
                : wv + " kg";
          const R = !rv || rv === "reps" ? "" : rv + " reps";
          load = W && R ? W + " \xD7 " + R : W || R;
        }
      }
      return {
        name,
        set: j + 1,
        of: n,
        load,
      };
    } catch (e) {
      return null;
    }
  }

  function PN_note(t, test) {
    const x = PN_next(t && t.hx);
    const warm = t && /warm-up/.test(t.label || "");
    if (!x) {
      return {
        title: (test ? "Test \xB7 " : "") + "Rest over \u{1F4AA}",
        body: "Time for your next set.",
      };
    }
    const lead = warm ? "Warm-up done." : "Rest over.";
    const nx = t.hx.next && x.set;
    return {
      title:
        (test ? "Test \xB7 " : "") +
        "\u{1F4AA} " +
        (nx ? "Next up: " + x.name : x.set ? `Set ${x.set}/${x.of} \xB7 ${x.name}` : x.name),
      body: nx
        ? `${lead} Set ${x.set}/${x.of}${x.load ? ": " + x.load : ""}.`
        : `${lead} ${x.load ? `Go for ${x.load}.` : "Time for your next set."}`,
    };
  }

  async function PN_send(t, ms, test) {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const n = {
      ...PN_note(t, test),
      tag: "rest",
      id,
    };
    const go = () =>
      PN_post("/schedule", {
        sub: PN_st().sub,
        key: PN_st().key,
        in: Math.max(0, Math.round(ms)),
        id,
        n,
      });
    let r = await go();
    if (r.status === 409) {
      await PN_sub(true);
      r = await go();
    } // the server's key changed: subscribe again once
    return r.ok ? id : null;
  }

  function PN_cancel() {
    const j = PN.job;
    PN.job = null;
    if (j && j.end - Date.now() > 1e3 && PN_st().sub) {
      PN_post("/cancel", {
        endpoint: PN_st().sub.endpoint,
        id: j.id,
      }).catch(() => {});
    }
  }

  function PN_sync() {
    try {
      if (!PN_on()) {
        if (PN.job) {
          PN_cancel();
        }
        return;
      }
      const now = Date.now();
      const t = T && !(T.hx && T.hx.fixed) && T.total >= 20 ? T : null;
      const left = t ? t.end - now : 0;
      const // in the app at the end: the app beeps itself, so the push is taken back 3.5 s before
        want = !!t && left > 1500 && (document.hidden || left > 3500);
      if (!want) {
        if (PN.job) {
          PN_cancel();
        }
        return;
      }
      if (PN.job && PN.job.end === t.end) {
        return;
      }
      const end = t.end;
      const job = {
        id: null,
        end,
      };
      PN.job = job;
      PN_send(t, left).then(
        (id) => {
          if (id && PN.job === job) {
            job.id = id;
          } else if (!id && PN.job === job) {
            PN.job = null;
          }
        },
        () => {
          if (PN.job === job) {
            PN.job = null;
          }
        },
      );
    } catch (e) {}
  }

  function PN_clear() {
    try {
      navigator.serviceWorker.ready
        .then((r) =>
          r.getNotifications({
            tag: "rest",
          }),
        )
        .then((ns) => ns.forEach((n) => n.close()))
        .catch(() => {});
    } catch {}
  }

  async function PN_test() {
    let t = T && T.hx ? T : null;
    if (!t) {
      // no rest running: show the next set of today's workout, as it would look
      const d = today();
      const it = plan(d).find((o) => !o.skip);
      t = {
        label: "",
        hx: it
          ? {
              id: it.ex.id,
              d,
              next: false,
            }
          : null,
      };
    }
    try {
      const id = await PN_send(t, 5e3, true);
      toast(
        id
          ? "Lock your phone now: the test arrives in 5 s"
          : "The test didn't go through. Try again in a moment",
      );
    } catch {
      toast("No connection: the test couldn't be sent");
    }
  }

  function PN_boot() {
    setInterval(PN_sync, 500);
    document.addEventListener("visibilitychange", () => {
      PN_sync();
      if (!document.hidden) {
        PN_clear();
      }
    });
    addEventListener("pagehide", PN_sync);
    PN_clear();
    // the phone may have renewed or dropped its push address since last time
    if (PN_st().on && PN_ok() && PN_URL()) {
      navigator.serviceWorker.ready
        .then((r) => r.pushManager.getSubscription())
        .then((s) => {
          if (!s) {
            return Notification.permission === "granted"
              ? PN_sub().catch(() => {})
              : PN_save({
                  on: false,
                  sub: null,
                });
          }
          const j = s.toJSON();
          if (!(PN_st().sub && PN_st().sub.endpoint === j.endpoint)) {
            PN_save({
              sub: j,
            });
          }
        })
        .catch(() => {});
    }
  }

  setTimeout(PN_boot, 0);

  function tlNote(t) {
    const e = today();
    const s = t === e && !(sickNow() && !isDone(e)) ? coachNote() : null;
    const a = sickOn(t) && !isDone(t) ? null : questFor(t);
    if (!s && !a) {
      return "";
    }
    const n = a && (a.got || a.done);
    const o = t < e;
    const i = !!S.noteOpen;
    const l =
      '<svg class="i" viewBox="0 0 24 24"><path d="M12 3.2l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.5l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>';
    const r = `<svg class="i" viewBox="0 0 24 24">${TR_IC.chest}</svg>`;
    const c = a
      ? `<span class="tn-q${n ? " won" : o ? " miss" : ""}">${n ? '<svg class="i" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : r}<b class="num">+${QUEST_PTS}</b></span>`
      : "";
    const d = s ? s.txt : a.txt.replace(/<[^>]+>/g, "");
    return `<button class="tlnote${i ? " open" : ""}${n ? " won" : ""}" id="quest" data-act="tlnote" aria-expanded="${i}" style="--c:${s ? s.c : "var(--warn)"}">
    <span class="tn-i"><svg class="i" viewBox="0 0 24 24">${s ? COACH_IC[s.i] : '<path d="M12 3.2l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.5l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>'}</svg></span>
    <span class="tn-t">${i ? `${s ? `<span class="tn-p">${s.txt}</span>` : ""}${a ? `<span class="tn-p"><b>Bonus quest${n ? " \xB7 done" : ""}:</b> ${a.txt}${!n && o ? " <i>Missed.</i>" : n ? "" : ` <i>It checks itself as you ${a.ic === "prot" ? "log meals" : "tick sets"}.</i>`}</span>` : ""}` : `<span class="tn-1">${d}</span>`}</span>${c}</button>`;
  }

  function tlStats(t) {
    const e = dayDoc(t);
    const s = nutT().prot;
    const a = Math.max(0, Math.round(s - dayProtein(e)));
    const n = sleepH(e && e.sleep);
    const o = streaks();
    const i = (c, d, p, h, f, m) =>
      `<button class="tlc" data-act="${c}"${d ? ` data-v="${d}"` : ""} style="--c:${p}" aria-label="${m}"><small>${h}</small><b class="num">${f}</b></button>`;
    let l = "";
    let r = 0;
    if (TABS.includes("food")) {
      r++;
      l += i(
        "gotab",
        "food",
        "var(--pull)",
        "Protein",
        a ? `${a}<i>g left</i>` : "Done",
        a ? `${a} g of protein to go` : "Protein done",
      );
    }
    if (TABS.includes("sleep")) {
      r++;
      l += i(
        "gotab",
        "sleep",
        "var(--core)",
        "Slept",
        n != null ? fH(n) : "Log",
        n != null ? `Slept ${fH(n)}` : "Log sleep",
      );
    }
    r++;
    l += i(
      "bwq",
      "",
      "var(--legs)",
      "Weight",
      e && e.bw != null ? `${kg(e.bw)}<i>kg</i>` : "Log",
      e && e.bw != null ? `Weight ${kg(e.bw)} kg` : "Weigh in",
    );
    if (o.cur && TABS.includes("progress")) {
      r++;
      l += i(
        "gotab",
        "progress",
        flameOf(o.cur).col,
        "Streak",
        `${o.cur}<i>${o.cur === 1 ? "day" : "days"}</i>`,
        `${o.cur} day streak`,
      );
    }
    return `<div class="tlcs" style="--n:${r}">${l}</div>`;
  }

  function tlFlow(t, e, s, a, n) {
    const o = TYPES[e.type];
    const i = t === wkDay() && !isDone(t);
    const st = i && (tmrState(t) !== "none" || counts(t).ok > 0);
    const l = (h) =>
      ((s && s.ex && s.ex[h.k]) || []).slice(0, setsFor(t, h.ex, h.k)).filter((f) => f && f.ok).length;
    const r = '<svg class="i" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    const c = '<svg class="i" viewBox="0 0 24 24"><path d="M9.5 6l6 6-6 6"/></svg>';
    const d = a.map((h, f) => {
      const m = h.ex;
      const y = h.k;
      const g = setsFor(t, m, y);
      const w = l(h);
      const k = !h.skip && w === g;
      const b = h === n && st;
      const nx = h === n && i && !st;
      const F = escH(m.n.split(" (")[0]);
      const L = m.ss && !h.skip ? a.find((E) => E.i === m.ss - 1 && !E.skip && ssOnX(m, E.ex)) || null : null;
      const A = !h.skip && (b || S.open.has(y));
      const T = [
        "tln",
        k ? "done" : "",
        h.skip ? "sk" : "",
        b ? "now" : "",
        nx ? "nx" : "",
        A ? "open" : "",
        L ? "tss" : "",
      ]
        .filter(Boolean)
        .join(" ");
      const M = `<span class="tln-d" aria-hidden="true">${k ? r : b ? "<i></i>" : `<b>${f + 1}</b>`}</span>`;
      let I;
      if (h.skip) {
        I = `<div class="tln-r"><span class="tln-t"><span class="nm">${F}</span><span class="sb">${h.auto === "travel" ? "Not in travel mode" : h.auto === "injury" ? "Skipped for your injury" : "Skipped today"}</span></span><button class="linkb" data-act="${h.auto ? "keepslot" : "unskip"}" data-v="${h.i}">${h.auto ? "Do it anyway" : "Bring back"}</button></div>`;
      } else if (A) {
        I =
          (!b && !k
            ? `<button class="linkb tln-x" data-act="tlclose" data-v="${y}"><svg class="i" viewBox="0 0 24 24"><path d="M6 14.5l6-6 6 6"/></svg>Close</button>`
            : "") + exCard(t, e, h, f, s, a, b);
      } else if (k) {
        const E = ((s && s.ex && s.ex[y]) || []).slice(0, g);
        I = `<button class="tln-r" data-act="expand" data-v="${y}" aria-label="${F}, done. Open it to change a set"><span class="tln-t"><span class="nm">${F}</span><span class="sb num">${setsShort(m, E, g)}</span></span>${E.some((v) => v && v.pr) ? '<span class="tln-pr">Record</span>' : ""}</button>`;
      } else {
        const E = m.chk ? null : lastBefore(m.id, t);
        I = `<button class="tln-r" data-act="tlopen" data-v="${y}" aria-label="${F}, ${w} of ${g} sets. Open"><span class="tln-t"><span class="nm">${F}</span><span class="sb">${g} \xD7 ${m.r}${m.per ? " " + m.per : ""}${w ? ` \xB7 ${w} done` : ""}${E && E.top && E.top.w ? ` \xB7 last <span class="num">${kg(E.top.w)}</span> kg` : ""}${CZ_row(t, h)}</span>${L ? `<span class="tln-ss">Superset with ${escH(L.ex.n.split(" (")[0].toLowerCase())}</span>` : ""}</span><span class="tln-go">${c}</span></button>`;
      }
      return `<div class="${T}" data-k="${y}">${M}<div class="tln-b">${I}</div></div>`;
    });
    const p = `<div class="tln fin${isDone(t) ? " done" : ""}" data-k="fin"><span class="tln-d" aria-hidden="true">${isDone(t) ? r : '<svg class="i" viewBox="0 0 24 24"><path d="M6 21V4.5h11l-2.2 4 2.2 4H6"/></svg>'}</span><div class="tln-b"><div id="finwrap">${finBtn(t)}</div></div></div>`;
    return `<div class="tlx" data-cur="${i && n ? n.k : ""}" style="--c:${o}">${d.join("")}${p}</div>`;
  }

  function restInline(t) {
    const e = document.querySelector("#exlist .tlr");
    const s = $("#timer");
    const a =
      T && notTiles() && S.tab === "today" && T.hx && T.hx.d === S.sel
        ? document.querySelector("#exlist .tln.now .ex")
        : null;
    const n = a ? [...a.querySelectorAll(".sets .set")] : [];
    if (!a || !n.length) {
      if (e) {
        e.remove();
      }
      s.classList.remove("inl");
      return;
    }
    let o = e;
    if (!o) {
      o = document.createElement("div");
      o.className = "tlr";
      o.innerHTML =
        '<svg viewBox="0 0 38 38" aria-hidden="true"><circle class="trk" cx="19" cy="19" r="15"/><circle class="val" cx="19" cy="19" r="15"/></svg><span class="tlr-t"><b class="num"></b><small></small></span><button data-act="t15" aria-label="Add 15 seconds">+15 s</button><button data-act="tskip"></button>';
      if (!REDUCED && o.animate) {
        o.animate(
          [
            {
              opacity: 0,
              transform: "scale(.92) translateY(-6px)",
            },
            {
              opacity: 1,
              transform: "none",
            },
          ],
          {
            duration: 420,
            easing: "cubic-bezier(.3,1.4,.5,1)",
          },
        );
      }
    }
    const i = n.filter((f) => f.classList.contains("ok")).pop();
    if (i) {
      if (i.nextElementSibling !== o) {
        i.after(o);
      }
    } else if (n[0].previousElementSibling !== o) {
      n[0].before(o);
    }
    const l = Math.ceil(t / 1e3);
    const r = o.querySelector("b");
    const c = o.querySelector("small");
    const x = !!T.over && !T.hx.fixed;
    const d = x ? extraTxt() : `${Math.floor(l / 60)}:${pad(l % 60)}`;
    const p = T.hx.fixed ? T.label : (x ? "Extra rest \xB7 " : "Rest \xB7 ") + T.label;
    o.classList.toggle("over", x);
    const q = o.querySelector('[data-act="tskip"]');
    const h = x ? "Hide" : "Skip";
    if (q.textContent !== h) {
      q.textContent = h;
    }
    if (r.textContent !== d) {
      r.textContent = d;
    }
    if (c.textContent !== p) {
      c.textContent = p;
    }
    o.querySelector(".val").style.strokeDashoffset = (94.2 * (1 - t / (T.total * 1e3))).toFixed(1);
    o.style.setProperty("--rp", Math.max(0, Math.min(1, t / (T.total * 1e3))).toFixed(3));
    s.classList.toggle("inl", fullyVisible(o));
  }

  function fullyVisible(o) {
    const h = o.getBoundingClientRect();
    const t = $(".top");
    const b = $(".tabs-in") || $(".tabs");
    const y0 = t ? t.getBoundingClientRect().bottom : 0;
    const y1 = b ? b.getBoundingClientRect().top : innerHeight;
    return h.top >= y0 - 8 && h.bottom <= y1 + 8;
  }

  {
    let t = 0;
    addEventListener(
      "scroll",
      () => {
        if (!(t || !T)) {
          t = requestAnimationFrame(() => {
            t = 0;
            const e = document.querySelector("#exlist .tlr");
            if (T && e) {
              $("#timer").classList.toggle("inl", fullyVisible(e));
            }
          });
        }
      },
      {
        passive: true,
      },
    );
  }

  function openDayOpts() {
    const t = S.sel;
    const e = wkOf(t);
    const s = phase(t);
    const a = $("#sheet");
    const n = a.classList.contains("show");
    a.classList.remove("full");
    a.style.setProperty("--c", TYPES[e.type]);
    a.innerHTML = `<div class="grab"></div><div class="dayopts"><h2 class="sec-t" style="margin-bottom:4px">${e.name} \xB7 ${fShort(t)}</h2><p class="small muted" style="margin-bottom:14px">${e.light ? e.tip : s.note}</p>${modeBar(t)}
    <button class="btn ghost" data-act="close" style="margin-top:16px">Done</button></div>`;
    if (!n) {
      showSheet();
    }
  }

  function vToday() {
    if (focusOn()) {
      setHeader("Today", fShort(S.sel));
      return vFocus();
    }
    S.fxM = null;
    const d = S.sel;
    const wk = wkOf(d);
    const ph = phase(d);
    const doc = dayDoc(d);
    const c = counts(d);
    const col = TYPES[wk.type];
    const t = today();
    setHeader(d === t ? "Today" : d < t ? "Looking back" : "Coming up", fShort(d));
    const live = liveNow(d);
    S.liveK = d + "|" + live;
    let h = strip(d);
    let c2 = "";
    if (d === t) {
      if (IN_SAFARI) {
        c2 +=
          '<section class="card ds-safari small"><b>This is Safari, not your app.</b> Data here is separate from the app on your home screen. Open the app from your home screen to see your workouts.</section>';
      }
      c2 += yrToday();
      if (!(notTiles() && !wk.rest)) {
        c2 += sickNow() && !isDone(t) ? "" : coachCard();
      }
      setTimeout(() => {
        if (S.tab !== "today" || S.sel !== today() || $("#sheet").classList.contains("show")) {
          return;
        }
        const w = checkLevel();
        const k = checkPerfect();
        if (w) {
          lvlFX(w);
        } else if (k) {
          toast(`Perfect week: ${weekPlanN()} of ${weekPlanN()}`);
          if (SET().ui.confetti) {
            confetti();
          }
        }
      }, 600);
    }
    if (notTiles() && !wk.rest) {
      return h + vTodayTL(d, c2);
    }
    h += c2;
    h += `<section class="banner${live ? " mini" : ""}" style="--c:${col}"><div class="bt">
      <div class="lbl">${ph.w >= 1 ? "Week " + ph.w : "Before week 1"} \xB7 ${wk.rest ? "Rest" : wk.light ? "Optional" : ph.label.split(" \xB7 ")[0]}</div>
      <h2>${wk.name}</h2><div class="focus">${wk.focus}</div>
      <div class="meta" id="bmeta">${bannerMeta(d)}</div></div>${wk.rest ? restRing() : ring(c.ok, c.tot)}
      ${wk.rest ? "" : tmrHTML(d)}
      <p class="bnote">${wk.light ? wk.tip : ph.note}</p></section>`;
    if (wk.rest) {
      return h + restBody(d);
    }
    h +=
      feelCard(d) +
      sickDayCard(d) +
      injCard(d) +
      (sickOn(d) && !isDone(d)
        ? ""
        : live
          ? questCard(d).replace('class="card quest ', 'class="card quest mini ')
          : questCard(d));
    const sl = sleepH(doc && doc.sleep);
    if (d === t && sl != null && sl < 6 && !wk.light) {
      h += `<section class="card ready" style="--c:var(--warn)"><span class="pill">Short night \xB7 ${fH(sl)}</span><p class="small" style="margin-top:8px">Keep every set at the easy end of today's RIR and skip the to-failure sets. Recovery beats one hard session.</p></section>`;
    }
    const exp = isExpress(d);
    const weekExp = expWeeks().includes(mondayOf(d));
    const trav = travelOn(d);
    const tb = modeBar(d);
    if (!live) {
      h += tb;
    }
    h += `<div id="exlist" class="exlist">${exList(d)}</div>`;
    if (live) {
      h += `<div class="tb-after">${tb}</div>`;
    }
    const plain = !trav && !injOn(d) && !(doc && ((doc.skip && doc.skip.length) || doc.order));
    if (!wk.light && !exp && plain) {
      h += `<section class="card small muted" style="--c:${col}"><span class="hint">Time saver</span> \xB7 ${wk.tip}</section>`;
    }
    const avg = weekAvgBW(mondayOf(d));
    h += `<section class="card"><div class="field"><div><div class="sec-t" style="margin:0">Morning weight</div>
      <div class="small muted">After the toilet, before eating${avg ? ` \xB7 week avg <b class="num">${avg.toFixed(1)}</b> kg` : ""}</div></div>
      <div style="display:flex;align-items:center"><input class="in" id="bw" data-f="bw" inputmode="decimal" placeholder="${(() => {
        const pv = bwSeries()
          .filter((x) => x.date < d)
          .pop();
        return pv ? kg(pv.v) : "kg";
      })()}" value="${doc && doc.bw != null ? kg(doc.bw) : ""}" aria-label="Body weight in kg"><span class="unit">kg</span></div></div></section>`;
    h += `<div id="finwrap">${finBtn(d)}</div>`;
    if (MQ.matches && motionPref() === "system") {
      h =
        '<section class="card motion-note" style="--c:var(--pull)"><p class="small">Your iPhone has <b>Reduce Motion</b> on, so the exercise animations and effects are paused.</p><button class="btn" data-act="motion" data-v="on" style="width:auto;padding:0 16px;height:42px;font-size:14px">Turn on</button></section>' +
        h;
    }
    return h;
  }
  /* ================= focus mode =================
     Today with only what you need to lift: before (names + how you feel), one set at a time with big numbers, the rest
     timer with one question, and the end. It draws the same workout as the normal screen (same log, timer, coach), so
     you can switch at any moment. Settings: ui.focus. It covers today's workout; other days keep the normal screen. */
  const FX_IC = {
    focus:
      '<svg class="i" viewBox="0 0 24 24"><path d="M4 8.5V6a2 2 0 0 1 2-2h2.5M15.5 4H18a2 2 0 0 1 2 2v2.5M20 15.5V18a2 2 0 0 1-2 2h-2.5M8.5 20H6a2 2 0 0 1-2-2v-2.5"/><circle cx="12" cy="12" r="2.6"/></svg>',
    minus: '<svg class="i" viewBox="0 0 24 24"><path d="M6 12h12"/></svg>',
    plus: '<svg class="i" viewBox="0 0 24 24"><path d="M12 6v12M6 12h12"/></svg>',
  };

  const focusOn = () => !!SET().ui.focus && S.tab === "today" && !S.edit && S.sel === wkDay();

  // which of the screens to draw
  function fxMode(d) {
    if (wkOf(d).rest || !plan(d).length) return "off";
    if (isDone(d)) return S.fxEnd === d ? "end" : "before";
    if (!liveNow(d)) return "before";
    // once the timer is done the next set comes up by itself, with the extra rest in small
    if ((T && !T.over && T.hx && T.hx.d === d) || S.fxR) return "rest";
    return fxWarm(d, fxNext(d)) ? "warm" : "set";
  }

  const fxOpen = (d, it) => !it.skip && okSetsOf(dayDoc(d), it.k).length < setsFor(d, it.ex, it.k);

  // the exercise to do now: the one you tapped, else the first open one (or its superset partner when it's behind)
  function fxNext(d) {
    const p = plan(d);
    const pick = S.fxK && p.find((it) => it.k === S.fxK && fxOpen(d, it));
    // a name you just tapped wins until its next set
    if (pick && S.fxTap) return pick;
    const cur = pick || p.find((it) => fxOpen(d, it)) || null;
    if (!cur || !cur.ex.ss) return cur;
    const mate = p.find((x) => x.i === cur.ex.ss - 1 && !x.skip);
    const n = (it) => okSetsOf(dayDoc(d), it.k).length;
    return mate && ssOnX(cur.ex, mate.ex) && fxOpen(d, mate) && n(mate) < n(cur) ? mate : cur;
  }

  const fxName = (it) => escH(it.ex.n.split(" (")[0]);

  // the warm-up still to do before the first set of an exercise (null once it's done, skipped, or a set is ticked)
  function fxWarm(d, it) {
    const doc = dayDoc(d);
    if (!it || okSetsOf(doc, it.k).length || (doc && doc.wu && doc.wu[it.k]) || S.fxWs === d + it.k) return null;
    return wuText(d, it, (plan(d).find((x) => !x.skip && !x.ex.chk) || it).k === it.k);
  }

  // the warm-up steps you ticked, kept if the phone reloads the app in the meantime: "day+exercise|0,2"
  function fxWsteps(d, it) {
    const [k, v] = String(lsGet("aub.fxwu") || "").split("|");
    return k === d + it.k && v ? v.split(",") : [];
  }

  // the extra rest you're taking, counting up on the page of the next set ("" = none)
  const fxExtra = (d) =>
    T && T.over && T.hx && T.hx.d === d ? `<p class="fx-xr">Extra rest <b class="num" id="fx-xt">${extraTxt()}</b></p>` : "";

  function fxWarmUp(d) {
    const it = fxNext(d);
    const w = fxWarm(d, it);
    const on = fxWsteps(d, it);
    const rows = w.list.map((x, i) => {
      const ok = on.includes(String(i));
      return `<li><button data-act="fxwstep" data-v="${i}" aria-pressed="${ok}"${/^<b/.test(x) ? ' class="big"' : ""}><i>${IC.check}</i><span>${x}</span></button></li>`;
    });
    return `${fxHead(d, true)}<div class="fx-mid"><div class="fx-top"><h1 class="fx-ex">${fxName(it)}</h1><p class="fx-wh">${IC.flame || ""}<b>Warm up first</b></p>${fxExtra(d)}</div>
      <div class="fx-warm">${rows.length ? `<ul>${rows.join("")}</ul>` : ""}<p>${w.t}</p></div>
      <div class="fx-wf"><button class="fx-go" data-act="wu" data-v="${it.k}">${IC.check}Warm-up done</button><button class="linkb" data-act="fxwskip" data-v="${it.k}">Skip it</button></div></div>`;
  }

  const fxLeft = (n) => (n > 0 ? `<b class="num">${n}</b> set${n === 1 ? "" : "s"} left` : "All sets done");

  // one little box per set: ticked, the one to do now, still to come
  function fxBoxes(ok, n) {
    const b = Array.from({ length: n }, (_, i) => `<i class="${i < ok ? "on" : i === ok ? "nx" : ""}">${i < ok ? IC.check : ""}</i>`);
    return `<span class="fx-bx" role="img" aria-label="${ok} of ${n} sets done">${b.join("")}</span>`;
  }

  // your level, with the same badge, bar and frame as in the top bar
  function fxLevel() {
    const v = levelNow();
    const e = cosmPick(FRAMES, SET().frame);
    return `<button class="lvl-btn${e && e !== "none" ? " fr-" + e : ""}" data-act="lvl" style="--t:${v.col}" aria-label="Level ${v.L}, ${v.name}. ${v.need - v.into} points to the next level">${lvlBadge(v, 40)}<i class="lvl-pb"><i style="width:${((v.into / v.need) * 100).toFixed(1)}%"></i></i></button>`;
  }

  function fxHead(d, live) {
    const c = counts(d);
    const left = live
      ? `<div class="fx-clk"><b class="num" id="fx-clock">${fmtDur(sessionMs(dayDoc(d)) || 0)}</b><span id="fx-n">${fxLeft(c.tot - c.ok)}</span></div>`
      : `<div class="fx-clk"><b>${fShort(d)}</b></div>`;
    const more =
      live && !isDone(d)
        ? `<button class="fx-b" data-act="fxmenu" aria-label="More: undo, swap, skip, finish">${IC_MORE}</button>`
        : "";
    return `<header class="fx-h">${left}<div class="fx-hb">${fxLevel()}${more}<button class="fx-b on" data-act="focus" aria-pressed="true" aria-label="Turn focus mode off">${FX_IC.focus}</button></div></header>${live ? `<div class="fx-bar"><i style="width:${c.tot ? ((c.ok / c.tot) * 100).toFixed(1) : 0}%"></i></div>` : ""}`;
  }

  function fxNames(d, cur) {
    const p = plan(d).filter((it) => !it.skip);
    const doc = dayDoc(d);
    const rows = p.map((it) => {
      const done = !fxOpen(d, it);
      const f = done ? feelEx(doc, it.k) : 0;
      const on = cur && it.k === cur.k;
      const ok = okSetsOf(doc, it.k).length;
      const n = setsFor(d, it.ex, it.k);
      const tag = done
        ? f === 1 || f === 3
          ? `<em class="${f === 1 ? "fe-w" : "fe-s"}">${FEEL[f]}</em>`
          : ""
        : n > 5
          ? `<em class="num">${ok}/${n}</em>`
          : fxBoxes(ok, n);
      return `<li><button class="${on ? "on" : ""}${done ? " done" : ""}" data-act="fxpick" data-v="${it.k}"${on ? ' aria-current="true"' : ""}${done ? " disabled" : ""}><i>${done ? IC.check : ""}</i><span>${fxName(it)}</span>${tag}</button></li>`;
    });
    return `<ul class="fx-names" style="--n:${rows.length}">${rows.join("")}</ul>`;
  }

  const fxStar = () =>
    `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${(COACH_IC && COACH_IC.star) || ""}</svg>`;

  function fxBefore(d) {
    const wk = wkOf(d);
    const done = isDone(d);
    const coach = SET().coach !== "off" && !wk.light;
    const c = counts(d);
    const m = sessionMin(dayDoc(d));
    const foot = done
      ? `<div class="fx-say"><span>${c.ok} sets${m != null ? ` in ${m} min` : ""}</span></div>${coach ? feelEnd(d) : ""}<div class="fx-two"><button class="fx-g" data-act="fxsum">Summary</button><button class="fx-g" data-act="fin">Reopen</button></div>`
      : `${coach ? feelEasy(d) : ""}${
          coach
            ? `<p class="fx-q">How do you feel today?</p><div class="feel-b">${feelBtns("feelday", "", (dayDoc(d) || {}).feel || 0)}</div><div class="fx-say">${fxStar()}<span>${feelLine(d)}</span></div>`
            : ""
        }<button class="fx-go start" data-act="stwstart">${SW_PLAY}Start workout</button>`;
    return `${fxHead(d, false)}<h1 class="fx-t">${escH(wk.name)}</h1>${fxNames(d, done ? null : fxNext(d))}<div class="fx-foot">${foot}</div>`;
  }

  // one big number with − and +: it's a normal input, so you can also tap it and type
  function fxStat(d, it, j, f, goal, st) {
    const ex = it.ex;
    const w = f === "w";
    const val = st[f] != null ? kg(st[f]) : "";
    const ph = num(goal[f]) != null ? kg(num(goal[f])) : w ? "–" : goal[f].replace("+", "");
    const was = goal.ls ? goal.ls[f] : null;
    const unit = w ? (ex.bw ? "kg added" : "kg") : "reps" + (ex.per ? " " + ex.per : "");
    const name = w ? "weight" : "reps";
    return `<div class="fx-st"><button class="fx-r" data-act="fxstep" data-n="${f}" data-v="-1" aria-label="Less ${name}">${FX_IC.minus}</button>
      <div class="fx-c"><label class="fx-num"><input data-f="${f}" inputmode="${w ? "decimal" : "numeric"}" placeholder="${ph}" value="${val}"${was != null ? ` data-was="${was}"` : ""} aria-label="Set ${j + 1} ${name}" autocomplete="off"><i class="fx-bd" hidden></i></label><span>${unit}</span><small>${was != null ? `last time <b class="num">${ex.bw && w && !was ? "0" : kg(was)}</b>` : "&nbsp;"}</small></div>
      <button class="fx-r" data-act="fxstep" data-n="${f}" data-v="1" aria-label="More ${name}">${FX_IC.plus}</button></div>`;
  }

  // one quiet line under the name: how the day is going, or what the coach left out
  function fxLine(d, it) {
    const doc = dayDoc(d);
    const ex = it.ex;
    if (SET().coach !== "off" && !wkOf(d).light) {
      const f = feelNow(d, it.k);
      if (f === 1) return `<b class="fe-w">Weak day</b> · won't count for next time`;
      if (f === 3) return `<b class="fe-s">Strong day</b> · time to push`;
    }
    if (doc && doc.plw && doc.plw[it.k] != null) return "Reset day: lighter, then build back up";
    if (phase(d).key === "deload" && !ex.chk) return `${phase(d).label}: easy on purpose, stop early`;
    if (ex.injL) return `Go light for your ${escH(String(ex.injL).toLowerCase())}, stop if it hurts`;
    const sk = ex.chk ? null : feelSkipped(ex.id, d);
    if (sk) return `<b class="fe-w">${fDM(sk)}</b> was a weak day, so it's skipped`;
    const nt = notes()[ex.id];
    if (nt) return escH(nt);
    const P0 = !ex.chk && CZ_opt(d, it) ? CZ_plan(d, it) : null;
    if (P0 && P0.lv) {
      if (P0.df <= -0.02) return "Not your best day so far · set a bit lower";
      if (P0.back) return "Back to your usual weight";
      if (P0.sh.r <= -0.4 && P0.sh.s) return `${P0.sh.s} · a bit less today`;
    }
    if (!ex.chk && !lastBefore(ex.id, d) && !okSetsOf(doc, it.k).some((q) => q.w > 0)) {
      const P = CZ_opt(d, it) ? CZ_plan(d, it) : null;
      if (P && P.est) return `First time: a guess from your ${escH(P.est.from[0])}`;
    }
    if (!ex.chk && !lastBefore(ex.id, d) && !okSetsOf(doc, it.k).some((q) => q.w > 0)) return `First time: find a weight for ${escH(ex.r)} reps`;
    return "";
  }

  function fxSet(d) {
    const it = fxNext(d);
    if (!it) {
      return `${fxHead(d, true)}<div class="fx-mid"><h1 class="fx-t">All sets done</h1></div><button class="fx-go" data-act="fin">${IC.check}Finish workout</button>`;
    }
    const ex = it.ex;
    const k = it.k;
    const n = setsFor(d, ex, k);
    const arr = ((dayDoc(d) || {}).ex || {})[k] || [];
    let j = 0;
    while (arr[j] && arr[j].ok) j++;
    const st = arr[j] || {};
    const nx = !ex.chk && j ? setGoal(d, it, j).nx : null;
    const line =
      nx && nx.c && SET().coach !== "off"
        ? `<b class="${nx.c < 0 ? "fe-w" : "fe-s"}">${nx.c < 0 ? "Lighter" : "Heavier"} now</b> · last set: ${nx.q.r} rep${nx.q.r === 1 ? "" : "s"}`
        : fxLine(d, it);
    const top = `<div class="fx-top"><h1 class="fx-ex">${fxName(it)}</h1>${fxBoxes(j, n)}${fxExtra(d)}${line ? `<p>${line}</p>` : ""}</div>`;
    let mid;
    let btn = `<button class="fx-go chk" data-act="chk">${IC.check}Done</button>`;
    if (holdOf(ex)) {
      mid = `<div class="ex fx-hold" data-card="${k}"><div class="sets">${holdRow(d, ex, k, j, st, holdTarget(d, ex), 0, n)}</div></div>`;
      btn = "";
    } else if (ex.chk) {
      mid = `<div class="fx-c only"><b class="fx-num">${escH(ex.r)}</b><span>${escH(ex.per || "reps")}</span></div>`;
    } else {
      const g = setGoal(d, it, j);
      let drop = "";
      if (dropOn(d, ex, k)) {
        const q = dropGoal(d, it, j, st.w);
        drop = `<div class="fx-drop"><span>then drop to</span><input data-f="dw" inputmode="decimal" placeholder="${q.w != null ? kg(q.w) : "kg"}" value="${st.dw != null ? kg(st.dw) : ""}" aria-label="Drop weight in kg"><span>kg ×</span><input data-f="dr" inputmode="numeric" placeholder="${q.r != null ? q.r : "max"}" value="${st.dr != null ? st.dr : ""}" aria-label="Drop reps"></div>`;
      }
      mid = `<div class="fx-sts">${fxStat(d, it, j, "w", g, st)}${fxStat(d, it, j, "r", g, st)}${drop}</div>`;
    }
    return `${fxHead(d, true)}<div class="fxs fx-mid" data-ex="${k}" data-i="${j}"><i class="sn" hidden></i>${top}${mid}${btn}</div>`;
  }

  // what's next, for the corner of the rest panel
  function fxThen(d, it) {
    if (!it) return "Last one";
    const j = okSetsOf(dayDoc(d), it.k).length;
    if (!j && !(T && T.hx && T.hx.wu)) return `Then: ${fxName(it)}`;
    const set = `<b>Set ${j + 1} of ${setsFor(d, it.ex, it.k)}</b> · `;
    if (it.ex.chk) return set + escH(it.ex.r);
    const g = setGoal(d, it, j);
    const w = num(g.w);
    return `${set}<span class="num">${w ? `${it.ex.bw ? "+" : ""}${kg(w)} kg × ` : ""}${g.r.replace("+", "")}</span>`;
  }

  function fxRest(d) {
    const it = fxNext(d);
    const l = (T && T.hx && T.hx.s) || (S.lastTick && S.lastTick.d === d ? [S.lastTick.k, S.lastTick.i] : null);
    const fixed = T && T.hx && T.hx.fixed;
    const warmed = T && T.hx && T.hx.wu;
    const w = fixed || warmed ? null : fxWarm(d, it);
    const wl = w && w.list.length ? `<p class="fx-wl">${IC.flame || ""}<span>Warm up: ${w.list.join(" · ")}</span></p>` : "";
    const A = l && !fixed && !warmed && SET().coach !== "off" && !wkOf(d).light ? feelAsk(d, l[0], l[1]) : null;
    const R = fxRestTxt();
    return `${fxHead(d, true)}${fxNames(d, it)}<section class="fx-panel"><div class="fx-ph"><b id="fx-rl">${R.l}</b><span>${fixed ? `Now: ${it ? fxName(it) : ""}` : fxThen(d, it)}</span></div>${wl}
      <div class="fx-time num" id="fx-time">${R.t}</div>
      ${A ? `<div class="fx-ask"><p class="fx-q">${escH(A.q)}</p><div class="feel-b">${feelBtns("feelset", l[0] + "|" + l[1], A.v)}</div></div>` : ""}
      <div class="fx-two"><button class="fx-g" data-act="t15" id="fx-15"${T ? "" : " disabled"}>+15 s</button><button class="fx-g" data-act="fxskip" id="fx-skip">${R.b}</button></div></section>`;
  }

  function fxRestTxt() {
    if (!T) {
      const s = S.fxR ? Math.max(0, Math.floor((Date.now() - S.fxR) / 1e3)) : 0;
      return { l: "Rest", t: `${Math.floor(s / 60)}:${pad(s % 60)}`, b: "Go" };
    }
    const s = Math.ceil(Math.max(0, T.end - Date.now()) / 1e3);
    const fixed = T.hx && T.hx.fixed;
    return {
      l: fixed ? "Switch" : "Rest",
      t: `${Math.floor(s / 60)}:${pad(s % 60)}`,
      b: fixed ? "Go" : "Skip",
    };
  }

  function fxEndView(d) {
    const c = counts(d);
    const m = sessionMin(dayDoc(d));
    const wk = wkOf(d);
    const ask =
      SET().coach === "off" || wk.light
        ? ""
        : `<div><p class="fx-q">How did you feel in the end?</p>${feelEnd(d)}</div>`;
    return `${fxHead(d, true)}<div class="fx-mid"><div class="fx-done"><b>Done</b><span>${escH(wk.name)}, ${c.ok} sets${m != null ? ` in ${m} min` : ""}</span></div>${ask}<button class="fx-go start" data-act="fxsave">Save</button></div>`;
  }

  function vFocus() {
    const d = S.sel;
    const mode = fxMode(d);
    const wk = wkOf(d);
    S.liveK = d + "|" + liveNow(d);
    const was = S.fxM;
    S.fxM = mode;
    if (mode !== "rest") S.fxR = null;
    const body =
      mode === "off"
        ? `${fxHead(d, false)}<h1 class="fx-t">${wk.rest ? "Rest day" : escH(wk.name)}</h1><p class="fx-off">${wk.rest ? escH(bannerMeta(d)) : "No exercises yet. Turn focus mode off to add some."}</p>`
        : { before: fxBefore, warm: fxWarmUp, set: fxSet, rest: fxRest, end: fxEndView }[mode](d);
    return `<section class="fxv m-${mode}${was && was !== mode ? " fx-new" : ""}" style="--c:${wk.rest ? "var(--core)" : TYPES[wk.type]}">${body}</section>`;
  }

  function fxDraw() {
    render(false);
  }
  // after something that may have changed the screen to show (the rest ended, the workout finished…)
  function fxSync() {
    if (!focusOn()) return;
    const m = fxMode(S.sel);
    const extra = (m === "set" || m === "warm") && fxExtra(S.sel) && !$("#fx-xt");
    if (S.fxM !== m || extra) fxDraw();
  }

  // the page around it: no top bar, no tab bar while you lift
  function fxPage() {
    const on = focusOn();
    const H = document.documentElement.classList;
    H.toggle("fx", on);
    H.toggle("fx-live", on && ["warm", "set", "rest", "end"].includes(S.fxM));
    const b = $("#fxbtn");
    if (b) b.hidden = !(S.tab === "today" && S.sel === wkDay());
    if (!on) return;
    view.querySelectorAll(".fx-num input").forEach(fxPaint);
    // a long list opens on the exercise you're at
    const l = view.querySelector(".fx-names");
    const cur = l && l.querySelector(".on");
    if (cur && l.scrollHeight > l.clientHeight) {
      l.scrollTop += cur.getBoundingClientRect().top - l.getBoundingClientRect().top - (l.clientHeight - cur.offsetHeight) / 2;
    }
  }

  // the screen always fits the phone, so it never moves under your finger; only a long list scrolls, inside itself
  document.addEventListener(
    "touchmove",
    (e) => {
      const v = e.target.closest && e.target.closest(".fxv");
      if (!v || !e.cancelable) return;
      for (let n = e.target; n !== v; n = n.parentElement)
        if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return;
      e.preventDefault();
    },
    { passive: false },
  );

  // the size of a big number, and the little badge that says how far it is from last time
  function fxPaint(inp) {
    const txt = inp.value || inp.placeholder;
    const row = inp.closest(".fxs");
    inp.style.width = `${Math.max(1, txt.replace(/[.,]/g, "").length) + (/[.,]/.test(txt) ? 0.55 : 0) + 0.25}ch`;
    const lab = inp.closest(".fx-num");
    lab.classList.toggle("long", txt.length > 3);
    const bd = lab.querySelector(".fx-bd");
    const w = row.querySelector('[data-f="w"]');
    const v = num(txt),
      was = num(inp.dataset.was);
    // reps are only comparable at the same weight
    const same = inp === w || num(w.value || w.placeholder) === num(w.dataset.was);
    const df = v != null && was != null && same ? v - was : 0;
    bd.hidden = Math.abs(df) < 0.01;
    bd.textContent = (df > 0 ? "+" : "−") + kg(Math.abs(df));
    bd.className = "fx-bd num" + (df < 0 ? " dn" : "");
  }
  view.addEventListener("input", (e) => {
    if (e.target.closest(".fx-num")) {
      e.target
        .closest(".fxs")
        .querySelectorAll(".fx-num input")
        .forEach(fxPaint);
    }
  });

  // the clock and the rest time, without redrawing the page
  function fxTick() {
    const c = $("#fx-clock");
    if (c) c.textContent = fmtDur(sessionMs(dayDoc(S.sel)) || 0);
    const x = $("#fx-xt");
    if (x) {
      if (T && T.over) x.textContent = extraTxt();
      else x.closest(".fx-xr").remove();
    }
    const t = $("#fx-time");
    if (!t) return;
    const R = fxRestTxt();
    if (t.textContent !== R.t) t.textContent = R.t;
    $("#fx-rl").textContent = R.l;
    $("#fx-skip").textContent = R.b;
    $("#fx-15").disabled = !T;
  }

  function fxToggle() {
    const on = !SET().ui.focus;
    setPath("ui.focus", on);
    S.fxK = null;
    S.fxM = null;
    if (on) {
      S.sel = wkDay();
      S.edit = false;
    }
    scrollTo(0, 0);
    render(!on);
    scrollTo(0, 0);
    syncStw();
  }

  function fxMenu() {
    const d = S.sel;
    const it = fxNext(d);
    const doc = dayDoc(d);
    const e = $("#sheet");
    const B = (m, t) => `<button class="fx-g" data-act="fxm" data-v="${m}">${t}</button>`;
    // back to the warm-up, as long as set 1 isn't done
    const wu = it && S.fxM === "set" && !okSetsOf(doc, it.k).length && wuText(d, it, true);
    const any = Object.keys((doc && doc.ex) || {}).some((k) => okSetsOf(doc, k).length);
    const st = stwState(doc);
    // the question of the last set, when the rest ended before you answered it
    const l = S.lastTick && S.lastTick.d === d && S.fxM !== "rest" && SET().coach !== "off" && !wkOf(d).light ? S.lastTick : null;
    const q = l && ((doc.ex || {})[l.k] || [])[l.i];
    const A = q && q.ok && !(q.h && !q.ha) ? feelAsk(d, l.k, l.i) : null;
    const ask = A
      ? `<div class="fx-ask"><p class="fx-q">${escH(A.q)}</p><div class="feel-b">${feelBtns("feelset", l.k + "|" + l.i, A.v)}</div></div>`
      : "";
    e.classList.remove("full");
    e.style.setProperty("--c", TYPES[wkOf(d).type]);
    e.innerHTML = `<div class="grab"></div><div class="fx-menu">${ask}${it ? `<h2 class="sec-t">${fxName(it)}</h2>` : ""}<div class="fx-mg">${wu ? B("warm", "Show the warm-up") : ""}${it ? B("demo", "How to do it") + B("swap", "Swap") + B("later", "Do it later") + B("skip", "Skip it") : ""}${any ? B("undo", "Undo last set") : ""}${it ? B("xset", "Add a set") : ""}${B(st === "run" ? "pause" : "go", st === "run" ? "Pause" : "Resume")}${B("fin", "Finish workout")}</div><button class="linkb" data-act="close">Close</button></div>`;
    showSheet();
  }

  // untick the last set you did, with its numbers still there to correct
  function fxUndo() {
    const d = S.sel;
    const doc = ensureDay(d);
    let l = S.lastTick && S.lastTick.d === d ? [S.lastTick.k, S.lastTick.i] : T && T.hx && T.hx.s;
    if (!l) {
      const it = plan(d)
        .filter((x) => okSetsOf(doc, x.k).length)
        .pop();
      l = it && [it.k, okSetsOf(doc, it.k).length - 1];
    }
    const q = l && (doc.ex[l[0]] || [])[l[1]];
    if (!q) return;
    q.ok = false;
    for (const f of ["pr", "dk", "h", "ha", "tg", "df", "pf", "t", "t2"]) delete q[f];
    S.lastTick = null;
    S.fxR = null;
    S.fxK = l[0];
    feelFresh(d);
    endTimer();
    touch("d" + d);
    fxDraw();
    toast("Set undone. Change it, then tap Done");
  }

  function fxAct(a, b) {
    const d = S.sel;
    if (a === "fxmenu") return fxMenu();
    if (a === "fxpick") {
      S.fxK = b.dataset.v;
      S.fxTap = true;
      return fxDraw();
    }
    if (a === "fxskip") {
      S.fxR = null;
      endTimer();
      return fxDraw();
    }
    if (a === "fxwskip") {
      S.fxWs = d + b.dataset.v;
      return fxDraw();
    }
    if (a === "fxwstep") {
      const it = fxNext(d);
      const on = fxWsteps(d, it);
      const i = b.dataset.v;
      lsSet("aub.fxwu", `${d + it.k}|${on.includes(i) ? on.filter((x) => x !== i) : [...on, i]}`);
      SND.tick();
      return fxDraw();
    }
    if (a === "fxsave") {
      S.fxEnd = null;
      toast(feelDay(dayDoc(d)) === 1 ? "Saved. Rest well" : "Saved");
      return fxDraw();
    }
    if (a === "fxsum") return summary(d);
    if (a === "fxstep") {
      const inp = b.closest(".fxs").querySelector(`input[data-f="${b.dataset.n}"]`);
      const it = fxNext(d);
      const cur = num(inp.value || inp.placeholder) ?? 0;
      const w = b.dataset.n === "w";
      const v = Math.max(w ? 0 : 1, cur + +b.dataset.v * (w ? CZ_step(it.ex) : 1));
      inp.value = kg(v);
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      return;
    }
    if (a !== "fxm") return;
    const m = b.dataset.v;
    const it = fxNext(d);
    if (m === "demo") return openDemo(wkKey(d), it.i);
    if (m === "swap") {
      S.swapEdit = d + ":" + it.i;
      S.swpSt = null;
      const base = wkOf(d).ex[it.i];
      SWP_prep(d, base, it.ex);
      return SWP_sheet();
    }
    closeSheet();
    S.fxK = null;
    if (m === "warm") {
      const doc = ensureDay(d);
      if (doc.wu) delete doc.wu[it.k];
      S.fxWs = null;
      S.fxK = it.k;
      touch("d" + d);
      return fxDraw();
    }
    if (m === "undo") return fxUndo();
    if (m === "later") return doLater(it.i);
    if (m === "skip") {
      endTimer();
      return setSkip(it.i, true);
    }
    if (m === "xset") {
      const doc = ensureDay(d);
      doc.xs = { ...(doc.xs || {}), [it.k]: ((doc.xs || {})[it.k] || 0) + 1 };
      S.fxK = it.k;
      touch("d" + d);
      fxDraw();
      return toast("One more set added");
    }
    if (m === "pause" || m === "go") {
      stwAct(m === "pause" ? "stwpause" : "stwgo");
      return toast(m === "pause" ? "Paused. Your next set starts it again" : "Clock running");
    }
    if (m === "fin") return toggleFinish();
  }

  /* session rating: energy + pump from 1 to 5 and a short note, on finished lifting days */
  const escH = (v) =>
    String(v == null ? "" : v).replace(
      /[&<>"]/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
    );
  const RATE = {
    e: ["Energy", ["Drained", "Low", "OK", "Good", "Great"]],
    p: ["Pump", ["None", "Light", "OK", "Good", "Huge"]],
  };
  const rateOf = (d) => {
    const x = dayDoc(d);
    return (x && x.rate) || {};
  };
  const rateWord = (k, v) => (v ? RATE[k][1][v - 1] : "Tap 1 to 5");
  function rateRows(d) {
    const r = rateOf(d);
    const f =
      SET().coach === "off"
        ? ""
        : `<div class="rate-f"><b>How did you feel in the end?</b>${feelEnd(d)}</div>`;
    return f + ["e", "p"]
      .map(
        (
          k,
        ) => `<div class="rate-r"><div class="rate-l"><b>${RATE[k][0]}</b><span data-rw="${k}" data-d="${d}">${rateWord(k, r[k])}</span></div>
    <div class="qual" role="group" aria-label="${RATE[k][0]} 1 to 5">${[1, 2, 3, 4, 5].map((v) => `<button data-act="rate" data-k="${k}" data-v="${v}" data-d="${d}" aria-pressed="${r[k] === v}">${v}</button>`).join("")}</div></div>`,
      )
      .join("");
  }
  function rateCard(d) {
    const wk = wkOf(d);
    if (wk.light || !isDone(d)) return "";
    return `<section class="card rate" style="--c:${TYPES[wk.type]};margin-bottom:12px"><h2 class="sec-t">How did it go?</h2>${rateRows(d)}
    <input class="rate-note" data-rnote="${d}" maxlength="140" placeholder="Note (optional): slept badly, gym packed…" value="${escH(rateOf(d).note)}" aria-label="Note about this session"></section>`;
  }
  function setRate(b) {
    const d = b.dataset.d,
      k = b.dataset.k,
      v = +b.dataset.v,
      doc = ensureDay(d),
      r = { ...(doc.rate || {}) };
    if (r[k] === v) delete r[k];
    else r[k] = v;
    doc.rate = r;
    touch("d" + d);
    // update every copy on screen (finish sheet and Today card) in place
    document
      .querySelectorAll(`[data-act="rate"][data-d="${d}"][data-k="${k}"]`)
      .forEach((x) => x.setAttribute("aria-pressed", String(r[k] === +x.dataset.v)));
    document
      .querySelectorAll(`[data-rw="${k}"][data-d="${d}"]`)
      .forEach((x) => (x.textContent = rateWord(k, r[k])));
  }
  document.addEventListener("input", (e) => {
    const el = e.target;
    if (el.dataset && el.dataset.fl) {
      const ed = el.closest(".fl-ed");
      if (!ed) return;
      const t = today(),
        f = foodLogOf(t),
        i = f.log.findIndex((x) => x.id === ed.dataset.fe);
      if (i < 0) return;
      if (el.dataset.fl === "t" && !el.value) return; // half-cleared time field
      f.log[i] = { ...f.log[i], [el.dataset.fl]: el.dataset.fl === "n" ? el.value.trim() : el.value };
      touch("d" + t);
      return;
    }
    if (!el.dataset || !el.dataset.rnote) return;
    const d = el.dataset.rnote,
      doc = ensureDay(d),
      r = { ...(doc.rate || {}) },
      v = el.value.trim();
    if (v) r.note = v;
    else delete r.note;
    doc.rate = r;
    touch("d" + d);
  });
  /* ---------- Home: the essentials on one screen ---------- */
  const eatenToday = () => ({ p: dayProtein(dayDoc(today())) });
  function vHome() {
    const t = today(),
      wk = wkOf(t),
      ph = phase(t),
      doc = dayDoc(t),
      c = counts(t),
      col = TYPES[wk.type],
      done = isDone(t),
      hr = new Date().getHours();
    setHeader(
      hr < 5 ? "Good night" : hr < 12 ? "Good morning" : hr < 18 ? "Good afternoon" : "Good evening",
      fShort(t),
    );
    const tap = (tab, extra = "") => (TABS.includes(tab) ? `data-act="gotab" data-v="${tab}" ${extra}` : "");
    const T2 = (tab, col, inner) =>
      TABS.includes(tab)
        ? `<button class="tile tap" ${tap(tab)} style="--c:${col}">${inner}</button>`
        : `<div class="tile" style="--c:${col}">${inner}</div>`;
    let h = IN_SAFARI
      ? `<section class="card ds-safari small"><b>This is Safari, not your app.</b> Data here is separate from the app on your home screen. Open the app from your home screen to see your workouts.</section>`
      : "";
    h += `<section class="banner" style="--c:${col}"><div class="bt">
      <div class="lbl">${ph.w >= 1 ? "Week " + ph.w + " · " + (wk.rest ? "Rest" : wk.light ? "Optional" : ph.label.split(" · ")[0]) : "Before week 1"}</div>
      <h2>${wk.name}</h2><div class="focus">${wk.focus}</div>
      <div class="meta">${bannerMeta(t)}</div></div>${wk.rest ? restRing() : ring(c.ok, c.tot)}
      ${!wk.rest && !wk.ex.length ? `<button class="btn home-btn" data-act="peday" data-k="${wkKey(today())}">Add exercises to this day</button>` : wk.rest ? "" : TABS.includes("today") ? `<button class="btn home-btn ${done ? "ghost" : ""}" ${!done && !c.ok && !(doc && doc.start) ? `data-act="startwk"` : tap("today")}>${done ? `<span class="done-note">${IC.ok} ${wk.light ? "Session" : "Workout"} complete</span>` : c.ok >= c.tot ? "All sets done · finish the workout" : c.ok ? `Continue · ${c.ok} of ${c.tot} sets done` : doc && doc.start ? "Continue workout" : `${SW_PLAY}${wk.light ? "Start the core session" : "Start workout"}`}</button>` : ""}</section>`;
    h += sickNow() && !done ? sickCard() : coachCard();
    // protein + sleep
    const PT = nutT().prot,
      e = eatenToday(),
      left = Math.max(0, PT - e.p),
      sl = sleepH(doc && doc.sleep);
    h += `<div class="tiles">${T2(
      "food",
      "var(--pull)",
      `<span class="lbl">Protein</span><b class="num">${left ? `<span data-count="${left}">${left}</span><small>g to go</small>` : "Done"}</b>
      <div class="meter"><i style="width:${Math.min(100, (e.p / PT) * 100)}%"></i></div><span class="muted">about ${e.p} of ${PT} g eaten</span>`,
    )}
    ${T2(
      "sleep",
      "var(--core)",
      `<span class="lbl">Last night</span><b class="num">${sl != null ? fH(sl) : "–"}</b>
      <div class="meter"><i style="width:${sl != null ? Math.min(100, (sl / SLEEP_T) * 100) : 0}%"></i></div><span class="muted">${sl == null ? "Tap to log it" : sl >= SLEEP_T ? "On target" : fH(SLEEP_T - sl) + " short of " + SLEEP_L}</span>`,
    )}</div>`;
    // streak + morning weight
    const st = streaks(),
      wake = (S.docs.settings && S.docs.settings.wake) || "05:30",
      wd = (doc && doc.wind) || {},
      wn = WIND.filter(([k]) => wd[k]).length;
    const bwAvg = weekAvgBW(mondayOf(t));
    h += `<div class="tiles">${T2(
      "progress",
      flameOf(st.cur).col,
      `<span class="lbl">Streak</span><b class="num st-n"><span data-count="${st.cur}">${st.cur}</span><small>${st.cur === 1 ? "day" : "days"}</small>${st.cur ? `<span class="st-fl fs${flameOf(st.cur).st}${st.paused ? " pz" : ""}" style="--fl:${flameOf(st.cur).col}">${IC.flame}</span>` : ""}</b><span class="muted">${st.paused ? `<span class="sk-l">${SICK_SVG}${sickNow() ? "Paused while you're sick" : "Paused today"}</span>` : st.cur ? `Best ${st.best}` : done ? "" : "Finish today to start one"}${
        st.freezeOn && !st.paused
          ? `<span class="fz-l"><svg class="i" viewBox="0 0 24 24">${IC_SNOW}</svg>${
              st.freezeLeft
                ? "1 freeze left"
                : "Freeze used " +
                  fmt(
                    st.frozen.find((x) => mondayOf(x) === mondayOf(t)),
                    { weekday: "short" },
                  )
            }</span>`
          : ""
      }</span>`,
    )}
    ${`<button class="tile tap" data-act="bwq" style="--c:var(--legs)">` + `<span class="lbl">Morning weight</span><b class="num">${doc && doc.bw != null ? `${kg(doc.bw)}<small>kg</small>` : "–"}</b><span class="muted">${doc && doc.bw != null ? (bwAvg != null ? `Week average ${bwAvg.toFixed(1)} kg` : "Logged today") : "Tap to log it"}</span></button>`}</div>`;
    const TB = TABS.includes("sleep");
    h += `<${TB ? "button" : "div"} class="card tonight" ${tap("sleep")} style="--c:var(--core)"><span class="tn-i"><svg class="i" viewBox="0 0 24 24">${TAB_DEF.sleep[1]}</svg></span>
    <span class="tn-t"><b>Lights out by ${bedFor(wake)}</b><span class="small muted">for ${SLEEP_L} before your ${wake} alarm</span></span><span class="pill">${wn}/${WIND.length} wind-down</span></${TB ? "button" : "div"}>`;
    h +=
      !BOOTED && document.getElementById("boot")
        ? `<section class="card mr-card mr-later" id="mr-later" style="min-height:1100px"></section>`
        : musclesCard(); // filled once the app has opened
    setTimeout(() => {
      if (S.tab !== "home" || $("#sheet").classList.contains("show")) return;
      const up = checkLevel(),
        pw = checkPerfect();
      if (up) lvlFX(up);
      else if (pw) {
        toast(`Perfect week: ${weekPlanN()} of ${weekPlanN()}`);
        if (SET().ui.confetti) confetti();
      }
    }, 600);
    return h;
  }
  /* ---------- Coach note: one line a day, picked from your data (first rule that applies wins) ---------- */
  function coachNote() {
    const t = today(),
      doc = dayDoc(t),
      wk = wkOf(t),
      ph = phase(t),
      st = streaks(),
      y = addD(t, -1),
      yd = dayDoc(y);
    const W = (c, i, txt) => ({ c, i, txt });
    if (isDone(t) && perfectNow())
      return W(
        "var(--good)",
        "star",
        `Perfect week: ${weekPlanN()} of ${weekPlanN()}. That's exactly how the plan is meant to run.`,
      );
    if (isDone(t))
      return W(
        "var(--good)",
        "ok",
        wk.light
          ? CUSTOM()
            ? "Core session done. Rest well."
            : "Core session done. Rest well, tomorrow starts a new week."
          : "Done for today. A protein-rich meal in the next 1–2 hours locks it in.",
      );
    const sl = sleepH(doc && doc.sleep);
    if (sl != null && sl < 6)
      return W(
        "var(--warn)",
        "moon",
        `Short night (${fH(sl)}). Keep today's sets at the easy end of the RIR range, and get to bed early.`,
      );
    if (sl != null && sl < 7 && !wk.light)
      return W(
        "var(--orng)",
        "moon",
        `A bit short last night (${fH(sl)}). Train as planned, and aim for lights out 30–45 min earlier tonight.`,
      );
    // pain flagged in the last 2 weeks on something you do today
    const ids = new Set(wk.light ? [] : plan(t).map((x) => x.ex.id));
    if (!injOn(t))
      for (let i = 1; i <= 14; i++) {
        const d = addD(t, -i),
          x = dayDoc(d);
        if (!x || !x.pain) continue;
        for (const k in x.pain) {
          const id = k.split("@")[0];
          if (ids.has(id))
            return W(
              "var(--warn)",
              "warn",
              `You flagged ${painName(x.pain[k]).toLowerCase()} on ${(EXBY[id] || { n: "an exercise" }).n.split(" (")[0].toLowerCase()} on ${fDM(d)}. If it comes back today, ${ALT[id] ? "tap Swap or" : "go lighter or"} use injury mode.`,
            );
        }
      }
    if (ph.key === "deload")
      return W(
        "var(--core)",
        "info",
        "Deload week: half the sets, same weights. Your body catches up and comes back stronger.",
      );
    if (ph.key === "re")
      return W(
        "var(--pull)",
        "info",
        beginner()
          ? "Easy start: light weights for the first two weeks. Easy now means no injuries later."
          : "Re-entry weeks: about 70% of your old weights. Easy now means no injuries later.",
      );
    const M = [3, 5, 7, 10, 14, 21, 30, 40, 50, 75, 100];
    if (M.includes(st.cur) || (st.cur > 100 && st.cur % 25 === 0))
      return W("var(--push)", "flame", `${st.cur} days in a row. Keep the chain going today.`);
    // records in the last finished workout
    for (let i = 1; i <= 7; i++) {
      const d = addD(t, -i),
        x = dayDoc(d);
      if (!x || !x.done || wkOf(d).light) continue;
      let n = 0;
      for (const k in x.ex || {}) for (const q of x.ex[k] || []) if (q && q.ok && q.pr) n++;
      if (n)
        return W(
          "var(--push)",
          "star",
          `${n} new record${n > 1 ? "s" : ""} last session. Go for one more today.`,
        );
      break;
    }
    // weight trend over the last two full weeks
    const mon = mondayOf(t),
      a = weekAvgBW(addD(mon, -14)),
      b = weekAvgBW(addD(mon, -7));
    if (a != null && b != null) {
      const dl = b - a;
      if (BODY()) {
        const adv = weightAdvice(dl);
        if (adv && adv.row !== 1 && adv.row !== -1) return W("var(--warn)", "info", `${adv.t}. ${adv.a}`);
      } else {
        if (dl < 0.1)
          return W(
            "var(--warn)",
            "info",
            "Weight is below lean-bulk pace. Add a snack, like a glass of milk and a banana.",
          );
        if (dl > 0.5)
          return W(
            "var(--warn)",
            "info",
            "Weight is going up fast. Skip one snack a day to keep the bulk lean.",
          );
      }
    }
    const ye = foodEntries(yd);
    if (ye.length >= 2) {
      const r = ye.filter((e) => (e.g || []).includes("p")).length;
      if (r < 3)
        return W(
          "var(--pull)",
          "info",
          `${r} protein-rich meal${r === 1 ? "" : "s"} yesterday. Aim for ${PGOAL} today.`,
        );
    }
    if (wk.light)
      return W(
        "var(--core)",
        "moon",
        wk.rest
          ? "Rest day. Sleep, food and a walk are all you need today."
          : "Rest day. The core session is optional, and a walk counts too.",
      );
    const wake = (S.docs.settings && S.docs.settings.wake) || "05:30",
      n = Math.floor(parse(t) / 864e5);
    const tips = [
      `Priority today: ${wk.focus.toLowerCase()}.`,
      "Control the lowering: 2 seconds down on every rep.",
      "Beat last time by one rep. That's the whole plan.",
      `Lights out by ${bedFor(wake)} tonight for ${SLEEP_L} of sleep.`,
      "Log every set. What gets written down gets beaten.",
    ];
    return W("var(--pull)", "info", tips[n % tips.length]);
  }
  const IC_SNOW =
    '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5M4 10.5l3.3-.9-.9-3.3M20 13.5l-3.3.9.9 3.3M4 13.5l3.3.9-.9 3.3M20 10.5l-3.3-.9.9-3.3"/>';
  // the streak flame grows: spark (1–6 days), fire (7+), blue flame (30+), purple flame (100+)
  const FLAMES = [
    [0, "", ""],
    [1, "Spark", "#FF6A2B"],
    [7, "Fire", "#FF8A1F"],
    [30, "Blue flame", "#3F86F5"],
    [100, "Purple flame", "#9B5CFF"],
  ];
  function flameOf(n) {
    const i = FLAMES.filter(([d]) => n >= d).length - 1,
      nx = FLAMES[i + 1];
    return {
      st: i,
      name: FLAMES[i][1],
      col: FLAMES[i][2] || "var(--push)",
      next: nx ? { name: nx[1], in: nx[0] - n } : null,
    };
  }
  const flameHTML = (n, cls = "") => {
    const f = flameOf(n);
    return `<div class="flame fs${f.st} ${cls}" style="--fl:${f.col}">${IC.flame}</div>`;
  };
  const COACH_IC = {
    ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
    warn: '<path d="M12 4.5l8.5 14.5h-17z"/><path d="M12 10v4M12 16.8v.2"/>',
    moon: '<path d="M19.5 14.6A8 8 0 1 1 9.4 4.5a6.4 6.4 0 0 0 10.1 10.1z"/>',
    info: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    flame:
      '<path d="M12 21c-3.9 0-6.5-2.6-6.5-6 0-3.4 2.6-5.3 3.6-8.5 2 1.4 2.7 3.3 2.6 5 1-.6 1.8-1.8 2-3.4 2 1.8 2.8 4.4 2.8 6.9 0 3.4-2.6 6-4.5 6z"/>',
  };
  function coachCard() {
    const c = coachNote();
    return `<div class="coach" style="--c:${c.c}"><span class="ci"><svg class="i" viewBox="0 0 24 24">${COACH_IC[c.i]}</svg></span><p><span class="lbl">Coach</span>${c.txt}</p></div>`;
  }

  /* ---------- Body map: front and back, each muscle filled by sets done vs planned ---------- */
  /* Muscle ranks: every finished set gives its muscle 1 point, a personal record 3 more.
   Level L → L+1 costs 12 + 4·(L−1) points, so a muscle you train a lot climbs faster. */
  const MR_TIERS = [
    [1, "Untrained", "#8C97AA"],
    [2, "Bronze", "#C97A3A"],
    [5, "Silver", "#9AA9BF"],
    [9, "Gold", "#F0AE2E"],
    [14, "Platinum", "#2BB3A3"],
    [20, "Diamond", "#5BB8FF"],
    [27, "Elite", "#FF4F7B"],
  ];
  function mrLevel(pts) {
    let L = 1,
      need = 12,
      base = 0;
    while (pts >= base + need && L < 99) {
      base += need;
      L++;
      need = 12 + 4 * (L - 1);
    }
    const ti = MR_TIERS.filter(([n]) => L >= n).length - 1;
    return { L, into: pts - base, need, tier: MR_TIERS[ti][1], col: MR_TIERS[ti][2], ti };
  }
  function muscleRanks() {
    return memo("mranks", () => {
      const R = {};
      MUSCLES.forEach(([m]) => (R[m] = { sets: 0, prs: 0, wk: 0, drops: 0 }));
      const mon = mondayOf(today());
      for (const id in S.docs) {
        const x = S.docs[id];
        if (!x || !x.date) continue;
        for (const k in x.ex || {}) {
          const ex = EXBY[k.split("@")[0]],
            r = ex && R[ex.m];
          if (!r) continue;
          for (const q of x.ex[k] || [])
            if (q && q.ok) {
              r.sets++;
              if (q.pr) r.prs++;
              if (q.dk) r.drops++;
              if (x.date >= mon) r.wk++;
            }
        }
      }
      for (const m in R) {
        const r = R[m];
        r.pts = r.sets + Math.floor(r.drops / 2) + 3 * r.prs;
        Object.assign(r, mrLevel(r.pts));
      }
      return R;
    });
  }
  // a muscle that climbs a level gets a short note (checked after each change)
  function checkMuscleRanks() {
    const R = muscleRanks();
    let seen = null;
    try {
      seen = JSON.parse(localStorage.getItem("aub.mr") || "null");
    } catch {}
    const now = {};
    for (const m in R) now[m] = R[m].L;
    try {
      localStorage.setItem("aub.mr", JSON.stringify(now));
    } catch {}
    if (!seen) {
      return;
    }
    const ups = Object.keys(now).filter((m) => seen[m] != null && now[m] > seen[m]);
    if (ups.length) {
      if (!(ups.length > 2 || ups.some((m) => now[m] - seen[m] > 1))) {
        S.mrPulse = S.mrPulse || new Set();
        ups.forEach((m) => S.mrPulse.add(m));
        ups.forEach((m, i) =>
          setTimeout(() => mrFX(m, MR_TIERS.filter(([n]) => seen[m] >= n).length - 1), 700 + i * 2600),
        );
        if (S.tab === "progress") {
          setTimeout(mrPulse, 400);
        }
      }
    }
  }
  // rank-up moment: a badge drops in from the top, pops to the new level; tap it to open the muscle
  function mrFX(m, tiBefore) {
    if ($("#lvfx")) return setTimeout(() => mrFX(m, tiBefore), 1500); // wait for the big level-up screen to close
    const r = muscleRanks()[m],
      lab = (MUSCLES.find((x) => x[0] === m) || [m, m])[1],
      tierUp = r.ti > tiBefore;
    const el = document.createElement("button");
    el.className = "mrfx" + (tierUp ? " tier" : "");
    el.style.setProperty("--rc", r.col);
    el.innerHTML = `<span class="mrfx-b"><span class="mg-lv num">${muBadge(r.L, r.col)}</span><i class="mrfx-ring"></i></span><span class="mrfx-t"><span class="lbl">${tierUp ? "New rank" : "Muscle level up"}</span><b>${lab} · level ${r.L}</b><small>${tierUp ? `${r.tier} reached` : r.tier}</small></span>`;
    el.addEventListener("click", () => {
      el.remove();
      openMuscle(m);
    });
    document.body.appendChild(el);
    SND.tick();
    setTimeout(
      () => {
        el.classList.add("out");
        setTimeout(() => el.remove(), 400);
      },
      tierUp ? 3600 : 2800,
    );
  }
  // on Home, muscles that climbed since you last looked pulse once on the body map
  function mrPulse() {
    if (!(S.tab !== "progress" || !S.mrPulse || !S.mrPulse.size)) {
      for (const m of S.mrPulse)
        document.querySelectorAll(`.bm-m[data-m="${m}"], .mg-c[data-m="${m}"]`).forEach((e) => {
          e.classList.remove("pulse");
          e.getBoundingClientRect();
          e.classList.add("pulse");
        });
      S.mrPulse.clear();
    }
  }
  // one muscle: level over time, best lift, next session that trains it
  function muscleHistory(m) {
    return memo("mh|" + m, () => {
      let pts = 0;
      const out = [];
      for (const id of Object.keys(S.docs)
        .filter((k) => /^d\d{4}-\d\d-\d\d$/.test(k))
        .sort()) {
        const x = S.docs[id];
        let add = 0;
        for (const k in x.ex || {}) {
          const ex = EXBY[k.split("@")[0]];
          if (!ex || ex.m !== m) continue;
          for (const q of x.ex[k] || []) if (q && q.ok) add += 1 + (q.pr ? 3 : 0) + (q.dk ? 0.5 : 0);
        }
        if (!add) continue;
        pts += add;
        const lv = mrLevel(pts),
          y = Math.round((lv.L + lv.into / lv.need) * 10) / 10,
          wk = mondayOf(x.date);
        if (out.length && out[out.length - 1].wk === wk) out[out.length - 1] = { date: x.date, y, wk };
        else out.push({ date: x.date, y, wk });
      }
      return out;
    });
  }
  function openMuscle(m) {
    const r = muscleRanks()[m],
      M = MUSCLES.find((x) => x[0] === m) || [m, m, 0],
      label = M[1],
      t = today(),
      hist = muscleHistory(m);
    const exs = [
      ...new Map(
        Object.values(EXBY)
          .filter((e) => e.m === m)
          .map((e) => [e.id, e]),
      ).values(),
    ];
    let best = null;
    for (const e of exs)
      for (const h of exHistAll(e.id)) {
        const sc = e.bw ? h.br : h.e1;
        if (sc > 0 && (!best || sc > best.sc)) best = { sc, e, h };
      }
    let next = null;
    for (let i = 0; i < 14 && !next; i++) {
      const d = addD(t, i);
      if (i === 0 && isDone(d)) continue;
      const it = plan(d).find((x) => !x.skip && x.ex.m === m);
      if (it) next = { d, wk: wkOf(d).name, ex: it.ex.n };
    }
    const inPlan = [
      ...new Set(planKeys().flatMap((k) => PROGRAM[k].ex.filter((e) => e.m === m).map((e) => e.n))),
    ];
    const chart =
      hist.length >= 2
        ? lineChart(
            "mr",
            hist.map((p) => ({ date: p.date, y: p.y })),
            { c: r.col, label: `${label} level over time`, fy: (v) => Math.round(v * 10) / 10, h: 160 },
          )
        : ghostChart(
            hist.length
              ? "One week logged. The line appears after the second."
              : "Finish a set for this muscle to start its line.",
            r.col,
          );
    const sh = $("#sheet");
    sh.classList.remove("full");
    sh.style.setProperty("--c", r.col);
    sh.innerHTML = `<div class="grab"></div>
    <div class="mr-h" style="--rc:${r.col}"><span class="mg-lv big num">${muBadge(r.L, r.col)}</span><div><span class="lbl">${M[2] ? "Priority muscle" : "Muscle rank"}</span><h2>${label}</h2>
      <span class="mr-t">${r.pts ? r.tier : "Untrained"} · level ${r.L}</span></div></div>
    <div class="mr-bar" style="--rc:${r.col}"><i style="width:${((r.into / r.need) * 100).toFixed(1)}%"></i></div>
    <p class="small muted num" style="margin:6px 2px 12px">${r.need - r.into} point${r.need - r.into > 1 ? "s" : ""} to level ${r.L + 1}${(() => {
      const nt = MR_TIERS.find(([n]) => n > r.L);
      return nt ? ` · ${nt[1]} at level ${nt[0]}` : "";
    })()}</p>
    <div class="tiles"><div class="tile" style="--c:${r.col}"><span class="lbl">Sets</span><b class="num">${r.sets}</b><span class="muted">since you started</span></div>
      <div class="tile" style="--c:${r.col}"><span class="lbl">This week</span><b class="num">${r.wk}</b><span class="muted">${r.prs} record${r.prs === 1 ? "" : "s"} in total</span></div></div>
    <section class="card" style="--c:${r.col};margin-top:12px"><h2 class="sec-t">Level over time</h2>${chart}</section>
    <div class="mr-rows">
      <div class="mr-row"><span class="lbl">Best lift</span><span>${best ? `<b>${best.e.n}</b><span class="small muted num">${best.e.bw ? `${best.h.br} reps` : `${kg(best.h.top.w)} kg × ${best.h.top.r}`} · ${fShort(best.h.date)}</span>` : `<span class="small muted">No sets logged yet</span>`}</span></div>
      <div class="mr-row"><span class="lbl">Next session</span><span>${next ? `<b>${next.d === t ? "Today" : fShort(next.d)} · ${next.wk}</b><span class="small muted">${next.ex}</span>` : `<span class="small muted">Not in the next two weeks</span>`}</span></div>
      <div class="mr-row"><span class="lbl">In your plan</span><span class="small">${inPlan.join(" · ") || "–"}</span></div></div>
    <button class="btn" data-act="close" style="--c:${r.col}">Close</button>`;
    showSheet();
  }
  function bodyMap(R) {
    const fill = (m) => {
      const r = R[m];
      if (!r || !r.pts) return "";
      return `--mc:color-mix(in srgb, ${r.col} ${Math.round(62 + 38 * Math.min(1, (r.into / r.need) * 0.3 + (r.ti / 6) * 0.7))}%, var(--bm0))`;
    };
    const lvl = (m) => {
      const r = R[m];
      return !r || !r.pts ? "l0" : r.ti >= 3 ? "lg" : "lr";
    };
    const lab = (m) => {
      const L = MUSCLES.find((x) => x[0] === m);
      return L ? L[1] : m;
    };
    // one half of the body (the figure's right side, on the left of the picture); mirrored for the other half
    const SIL = `M50 19L44.8 19.4L44.6 25C44.6 27.4 44.4 29.4 44 31C40 33 33 33.4 29 35C24 36.2 21.4 41 22 47C21.6 55 20.6 63 20.5 71C19.8 80 17.9 90 17.6 97.6C16.4 101 16 106 17.5 109C19 111.6 22 111.2 22.5 108C23 104 22.8 100.4 22.3 98C23.5 90 25.8 80.4 26.6 73C27.3 66 28.6 58 31 52.2C32 62 34 74 35.2 84C35.7 92 33.6 99 33 106C32 118 33 132 36.2 146.5C36.8 148.4 36.8 149.6 36.5 151C35 158 35.4 170 38 182C38 186 36.4 189 37 191C38 193.6 45 193.6 46 191.4C46.5 189 45 186 45 182C46.6 170 47.3 160 46.7 151.4C46.6 149.6 46.8 148 47.2 146C48.6 136 49.2 125 49.3 116L50 114Z`;
    const HEAD = `<ellipse cx="50" cy="13.8" rx="8.4" ry="10.4"/>`;
    const F = {
      // front: [muscle or null for untracked, path]
      m: [
        [
          "Side delts",
          "M28.6 35.4C24 36.6 21.8 40.8 22.4 46.6C22.8 50 24 52 25.6 52.6C25.9 46.8 26.8 41.4 30.4 36.9Z",
        ],
        [
          "Front delts",
          "M34.4 35.6C29.6 36 26.6 39.6 26.8 45C27.2 48.8 29.4 50.8 31.4 50.8C33.2 46.2 34.8 41.4 37.2 37.6Z",
        ],
        [
          "Chest",
          "M49.2 37.6C44 35.8 38.8 36.6 36.2 39.6C34 42.6 33.6 47.6 35.2 51.6C37 55.4 41.4 57.4 45.6 57C47.8 56.8 49 55.8 49.2 54.4Z",
        ],
        [
          "Biceps",
          "M26.2 51.4C23.8 54 22.9 60.4 23.4 66.2C23.8 69.4 25.3 70.6 26.3 69.6C27.6 64 28.6 57.8 28.5 52.6Z",
        ],
        [
          "Abs",
          [60, 69.4, 78.8]
            .map(
              (y) => `M44.1 ${y + 1.8}Q44.1 ${y} 45.9 ${y}H49.3V${y + 8}H45.9Q44.1 ${y + 8} 44.1 ${y + 6.2}Z`,
            )
            .join("") + "M44.4 89.2Q44.4 88.2 45.6 88.2H49.3V99.4Q46.2 98 44.8 93.4Z",
        ],
        [
          "Quads",
          "M35.4 111.6C34.2 122 34.8 134 37.6 145C38.8 147.4 40.6 148.6 42.2 148.6C40.9 136 40.6 122.6 41.6 110.8C39.4 110.4 36.8 110.6 35.4 111.6Z",
        ],
        [
          "Quads",
          "M42.6 110.8C41.6 122.6 42 136 43.4 148.4C44.4 148 45.1 147.3 45.7 146C47.9 138 48.6 126 47.8 116.2C46.8 113.2 44.8 111.4 42.6 110.8Z",
        ],
      ],
      u: [
        "M44.6 27.8C42.4 31 37.6 32.8 32.6 34.2L37.4 36.4C41.4 35.2 45.4 34.6 48.4 34.8V30Z", // trap (front)
        "M22 74C21 81 19.4 89 19.2 95.4L22.2 95.8C23.2 88.4 25 80.4 25.8 74.4Z", // forearm
        "M36.2 59.6C37.6 68 38.8 77 39.8 88.4L43.2 88.8C42.8 79 42.8 69 43.2 60.2Z", // obliques
        "M38.2 156C37.6 165 38.4 174 39.8 181L42.2 181C41.8 172 41.6 163.4 42 155.6Z",
      ], // shin
    };
    const B = {
      // back
      m: [
        ["Lats", "M50 26.4C46.6 29.8 41.2 32.4 34.8 34.6C38.8 38 44 42.6 47.6 49.6L50 54.2Z"], // upper back / traps count with "Lats & back"
        [
          "Side delts",
          "M28.6 35.4C24 36.6 21.8 40.8 22.4 46.6C22.8 50 24 52 25.6 52.6C25.9 46.8 26.8 41.4 30.4 36.9Z",
        ],
        [
          "Rear delts",
          "M34.2 35.8C30 36.6 27.2 39.6 26.8 44.6C27 47.8 28.8 49.6 30.8 49.4C32.4 45 33.8 40.6 36.6 37.6Z",
        ],
        [
          "Lats",
          "M47 52.6C43.2 47.4 37.8 45.4 32.6 47C31.8 56.6 34 70.4 39.6 84.6C41.8 88 45 87.8 46.2 84.4C45.4 74 45.8 63 47 52.6Z",
        ],
        [
          "Triceps",
          "M24.6 49.8C22.6 54.4 21.8 61.2 22.6 67.4C23 70 24.4 71 25.6 70.4C27.3 64.6 28.1 57.6 27.8 52Z",
        ],
        [
          "Hamstrings",
          "M35.6 117.4C34.8 127 35.6 137 38.4 145C39.4 147 40.8 148 42.2 148.2C41.4 138 41.2 127 41.6 116.2C39.4 115.8 36.8 116.2 35.6 117.4Z",
        ],
        [
          "Hamstrings",
          "M42.6 116.2C42.2 127 42.4 138 43.2 148.2C44.4 147.8 45.2 146.8 45.8 145C47.8 137 48.4 127 47.6 118C46.6 116.6 44.6 116 42.6 116.2Z",
        ],
        [
          "Calves",
          "M37.9 153.8C36.2 158.6 36.2 166 38.5 171.6C39.6 173.6 41.6 173.4 42 171C42.2 165 42 159 41.4 153.4C40.4 152.6 38.7 152.8 37.9 153.8Z",
        ],
        [
          "Calves",
          "M42.3 153.2C42.9 159 42.9 165 42.7 171.6C43.4 174.6 45.6 174.2 46.4 171.4C47.6 165.6 47 158.6 45.4 154C44.6 152.8 43.1 152.6 42.3 153.2Z",
        ],
      ],
      u: [
        "M22 74C21 81 19.4 89 19.2 95.4L22.2 95.8C23.2 88.4 25 80.4 25.8 74.4Z", // forearm
        "M48.6 57.5C47.8 68 47.8 80 48.4 92.4Q48.8 95 50 95V55.5Z", // lower back
        "M49.4 97C44 96 37.8 98.4 35.6 103.6C34.6 108.4 36.6 113.4 41.6 114.4C45.4 115 48.4 113.4 49.4 111Z",
      ], // glutes
    };
    const mus = (list) =>
      list
        .map(
          ([m, d], j) =>
            `<path class="bm-m ${lvl(m)}" data-act="bm" data-m="${m}" d="${d}" style="${fill(m)};--j:${j}"><title>${lab(m)}: level ${R[m] ? R[m].L : 1}</title></path><path class="bm-sh ${lvl(m)}" d="${d}" style="--j:${j}"/>`,
        )
        .join("");
    const half = (side) => `${side.u.map((d) => `<path class="bm-u" d="${d}"/>`).join("")}${mus(side.m)}`;
    // the three strongest muscles get their level on the body
    const TAGC = {
      F: {
        Chest: [42, 46],
        "Side delts": [24.5, 44],
        "Front delts": [31, 43],
        Biceps: [25.6, 61],
        Abs: [46.6, 76],
        Quads: [41, 128],
      },
      B: {
        Lats: [40, 64],
        "Side delts": [24.5, 44],
        "Rear delts": [31, 43],
        Triceps: [25, 60],
        Hamstrings: [41.5, 132],
        Calves: [42, 163],
      },
    };
    const tops = MUSCLES.filter(([m]) => R[m] && R[m].pts)
        .sort((a, b) => R[b[0]].pts - R[a[0]].pts)
        .slice(0, 3)
        .map((x) => x[0]),
      used = { F: [], B: [] };
    const tag = (k, m, n) => {
      const c = TAGC[k][m];
      if (!c) return "";
      let x = 100 - c[0];
      if (used[k].some(([a, b]) => Math.hypot(a - x, b - c[1]) < 13)) x = c[0];
      used[k].push([x, c[1]]);
      const r = R[m],
        hx = [0, 1, 2, 3, 4, 5]
          .map((i) => {
            const a = ((60 * i - 90) * Math.PI) / 180;
            return `${(6.6 * Math.cos(a)).toFixed(2)},${(6.6 * Math.sin(a)).toFixed(2)}`;
          })
          .join(" ");
      return `<g class="bm-tag" transform="translate(${x} ${c[1]})" style="--rc:${r.col};--n:${n}" data-act="bm" data-m="${m}"><g class="bm-tg"><g transform="scale(.215) translate(-50 -50)">${ascBadge(r.L, "bt" + (MBU++).toString(36) + "_", true, r.col)}</g></g></g>`;
    };
    const tagsFor = (k) => tops.map((m, n) => tag(k, m, n)).join("");
    const fig = (x, side, label, k) => `<g transform="translate(${x} 0)">
      <ellipse class="bm-floor" cx="50" cy="188" rx="30" ry="4.2"/>
      <g class="bm-out"><path d="${SIL}"/><path d="${SIL}" transform="translate(100 0) scale(-1 1)"/>${HEAD}</g>
      <g class="bm-base"><path d="${SIL}"/><path d="${SIL}" transform="translate(100 0) scale(-1 1)"/>${HEAD}</g>
      <g>${half(side)}</g><g transform="translate(100 0) scale(-1 1)">${half(side)}</g>
      ${tagsFor(k)}
      <text class="bm-l" x="50" y="205" text-anchor="middle">${label}</text></g>`;
    // ranked list: one row per muscle, strongest first, with the way to its next level
    const list = MUSCLES.slice().sort((a, b) => R[b[0]].pts - R[a[0]].pts || b[2] - a[2]);
    const rows = list
      .map(([m, label, pr], n) => {
        const r = R[m],
          q = r.into / r.need;
        return `<button class="mg-c" data-act="bm" data-m="${m}" style="--rc:${r.col};--q:${(q * 100).toFixed(0)}%;--n:${n}"><span class="mg-rk num">${n + 1}</span><span class="mg-lv num">${muBadge(r.L, r.col)}</span>
      <span class="mg-t"><span class="mg-n">${label}${pr ? `<i class="mg-pr" aria-label="priority muscle"></i>` : ""}</span><span class="mg-b"><i></i></span></span>
      <span class="mg-s">${r.pts ? r.tier : "New"}<small class="num">${r.need - r.into} pts to lvl ${r.L + 1}</small></span></button>`;
      })
      .join("");
    const top = list[0],
      tr = R[top[0]],
      avg = list.reduce((a, [m]) => a + R[m].L, 0) / list.length,
      goldUp = list.filter(([m]) => R[m].pts && R[m].ti >= 3).length;
    // how many muscles sit in each rank, as one bar
    const per = MR_TIERS.map((t, ti) => ({
      t,
      n: list.filter(([m]) => (R[m].pts ? R[m].ti : 0) === ti).length,
    }))
      .filter((x) => x.n)
      .reverse();
    const ladder = `<div class="bm-lad"><div class="bm-lbar">${per.map((x) => `<i style="flex:${x.n};background:${x.t[2]}"></i>`).join("")}</div>
    <div class="bm-lkey">${per.map((x) => `<span><i style="background:${x.t[2]}"></i>${x.t[0] === 1 ? "New" : x.t[1]} <b class="num">${x.n}</b></span>`).join("")}</div></div>`;
    const summary = `<div class="bm-sum"><button class="bm-s1" data-act="bm" data-m="${top[0]}" style="--rc:${tr.col}"><span class="mg-lv num">${muBadge(tr.L, tr.col)}</span><span><small>Strongest</small><b>${tr.pts ? top[1] : "–"}</b></span></button>
    <span><small>Average</small><b class="num">${avg.toFixed(1)}</b></span><span><small>Gold or better</small><b class="num">${goldUp}<i>/${list.length}</i></b></span></div>`;
    const first = !S.bmSeen;
    S.bmSeen = true; // the muscles light up one after another once per visit
    return `<div class="bmap${first && !REDUCED ? " bm-in" : ""}" style="--top:${tr.pts ? tr.col : "var(--bm0)"}"><div class="bm-stage"><svg viewBox="0 0 214 210" role="img" aria-label="Body map coloured by each muscle's rank">
      <defs><linearGradient id="bmBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="bm-g0"/><stop offset="1" class="bm-g1"/></linearGradient>
        <linearGradient id="bmSheen" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
        <radialGradient id="bmFloor"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
      ${fig(2, F, "Front", "F")}${fig(112, B, "Back", "B")}</svg></div>
    ${summary}${ladder}
    <div class="mg">${rows}</div></div>`;
  }
  /* ---------- Levels: points for training, named levels ----------
   1 point per finished working set, +4 per personal record, +15 per finished workout (+8 for the Sunday core session).
   Level L → L+1 costs 100 + 40·(L−1) points, so early levels come fast and later ones take weeks. */
  const TIERS = [
    [1, "Rookie", "#8C97AA"],
    [2, "Beginner", "#2BB3A3"],
    [4, "Regular", "#35C46D"],
    [6, "Iron", "#7F8EA6"],
    [9, "Bronze", "#C97A3A"],
    [12, "Silver", "#8D9AB0"],
    [15, "Steel", "#4F8BF0"],
    [19, "Gold", "#F0AE2E"],
    [24, "Titan", "#9B7BFF"],
    [30, "Legend", "#FF4F7B"],
  ];
  function xpParts() {
    return memo("xpp", () => {
      const o = { sets: 0, prs: 0, wk: 0, core: 0, q: 0, drops: 0 };
      for (const id in S.docs) {
        const x = S.docs[id];
        if (!x || !x.date) continue;
        for (const k in x.ex || {})
          for (const q of x.ex[k] || [])
            if (q && q.ok) {
              o.sets++;
              if (q.pr) o.prs++;
              if (q.dk) o.drops++;
            }
        if (x.done) wkOf(x.date).light ? o.core++ : o.wk++;
        if (x.qd) o.q++;
      }
      return o;
    });
  }
  /* Bonus quest: one optional mini-challenge per training day, picked from today's plan (same pick all day). */
  const QUEST_PTS = 25;
  function questFor(d) {
    const wk = wkOf(d),
      t = today();
    if (wk.light || d > t) return null;
    const doc = dayDoc(d),
      p = plan(d).filter((it) => !it.skip && !it.ex.chk),
      C = [],
      easy =
        ["deload", "re", "pre"].includes(phase(d).key) || !!(doc && doc.feel === 1 && !doc.qd && d === t);
    // easy weeks (re-entry, deload) and weak days: no "more weight / more reps / extra set" quests, a recovery quest instead
    if (easy) {
      if (TABS.includes("food"))
        C.push({
          id: "prot",
          ic: "prot",
          txt: `Log <b>${PGOAL} protein-rich meals</b> today. Easy weeks are when the muscle actually gets built.`,
          done: foodEntries(doc).filter((e) => (e.g || []).includes("p")).length >= PGOAL,
        });
    } else
      for (const it of p) {
        const ex = it.ex,
          last = lastBefore(ex.id, d),
          rr = range(ex.r),
          n = setsFor(d, ex, it.k),
          arr = (doc && doc.ex && doc.ex[it.k]) || [];
        if (ex.injL || (doc && doc.plw && doc.plw[it.k] != null)) continue;
        const okSets = arr.slice(0, n).filter((q) => q && q.ok);
        if (last && last.sets.length && !ex.bw && !travelOn(d)) {
          // weight quests make no sense with hotel dumbbells
          const ls = last.sets[last.sets.length - 1];
          if (ls && ls.w > 0)
            C.push({
              id: "rep-" + ex.id,
              slot: it.i,
              ic: "rep",
              txt: `<b>${ex.n}</b>: one set of <b class="num">${kg(ls.w)} kg × ${ls.r + 1}</b> or better, 1 rep more than your last set last time.`,
              done: okSets.some((q) => q.w >= ls.w && q.r >= ls.r + 1),
            });
          const step = /Dumbbell|lateral|curl|fly|Cable|cable|Face|extension|pushdown|raise/i.test(ex.n)
              ? 1
              : 2.5,
            tw = last.top.w + step,
            low = rr ? rr[0] : 6;
          if (last.top.w > 0)
            C.push({
              id: "top-" + ex.id,
              slot: it.i,
              ic: "top",
              txt: `<b>${ex.n}</b>: one set at <b class="num">${kg(tw)} kg</b> for ${low}+ reps, a new top weight.`,
              done: okSets.some((q) => q.w >= tw && q.r >= low),
            });
        }
        if (MUSCLES.some(([m, , pr]) => pr && m === ex.m))
          C.push({
            id: "xs-" + ex.id,
            slot: it.i,
            ic: "xs",
            txt: `<b>${ex.n}</b>: add an <b>extra set</b> and finish it. Your ${ex.m === "Lats" ? "back gets" : ex.m.toLowerCase() + (/s$/.test(ex.m) ? " get" : " gets")} more work today.`,
            done: xsets(d, it.k) > 0 && !!(arr[n - 1] && arr[n - 1].ok),
          });
      }
    const pv = easy ? null : prevTime(d);
    if (pv)
      C.push({
        id: "fast",
        ic: "fast",
        txt: `Finish today's <b>${wk.name}</b> faster than last time (<b class="num">${fmtDur(pv.ms)}</b>), with every set done.`,
        done: !!(doc && doc.done && doc.end && sessionMs(doc) < pv.ms),
      });
    if (!C.length) return null;
    C.sort((a, b) => (a.id < b.id ? -1 : 1)); // the order of the exercises doesn't change the pick
    let h = 0;
    for (const ch of d) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    let pk = {};
    try {
      pk = JSON.parse(lsGet("aub.qpick") || "{}") || {};
    } catch (e) {}
    const was = pk[d],
      same =
        was &&
        (C.find((c) => c.id === was.id) ||
          C.find((c) => c.ic === was.ic && was.slot != null && c.slot === was.slot)); // same quest, or the same kind on a swapped exercise
    // no pick yet for today but one of its quests is already done (done before this version, or on another phone): that one counts
    const q =
      (doc && doc.qd && C.find((c) => c.id === doc.qd)) ||
      same ||
      (d === t && !was && C.find((c) => c.done)) ||
      C[h % C.length];
    if (d === t && !was && !(doc && doc.qd)) {
      pk[d] = { id: q.id, ic: q.ic, slot: q.slot };
      for (const k of Object.keys(pk).sort().slice(0, -8)) delete pk[k];
      lsSet("aub.qpick", JSON.stringify(pk));
    }
    q.got = !!(doc && doc.qd);
    return q;
  }
  function questCard(d) {
    const q = questFor(d);
    if (!q) return "";
    const won = q.got || q.done,
      past = d < today();
    const IC2 = {
      rep: '<path d="M7 12h10M12 7v10"/>',
      top: '<path d="M12 19V6M6.5 11.5 12 6l5.5 5.5"/>',
      xs: '<path d="M12 5v14M5 12h14"/>',
      fast: '<circle cx="12" cy="13" r="7"/><path d="M12 13V9.5M10 3h4"/>',
      prot: '<path d="M7 4.5h10l-1.2 15H8.2z"/><path d="M7.6 10h8.8"/>',
    };
    return `<section class="card quest ${won ? "won" : past ? "miss" : ""}" id="quest"><span class="q-i"><svg class="i" viewBox="0 0 24 24">${won ? '<path d="M5 12.5l4.5 4.5L19 7.5"/>' : IC2[q.ic]}</svg></span>
    <div class="q-t"><div class="q-h"><span class="lbl">Bonus quest</span><span class="q-p num">${won ? "Done · " : ""}+${QUEST_PTS} pts</span></div><p class="small">${q.txt}</p>${!won && past ? `<span class="small muted">Missed. Tomorrow's is a new one.</span>` : !won ? `<span class="small muted">Optional. It checks itself as you ${q.ic === "prot" ? "log meals" : "tick sets"}.</span>` : ""}</div></section>`;
  }
  // a quest finished for the first time: points, a note, and the card turns gold
  function checkQuest() {
    const d = today();
    const doc = dayDoc(d);
    if (!doc || doc.qd) {
      return;
    }
    const q = questFor(d);
    if (!q || !q.done) {
      return;
    }
    doc.qd = q.id;
    touch("d" + d);
    SND.tick();
    setTimeout(questChest, 500);
    const c = $("#quest");
    if (c && S.sel === d) {
      c.outerHTML = c.classList.contains("tlnote") ? tlNote(d) : questCard(d);
      const n = $("#quest");
      if (n && !REDUCED && n.animate) {
        n.animate(
          [
            {
              transform: "scale(1)",
            },
            {
              transform: "scale(1.03)",
            },
            {
              transform: "scale(1)",
            },
          ],
          {
            duration: 420,
            easing: "cubic-bezier(.3,1.5,.5,1)",
          },
        );
      }
    }
  }
  function xpTotal() {
    const o = xpParts();
    return o.sets + Math.floor(o.drops / 2) + 4 * o.prs + 15 * o.wk + 8 * o.core + QUEST_PTS * o.q;
  }
  function levelOf(xp) {
    let L = 1,
      need = 100,
      base = 0;
    while (xp >= base + need && L < 99) {
      base += need;
      L++;
      need = 100 + 40 * (L - 1);
    }
    const ti = TIERS.filter(([n]) => L >= n).length - 1,
      tier = TIERS[ti],
      nxt = TIERS[ti + 1];
    return {
      L,
      name: tier[1],
      col: tier[2],
      tierIx: ti,
      nextTier: nxt ? { L: nxt[0], name: nxt[1] } : null,
      into: xp - base,
      need,
      xp,
    };
  }
  // hexagon badge with a progress ring around it; size in px
  // Level badge "Ascension": a crystal that gets a new part at every level (generated from the badge designs)
  const ASC_PARTS = {
    2: "Brilliant cut",
    3: "Glint",
    4: "Side points",
    5: "Bottom spike",
    6: "Top spike",
    7: "First wings",
    8: "Inner light",
    9: "Second wing pair",
    10: "Glow",
    11: "Longer wings",
    12: "Third wing pair",
    13: "Three spikes",
    14: "Orbit ring",
    15: "Fourth wing pair",
    16: "First moon crystal",
    17: "Back wings",
    18: "Second moon",
    19: "Five-spike crown",
    20: "Fifth wing pair",
    21: "Light rays",
    22: "Third moon",
    23: "Second orbit",
    24: "Wider back wings",
    25: "Two more moons",
    26: "Sixth wing pair",
    27: "Halo",
    28: "Crown gem",
    29: "Sparkles",
    30: "Legend burst",
  };
  const ascPart = (L) => (L <= 30 ? ASC_PARTS[L] || "" : L <= 37 ? "One more sparkle" : "A brighter glow");
  const ascBadge = (() => {
    const TI = [1, 2, 4, 6, 9, 12, 15, 19, 24, 30];
    const tierOf = (L) => {
      let t = 0;
      TI.forEach((n, i) => {
        if (L >= n) t = i;
      });
      return t;
    };
    const GOLD_D = "#A66F12",
      CRY = [
        "#8E9AAE",
        "#22B8A8",
        "#2FC86C",
        "#7489A8",
        "#E08A3C",
        "#C9D6E8",
        "#3F8CFF",
        "#FFC23D",
        "#9A6BFF",
        "#FF3F78",
      ],
      LIGHT = -2.214297435588181;
    const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const mix = (a, b, p) => {
      const A = hx(a),
        B = hx(b);
      return (
        "#" +
        A.map((v, i) =>
          Math.round(v + ((B[i] - v) * p) / 100)
            .toString(16)
            .padStart(2, "0"),
        ).join("")
      );
    };
    const L_ = (c, p) => mix(c, "#ffffff", p);
    const D_ = (c, p) => mix(c, "#000000", p);
    const f1 = (v) => +v.toFixed(2);
    const P = (x, y) => `${f1(x)} ${f1(y)}`;
    const stops = (S) =>
      S.map(
        ([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ""}/>`,
      ).join("");
    const rad = (id, S, cx = 0.5, cy = 0.5, r = 0.5) =>
      `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops(S)}</radialGradient>`;
    const poly = (n, r, cx = 50, cy = 50, rot = -90) =>
      Array.from({ length: n }, (_, i) => {
        const a = ((rot + (360 / n) * i) * Math.PI) / 180;
        return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
      });
    const pts = (A) => A.map((p) => P(p[0], p[1]).replace(" ", ",")).join(" ");
    const sparkle = (x, y, r, o = 1) =>
      `<path d="M${P(x, y - r)}Q${P(x + r * 0.12, y - r * 0.12)} ${P(x + r, y)}Q${P(x + r * 0.12, y + r * 0.12)} ${P(x, y + r)}Q${P(x - r * 0.12, y + r * 0.12)} ${P(x - r, y)}Q${P(x - r * 0.12, y - r * 0.12)} ${P(x, y - r)}Z" fill="#fff" opacity="${o}"/>`;
    const mirror = (g) => g + `<g transform="matrix(-1 0 0 1 100 0)">${g}</g>`;
    const rays = function rays(u, c, n, R1, R2, cy = 50) {
      let s = "";
      for (let i = 0; i < n; i++) {
        const a = (((i * 360) / n - 90) * Math.PI) / 180,
          r = i % 2 ? R2 : R1,
          sp = ((i % 2 ? 4.5 : 6.5) * Math.PI) / 180;
        s += `<path d="M${P(50 + 6 * Math.cos(a - sp * 3), cy + 6 * Math.sin(a - sp * 3))}L${P(50 + r * Math.cos(a), cy + r * Math.sin(a))}L${P(50 + 6 * Math.cos(a + sp * 3), cy + 6 * Math.sin(a + sp * 3))}Z" fill="url(#${u}ry)"/>`;
      }
      return `<defs>${rad(
        u + "ry",
        [
          [0, c, 0.85],
          [0.55, c, 0.35],
          [1, c, 0],
        ],
        0.5,
        cy / 100,
        0.5,
      )}</defs>${s}`;
    };
    const shade = (c, b) => (b > 0.5 ? mix(c, L_(c, 72), (b - 0.5) * 2) : mix(D_(c, 55), c, b * 2));
    const tri = (a, b, c, f, extra = "") =>
      `<path d="M${P(...a)}L${P(...b)}L${P(...c)}Z" fill="${f}"${extra}/>`;
    function gem(O, I, c, u, { matte = false, glow = 0, star: st = true, soft = false } = {}) {
      const n = O.length,
        cx = O.reduce((s, p) => s + p[0], 0) / n,
        cy = O.reduce((s, p) => s + p[1], 0) / n;
      let h = `<polygon points="${pts(O)}" fill="${D_(c, 62)}" stroke="${D_(c, 62)}" stroke-width="2.4" stroke-linejoin="round"/>`;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n,
          m = [(O[i][0] + O[j][0]) / 2, (O[i][1] + O[j][1]) / 2],
          a = Math.atan2(m[1] - cy, m[0] - cx);
        let b = (Math.cos(a - LIGHT) + 1) / 2;
        if (matte) b = 0.35 + b * 0.3;
        else if (soft) b = 0.5 + 0.2 * Math.cos(a - LIGHT) + (i % 2 ? 0.13 : -0.1);
        h +=
          tri(O[i], O[j], I[j], shade(c, Math.min(1, b + 0.07))) +
          tri(O[i], I[j], I[i], shade(c, Math.max(0, b - 0.09)));
      }
      h += `<defs>${rad(
        u + "tb",
        [
          [0, L_(c, matte ? 25 : 55)],
          [0.55, c],
          [1, D_(c, matte ? 20 : soft ? 12 : 30)],
        ],
        0.36,
        0.3,
        0.8,
      )}${rad(
        u + "tg",
        [
          [0, "#fff", 0.9],
          [0.35, L_(c, 50), 0.45],
          [1, c, 0],
        ],
        0.5,
        0.5,
        0.5,
      )}</defs>
    <polygon points="${pts(I)}" fill="url(#${u}tb)"/>`;
      if (glow) h += `<polygon points="${pts(I)}" fill="url(#${u}tg)" opacity="${glow}"/>`;
      if (st && !matte)
        h += I.map(
          (p) => `<path d="M${P(cx, cy)}L${P(...p)}" stroke="#fff" stroke-width=".5" opacity=".18"/>`,
        ).join("");
      if (!matte) {
        // rim light on the edges that face the light
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n,
            m = [(O[i][0] + O[j][0]) / 2, (O[i][1] + O[j][1]) / 2],
            b = (Math.cos(Math.atan2(m[1] - cy, m[0] - cx) - LIGHT) + 1) / 2;
          if (b > 0.62)
            h += `<path d="M${P(...O[i])}L${P(...O[j])}" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity="${f1((b - 0.55) * 1.6)}"/>`;
        }
        h += `<polygon points="${pts(I)}" fill="none" stroke="${L_(c, 70)}" stroke-width=".6" opacity=".8"/>`;
      }
      return h;
    }
    function shard(B, deg, L, w, c, op = 1, gold = false) {
      const a = (deg * Math.PI) / 180,
        d = [Math.cos(a), Math.sin(a)],
        up = [Math.sin(a), -Math.cos(a)],
        at = (f, k) => [B[0] + d[0] * L * f + up[0] * w * k, B[1] + d[1] * L * f + up[1] * w * k];
      const T = at(1, 0),
        S1 = at(0.28, 1),
        S2 = at(0.38, -0.85),
        M = at(0.32, 0.05);
      const lt = gold ? "#FFF0B8" : L_(c, 55),
        dk = gold ? GOLD_D : D_(c, 30);
      return `<g opacity="${op}"><path d="M${P(...B)}L${P(...S1)}L${P(...T)}L${P(...S2)}Z" fill="${D_(c, 10)}" stroke="${D_(c, 60)}" stroke-width=".7" stroke-linejoin="round"/>
    ${tri(B, S1, M, lt)}${tri(S1, T, M, mix(lt, c, 35))}${tri(M, T, S2, dk)}${tri(B, M, S2, mix(dk, c, 40))}
    <path d="M${P(...S1)}L${P(...T)}" stroke="#fff" stroke-width=".7" opacity=".75"/></g>`;
    }
    const spike = (
      x,
      y0,
      h,
      w,
      c,
      op = 1,
    ) => `<g opacity="${op}"><path d="M${P(x - w, y0)}L${P(x, y0 - h)}L${P(x + w, y0)}Z" fill="${c}" stroke="${D_(c, 60)}" stroke-width=".7" stroke-linejoin="round"/>
  ${tri([x - w, y0], [x, y0 - h], [x, y0], L_(c, 45))}${tri([x, y0 - h], [x + w, y0], [x, y0], D_(c, 25))}<path d="M${P(x - w, y0)}L${P(x, y0 - h)}" stroke="#fff" stroke-width=".6" opacity=".7"/></g>`;
    const bloom = (u, c, o, r = 46, cy = 52) =>
      o
        ? `<defs>${rad(u + "bl", [
            [0, c, o],
            [0.45, c, o * 0.45],
            [1, c, 0],
          ])}</defs><circle cx="50" cy="${cy}" r="${r}" fill="url(#${u}bl)"/>`
        : "";
    function orbit(c, rx, ry, rot, cy, half) {
      const sweep = half === "back" ? 0 : 1;
      const d = `M${P(50 - rx, cy)}A${rx} ${ry} 0 0 ${sweep} ${P(50 + rx, cy)}`;
      return `<g transform="rotate(${rot} 50 ${cy})"><path d="${d}" fill="none" stroke="${c}" stroke-width="3.4" opacity=".28"/><path d="${d}" fill="none" stroke="${L_(c, 55)}" stroke-width="1.3" opacity="${half === "back" ? 0.55 : 0.95}"/></g>`;
    }
    const num = (L, x, y, size, c) =>
      `<text x="${x}" y="${y + size * 0.04}" text-anchor="middle" dominant-baseline="central" class="asc-n" font-size="${size}" fill="${D_(c, 70)}" opacity=".55">${L}</text><text x="${x}" y="${y - size * 0.02}" text-anchor="middle" dominant-baseline="central" class="asc-n" font-size="${size}" fill="#fff" stroke="${D_(c, 55)}" stroke-width="${size * 0.07}" paint-order="stroke" stroke-linejoin="round">${L}</text>`;
    function draw(L, u, compact, col) {
      const ti = tierOf(L),
        c = col || CRY[ti],
        has = (n) => L >= n,
        k = compact ? 1.34 : 1,
        cy = compact ? 50 : 52,
        R = 24 * k;
      const O = poly(6, R, 50, cy),
        I = poly(6, R * 0.56, 50, cy);
      let h = "";
      if (!compact) {
        if (has(10))
          h += bloom(u, c, Math.min(0.75, 0.12 + (Math.min(L, 30) - 10) * 0.022 + (L > 30 ? 0.1 : 0)));
        if (has(21)) h += rays(u, L_(c, 40), has(29) ? 20 : 12, has(29) ? 50 : 44, 34, cy);
        if (has(27))
          h += `<circle cx="50" cy="${cy}" r="46.5" fill="none" stroke="${L_(c, 45)}" stroke-width=".8" opacity=".55"/><circle cx="50" cy="${cy}" r="46.5" fill="none" stroke="${c}" stroke-width="3" opacity=".15"/>`;
        if (has(14)) h += orbit(c, 41, 10, -16, cy, "back");
        if (has(23)) h += orbit(L_(c, 20), 38, 9, 22, cy, "back");
        const pairs = [7, 9, 12, 15, 20, 26].filter(has).length,
          grow = Math.min(1, (Math.min(L, 30) - 7) / 23);
        if (pairs) {
          let g = "";
          const len = 18 + grow * 20;
          if (has(17)) {
            const n2 = Math.min(pairs, 5),
              l2 = len + (has(24) ? 11 : 6);
            for (let i = n2 - 1; i >= 0; i--) {
              const t = n2 > 1 ? i / (n2 - 1) : 0;
              g += shard([67 - t * 1.5, 44 + t * 11], -60 + t * 64, l2 * (1 - t * 0.3), 4.4, c, 0.42);
            }
          }
          for (let i = pairs - 1; i >= 0; i--) {
            const t = pairs > 1 ? i / (pairs - 1) : 0;
            g += shard(
              [68 - t * 1.5, 45 + t * 11],
              -50 + t * (pairs > 1 ? 60 : 0),
              len * (1 - t * 0.32) * (pairs === 1 ? 1 : 1),
              5,
              c,
              1,
            );
          }
          h += mirror(g);
        }
        const sp = has(19) ? 5 : has(13) ? 3 : has(6) ? 1 : 0;
        for (let i = 0; i < sp; i++) {
          const off = i - (sp - 1) / 2,
            mid = off === 0;
          h += spike(
            50 + off * 8.5,
            cy - 19 + Math.abs(off) * 2.8,
            (mid ? 17 : 11) + Math.min(5, Math.max(0, L - 19) * 0.4) - Math.abs(off) * 1.5,
            4.2,
            c,
          );
        }
        if (has(5))
          h += `<g transform="rotate(180 50 ${cy})">${spike(50, cy - 19, has(15) ? 15 : 11, 4, c)}</g>`;
        if (has(4) && !has(7))
          h += mirror(
            `<path d="M${P(50 + R * 0.87, cy - 5.5)}L${P(50 + R * 0.87 + 8.5, cy)}L${P(50 + R * 0.87, cy + 5.5)}Z" fill="${c}" stroke="${D_(c, 60)}" stroke-width=".7" stroke-linejoin="round"/>${tri([50 + R * 0.87, cy - 5.5], [50 + R * 0.87 + 8.5, cy], [50 + R * 0.87, cy], L_(c, 45))}`,
          );
      }
      h += gem(O, I, c, u, {
        matte: L === 1,
        glow: compact || !has(8) ? 0 : Math.min(0.85, 0.3 + (L - 8) * 0.025),
      });
      if (!compact) {
        if (has(14)) h += orbit(c, 41, 10, -16, cy, "front");
        if (has(23)) h += orbit(L_(c, 20), 38, 9, 22, cy, "front");
        const moons = [16, 18, 22, 25, 25].filter(has).length;
        const MP = [
          [88, cy + 4],
          [12, cy - 8],
          [80, cy - 26],
          [22, cy + 24],
          [64, cy + 34],
        ];
        for (let i = 0; i < moons; i++) {
          const [x, y] = MP[i];
          h += `<path d="M${P(x, y - 4.4)}L${P(x + 2.7, y)}L${P(x, y + 4.4)}L${P(x - 2.7, y)}Z" fill="${L_(c, 40)}" stroke="#fff" stroke-width=".5"/>${tri([x, y - 4.4], [x + 2.7, y], [x, y], "#fff", ' opacity=".35"')}`;
        }
        if (has(28))
          h += `<path d="M50 ${cy - 44}L53.6 ${cy - 39.5}L50 ${cy - 35}L46.4 ${cy - 39.5}Z" fill="${L_(c, 55)}" stroke="#fff" stroke-width=".6"/>`;
        if (has(3)) h += sparkle(42.5, cy - 12.5, has(19) ? 3.2 : 2.2, 0.9);
        if (has(29)) {
          const SP = [
            [26, 12, 3.2],
            [76, 90, 2.8],
            [92, 46, 2.2],
            [8, 64, 2.4],
            [70, 10, 2],
            [30, 92, 2.2],
            [92, 78, 1.8],
            [6, 30, 1.8],
            [52, 4, 2],
            [50, 97, 1.8],
          ];
          SP.slice(0, Math.min(SP.length, 3 + Math.max(0, L - 30))).forEach(([x, y, r]) => {
            h += sparkle(x, y, r, 0.9);
          });
        }
      }
      h += num(L, 50, cy + 0.5, (L > 9 ? 18.5 : 21.5) * k, c);
      return h;
    }
    return draw;
  })();
  // big places (level page, level-up) show the whole badge; small ones (header, friends) just the crystal, with the progress ring
  let LBU = 0;

  function lvlBadge(v, size = 40, ring = true) {
    const u = "lb" + (LBU++).toString(36) + "_";
    return `<svg class="lvl-svg asc" viewBox="0 0 100 100" width="${size}" height="${size}" style="--t:${v.col}" aria-hidden="true">${ascBadge(v.L, u, false)}</svg>`;
  }
  const levelNow = () => levelOf(xpTotal());
  function levelRow(up) {
    const v = levelNow();
    return `<div class="lvl-row${up ? " up" : ""}" style="--t:${v.col}">${lvlBadge(v, 46)}<div class="lvl-t"><div><b>${up ? "Level up! " : ""}Level ${v.L} · ${v.name}</b><span class="small muted num">${v.need - v.into} pts to go</span></div>
    <div class="lvl-bar"><i style="width:${((v.into / v.need) * 100).toFixed(1)}%"></i></div></div></div>`;
  }
  // header badge: redrawn only when the level or its bar changes
  let LVK = "";
  /* Workout timer: starts with the first tick, stops when every exercise is done. Tap it for pause / reset. */
  let STWR = 0;
  const fmtDur = (ms) => {
    const t = Math.floor(ms / 1000),
      h = Math.floor(t / 3600),
      m = Math.floor(t / 60) % 60,
      sec = t % 60;
    return h ? `${h}:${pad(m)}:${pad(sec)}` : `${m}:${pad(sec)}`;
  };
  const hhmm = (ts) => {
    const d = new Date(ts);
    return pad(d.getHours()) + ":" + pad(d.getMinutes());
  };
  function wkDay() {
    const t = today(),
      y = addD(t, -1),
      yd = dayDoc(y),
      now = Date.now();
    return yd && yd.start && !yd.done && yd.last && now - yd.last < 3 * 3600e3 && now - yd.start < 6 * 3600e3
      ? y
      : t;
  }
  function stwState(doc) {
    if (!doc || !doc.start) return null;
    if (doc.done) return "fin";
    if (doc.pz) return "pause";
    if (doc.last && Date.now() - doc.last > IDLE) return "idle";
    return "run";
  }
  // how long each workout took, to compare with the last time you did the same one (full and Express kept apart)
  const wtKey = (d) => wkKey(d) + (isExpress(d) ? "x" : "") + (travelOn(d) ? "t" : "");
  function workoutTimes() {
    return memo("wtimes", () => {
      const out = [];
      for (const k in S.docs) {
        if (!/^d\d{4}-\d\d-\d\d$/.test(k)) continue;
        const doc = S.docs[k],
          d = k.slice(1);
        if (!doc || !doc.done || !doc.start || !doc.end) continue;
        const ms = sessionMs(doc);
        if (ms < 3 * 60000 || ms > 4 * 3600000) continue;
        out.push({ d, key: wtKey(d), ms });
      }
      return out.sort((x, y) => (x.d < y.d ? -1 : 1));
    });
  }
  const wtCat = (d) => (["deload", "re", "pre"].includes(phase(d).key) ? "easy" : "normal");
  function prevTime(d) {
    const k = wtKey(d),
      c = wtCat(d);
    let pv = null;
    for (const x of workoutTimes()) {
      if (x.d >= d) break;
      if (x.key === k && wtCat(x.d) === c && feelDay(dayDoc(x.d)) !== 1) pv = x;
    }
    return pv;
  }
  const fMin = (ms) => {
    const m = Math.round(ms / 60000);
    return m >= 60 ? `${Math.floor(m / 60)} h ${pad(m % 60)}` : `${m} min`;
  };
  function cmpTime(ms, pv) {
    if (!pv) return { t: "First timed one. Next time you'll see the difference.", c: "" };
    const df = ms - pv.ms,
      m = Math.round(Math.abs(df) / 60000);
    if (m < 1) return { t: "Same time as last time", c: "" };
    return df < 0
      ? { t: `${m} min faster than last time`, c: "good", s: `−${m} min` }
      : { t: `${m} min longer than last time`, c: "slow", s: `+${m} min` };
  }
  // the timer row in the Today banner: big time, pause / reset, and last time to beat
  function tmrState(d) {
    const t = wkDay(),
      doc = dayDoc(d);
    if (d === t) {
      const st = stwState(doc);
      if (st) return st;
      return isDone(d) ? null : "none";
    }
    return doc && doc.done && doc.start && doc.end ? "past" : null;
  }
  function tmrHTML(d) {
    const st = tmrState(d),
      pv = prevTime(d),
      wk = wkOf(d);
    if (!st)
      return pv && d > today()
        ? `<div class="tmr" id="tmr" data-s="hint" data-k="hint"><span class="tmr-i">${SW_IC}</span><div class="tmr-m"><div class="tmr-sub">Last ${wk.name}: <b class="num">${fMin(pv.ms)}</b></div></div></div>`
        : `<div id="tmr" hidden data-k="-"></div>`;
    const doc = dayDoc(d),
      ms = sessionMs(doc) || 0,
      live = st === "run" || st === "pause" || st === "idle";
    const k = st + "|" + STWR + "|" + ((doc && doc.pms) || 0) + "|" + (pv ? pv.ms : 0);
    const lab = {
      none: "Ready",
      run: "",
      pause: "Paused",
      idle: "Paused · no set for 30 min",
      fin: "Workout time",
      past: "Workout time",
    }[st];
    let sub = "",
      bar = "";
    if (st === "none")
      return `<div class="tmr" id="tmr" data-s="none" data-k="${k}"><button class="tmr-go" data-act="stwstart">${SW_PLAY}<span>${wk.light ? "Start the session" : "Start workout"}</span></button>${pv ? `<span class="tmr-last">Last time<b class="num">${fmtDur(pv.ms)}</b></span>` : ""}</div>`;
    else if (live) {
      if (pv) {
        const q = Math.min(1, ms / pv.ms);
        bar = `<div class="tmr-bar ${ms > pv.ms ? "over" : ""}" id="tmr-bar"><i id="tmr-f" style="width:${(q * 100).toFixed(1)}%"></i></div>`;
        sub = `Last time <b class="num">${fmtDur(pv.ms)}</b>`;
      } else sub = "First timed " + wk.name;
    } else {
      const c = cmpTime(ms, pv);
      sub = `<span class="tmr-c ${c.c}">${c.t}</span>${pv ? ` <span class="muted">(${fmtDur(pv.ms)})</span>` : ""}`;
    }
    const btns = live
      ? `<div class="tmr-b">${st === "run" ? `<button class="tmr-btn" data-act="stwpause" aria-label="Pause the timer"><svg class="i" viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"/></svg></button>` : `<button class="tmr-btn go" data-act="stwgo" aria-label="Resume the timer"><svg class="i" viewBox="0 0 24 24"><path d="M8 5.5l10 6.5-10 6.5z"/></svg></button>`}
      <button class="tmr-btn ${STWR ? "warn" : ""}" data-act="stwreset" aria-label="${STWR ? "Tap again to reset to 0:00" : "Reset the timer"}">${STWR ? "Reset?" : `<svg class="i" viewBox="0 0 24 24"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/></svg>`}</button></div>`
      : "";
    return `<div class="tmr" id="tmr" data-s="${st}" data-k="${k}"><span class="tmr-i">${st === "fin" || st === "past" ? CK_IC : SW_IC}</span>
    <div class="tmr-m"><div class="tmr-top"><b class="num" id="tmr-t">${fmtDur(st === "none" ? 0 : ms)}</b>${lab ? `<span class="tmr-l">${lab}</span>` : ""}</div>${bar}${sub ? `<div class="tmr-sub">${sub}</div>` : ""}</div>${btns}</div>`;
  }
  function patchTmr() {
    if (S.tab !== "today") return;
    liveCheck();
    if (focusOn()) return fxTick();
    const el = $("#tmr");
    if (!el) return;
    const d = S.sel;
    const fresh = tmrHTML(d),
      k = (fresh.match(/data-k="([^"]*)"/) || [])[1];
    if (el.dataset.k !== k) {
      el.outerHTML = fresh;
      return;
    }
    const doc = dayDoc(d),
      st = el.dataset.s;
    if (!doc || !(st === "run" || st === "pause" || st === "idle")) return;
    const ms = sessionMs(doc) || 0,
      t = $("#tmr-t");
    if (t) t.textContent = fmtDur(ms);
    const pv = prevTime(d),
      f = $("#tmr-f");
    if (pv && f) {
      f.style.width = (Math.min(1, ms / pv.ms) * 100).toFixed(1) + "%";
      $("#tmr-bar").classList.toggle("over", ms > pv.ms);
    }
  }
  function syncStw() {
    const b = $("#stw");
    if (!b) return;
    const wd = wkDay(),
      doc = dayDoc(wd),
      st = stwState(doc);
    const show = st && (st !== "fin" || (S.tab === "today" && S.sel === wd));
    patchTmr();
    if (!show) {
      b.hidden = true;
      return;
    }
    // on Today, while the banner's timer row is on screen, the header copy steps back.
    // Measure and set "dim" before un-hiding, so the pill never flashes in and fades out.
    const row = S.tab === "today" && S.sel === wd && $("#tmr");
    let onScreen = false;
    if (row && !row.hidden) {
      const r = row.getBoundingClientRect();
      onScreen = r.bottom > 70 && r.top < innerHeight;
    }
    const wasHidden = b.hidden;
    if (wasHidden) {
      b.style.transition = "none";
      b.classList.toggle("dim", onScreen);
      b.hidden = false;
      void b.offsetWidth;
      b.style.transition = "";
    } else b.classList.toggle("dim", onScreen);
    b.dataset.s = st;
    const ms = sessionMs(doc);
    $("#stw-t").textContent = fmtDur(ms);
    b.querySelector(".stw-i").innerHTML =
      st === "fin"
        ? CK_IC
        : st === "run"
          ? SW_IC
          : '<svg class="i" viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"/></svg>';
    b.setAttribute(
      "aria-label",
      `Workout time ${fmtDur(ms)}${st === "run" ? "" : st === "fin" ? ", finished" : ", paused"}. Tap to open the timer`,
    );
    if (wasHidden && !onScreen && !REDUCED && b.animate)
      b.animate(
        [
          { transform: "scale(.6)", opacity: 0 },
          { transform: "scale(1)", opacity: 1 },
        ],
        { duration: 420, easing: "cubic-bezier(.3,1.5,.5,1)" },
      );
  }

  function stwAct(a) {
    const d = wkDay();
    const doc = ensureDay(d);
    const now = Date.now();
    if (a === "stw") {
      if (S.tab !== "today") {
        go("today");
      }
      if (S.sel !== d) {
        S.sel = d;
        S.edit = false;
        S.open.clear();
        render(false);
      }
      scrollTo({
        top: 0,
        behavior: REDUCED ? "auto" : "smooth",
      });
      setTimeout(() => {
        const r = $("#tmr");
        if (r) {
          r.classList.remove("flash");
          r.offsetWidth;
          r.classList.add("flash");
        }
      }, 350);
      return;
    }
    if (a === "stwstart") {
      if (doc.start || doc.done) {
        return;
      }
      doc.start = now;
      doc.last = now;
      doc.pms = 0;
      delete doc.pz;
      SND.tick();
      touch("d" + d);
      syncStw();
      if (S.tab === "today" && S.sel === d) {
        const bm = $("#bmeta");
        if (bm) {
          bm.textContent = bannerMeta(d);
        }
      }
      fightIntro(d);
      if (S.tab === "today" && S.sel === d && notTiles()) {
        setTimeout(
          () => {
            if (S.tab === "today") {
              if (focusOn()) {
                fxSync();
                return;
              }
              flipList();
            }
          },
          REDUCED ? 0 : 200,
        );
      }
      return;
    }
    if (!(!doc.start || doc.done)) {
      if (a === "stwpause") {
        if (doc.last && now - doc.last > IDLE) {
          doc.pz = doc.last;
        } else {
          doc.pz = now;
        }
      }
      if (a === "stwgo") {
        stwWake(doc, now);
        doc.last = now;
      }
      if (a === "stwreset") {
        if (!STWR) {
          STWR = 1;
          clearTimeout(stwAct.t);
          stwAct.t = setTimeout(() => {
            STWR = 0;
            syncStw();
          }, 3e3);
          syncStw();
          return;
        }
        STWR = 0;
        clearTimeout(stwAct.t);
        if (!(counts(d).ok > 0 || Object.keys(doc.wu || {}).length > 0)) {
          delete doc.start;
          delete doc.last;
          delete doc.pms;
          delete doc.pz;
          toast("Timer cleared. Tap Start workout when you begin");
        } else {
          const paused = !!doc.pz;
          doc.start = now;
          doc.pms = 0;
          doc.last = now;
          if (paused) {
            doc.pz = now;
          } else {
            delete doc.pz;
          }
          toast("Timer reset to 0:00");
        }
      }
      touch("d" + d);
      syncStw();
      if (S.tab === "today" && S.sel === d) {
        const bm = $("#bmeta");
        if (bm) {
          bm.textContent = bannerMeta(d);
        }
      }
    }
  }
  const SW_PLAY = '<svg class="i" viewBox="0 0 24 24"><path d="M8 5.5l10 6.5-10 6.5z"/></svg>';
  const SW_IC =
    '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.8M9.8 2.8h4.4M12 2.8V6M18.2 6.6l1.4-1.4"/></svg>';
  const CK_IC = '<svg class="i" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  setInterval(() => {
    if (!document.hidden) {
      syncStw();
    }
    if (!T && glowEl && glowEl.classList.contains("on") && !glowEl.classList.contains("over")) {
      restGlow(null);
    }
  }, 1e3);
  if (needsOB()) {
    obOpen();
  } else {
    setTimeout(maybeTour, 1400);
  }
  setTimeout(() => maybeNews(), 2200);
  setTimeout(() => {
    try {
      checkMuscleRanks();
    } catch {}
  }, 300);
  setTimeout(() => {
    try {
      checkQuest();
    } catch {}
  }, 1800);
  setTimeout(() => {
    try {
      if (S.mode !== "loading") {
        checkTrophies(false);
      }
    } catch {}
  }, 2600);
  addEventListener(
    "scroll",
    () => {
      if (S.tab === "today") {
        const b = $("#stw");
        if (b && !b.hidden) {
          const row = $("#tmr");
          let on = false;
          if (row && !row.hidden && S.sel === wkDay()) {
            const r = row.getBoundingClientRect();
            on = r.bottom > 70 && r.top < innerHeight;
          }
          b.classList.toggle("dim", on);
        }
      }
    },
    {
      passive: true,
    },
  );

  function syncLevelBadge(t) {
    const b = $("#lvlbtn");
    if (!b) {
      return;
    }
    applyFrame();
    if (!t && xpLandAt > Date.now()) {
      clearTimeout(xpBadgeT);
      xpBadgeT = setTimeout(() => syncLevelBadge(true), xpLandAt - Date.now() + 30);
      return;
    }
    const v = levelNow();
    const k = v.L + ":" + v.into;
    if (k === LVK) {
      return;
    }
    const grew = LVK && +LVK.split(":")[0] < v.L;
    const o = LVK && +LVK.split(":")[0] === v.L;
    LVK = k;
    if (grew) {
      const up = checkLevel();
      if (up) {
        lvlFX(up);
      }
    }
    const i = b.querySelector(".lvl-pb i");
    if (o && i) {
      i.style.width = ((v.into / v.need) * 100).toFixed(1) + "%";
      b.setAttribute("aria-label", `Level ${v.L}, ${v.name}. ${v.need - v.into} points to the next level`);
      return;
    }
    b.style.setProperty("--t", v.col);
    b.innerHTML =
      lvlBadge(v, 38) +
      `<i class="lvl-pb"><i style="width:${((v.into / v.need) * 100).toFixed(1)}%"></i></i>`;
    b.setAttribute("aria-label", `Level ${v.L}, ${v.name}. ${v.need - v.into} points to the next level`);
    if (grew && !REDUCED && b.animate) {
      b.animate(
        [
          {
            transform: "scale(1)",
          },
          {
            transform: "scale(1.25)",
          },
          {
            transform: "scale(1)",
          },
        ],
        {
          duration: 520,
          easing: "cubic-bezier(.3,1.5,.5,1)",
        },
      );
    }
  }
  /* What's new: shown once after an update (Settings → What's new lists the recent ones) */
  const APP_VER = "2026-12-26j";

  const NEWS = [
    {
      v: "2026-12-26h",
      d: "26 Dec",
      items: [
        [
          "var(--pull)",
          "The next set comes by itself",
          "In focus mode, the page moves on when the rest is over. The extra rest you take is shown there in small. Didn't say how the set felt? The question waits in the … menu.",
        ],
      ],
    },
    {
      v: "2026-12-26g",
      d: "26 Dec",
      items: [
        [
          "var(--good)",
          "A box for every set",
          "In focus mode, each exercise has one small box per set, ticked when it's done. The rest panel says which set comes next: Set 2 of 3.",
        ],
      ],
    },
    {
      v: "2026-12-26f",
      d: "26 Dec",
      items: [
        [
          "var(--push)",
          "Your 2026",
          "Five short stories about your year: how much you lifted (in animals), the lift that grew the most, and your gym animal. Open them from Today or Progress, then share the last one as a picture.",
        ],
      ],
    },
    {
      v: "2026-12-26e",
      d: "26 Dec",
      items: [
        [
          "var(--pull)",
          "Focus mode fits your phone",
          "No more empty space at the top or under the rest timer, and the screen stays still when you swipe. Your level is at the top: tap it to see your points.",
        ],
        [
          "var(--good)",
          "Sets left",
          "Focus mode now tells you how many sets are left, for the exercise and for the whole workout.",
        ],
      ],
    },
    {
      v: "2026-12-26c",
      d: "26 Dec",
      items: [
        [
          "var(--warn)",
          "Warm-up in focus mode",
          "Before the first set of an exercise, focus mode now shows its warm-up on its own screen: every step and weight, to tick as you go. The rest before a new exercise shows it too.",
        ],
      ],
    },
    {
      v: "2026-12-26b",
      d: "26 Dec",
      items: [
        [
          "var(--pull)",
          "Focus mode",
          "Tap the frame button at the top of Today: only the exercise, two big numbers and the rest timer. Tap a number to type it. Tap the button again for the full screen, even in the middle of a workout.",
        ],
        [
          "var(--good)",
          "Weak, Normal, Strong",
          "This replaces Easy, Good, Hard, Max. Say how you feel before you start and after your sets, and the coach changes your targets right away: lighter when you're weak, a step up when you're strong.",
        ],
        [
          "var(--warn)",
          "Weak days don't count",
          "A weak session or exercise stays in your log, but your next targets, your stats and your trend start from your last normal or strong one. Records, points and your streak still count.",
        ],
      ],
    },
    {
      v: "2026-12-26a",
      d: "26 Dec",
      items: [
        [
          "var(--pull)",
          "See your extra rest",
          "When your rest is over, the timer keeps going and counts the extra time, like +0:25, until you tick your next set. Tap Hide to close it. Nothing is saved.",
        ],
      ],
    },
    {
      v: "2026-12-11b",
      d: "11 Dec",
      items: [
        [
          "var(--core)",
          "Real sleep time from your watch",
          "Sleep now shows the time you actually slept, as Garmin measures it, without the moments you were awake in the night. Lights out, wake-up and awake time stay visible. The coach and your sleep stats use it too.",
        ],
      ],
    },
    {
      v: "2026-12-09j",
      d: "9 Dec",
      items: [
        [
          "var(--pull)",
          "Swap to any exercise",
          "Tap Swap on an exercise: the suggested swap is still there, and Choose another exercise lets you search every exercise in the app. Then pick Just today or Every time.",
        ],
      ],
    },
    {
      v: "2026-12-09i",
      d: "9 Dec",
      items: [
        [
          "var(--good)",
          "Smarter coach",
          "Rate each set in one tap (Easy, Good, Hard, Max) and the coach uses it. It now also weighs how today is going so far, when you last trained the same muscle, how your past weight jumps went, your goal, exam and travel weeks, and possible records. Every tip lists the factors it used.",
        ],
        [
          "var(--muted)",
          "Hide the coach",
          "Tap Hide on the coach card, or choose In exercises or Off in Settings, Smart coach.",
        ],
      ],
    },
    {
      v: "2026-12-09h",
      d: "9 Dec",
      items: [
        [
          "var(--good)",
          "Smart coach",
          "A coach plans every lift from your own history: estimated max and its 8-week trend, last session, sleep, energy and the training phase. Pick one of its options per exercise or apply them all, and it always explains why, how and the goal.",
        ],
        [
          "var(--pull)",
          "Last session on Today",
          "Sets, volume, time, records and the change per lift from your last session of the same workout.",
        ],
      ],
    },
    {
      v: "2026-12-09g",
      d: "9 Dec",
      items: [
        [
          "var(--pull)",
          "Cleaner exercise while you log",
          "The open exercise is shorter and calmer: a one-line warm-up, flat weight and rep boxes, last time and the goal grouped at the bottom, no repeated Up next label.",
        ],
        [
          "var(--good)",
          "A bit more contrast",
          "Grey text and outlines are slightly stronger so everything is easier to read.",
        ],
      ],
    },
    {
      v: "2026-12-09f",
      d: "9 Dec",
      items: [
        [
          "var(--push)",
          "Colorful top bar",
          "When you scroll, the top bar keeps the colors of the page instead of turning black.",
        ],
      ],
    },
    {
      v: "2026-12-09e",
      d: "9 Dec",
      items: [
        [
          "var(--core)",
          "Color everywhere",
          "The page, cards, sheets and bars now take a tint of your colors instead of plain black or grey. Pick Plain, Color or Vivid and the tint color in Settings.",
        ],
        ["var(--pull)", "No more accidental zoom", "Pinching or double-tapping no longer zooms the app."],
      ],
    },
    {
      v: "2026-12-09d",
      d: "9 Dec",
      items: [
        [
          "var(--good)",
          "Easier to read",
          "Start workout, the selected night on Sleep and the numbers in coloured circles now use dark text in dark mode, so they read clearly. Grey text and orange warnings are a bit darker in light mode, and the freeze chip and warm-up tick are easier to tap.",
        ],
      ],
    },
    {
      v: "2026-12-09c",
      d: "9 Dec",
      items: [
        [
          "var(--pull)",
          "Clear edges everywhere",
          "Every card, tile, button and list now has a thin outline, so each block stands out clearly from the background, in light and dark.",
        ],
      ],
    },
    {
      v: "2026-12-09b",
      d: "9 Dec",
      items: [
        [
          "var(--legs)",
          "Fewer boxes",
          "What I ate today, the Meal plan and Before bed tonight are now clean lines with thin dividers instead of boxes inside boxes. The Finish workout button stays quiet until you start, and the arrows on the Progress tiles are softer.",
        ],
      ],
    },
    {
      v: "2026-12-09a",
      d: "9 Dec",
      items: [
        [
          "var(--pull)",
          "A calmer Today",
          "List and Timeline now open on a clear overview: the workout name, Start, and one clean line per exercise. The exercise you are on opens once you start. List shows your exercises as one tidy list, Timeline as a thin path with small dots. Protein, sleep, weight, streak and the coach line moved under the workout, in Your day.",
        ],
      ],
    },
    {
      v: "2026-12-08e",
      d: "8 Dec",
      items: [
        [
          "var(--pull)",
          "A cleaner Track style",
          "Track keeps its italic headlines and big numbers, but labels, exercise names, buttons and the tab bar now use calm upright type. The diagonal stripes, striped bars and dashed lines are gone, every card has the same single cut corner, and the active tab is marked by a thin line instead of a big coloured block.",
        ],
      ],
    },
    {
      v: "2026-12-08d",
      d: "8 Dec",
      items: [
        [
          "var(--push)",
          "A background with color",
          "The page behind your cards now picks up a soft glow from your colors, so the app is no longer just black or white. Settings \u203A Appearance \u203A Background: Plain, Color or Vivid.",
        ],
      ],
    },
    {
      v: "2026-12-08c",
      d: "8 Dec",
      items: [
        [
          "#5B9DFF",
          "Three new colour sets",
          "Settings › Appearance › Colors now also has Midnight (deep navy), Mocha (warm espresso and sand) and Graphite (neutral grey). Each one changes the background in every theme, light and dark.",
        ],
      ],
    },
    {
      v: "2026-12-08b",
      d: "8 Dec",
      items: [
        [
          "#8E7CFF",
          "No more flash on the level button",
          "The white light that swept across the level badge in the top bar every few seconds is gone.",
        ],
      ],
    },
    {
      v: "2026-12-08a",
      d: "8 Dec",
      items: [
        [
          "#8E7CFF",
          "Cleaner top bar",
          "The top bar and the strip under the clock are now one smooth frosted surface. No more hard edge under the clock, and colours from the cards no longer smear through it when you scroll.",
        ],
        [
          "#FF6A2B",
          "Smoother Track style",
          "Switching tabs in Track now dashes the cards in straight away instead of wiping them in from an empty screen. Cards no longer jump a little after they appear while you scroll, the bottom bar stands out from the cards, and the header speed lines, sets bar stripes and current-exercise marker no longer move all the time.",
        ],
        [
          "#35C46D",
          "Ticking a box no longer redraws the page",
          "Ticking creatine, water, a meal or any other box now only changes that box. Before, the whole screen slid or wiped back in, most visibly in the Track style.",
        ],
        [
          "#4A90FF",
          "Small visual fixes",
          "The sets bar at the top of Today is visible again in the Light and Soft themes, and the best streak and workouts numbers on Progress no longer break over two lines on small screens.",
        ],
      ],
    },
    {
      v: "2026-12-02a",
      d: "2 Dec",
      items: [
        [
          "#FFC53D",
          "Level up first, then your chest",
          "When a bonus quest chest and a level-up land together, the level-up shows first and the chest opens after it, so you can see what you got.",
        ],
        [
          "#4A90FF",
          "Superset or normal sets",
          "Exercises paired in a superset now have a Superset / Normal switch on their card. Normal gives the full rest after each set instead of the short 15 s switch. Your choice is kept for next time.",
        ],
      ],
    },
    {
      v: "2026-11-29m",
      d: "29 Nov",
      items: [
        [
          "#35C46D",
          "Your photo and settings stay put",
          "Fixed a bug that wiped this phone's settings when the app started with a profile photo saved: the photo vanished, sounds came back on, and other settings reset after each update. Your workouts were never lost.",
        ],
        [
          "#F0AE2E",
          "Artwork, round three",
          "The physique is now a lit statue with soft muscle shading and real shoulders. Medals have turned-metal rings, bevelled rims, a light sweep and woven ribbons; the top tiers carry a gem. The chest has real wood grain, knots, a soft shadow, and a crown and pearls inside.",
        ],
      ],
    },
    {
      v: "2026-11-29l",
      d: "29 Nov",
      items: [
        [
          "#4A90FF",
          "Sharper finish everywhere",
          "Cards, tiles and buttons have their fine edge and soft shadow back (a bug had removed them). Settings sections have icons, the workout recap has icons, and text wraps more evenly.",
        ],
        [
          "#35C46D",
          "Small fixes",
          "Day options fit on one row, long day names in the plan editor no longer get cut, streak ticks are white and clear, finished exercises without numbers say how many sets you did, and buttons at the bottom of long sheets keep their full size.",
        ],
      ],
    },
    {
      v: "2026-11-29k",
      d: "29 Nov",
      items: [
        [
          "#F0AE2E",
          "New artwork",
          "Medals with striped ribbons, milled edges, laurels and tier stars; a treasure chest with grained wood, riveted gold and coins inside; a sculpted physique with real muscle groups and light.",
        ],
      ],
    },
    {
      v: "2026-11-29j",
      d: "29 Nov",
      items: [
        [
          "var(--push)",
          "Fight-night intro",
          "Tap Start workout: the day's name slams in, then 3, 2, 1, GO! Tap to skip, or turn it off in Settings \u2192 Workout screen.",
        ],
        [
          "var(--warn)",
          "The screen breathes while you rest",
          "Its edges glow in the workout's color, turn orange near the end and red when it's time. Settings \u2192 Rest timer.",
        ],
        [
          "#FFC53D",
          "Slot-machine recap",
          "At the end, your time, sets, volume and records spin and stop one by one. Share card makes an image of it.",
        ],
        [
          "var(--pull)",
          "Cosmetics",
          "Settings \u2192 Appearance: badge frames (Glow, Orbit, Flames, Rainbow, Electric) and confetti styles (Stars, Gold coins, Embers, Hearts, Emoji) that unlock as you level up.",
        ],
      ],
    },
    {
      v: "2026-11-29i",
      d: "29 Nov",
      items: [
        [
          "#FFC53D",
          "Points that fly",
          "Every set sends glowing points flying into your level badge, and its bar fills up as they land. A record or a finished workout sends a whole swarm.",
        ],
        [
          "#F0AE2E",
          "Treasure chest",
          "Finishing the bonus quest drops a chest that shakes, bursts open with coins and gems, and pours its points into your badge.",
        ],
        [
          "var(--push)",
          "Trophy case",
          "33 medals to unlock (workouts, streaks, records, tonnes lifted, early bird...). A new one spins in on its own screen. Find them all in Progress \u2192 Trophies.",
        ],
        [
          "var(--pull)",
          "Your physique",
          "Progress \u2192 Physique: a V-shaped figure on a lit stage that widens with your level and your muscle ranks, next to your level-1 outline.",
        ],
      ],
    },
    {
      v: "2026-11-29h",
      d: "29 Nov",
      items: [
        [
          "var(--push)",
          "Progress at a glance",
          "Progress is now a set of small tiles, each with its number and a mini chart. Tap one to open its details right under it, tap again to close. Much shorter.",
        ],
        [
          "var(--pull)",
          "Friends fixes",
          "Your profile photo no longer disappears when another phone without a photo logs a set, and the Friends tab no longer draws itself twice.",
        ],
        [
          "var(--legs)",
          "Tiles in motion",
          "The tiles pop in one after the other, their lines draw themselves and the bars grow.",
        ],
      ],
    },
    {
      v: "2026-11-29g",
      d: "29 Nov",
      items: [
        [
          "var(--pull)",
          "More movement",
          "Tabs slide in from the side you tapped, cards further down rise in as you scroll, and the header glasses over and tucks its title in.",
        ],
        [
          "var(--legs)",
          "A living session path",
          "The finished part of your path fills in step by step with light running along it, and the exercise you're on pings.",
        ],
        [
          "var(--push)",
          "Little touches",
          "Your level badge catches the light and floats on its page, windows spring up with their content following, and rows give a little under your finger.",
        ],
      ],
    },
    {
      v: "2026-11-29f",
      d: "29 Nov",
      items: [
        [
          "var(--push)",
          "Your real level badge, everywhere",
          "The header, the level page, the titles list and Friends now show your whole badge with its wings and spikes, not just a number. A thin bar under the header badge shows how close the next level is.",
        ],
        [
          "var(--legs)",
          "Cleaner Today, Food and Progress",
          "The coach message and the bonus quest share one line (tap it to read both). Food opens with your protein still to go in big, and the streak and sleep cards say less, bigger.",
        ],
        [
          "var(--pull)",
          "Nicer charts",
          "Smooth lines with a fading fill, a gold star on your latest records and the current value pinned under the last point.",
        ],
        [
          "var(--core)",
          "Friends podium",
          "Before you sign in, Friends shows a podium with your badge on top and what the weekly race brings.",
        ],
      ],
    },
    {
      v: "2026-11-29e",
      d: "29 Nov",
      items: [
        [
          "var(--push)",
          "Fun animations in Classic",
          "Each set pops its count out of the check, a record throws a gold sticker and a burst of stars, a finished exercise stamps a big check, and the end of a workout sets off fireworks. Tabs and screens bounce a little too.",
        ],
      ],
    },
    {
      v: "2026-11-29d",
      d: "29 Nov",
      items: [
        [
          "var(--legs)",
          "A tighter Today",
          "The days at the top now sit on one slim line, and protein, sleep, weight and streak fit side by side without scrolling.",
        ],
        [
          "var(--pull)",
          "Rest timer in the Track look",
          "The floating rest timer now matches Track: a dark block, italic buttons and a striped lane that empties as your rest runs down. Small buttons in Settings no longer break onto two lines.",
        ],
      ],
    },
    {
      v: "2026-11-29c",
      d: "29 Nov",
      items: [
        [
          "var(--push)",
          "New look: Track",
          "Italic sport type, cut corners, slanted shapes and a running-lane progress bar. Your colors and theme stay. Switch back any time in Settings \u2192 Style.",
        ],
        [
          "var(--legs)",
          "Faster, harder animations",
          "A done set dashes in, its numbers zoom in from the side, and a record drops a chequered flag, shakes the card and runs a banner across the screen.",
        ],
      ],
    },
    {
      v: "2026-11-29b",
      d: "29 Nov",
      items: [
        [
          "var(--legs)",
          "Today is a timeline",
          "Your session is now a path: finished exercises shrink to one line, the one you're on opens, and the rest timer shows right between your sets. The big coloured block is gone.",
        ],
        [
          "var(--pull)",
          "Day options in \u22EF",
          "Express, exam week, travel, sick, edit plan and reorder now live behind the \u22EF button next to the workout name.",
        ],
        [
          "var(--push)",
          "Quick chips",
          "Protein left, last night's sleep, your weight and your streak sit in one row at the top of Today. Tap one to jump there.",
        ],
      ],
    },
    {
      v: "2026-11-29a",
      d: "29 Nov",
      items: [
        [
          "var(--push)",
          "Home is gone",
          "The app now opens on Today. The coach line and the level-up checks moved there; protein and sleep stay in their own tabs.",
        ],
        [
          "var(--pull)",
          "Muscle ranks in Progress",
          "Your muscle ranks now live in Progress, next to your lifts.",
        ],
        [
          "var(--legs)",
          "Progress folds up",
          "Every Progress section is now a drop-down with a one-line summary. Tap a title to open it; the app remembers which ones you keep open.",
        ],
      ],
    },
    {
      v: "2026-11-28e",
      d: "28 Nov",
      items: [
        [
          "var(--push)",
          "Tiles in your order",
          "Tiles now follow the order of your session and are numbered like in the list. The exercise you're on stays in its place, finished ones above it shrink, and supersets say which tile they go with.",
        ],
      ],
    },
    {
      v: "2026-11-28d",
      d: "28 Nov",
      items: [
        [
          "var(--warn)",
          "Warm-up on the tile",
          "In the tiles layout, the exercise you're on shows its warm-up sets before set 1. Tap Warm-up done (the rest timer starts) or Skip to go straight to set 1.",
        ],
      ],
    },
    {
      v: "2026-11-28c",
      d: "28 Nov",
      items: [
        [
          "var(--push)",
          "Exercises first once you start",
          "As soon as you start the timer or tick a set, the day's banner shrinks to one line with the timer, and Full/Express, Edit plan and the chips move below your exercises.",
        ],
        [
          "var(--good)",
          "Better tiles",
          "The exercise you're on is now a wide tile at the top, with its picture, last time's sets and a big Log set button. Each tile shows one bar per set.",
        ],
      ],
    },
    {
      v: "2026-11-28b",
      d: "28 Nov",
      items: [
        [
          "var(--push)",
          "Today in tiles",
          "Settings \u2192 Workout screen \u2192 Today layout \u2192 Tiles. Each exercise is a square with its sets done. Tap one to log it, or tap Log set on the one you're on.",
        ],
        [
          "var(--pull)",
          "The crystal is everywhere",
          "Muscle levels, the titles list and your friends' levels now use the same crystal as your level badge.",
        ],
      ],
    },
    {
      v: "2026-11-28a",
      d: "28 Nov",
      items: [
        [
          "var(--pull)",
          "A new level badge",
          "Your level is now a crystal that gets a new part at every level: wings, spikes, an orbit ring, moon crystals, a halo\u2026 Your level page tells you what the next level adds.",
        ],
        [
          "var(--push)",
          "Dropsets",
          "Turn on Dropsets under any weighted exercise. Each set gets a drop line right under it: take about 25% off and keep going, no rest. Your choice is kept for next time.",
        ],
        [
          "var(--good)",
          "One set less, same points",
          "With dropsets, an exercise of 3 sets or more does one set less. Each drop is worth half a set, so 2 sets with a drop each count like 3 sets, for your level and your muscles.",
        ],
        ["var(--core)", "Rest weeks stay easy", "Dropsets pause by themselves in deload and re-entry weeks."],
      ],
    },
    {
      v: "2026-11-27a",
      d: "27 Nov",
      items: [
        [
          "var(--sick)",
          "Sick mode",
          "Sick? Tap Sick on the Today tab, or Settings \u2192 Sick mode. Your streak pauses: it doesn't break, and it doesn't grow. You can start it from a few days back if you forgot.",
        ],
        [
          "var(--sick)",
          "Your sick days, counted",
          "Progress and your level page show how many sick days your streaks went through. Friends never see them.",
        ],
      ],
    },
    {
      v: "2026-11-24c",
      d: "24 Nov",
      items: [
        [
          "var(--pull)",
          "Build your own plan",
          "New option when you set up the app, and in Settings \u2192 Your program \u2192 Start over: pick your training days, then choose every exercise yourself.",
        ],
        [
          "var(--push)",
          "A real exercise picker",
          "Search by name, filter by muscle, add several at once. Today \u2192 Edit plan takes you there in one tap.",
        ],
        [
          "var(--good)",
          "Your own exercises",
          "Not in the list? Create it: a name, its muscle, and whether you log weight and reps, reps only, or time held. It gets its own history, records and muscle points.",
        ],
      ],
    },
    {
      v: "2026-11-24b",
      d: "24 Nov",
      items: [
        [
          "var(--good)",
          "Opens faster",
          "The app gets your data ready about 5 times faster when it opens, and the app itself is lighter. Settings \u2192 Problem log shows how long the last opening took.",
        ],
      ],
    },
    {
      v: "2026-11-24a",
      d: "24 Nov",
      items: [
        [
          "var(--push)",
          "The opening plays in full",
          "After a while away, the phone needs a moment to load the app. The opening animation now waits for it and then plays from the start, instead of being half skipped.",
        ],
      ],
    },
    {
      v: "2026-11-23a",
      d: "23 Nov",
      items: [
        [
          "#F0AE2E",
          "Bonus quests stay put",
          "The day's quest is chosen once and stays, even if you move, skip or swap exercises. A quest you already finished today is given when you open the app.",
        ],
        [
          "var(--push)",
          "Extra sets fold like the rest",
          "An exercise with an extra set now folds away once every set is ticked.",
        ],
      ],
    },
    {
      v: "2026-11-22m",
      d: "22 Nov",
      items: [
        [
          "var(--good)",
          "Quieter, sturdier saving",
          "The phone's storage was getting full with extra copies, so some saves didn't stick. Those copies moved to the phone's larger storage. Repairs now happen quietly and are listed in Settings \u2192 Your data.",
        ],
        [
          "var(--core)",
          "No more level-up bursts",
          "Opening the app no longer shows a pile of muscle level-ups for things that were simply restored.",
        ],
      ],
    },
    {
      v: "2026-11-22k",
      d: "22 Nov",
      items: [
        [
          "var(--core)",
          "Muscle ranks, redone",
          "Your strongest muscle, your average level and how many are Gold or better at a glance, a bar showing your ranks, and one clear row per muscle with its way to the next level.",
        ],
        [
          "var(--push)",
          "A bolder race",
          "This week's race is now big bars with everyone's photo inside: the leader's shines in gold, and the ring around your photo is your progress to the next level.",
        ],
      ],
    },
    {
      v: "2026-11-22j",
      d: "22 Nov",
      items: [
        [
          "var(--push)",
          "Swaps always work",
          "A swap you pick for the day is applied every time, also in travel mode and injury mode (injury mode only makes it lighter).",
        ],
        [
          "var(--core)",
          "A new look for your muscles",
          "The body on Home is lit up like a stage: rounded muscles, a glow on your best ones, and the level of your three strongest right on the body.",
        ],
        [
          "#F0AE2E",
          "Friends, polished",
          "Your card shows your place this week, streak and regularity. Medals in the race, and the table is easier to follow.",
        ],
      ],
    },
    {
      v: "2026-11-22i",
      d: "22 Nov",
      items: [
        [
          "var(--push)",
          "A new Friends tab",
          "This week is now a race: everyone's lane, the leader in gold, and how many points you need to pass the next person.",
        ],
        [
          "#F0AE2E",
          "Everything side by side",
          "Level, regularity, streaks, best lifts and every muscle in one table, one column per friend. No more switching: the best of each row is in gold.",
        ],
      ],
    },
    {
      v: "2026-11-22h",
      d: "22 Nov",
      items: [
        [
          "var(--core)",
          "Timed holds",
          "Plank, side plank and suitcase hold are timed now: tap Start on a set, hold as long as you can, tap to stop. The goal is a little more than your best last time, and beating your best is a record. Per-side holds switch sides by themselves after 5 s.",
        ],
        ["var(--pull)", "Stretches too", "Stretches get the same timer with a fixed 30 s."],
        [
          "var(--good)",
          "Backups you can see",
          "Settings \u2192 Your data shows where your data is and every online backup. Open one to see what it has that your phone doesn't, then bring it back in one tap. Backups now happen by themselves, a couple of minutes after you log something.",
        ],
      ],
    },
    {
      v: "2026-11-22g",
      d: "22 Nov",
      items: [
        [
          "var(--good)",
          "Your data is safe",
          "The phone is the main copy, saved twice on the phone. Syncing with your account can only add to it: nothing you logged is ever replaced or removed by another copy.",
        ],
        [
          "var(--pull)",
          "Backups you can bring back",
          "A full backup every day on the phone and in your account (14 days kept). Settings \u2192 Your data and backups: check any of them and add back what's missing.",
        ],
      ],
    },
    {
      v: "2026-11-22f",
      d: "22 Nov",
      items: [
        [
          "var(--push)",
          "Player cards",
          "This week's top three are dealt as cards, face down, then flipped: the leader lands last, gets the crown and the shine. Tap a card to turn it over for streak, regularity and records.",
        ],
        [
          "var(--pull)",
          "Opens once, smoothly",
          "The Friends tab no longer draws itself twice: it opens with your last board, waits a moment for fresh numbers, then deals the cards once.",
        ],
        [
          "var(--good)",
          "Frame your photo",
          "After choosing a profile photo, drag it and pinch (or use the slider) to frame it in the circle.",
        ],
        [
          "var(--core)",
          "Opening the app",
          "The screen edges now match the loading screen from the very first frame.",
        ],
      ],
    },
    {
      v: "2026-11-22e",
      d: "22 Nov",
      items: [
        [
          "var(--push)",
          "A podium every week",
          "The Friends tab opens on this week's podium: the top three stand on stacks of plates, the leader gets the crown.",
        ],
        [
          "var(--pull)",
          "Muscles, head to head",
          "Pick a friend and compare every muscle: their rank, yours, and the score of the match.",
        ],
        [
          "var(--good)",
          "Your photo",
          "Tap your picture in the Friends tab to add a profile photo. Invite now folds away until you need it.",
        ],
      ],
    },
    {
      v: "2026-11-22d",
      d: "22 Nov",
      items: [
        [
          "var(--push)",
          "Friends tab, redone",
          "The four boards work even before you add anyone, so you see your own week, regularity, records and muscles. Send your code in one tap; typing a friend's code opens its own small screen.",
        ],
        [
          "var(--pull)",
          "Tab bar fix",
          "After typing on iPhone, the bottom bar could stay lifted above the bottom of the screen. It now snaps back.",
        ],
      ],
    },
    {
      v: "2026-11-22c",
      d: "22 Nov",
      items: [
        [
          "var(--push)",
          "Friends tab",
          "Everything about friends now has its own tab: this week's points, regularity, records and muscle levels. Move or hide it in Settings \u2192 Tabs.",
        ],
        [
          "var(--pull)",
          "Your program",
          "Settings \u2192 Your program: change which day you train what, swap exercises, sets and reps, or start from another template. Days you already trained keep their plan.",
        ],
        [
          "var(--good)",
          "Ready for friends",
          "On a new phone, the app asks for a program, training days and body numbers, and works out food targets from them. Rest days never break a streak.",
        ],
      ],
    },
    {
      v: "2026-11-22b",
      d: "22 Nov",
      items: [
        [
          "var(--good)",
          "Your account",
          "Settings \u2192 Account: a private online copy of everything, so a new phone gets it all back. Only you can read it.",
        ],
        [
          "var(--push)",
          "Friends and leaderboard",
          "Add friends with a 6-letter code and compare points this week, regularity, records and muscle levels. They never see your sleep, weight or food.",
        ],
      ],
    },
    {
      v: "2026-11-22a",
      d: "22 Nov",
      items: [
        [
          "var(--pull)",
          "Easy weeks make sense",
          "Re-entry weeks suggest about 70% of your old weights. Deload and re-entry weeks no longer ask for more reps, more weight or extra sets, and their times are only compared with each other.",
        ],
        [
          "var(--core)",
          "Sleep advice lines up",
          "Home, Today and Sleep now use the same limits: under 6 h, ease off; 6 to 7 h, train as planned and go to bed earlier.",
        ],
        [
          "var(--good)",
          "Late sessions and small screens",
          "A workout that goes past midnight stays on its day with its timer. Small screens (Display Zoom) no longer cut titles or slide sideways.",
        ],
      ],
    },
    {
      v: "2026-11-18e",
      d: "18 Nov",
      items: [
        [
          "var(--good)",
          "Supersets flow",
          "After a set of a superset, a 15 s switch to its partner. The full rest comes after the pair.",
        ],
        [
          "var(--pull)",
          "Timer fixes",
          "A finished workout keeps its time when you edit sets later, reopening it continues from where it stopped, and travel workouts get their own times.",
        ],
      ],
    },
    {
      v: "2026-11-18d",
      d: "18 Nov",
      items: [
        [
          "var(--pull)",
          "Plateau doctor",
          "When a lift hasn't moved for 3 sessions, its card says so and gives one fix: drop 10% and build back, a lower rep range for 3 weeks, or a swap for 4 weeks.",
        ],
        [
          "var(--warn)",
          "Injury mode",
          "Mark a sore shoulder, elbow, wrist, lower back or knee. For those days, what loads it is swapped, skipped or lighter, and the app asks at the end if it's better.",
        ],
        [
          "var(--legs)",
          "Travel mode",
          "Tap Travel above your workout: every day becomes a dumbbell, bench and body-weight version, until you switch it off.",
        ],
      ],
    },
    {
      v: "2026-11-18c",
      d: "18 Nov",
      items: [
        [
          "var(--warn)",
          "Bonus quests",
          "A small optional challenge in each workout, worth 25 points. It checks itself as you tick sets.",
        ],
        [
          "var(--push)",
          "Opening animation styles",
          "Iron, Bronze, Silver, Steel, Gold, Titan and Legend unlock with your titles. Pick one in Settings \u2192 Appearance, or keep your theme.",
        ],
        ["var(--pull)", "What's new", "This card. It shows up once after each update."],
        ["var(--legs)", "Polish", "A full check of every screen, with small fixes all over the app."],
      ],
    },
    {
      v: "2026-11-18b",
      d: "18 Nov",
      items: [
        [
          "var(--push)",
          "New opening animation",
          "Full screen, in your theme's colors, and it plays again when you come back to the app.",
        ],
        [
          "var(--core)",
          "Muscle ranks",
          "Every muscle levels up with its own sets. Tap one for its history, best lift and next session.",
        ],
        [
          "var(--legs)",
          "Extra set, quick weigh-in, Food guide",
          "+ Extra set under every exercise, weigh in from Home, and the food reference moved into one guide.",
        ],
      ],
    },
    {
      v: "2026-11-17",
      d: "17 Nov",
      items: [
        [
          "var(--good)",
          "Workout timer",
          "Start workout starts it, with pause, reset and your time compared with last time.",
        ],
        [
          "var(--core)",
          "Full-screen level up",
          "A big moment for every new level. Replay it from the level panel.",
        ],
      ],
    },
  ];
  function newsHTML(list) {
    return list
      .map(
        (n, i) =>
          `<div class="nw-v"><span class="lbl">${i === 0 ? "This update" : n.d}</span>${n.items.map(([c, h, t]) => `<div class="nw-i" style="--c:${c}"><i></i><div><b>${h}</b><span class="small muted">${t}</span></div></div>`).join("")}</div>`,
      )
      .join("");
  }
  function openNews(all) {
    const sh = $("#sheet");
    sh.classList.toggle("full", !!all);
    sh.style.setProperty("--c", "var(--push)");
    sh.innerHTML = `<div class="grab"></div><div class="nw-h"><span class="lbl" style="color:var(--push)">Updated · ${NEWS[0].d}</span><h2>What's new</h2></div>${newsHTML(all ? NEWS : NEWS.slice(0, 1))}
    ${all ? "" : `<button class="linkb" data-act="newsall" style="margin:2px 0 10px">Earlier updates</button>`}<button class="btn" data-act="close">Nice</button>`;
    showSheet();
  }
  function maybeNews(tries = 0) {
    let seen = null,
      toured = null;
    try {
      seen = localStorage.getItem("aub.ver");
      toured = localStorage.getItem("aub.tour");
    } catch (e) {}
    if (seen === APP_VER || navigator.webdriver) return; // (automated test browsers skip it)
    if (!seen && !toured) {
      try {
        localStorage.setItem("aub.ver", APP_VER);
      } catch (e) {}
      return;
    } // a brand-new install gets the tour instead
    if ($("#lvfx") || $("#tour") || $("#boot") || $("#sheet").classList.contains("show")) {
      if (tries < 8) setTimeout(() => maybeNews(tries + 1), 2000);
      return;
    }
    try {
      localStorage.setItem("aub.ver", APP_VER);
    } catch (e) {}
    openNews(false);
  }
  /* First-day tour: four short cards, shown once (Settings → Show the app tour brings it back) */
  const TOUR = [
    [
      "var(--good)",
      '<svg class="i" viewBox="0 0 24 24"><path d="M8 5.5l10 6.5-10 6.5z"/></svg>',
      "Start your workout",
      "Tap <b>Start workout</b> on Home or Today. The timer starts and you can compare with last time at the end.",
    ],
    [
      "var(--pull)",
      '<svg class="i" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
      "Tick each set",
      "Type the weight and reps, or just tap the circle to use last time's numbers. <b>+ Extra set</b> adds one more, <b>⋯</b> has notes, pain and skip.",
    ],
    [
      "var(--push)",
      '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.8M9.8 2.8h4.4M12 2.8V6"/></svg>',
      "Rest between sets",
      "A rest timer starts by itself after each set, with <b>+15</b> and <b>Skip</b>. It shows your last sessions of that exercise while you wait.",
    ],
    [
      "var(--core)",
      '<svg class="i" viewBox="0 0 24 24"><path d="M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z"/></svg>',
      "Level up",
      "Every set earns points. Your badge at the top levels up, and each muscle on Home gets its own rank. Train it more, it climbs faster.",
    ],
  ];
  function tour(i = 0) {
    let el = $("#tour");
    if (!el) {
      el = document.createElement("div");
      el.id = "tour";
      el.className = "tour";
      document.body.appendChild(el);
      el.addEventListener("click", (e) => {
        const b = e.target.closest("[data-tour]");
        if (!b) return;
        const v = b.dataset.tour;
        if (v === "skip" || v === "end") tourEnd();
        else tour(+v);
      });
    }
    const [c, ic, h, txt] = TOUR[i],
      last = i === TOUR.length - 1;
    el.innerHTML = `<div class="tour-card" style="--c:${c}" role="dialog" aria-modal="true" aria-label="${h}"><span class="tour-i">${ic}</span><span class="tour-n num">${i + 1} / ${TOUR.length}</span><h2>${h}</h2><p>${txt}</p>
    <div class="tour-dots">${TOUR.map((_, j) => `<i class="${j === i ? "on" : ""}"></i>`).join("")}</div>
    <div class="tour-b">${last ? "" : `<button class="linkb" data-tour="skip">Skip</button>`}<button class="btn" data-tour="${last ? "end" : i + 1}">${last ? "Let's go" : "Next"}</button></div></div>`;
  }
  function tourEnd() {
    try {
      localStorage.setItem("aub.tour", "1");
    } catch (e) {}
    const el = $("#tour");
    if (!el) return;
    el.classList.add("out");
    setTimeout(() => el.remove(), 300);
  }
  function maybeTour() {
    let seen = "1";
    try {
      seen = localStorage.getItem("aub.tour");
    } catch (e) {}
    if (seen || $("#ob") || $("#lvfx") || $("#sheet").classList.contains("show")) return;
    tour(0);
  }
  /* Level up: full-screen moment (badge, number rolling to the new level, rays, sparks). Any tap closes it. */
  function lvlFX(up, replay) {
    if (!replay && $(".qchest")) {
      return setTimeout(() => lvlFX(up, replay), 700);
    }
    if (!replay) {
      let best = 0;
      try {
        best = +(localStorage.getItem("aub.lvx") || 0);
      } catch {}
      if (up.L <= best) {
        return;
      }
      try {
        localStorage.setItem("aub.lvx", up.L);
      } catch {}
    }
    const old = $("#lvfx");
    if (old) {
      old.remove();
    }
    const v = levelNow();
    const tierNow = TIERS.filter(([n]) => up.L >= n).length - 1;
    const newTier = tierNow > up.tierIx;
    const parts = REDUCED
      ? ""
      : Array.from(
          {
            length: 28,
          },
          (_, i) =>
            `<i style="--a:${((i * 360) / 28 + Math.random() * 8).toFixed(0)}deg;--d:${(110 + Math.random() * 130).toFixed(0)}px;--s:${(0.3 + Math.random() * 0.25).toFixed(2)}s;--z:${(4 + Math.random() * 6).toFixed(0)}px"></i>`,
        ).join("");
    const el = document.createElement("div");
    el.className = "lvfx";
    el.id = "lvfx";
    el.style.setProperty("--t", v.col);
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", `Level up. Level ${up.L}, ${v.name}. Tap to close`);
    el.innerHTML = `<div class="lvfx-bg"></div><div class="lvfx-rays"></div><div class="lvfx-ring"></div><div class="lvfx-ring r2"></div><div class="lvfx-parts">${parts}</div>
    <div class="lvfx-c"><div class="lvfx-eb">Level up</div><div class="lvfx-badge">${lvlBadge(v, 156, false)}</div>
      <div class="lvfx-n">Level <span class="roll"><span><i>${up.L0 || up.L - 1}</i><i>${up.L}</i></span></span></div>
      <div class="lvfx-name">${newTier ? `New title \xB7 <b>${v.name}</b>` : v.name}</div>
      ${ascPart(up.L) ? `<div class="lvfx-part">New on your badge: <b>${ascPart(up.L)}</b></div>` : ""}
      <div class="lvfx-pts num">${v.need - v.into} point${v.need - v.into === 1 ? "" : "s"} to level ${up.L + 1}${(() => {
        const bs = BOOTS.find((b) => b[2] > (up.L0 || up.L - 1) && b[2] <= up.L && b[3]);
        const f = cosmUnlocks(up.L0 || up.L - 1, up.L);
        return (
          (bs ? `<br><span class="lvfx-new">New opening animation: ${bs[1]}</span>` : "") +
          (f ? `<br><span class="lvfx-new">${f}</span>` : "")
        );
      })()}</div>
</div><div class="lvfx-hint">Tap anywhere to continue</div>`;
    document.body.appendChild(el);
    const t0 = Date.now();
    let gone = false;
    const close = (e) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      if (!(gone || Date.now() - t0 < 450)) {
        gone = true;
        el.classList.add("out");
        setTimeout(() => el.remove(), REDUCED ? 0 : 320);
        document.removeEventListener("keydown", key);
      }
    };
    const key = (e) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        close(e);
      }
    };
    el.addEventListener("click", close);
    document.addEventListener("keydown", key);
    setTimeout(() => SND.pr(), REDUCED ? 0 : 420);
    if (SET().ui.confetti) {
      setTimeout(confetti, REDUCED ? 0 : 650);
    }
  }
  /* the level panel (tap the badge): level, freeze status, how points work, the titles still to come */
  function openLevel(upFrom) {
    const v = levelNow(),
      p = xpParts(),
      st = streaks(),
      t = today(),
      mon = mondayOf(t),
      sh = $("#sheet");
    const fr = new Set(st.frozen),
      DN = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const days = DN.map((n, i) => {
      const d = addD(mon, i),
        done = isDone(d),
        sk = !done && d <= t && sickOn(d),
        cls = done
          ? "on"
          : sk
            ? "sk"
            : fr.has(d)
              ? "fz"
              : d < t && !wkOf(d).light
                ? "miss"
                : d === t
                  ? "now"
                  : "";
      return `<div class="lw-d ${cls}" style="--c:${TYPES[wkOf(d).type]}"><i>${done ? IC.check : sk ? SICK_SVG : fr.has(d) ? `<svg class="i" viewBox="0 0 24 24">${IC_SNOW}</svg>` : ""}</i><span>${n}</span></div>`;
    }).join("");
    const skRow =
      st.paused || st.sickAll
        ? `<button class="lp-fz sk" data-act="sickopen" style="--c:var(--sick)"><span class="fz-i">${SICK_SVG}</span><div><b>${st.paused ? (sickNow() ? "Paused: you're sick" : "Paused today, back tomorrow") : `${st.sickAll} sick ${st.sickAll === 1 ? "day" : "days"} on your streaks`}</b><span class="small muted">${st.paused ? `It won't break, and it won't grow until you train again.${st.sickCur ? ` ${st.sickCur} sick ${st.sickCur === 1 ? "day" : "days"} in this streak so far.` : ""}` : `${st.sickCur ? `${st.sickCur} in this streak. ` : ""}Sick days pause your streak instead of breaking it.`}</span></div></button>`
        : "";
    const usedOn = st.frozen.find((x) => mondayOf(x) === mon);
    const fz = !st.freezeOn
      ? { c: "var(--muted)", h: "Streak freeze is off", s: "Turn it on in Settings → Streak freeze." }
      : usedOn
        ? {
            c: "var(--pull)",
            h: `Freeze used on ${fmt(usedOn, { weekday: "long" })}`,
            s: "It kept your streak alive. A new one is ready on Monday.",
          }
        : {
            c: "var(--pull)",
            h: "1 freeze left this week",
            s: CUSTOM()
              ? "If you miss one training day this week, your streak stays alive."
              : "If you miss one training day before Sunday, your streak stays alive.",
          };
    const row = (k, l, n, per) =>
      `<div class="lp-r"><span>${l}</span><span class="muted num">${n} × ${per}</span><b class="num">${n * per}</b></div>`;
    const ladder = TIERS.map(([L, nm, col], i) => {
      const st2 = i < v.tierIx ? "past" : i === v.tierIx ? "cur" : "next";
      return `<div class="lt ${st2}" style="--t:${col}">${lvlBadge({ L, col }, 26, false)}<b>${nm}</b><span class="num">${i === v.tierIx ? "now" : "level " + L}</span></div>`;
    }).join("");
    sh.classList.remove("full");
    sh.style.setProperty("--c", v.col);
    sh.innerHTML = `<div class="grab"></div>
    <div class="lp-hero${upFrom ? " up" : ""}" style="--t:${v.col}">${lvlBadge(v, 104)}<div class="lp-ht">${upFrom ? `<span class="lbl" style="color:var(--t)">Level up!</span>` : `<span class="lbl">Your level</span>`}
      <h2>Level ${v.L}</h2><b class="lp-tn">${v.name}</b>${upFrom && upFrom.tierIx < v.tierIx ? `<span class="small muted">New title unlocked</span>` : ""}<span class="small muted lp-next">Level ${v.L + 1} adds: ${ascPart(v.L + 1).toLowerCase()}</span></div></div>
    <div class="lp-prog"><div class="lvl-bar big"><i style="width:${((v.into / v.need) * 100).toFixed(1)}%"></i></div>
      <div class="small muted num lp-pl"><span>${v.into} / ${v.need} pts</span><span>${v.need - v.into} to level ${v.L + 1}${v.nextTier ? ` · ${v.nextTier.name} at ${v.nextTier.L}` : ""}</span></div></div>
    <div class="lp-sec"><div class="lp-st"><div><span class="lbl">Streak</span><b class="num">${st.cur} ${st.cur === 1 ? "day" : "days"}</b></div><span class="small muted">Best ${st.best}</span></div>
      <div class="lw">${days}</div>
      <div class="lp-fz" style="--c:${fz.c}"><span class="fz-i"><svg class="i" viewBox="0 0 24 24">${IC_SNOW}</svg></span><div><b>${fz.h}</b><span class="small muted">${fz.s}</span></div></div>${skRow}</div>
    <div class="lp-sec"><span class="lbl">Your points</span>
      ${row("s", "Finished sets", p.sets, 1)}${p.drops ? `<div class="lp-r"><span>Dropsets</span><span class="muted num">${p.drops} × ½</span><b class="num">${Math.floor(p.drops / 2)}</b></div>` : ""}${row("p", "Personal records", p.prs, 4)}${row("w", "Finished workouts", p.wk, 15)}${row("c", CUSTOM() ? "Core sessions" : "Sunday core sessions", p.core, 8)}${row("q", "Bonus quests", p.q, QUEST_PTS)}
      <div class="lp-r tot"><span>Total</span><span></span><b class="num">${v.xp}</b></div></div>
    <div class="lp-sec"><span class="lbl">Titles</span><div class="ladder">${ladder}</div></div>
    <button class="linkb lv-replay" data-act="lvreplay" style="--c:${v.col}"><svg class="i" viewBox="0 0 24 24"><path d="M8 5.5l10 6.5-10 6.5z"/></svg>Replay the level-up animation</button>
    <button class="btn" data-act="close" style="--c:${v.col}">${upFrom ? "Let's go" : "Close"}</button>`;
    showSheet();
    if (upFrom && !REDUCED) {
      const b = sh.querySelector(".lp-hero .lvl-svg");
      if (b && b.animate)
        b.animate(
          [
            { transform: "scale(.3) rotate(-25deg)", opacity: 0 },
            { transform: "scale(1.12) rotate(4deg)", opacity: 1, offset: 0.7 },
            { transform: "none", opacity: 1 },
          ],
          { duration: 750, easing: "cubic-bezier(.2,.9,.3,1.2)" },
        );
    }
  }
  // celebrate a new level once per phone (the first time, just remember the current level). Returns the level before, or null.
  function checkLevel() {
    const v = levelNow();
    let seen = null;
    try {
      const x = localStorage.getItem("aub.lvl");
      seen = x ? +x : null;
    } catch (e) {}
    if (seen == null || v.L < seen) {
      try {
        localStorage.setItem("aub.lvl", v.L);
      } catch (e) {}
      return null;
    }
    if (v.L === seen) return null;
    try {
      localStorage.setItem("aub.lvl", v.L);
    } catch (e) {}
    return { ...v, tierIx: TIERS.filter(([n]) => seen >= n).length - 1, L0: seen };
  }
  // perfect week = the 6 training days Mon–Sat all finished
  const weekDone = (t = today()) => {
    const mon = mondayOf(t);
    let n = 0;
    for (let i = 0; i < 7; i++) {
      const d = addD(mon, i);
      if (!wkOf(d).light && isDone(d)) n++;
    }
    return n;
  };
  function checkPerfect() {
    const mon = mondayOf(today());
    if (!perfectNow()) return false;
    let seen = "";
    try {
      seen = localStorage.getItem("aub.pw") || "";
    } catch (e) {}
    if (seen === mon) return false;
    try {
      localStorage.setItem("aub.pw", mon);
    } catch (e) {}
    return true;
  }
  function finBtn(d) {
    const wk = wkOf(d),
      col = TYPES[wk.type];
    if (isDone(d))
      return (
        rateCard(d) +
        `<button class="btn ghost" data-act="fin" style="--c:${col}"><span class="done-note">${IC.ok} ${wk.light ? "Core session" : "Workout"} complete</span></button>
    <p class="small muted" style="text-align:center;margin-top:6px">Tap an exercise above to change its sets · tap here to reopen the workout</p>`
      );
    return `<button class="btn" data-act="fin" style="--c:${col}">${IC.check.replace("<svg", '<svg class="i" style="stroke:currentColor;stroke-width:2.4"')} Finish ${wk.light ? "session" : "workout"}</button>`;
  }
  const BARBELL = { bpr: "If you use a barbell", hsq: "Back squat, 20 kg bar", rdl: "20 kg bar" };
  const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25];
  function plateText(w) {
    if (w == null || w <= 0) return "";
    if (w <= 20) return "Empty bar (20 kg)";
    let side = (w - 20) / 2;
    const used = [];
    for (const pl of PLATES)
      while (side >= pl - 1e-6) {
        used.push(pl);
        side -= pl;
      }
    return `Per side: <b>${used.join(" + ")}</b>${side > 0.01 ? ` <span class="muted">(${kg(side * 2)} kg can't be loaded)</span>` : ""}`;
  }
  const WU = {
    sdp: {
      s: [
        [0.5, 10],
        [0.7, 5],
        [0.85, 3],
      ],
      t: "Shoulders take a few sets to feel good. Rest about 60 s between these.",
    },
    idp: { s: [[0.6, 8]], t: "One lighter set to get used to the incline angle." },
    ote: { s: [[0.5, 12]], t: "Elbows like a light set before the deep stretch overhead." },
    pup: {
      bw: true,
      t: "Hang from the bar for 20 s, then 5 easy reps: band-assisted, or lat pulldown at about half your weight.",
    },
    csr: { s: [[0.6, 8]], t: "One lighter set to find your chest position on the pad." },
    idc: { s: [[0.5, 12]], t: "Biceps get a big stretch on the incline: one light set first." },
    hsq: {
      s: [
        [0, 10],
        [0.5, 8],
        [0.7, 5],
        [0.85, 3],
      ],
      t: "Start with 10 bodyweight squats. Then ramp up, resting 60–90 s between sets.",
      bar: 1,
    },
    rdl: {
      s: [
        [0.5, 8],
        [0.75, 5],
      ],
      t: "Your legs are warm from squats, so two ramp sets are enough. Practise pushing the hips back.",
    },
    scf: { bw: true, t: "15 slow calf raises with no weight, with a full stretch at the bottom." },
    bpr: {
      s: [
        [0, 10],
        [0.5, 8],
        [0.7, 5],
        [0.85, 3],
      ],
      t: "Empty bar first, then ramp up. Rest about 60 s between sets.",
      bar: 1,
    },
    msp: {
      s: [[0.6, 8]],
      t: "Your shoulders are warm, but one lighter set helps you find the machine's path.",
    },
    ngp: {
      s: [
        [0.5, 10],
        [0.75, 5],
      ],
      t: "Pull with control and let the lats stretch fully at the top.",
    },
    scr: { s: [[0.6, 8]], t: "One lighter set to set your grip and posture." },
    abw: {
      bw: true,
      t: "5 short rollouts, half the range, before going all the way out. Protects your lower back.",
    },
    lpr: {
      s: [
        [0.5, 10],
        [0.7, 6],
        [0.85, 3],
      ],
      t: "Knees and hips need a few sets to loosen up. Rest about 60 s between sets.",
    },
    bss: { bw: true, t: "One set of 6 per side with no weight to find your balance and foot position." },
    llc: { s: [[0.5, 12]], t: "Leg press barely warms the hamstrings, so do one light set first." },
    sca: { s: [[0.5, 15]], t: "One light set with a full stretch at the bottom." },
    mlr: {
      s: [[0.4, 12]],
      t: "Your shoulders are cold on leg day: 10 arm circles, then one very light set.",
    },
  };
  const GEN_WU =
    "Before you start: 3–5 min of easy rowing or bike and 10 band pull-aparts (a warm-up, not cardio). ";
  const GEN_STEPS = ["3–5 min of easy rowing or bike", "10 band pull-aparts"];
  // the warm-up of an exercise (null = none): {sets, tip} for the cards, {list, t} step by step for focus mode
  function wuText(d, it, first) {
    const w =
      WU[it.ex.id] ||
      (it.ex.alt && WU[it.ex.orig]
        ? it.ex.bw
          ? {
              bw: true,
              t: "A few easy reps first, with less range or some help, before your first hard set.",
            }
          : { s: [[0.6, 8]], t: "One lighter set to learn the path of this exercise." }
        : first && !it.ex.chk // the first lift of the day always gets one: you're cold
          ? it.ex.bw
            ? { bw: true, t: "Then a few easy reps, with less range or some help, before your first hard set." }
            : { s: [[0.6, 8]], t: "Then one lighter set before your first hard set." }
          : null);
    if (!w) return null;
    let sets = "";
    let list = [];
    if (!w.bw) {
      const W = workWeight(d, it),
        st = wuStep(it.ex);
      list = w.s.map(([f, r]) =>
        f === 0
          ? `${w.bar ? "empty bar (20 kg)" : "bodyweight"} × ${r}`
          : W
            ? `<b class="num">${kg(roundTo(W * f, st))}</b> kg × ${r}`
            : `~${Math.round(f * 100)}% × ${r}`,
      );
      sets = list.join(" · ");
      if (!W) sets += ` <span class="muted">(exact weights appear once you enter one)</span>`;
    }
    const pct = list.length && !workWeight(d, it) ? " The % are of the weight you'll use for set 1." : "";
    return {
      sets,
      tip: (first ? GEN_WU : "") + w.t,
      list: [...(first ? GEN_STEPS : []), ...list],
      t: w.t + pct,
    };
  }
  const wuStep = (ex) => (!BARBELL[ex.id] && /Dumbbell|dumbbell/.test(ex.n) ? 2 : 2.5);
  const roundTo = (v, st) => Math.max(st, Math.round(v / st) * st);
  function workWeight(d, it) {
    const doc = dayDoc(d),
      arr = (doc && doc.ex && doc.ex[it.k]) || [];
    const typed = arr.map((x) => x && x.w).filter((x) => x > 0);
    if (typed.length) return Math.max(...typed);
    if (doc && doc.plw && doc.plw[it.k] != null) return doc.plw[it.k]; // plateau reset day
    const last = lastBefore(it.ex.id, d);
    if (it.ex.injL) return lightW(it.ex, last);
    if (last && last.top.w > 0 && reFrom(it.ex, d, last)) return reW(it.ex, last.top.w);
    const o = CZ_opt(d, it);
    if (o && o.ws[0] > 0) return Math.max(...o.ws);
    return last && last.top.w > 0 ? last.top.w : null;
  }
  // re-entry weeks: the last session is from before the program started → start at about 70% of it
  const reFrom = (ex, d, last) =>
    !!(last && !ex.chk && phase(d).key === "re" && last.date < mondayOf(getStart()));
  const reW = (ex, w) => {
    const st = /dumbbell/i.test(ex.n) && !BARBELL[ex.id] ? 1 : 2.5;
    return w > 0 ? Math.max(st, Math.round((w * 0.7) / st) * st) : w;
  };
  // injury-light weight: about 60 % of the heaviest set last time
  function lightW(ex, last) {
    const b = last ? Math.max(0, ...last.sets.map((q) => q.w || 0)) : 0,
      st = /dumbbell/i.test(ex.n) && !BARBELL[ex.id] ? 1 : 2.5;
    return b && !ex.bw ? Math.max(st, Math.round((b * 0.6) / st) * st) : null;
  }
  const score = (ex, w, r) => (ex.bw ? (r || 0) + (w || 0) * 0.5 : (w || 0) * (1 + (r || 0) / 30));
  function bestBefore(ex, d) {
    return memo("best|" + ex.id + "|" + d, () => {
      let b = 0;
      for (const h of exHistAll(ex.id))
        if (h.date < d) for (const q of h.sets) b = Math.max(b, score(ex, q.w, q.r));
      return b;
    });
  }
  const notes = () => S.docs.notes || {};
  const IDLE = 30 * 60000;
  function sessionEnd(doc) {
    const now = Date.now();
    if (doc.done && doc.end) return doc.end;
    if (doc.pz) return doc.pz;
    return doc.last && now - doc.last > IDLE ? doc.last : now;
  }
  // workout time: from the first tick, minus the time it was paused
  function sessionMs(doc) {
    if (!doc || !doc.start) return null;
    return Math.max(0, sessionEnd(doc) - doc.start - (doc.pms || 0));
  }
  function sessionMin(doc) {
    const ms = sessionMs(doc);
    return ms == null ? null : Math.max(1, Math.round(ms / 60000));
  }
  // a ticked set (or warm-up) on today's unfinished workout: starts the clock if needed, wakes it from a pause
  function liveTick(doc, d) {
    if (d !== wkDay() || doc.done) return; // a finished workout's time stays as it was, even if you edit sets later
    const now = Date.now();
    if (!doc.start) {
      doc.start = now;
      doc.pms = 0;
    }
    stwWake(doc, now);
    doc.last = now;
  }
  // a tick after a pause (or after 30 min away) carries on from where the clock stopped
  function stwWake(doc, now) {
    if (doc.pz) {
      doc.pms = (doc.pms || 0) + (now - doc.pz);
      delete doc.pz;
    } else if (doc.last && now - doc.last > IDLE) doc.pms = (doc.pms || 0) + (now - doc.last);
  }
  // next training day after d, as "Full body B on Thursday"
  function nextTrain(d) {
    for (let i = 1; i <= 7; i++) {
      const x = addD(d, i),
        w = wkOf(x);
      if (!w.light) return `${w.name} ${i === 1 ? "tomorrow" : "on " + WDL[dow(x)]}`;
    }
    return "";
  }
  function bannerMeta(d) {
    if (wkOf(d).rest) {
      const n = nextTrain(d);
      return n ? `Next: ${n}` : "Recovery";
    }
    const doc = dayDoc(d),
      m = tmrState(d) ? null : sessionMin(doc); // the timer row in the banner already shows the time
    if (m != null && d === wkDay() && !(doc && doc.done))
      return doc.pz || (doc.last && Date.now() - doc.last > IDLE)
        ? `Paused · ${m} min so far`
        : `In progress · ${m} min`;
    if (m != null && doc && doc.done && doc.end) return `Finished in ${m} min`;
    const p = plan(d),
      live = p.filter((x) => !x.skip).length,
      sk = p.length - live,
      wk = wkOf(d);
    let tm = isExpress(d) ? (wk.light ? "≈ 8 min" : "≈ 25 min") : wk.time;
    if (!isExpress(d)) {
      const all = wk.ex.reduce((a, e) => a + setsFor(d, e), 0),
        now = p.filter((x) => !x.skip).reduce((a, x) => a + setsFor(d, x.ex, x.k), 0),
        m0 = +(wk.time.match(/\d+/) || [0])[0];
      if (m0 && all && now !== all) tm = `≈ ${Math.max(5, Math.round((m0 * now) / all / 5) * 5)} min`;
    }
    if (!p.length) return "No exercises yet";
    return `${live} exercises${sk ? ` · ${sk} skipped` : ""} · ${tm}`;
  }
  const tilesOn = () => SET().ui.layout === "tiles";
  const tileKey = (d, k) => d + "|" + k;

  function tileGrid(d, wk, doc, p, cur) {
    const col = TYPES[wk.type];
    const live = d === wkDay() && !isDone(d);
    const figs = SET().ui.figs;
    const tot = p.length;
    const lab = (m) => (MUSCLES.find((x) => x[0] === m) || [m, m || ""])[1];
    const okOf = (it) =>
      ((doc && doc.ex && doc.ex[it.k]) || []).slice(0, setsFor(d, it.ex, it.k)).filter((x) => x && x.ok)
        .length;
    const wide = p.map((it) => S.tile === tileKey(d, it.k) || (it === cur && live));
    const fin = p.map(() => false);
    for (let a = 0; a < tot;) {
      if (wide[a]) {
        a++;
        continue;
      }
      let b = a;
      for (; b < tot && !wide[b];) b++;
      const run = p.slice(a, b);
      const small =
        run.every((it) => it.skip || okOf(it) === setsFor(d, it.ex, it.k)) && run.some((it) => !it.skip);
      for (let i = a; i < b; i++) fin[i] = small;
      a = b;
    }
    const no = (j) => `<span class="tl-no">${j + 1}</span>`;
    const tiles = p.map((it, j) => {
      const ex = it.ex;
      const k = it.k;
      const n = setsFor(d, ex, k);
      const arr = (doc && doc.ex && doc.ex[k]) || [];
      if (S.tile === tileKey(d, k)) {
        return `<div class="tl-open" data-tile="${k}"><button class="linkb tl-x" data-act="tileclose" data-v="${k}"><svg class="i" viewBox="0 0 24 24"><path d="M14.5 6l-6 6 6 6"/></svg>All exercises</button>${exCard(d, wk, it, j, doc, p, it === cur && live)}</div>`;
      }
      const okS = arr.slice(0, n).filter((x) => x && x.ok);
      const ok = okS.length;
      const done = !it.skip && ok === n;
      const isC = it === cur && live;
      const last = ex.chk ? null : lastBefore(ex.id, d);
      const pr = okS.some((x) => x.pr);
      const unit = `${ex.r}${ex.per ? " " + ex.per : ""}`;
      const top = okS.filter((x) => x.w != null).sort((a, b) => b.w - a.w)[0];
      const nm = ex.n.split(" (")[0];
      let sub;
      if (it.skip) {
        sub =
          it.auto === "travel"
            ? "Not in travel mode"
            : it.auto === "injury"
              ? "Skipped for your injury"
              : "Skipped today";
      } else if (done) {
        sub = `${pr ? '<span class="rec">Record</span> \xB7 ' : ""}${top ? `${kg(top.w)} kg${top.r != null ? " \xD7 " + top.r : ""}` : "Done"}`;
      } else if (isC) {
        const nw = last ? num(setGoal(d, it, ok).w) : null;
        sub = `Next: ${nw ? kg(nw) + " kg \xD7 " : ""}${unit}`;
      } else {
        sub = `${n} \xD7 ${unit}${last && last.top && last.top.w ? ` \xB7 ${kg(last.top.w)} kg` : ""}`;
      }
      const hit = `<button class="tl-hit" data-act="tileopen" data-v="${k}" aria-label="${escH(nm)}, ${it.skip ? "skipped" : `${ok} of ${n} sets`}. Open"></button>`;
      const chk = `<span class="tl-ok">${IC.check}</span>`;
      const fig = figs && FIGS[ex.id] ? `<span class="tl-fig">${figSVG(ex.id)}</span>` : "";
      if (fin[j]) {
        return `<div class="tl sm ${done ? "done" : it.skip ? "sk" : ""}" data-tile="${k}" data-k="${k}">${hit}${done ? `<span class="tl-ok tl-okn">${IC.check}<i>${j + 1}</i></span>` : no(j)}<div style="min-width:0"><div class="tl-n">${escH(nm)}</div><div class="tl-s">${sub}</div></div></div>`;
      }
      const tag = it.skip
        ? ""
        : dropOn(d, ex, k)
          ? '<span class="tl-tag">Dropsets</span>'
          : ex.ss && p.some((B) => B.i === ex.ss - 1 && !B.skip && ssOnX(ex, B.ex))
            ? (() => {
                const mj = p.findIndex((x) => x.i === ex.ss - 1 && !x.skip);
                return `<span class="tl-tag">${mj >= 0 ? `<span class="tl-tw">Superset w</span><span class="tl-tw2">W</span>ith ${mj + 1}` : "Superset"}</span>`;
              })()
            : "";
      const pips = `<div class="tl-p" aria-hidden="true">${Array.from(
        {
          length: n,
        },
        (_, i) => `<i class="${i < ok ? "on" : i === ok && isC ? "nx" : ""}"></i>`,
      ).join("")}</div>`;
      const cnt = `<b class="num">${it.skip ? "\u2013" : ok}<small> / ${n}</small></b>`;
      if (isC) {
        let act = holdOf(ex)
          ? `<button class="tl-log" data-act="tileopen" data-v="${k}">Open</button>`
          : `<button class="tl-log" data-act="tilelog" data-v="${k}">Log set ${ok + 1}</button>`;
        const firstLift = p.find((x) => !x.skip && !x.ex.chk);
        const wu = wuText(d, it, firstLift === it);
        const wuOn = !!(doc && doc.wu && doc.wu[k]);
        let wuB = "";
        if (wu && !wuOn && ok === 0) {
          let sets = wu.sets;
          let note = "";
          const m = sets.match(/ ?<span class="muted">([^<]*)<\/span>$/);
          if (m) {
            note = m[1].replace(/[()]/g, "");
            sets = sets.slice(0, m.index);
          }
          const chips = sets
            ? sets
                .split(" \xB7 ")
                .map((x, i) => `<span class="tl-wc"><i>${i + 1}</i>${x}</span>`)
                .join("")
            : "";
          wuB = `<div class="tl-wu"><div class="tl-wu-h">${IC.flame || ""}<b>Warm up first</b><span>then set 1</span></div>${chips ? `<div class="tl-wcs">${chips}</div>` : ""}${note ? `<small class="tl-wn">${note}</small>` : ""}<small class="wu-tip tl-tip" data-act="wutip">${wu.tip}</small></div>`;
          act = `<div class="tl-acts"><button class="tl-log tl-wgo" data-act="wu" data-v="${k}">${IC.check}Warm-up done</button><button class="tl-log tl-alt" data-act="tilelog" data-v="${k}" aria-label="Skip the warm-up and log set 1">Skip</button></div>`;
        } else {
          if (wu && wuOn && ok === 0) {
            wuB = `<div class="tl-wud">${IC.check}Warmed up. Ready for set 1</div>`;
          }
        }
        const lastL = last
          ? `<div class="tl-s2">Last time: <span class="num">${setsLine(last.sets.slice(0, 4), ex)}</span></div>`
          : "";
        return `<div class="tl cur" data-tile="${k}" data-k="${k}">${hit}<div class="tl-w"><div class="tl-wl"><div class="tl-m">${no(j)}<span class="tl-ml">Up next \xB7 ${escH(lab(ex.m))}</span>${tag}</div><div class="tl-n">${escH(nm)}</div>
        <div class="tl-c">${cnt}</div><div class="tl-s">${sub}</div>${lastL}</div>${fig}</div>${wuB}${pips}${act}</div>`;
      }
      return `<div class="tl${done ? " done" : ""}${it.skip ? " sk" : ""}" data-tile="${k}" data-k="${k}">${hit}
      <div class="tl-m">${no(j)}<span class="tl-ml">${escH(lab(ex.m))}</span>${tag}</div><div class="tl-n">${escH(nm)}</div>
      <div class="tl-c">${cnt}${done ? chk : fig}</div><div class="tl-s">${sub}</div>${pips}</div>`;
    });
    let h = "";
    for (let a = 0; a < tot;) {
      if (wide[a]) {
        h += tiles[a++];
        continue;
      }
      let b = a;
      for (; b < tot && !wide[b];) b++;
      h += `<div class="tgrid${fin[a] ? " fin" : ""}">${tiles.slice(a, b).join("")}</div>`;
      a = b;
    }
    return `<div class="tflow" style="--c:${col}">${h}</div>`;
  }

  function exList(d) {
    const wk = wkOf(d);
    const doc = dayDoc(d);
    const p = plan(d);
    if (!wk.rest && !wk.ex.length) {
      return `<section class="card ex-none" style="--c:${TYPES[wk.type]}"><b>${escH(wk.name)} has no exercises yet</b><p class="small muted">Choose them once and they come back every week on this day.</p><button class="btn" data-act="peday" data-k="${wkKey(d)}">Add exercises</button></section>`;
    }
    if (S.edit) {
      return `<section class="card editl" style="--c:${TYPES[wk.type]}"><p class="small muted" style="margin-bottom:6px">Move exercises when a machine is busy. The order is saved for this day only.</p>
      ${p
        .map(
          (
            it,
            j,
          ) => `<div class="er ${it.skip ? "sk" : ""}" data-k="${it.k}"><span class="ex-n">${j + 1}</span><span class="en">${it.ex.n}</span>
        <button class="mv" data-act="up" data-v="${it.i}" aria-label="Move ${it.ex.n} up" ${j === 0 ? "disabled" : ""}><svg class="i" viewBox="0 0 24 24"><path d="M6 14.5l6-6 6 6"/></svg></button>
        <button class="mv" data-act="down" data-v="${it.i}" aria-label="Move ${it.ex.n} down" ${j === p.length - 1 ? "disabled" : ""}><svg class="i" viewBox="0 0 24 24"><path d="M6 9.5l6 6 6-6"/></svg></button></div>`,
        )
        .join("")}
      <div style="display:flex;gap:8px;margin-top:10px"><button class="btn ghost" data-act="resetorder" style="height:44px">Reset order</button><button class="btn" data-act="edit" style="height:44px">Done</button></div></section>`;
    }
    const cur = p.find(
      (it) =>
        !it.skip &&
        ((doc && doc.ex && doc.ex[it.k]) || []).slice(0, setsFor(d, it.ex, it.k)).filter((x) => x && x.ok)
          .length < setsFor(d, it.ex, it.k),
    );
    return tilesOn()
      ? tileGrid(d, wk, doc, p, cur)
      : notTiles()
        ? tlFlow(d, wk, doc, p, cur)
        : p.map((it, j) => exCard(d, wk, it, j, doc, p, it === cur && d === wkDay() && !isDone(d))).join("");
  }
  const PAIN_AREAS = ["Shoulder", "Elbow", "Wrist", "Lower back", "Knee", "Other"];
  const painName = (a) => (a === "Other" ? "Pain" : a + " pain");
  function painLog(exId) {
    return memo("pain|" + exId, () => {
      const out = [];
      for (const id in S.docs) {
        const x = S.docs[id];
        if (!x || !x.date || !x.pain) continue;
        for (const k in x.pain) if (k.split("@")[0] === exId) out.push({ date: x.date, area: x.pain[k] });
      }
      return out.sort((a, b) => (a.date < b.date ? -1 : 1));
    });
  }

  // the weight and reps a set starts with, as shown in its boxes: {w, r, ls (the same set last time), first}
  function setGoal(d, it, j) {
    const ex = it.ex,
      doc = dayDoc(d),
      last = lastBefore(ex.id, d),
      ls = last ? last.sets[j] || last.sets[last.sets.length - 1] : null,
      pw = doc && doc.plw && doc.plw[it.k] != null ? doc.plw[it.k] : null,
      lw = ex.injL ? lightW(ex, last) : null,
      reOld = reFrom(ex, d, last);
    // deload and easy weeks: the same weight, but far from failure
    const ease = ls && easyPh(d) && !easyPh(last.date) && !reOld && !wkOf(d).light ? 3 : 0;
    const g = {
      ls,
      last,
      w:
        pw != null
          ? kg(pw)
          : ex.injL && ex.bw
            ? "+0"
            : lw != null
              ? kg(lw)
              : ls && reOld
                ? kg(reW(ex, ls.w))
                : ls
                  ? kg(CZ_w(d, it, j, ls.w))
                  : ex.bw
                    ? "+0"
                    : "kg",
      r:
        ls && !reOld
          ? String(ease ? Math.max(Math.ceil(ls.r / 2), ls.r - ease) : CZ_r(d, it, j, ls.r))
          : range(ex.r)
            ? range(ex.r)[0] + "+"
            : "reps",
    };
    const est = !ls && pw == null && lw == null && !ex.chk ? CZ_opt(d, it) : null;
    if (est) {
      g.w = kg(est.ws[0]);
      g.r = String(est.rs[0]);
      g.est = true;
    }
    // the planned weight, before today's sets move it
    g.pw = ls || est || pw != null ? num(g.w) : null;
    const nx = j > 0 ? CZ_next(d, it, j, g.pw, /^\d+$/.test(g.r) ? +g.r : null) : null;
    if (nx) {
      g.nx = nx;
      g.w = (ex.bw && !nx.w ? "+" : "") + kg(nx.w);
      g.r = String(nx.r);
    }
    return g;
  }
  // what the drop after a set starts with: {w, r}
  function dropGoal(d, it, j, w) {
    const ex = it.ex,
      last = lastBefore(ex.id, d);
    const q =
      (last && last.sets.find((q, x) => x >= j && q.dw != null)) ||
      (last && [...last.sets].reverse().find((q) => q.dw != null));
    const same = q && w == null && !reFrom(ex, d, last) && feelNow(d, it.k) !== 1;
    return { w: same ? q.dw : dropW(ex, w ?? num(setGoal(d, it, j).w)), r: q && q.dr != null ? q.dr : null };
  }

  function exCard(d, wk, it, pos, doc, p, isCur) {
    const ex = it.ex;
    const k = it.k;
    const i = pos;
    const col = TYPES[wk.type];
    {
      const n0 = setsFor(d, ex, k);
      const a0 = ((doc && doc.ex && doc.ex[k]) || []).slice(0, n0);
      if (!it.skip && a0.filter((x) => x && x.ok).length === n0 && !S.open.has(k)) {
        const sum = setsShort(ex, a0, n0);
        return `<article class="ex fold" style="--c:${col}" data-card="${k}" data-act="expand" data-v="${k}" role="button" aria-label="Edit ${ex.n}"><header class="ex-h">
        <button class="thumb" data-act="demo" data-w="${wkKey(d)}" data-v="${it.i}" aria-label="Show how to do ${ex.n}" ${SET().ui.figs && FIGS[ex.id] ? "" : "hidden"}>${figSVG(ex.id)}</button>
        <div class="ex-t"><h3>${ex.n}</h3><p class="ex-m num">${sum}</p></div>
        <span class="linkb editb">Edit</span><span class="donei">${IC.check}</span></header></article>`;
      }
    }
    if (it.skip) {
      return `<article class="ex skipped${it.auto ? " auto" : ""}" style="--c:${col}" data-card="${k}"><header class="ex-h"><span class="ex-n">${pos + 1}</span>
    <div class="ex-t"><h3>${ex.n}</h3><p class="ex-m">${it.auto === "travel" ? "No equipment for it in travel mode" : it.auto === "injury" ? `Skipped: it loads your ${(injOn(d) || "").toLowerCase()}` : "Skipped today"}</p></div>
    <button class="linkb" data-act="${it.auto ? "keepslot" : "unskip"}" data-v="${it.i}">${it.auto ? "Do it anyway" : "Bring back"}</button></header></article>`;
    }
    const n = setsFor(d, ex, k);
    const arr = (doc && doc.ex && doc.ex[k]) || [];
    const nx = xsets(d, k);
    const dm = dropOn(d, ex, k);
    const ok = arr.slice(0, n).filter((s) => s && s.ok).length;
    const last = ex.chk ? null : lastBefore(ex.id, d);
    const eff = effFor(d, ex);
    const pw = doc && doc.plw && doc.plw[k] != null ? doc.plw[k] : null;
    const lw = ex.injL ? lightW(ex, last) : null;
    const ph = phase(d);
    const reOld = reFrom(ex, d, last);
    const pl =
      d === today() && ok < n && !wk.light && pw == null && ["build", "push"].includes(phase(d).key)
        ? plateauOf(ex, d)
        : null;
    let rows = "";
    const hx = holdOf(ex);
    const hTg = hx ? holdTarget(d, ex) : 0;
    for (let j = 0; j < n; j++) {
      const st = arr[j] || {};
      if (hx) {
        rows += holdRow(d, ex, k, j, st, hTg, nx, n) + feelRow(d, k, j);
      } else if (ex.chk) {
        rows += `<div class="set ${st.ok ? "ok" : ""} ${j >= n - nx ? "xset" : ""}" data-ex="${k}" data-i="${j}"><span class="sn">${j + 1}</span>
        <span class="chk-txt">${ex.r}${ex.per ? " " + ex.per : ""}</span>
        <button class="chk" data-act="chk" aria-label="Set ${j + 1} done" aria-pressed="${!!st.ok}">${IC.check}</button></div>${feelRow(d, k, j)}`;
      } else {
        const { w: wp, r: rp } = setGoal(d, it, j);
        const dl = dm
          ? (() => {
              const g = dropGoal(d, it, j, st.w);
              return `<span class="dl" aria-hidden="true"><svg class="i" viewBox="0 0 24 24"><path d="M7 5v7a4 4 0 0 0 4 4h7"/><path d="M15 12.5l3.5 3.5-3.5 3.5"/></svg></span>
        <input class="in din" id="dw-${d}-${k}-${j}" data-f="dw" inputmode="decimal" placeholder="${g.w != null ? kg(g.w) : "kg"}" value="${st.dw != null ? kg(st.dw) : ""}" aria-label="Set ${j + 1} drop weight in kg">
        <input class="in din" id="dr-${d}-${k}-${j}" data-f="dr" inputmode="numeric" placeholder="${g.r != null ? g.r : "max"}" value="${st.dr != null ? st.dr : ""}" aria-label="Set ${j + 1} drop reps">`;
            })()
          : "";
        rows += `<div class="set ${dm ? "dset" : ""} ${st.ok ? "ok" : ""} ${st.pr ? "pr" : ""} ${j >= n - nx ? "xset" : ""}" data-ex="${k}" data-i="${j}"><span class="sn">${st.pr ? "PR" : j + 1}</span>
        <input class="in" id="w-${d}-${k}-${j}" data-f="w" inputmode="decimal" placeholder="${wp}" value="${st.w != null ? kg(st.w) : ""}" aria-label="Set ${j + 1} ${ex.bw ? "added weight" : "weight"} in kg">
        <input class="in" id="r-${d}-${k}-${j}" data-f="r" inputmode="numeric" placeholder="${rp}" value="${st.r != null ? st.r : ""}" aria-label="Set ${j + 1} reps">
        <button class="chk" data-act="chk" aria-label="Set ${j + 1}${dm ? " and its drop" : ""} done" aria-pressed="${!!st.ok}">${IC.check}</button>${dl}</div>${feelRow(d, k, j)}`;
      }
    }
    const lastX = nx ? arr[n - 1] : null;
    const canDrop = nx && !(lastX && (lastX.ok || lastX.w != null || lastX.r != null));
    const dTog =
      dropOK(ex) && d >= today() && !wk.light
        ? dropEasy(d)
          ? dropSet(ex.id)
            ? '<span class="ds-off small muted">Dropsets rest this week</span>'
            : ""
          : `<button class="ds-tog" data-act="dropset" data-v="${k}" role="switch" aria-checked="${dm}"><i></i>Dropsets</button>`
        : "";
    rows += `<div class="xs-row">${nx < 3 ? `<button class="linkb xs-add" data-act="xset" data-v="${k}"><svg class="i" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Extra set</button>` : "<span></span>"}${canDrop ? `<button class="linkb xs-del" data-act="xsetdel" data-v="${k}">Remove extra set</button>` : dTog}</div>`;
    let dsHint = "";
    if (dm && ok < n) {
      const b0 = n - nx;
      const red = b0 + 1 === (wk.light ? ex.s : phase(d).sets(ex.s));
      dsHint = `<p class="ds-hint">${red ? `<b>${b0} sets instead of ${b0 + 1}.</b> ` : ""}Right after each set, take about 25% off and go again to failure, no rest. ${red ? `Worth the same points as ${b0 + 1} sets.` : "Each drop is worth half a set."}</p>`;
    }
    let foot = "";
    if (last) {
      const rr = range(ex.r);
      const hit = rr && last.sets.length >= n && last.sets.every((s) => s.r >= rr[1]);
      const step = /Dumbbell|lateral|curl|fly|Cable|cable|Face|extension|pushdown|crunch/i.test(ex.n)
        ? "1\u20132 kg"
        : "2.5 kg";
      foot =
        CZ_on(d) && CZ_plan(d, it)
          ? ""
          : `<span>Last (${fDM(last.date)}): <span class="num">${setsLine(last.sets.slice(0, 4), ex)}</span></span>
      ${pw != null ? `<span class="hint">Reset day: ${kg(pw)} kg on every set, then build back up</span>` : ex.injL ? `<span class="hint">Go light${lw != null ? `: about ${kg(lw)} kg` : ""}. Stop if it hurts</span>` : ph.key === "deload" ? '<span class="hint">Deload: same weight as last time, fewer sets, no grinding</span>' : reOld ? `<span class="hint">Re-entry: about 70% of that${ex.bw ? "" : `, so around ${kg(reW(ex, last.top.w))} kg`}</span>` : ph.key === "re" ? '<span class="hint">Easy weeks: stop 3\u20134 reps before failure</span>' : ex.plr ? `<span class="hint">Heavier than usual, ${ex.r} reps</span>` : hit ? `<span class="hint">Top of range hit. Add ${ex.bw ? "weight" : step} today</span>` : rr && !pl ? '<span class="hint">Aim for 1 more rep than last time</span>' : ""}`;
    } else {
      if (hx) {
        foot = holdFoot(d, ex);
      } else if (!ex.chk) {
        foot = ex.bw
          ? `<span>First time: do clean reps with your body weight, up to ${range(ex.r) ? range(ex.r)[1] : ex.r}, at ${eff}.</span>`
          : `<span>First time: pick a weight you can do for ${range(ex.r) ? range(ex.r)[0] : ex.r} reps at ${eff}.</span>`;
      }
    }
    let extra = "";
    let wuHTML = "";
    const firstLift = p.find((x) => !x.skip && !x.ex.chk);
    const wu = wuText(d, it, firstLift === it);
    if (wu) {
      const on = !!(doc && doc.wu && doc.wu[k]);
      wuHTML = `<div class="wu-row ${on ? "ok" : ""}" data-wu="${k}"><button class="wchk" data-act="wu" data-v="${k}" aria-pressed="${on}" aria-label="Warm-up done">${IC.check}</button>
      <div class="wu-txt"><b>Warm up</b>${wu.sets ? `<span class="wu-sets" id="wu-${k}">${wu.sets}</span>` : ""}<small class="wu-tip" data-act="wutip">${wu.tip}</small></div></div>`;
    }
    if (BARBELL[ex.id]) {
      const W = workWeight(d, it);
      extra += `<div class="plates" id="pl-${k}" data-note="${BARBELL[ex.id]}">${W ? plateText(W) + ` <span class="muted">\xB7 ${BARBELL[ex.id]}</span>` : '<span class="muted">Type a weight to see the plates per side</span>'}</div>`;
    }
    const note = notes()[ex.id];
    const noteHTML =
      S.noteEdit === ex.id
        ? `<div class="note-ed"><input class="in" id="note-${ex.id}" data-note="${ex.id}" maxlength="80" placeholder="e.g. seat 4, pin 3, rope" value="${(note || "").replace(/"/g, "&quot;")}"><button class="linkb" data-act="notedone">Save</button></div>`
        : note
          ? `<button class="note-pill" data-act="note" data-v="${ex.id}"><svg class="i" viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg><span></span></button>`
          : "";
    const pn = doc && doc.pain && doc.pain[k];
    const prevP = painLog(ex.id).filter((x) => x.date < d && x.date >= addD(d, -28));
    let painHTML = "";
    if (S.painEdit === k) {
      painHTML = `<div class="pain-ed"><b>Where did it hurt?</b><div class="pain-ch">${PAIN_AREAS.map((a) => `<button data-act="painset" data-v="${k}" data-a="${a}">${a}</button>`).join("")}</div><button class="linkb" data-act="paincancel">Cancel</button></div>`;
    } else if (pn || prevP.length) {
      const nT = prevP.length + (pn ? 1 : 0);
      const lastP = prevP[prevP.length - 1];
      const other = ex.travel || ex.injS || ex.alt ? null : ex.sw;
      const msg =
        nT >= 2
          ? `<b>Pain flagged ${nT} times in 4 weeks.</b> ${other ? `Switch to the alternative: <b>${other}</b>. ` : ""}If it keeps coming back, get it checked by a physio or doctor.`
          : pn
            ? `<b>${painName(pn)} flagged today.</b> ${other ? `If it comes back next time, switch to: <b>${other}</b>.` : "Go lighter next time, or use injury mode."}`
            : `You flagged ${painName(lastP.area).toLowerCase()} here on ${fDM(lastP.date)}. ${other ? `If it comes back, switch to: <b>${other}</b>.` : "Stop if it comes back."}`;
      const pa = pn || (lastP && lastP.area);
      const injB =
        pa && INJ[pa] && !injOn(d) && d >= today()
          ? `<button class="linkb" data-act="injopen" data-a="${pa}">Injury mode</button>`
          : "";
      painHTML = `<div class="pain-note"><svg class="i" viewBox="0 0 24 24"><path d="M12 4.5l8.5 14.5h-17z"/><path d="M12 10v4.5M12 17v.2"/></svg><p>${msg}</p>${injB || pn ? `<span class="pn-b">${injB}${pn ? `<button class="linkb" data-act="painclear" data-v="${k}">Remove</button>` : ""}</span>` : ""}</div>`;
    }
    let plHTML = "";
    if (pl) {
      let fx;
      let bt;
      if (pl.fix === "reset") {
        const W = plReset(ex, pl.last.top.w);
        fx = `<b>Drop 10% and build back.</b> Today: <b class="num">${kg(W)} kg</b> on every set (last time ${kg(pl.last.top.w)} kg), every rep clean. Then add weight as usual: most people pass their old best within 3 to 4 sessions.`;
        bt = `Use ${kg(W)} kg today`;
      } else {
        if (pl.fix === "reps") {
          fx = `<b>Change the rep range for 3 weeks.</b> Go heavier for <b class="num">${lowRange(ex.r)}</b> reps instead of ${ex.r}${ex.bw ? ", with a little added weight (a belt or a dumbbell between your feet)" : ""}. Then come back to ${ex.r}: you're usually stronger there.`;
          bt = "Switch for 3 weeks";
        } else {
          fx = `<b>Swap the exercise for 4 weeks.</b> Do <b>${pl.sw.n}</b> instead, same sets and reps, then come back. A new movement often restarts the old one.`;
          bt = "Swap for 4 weeks";
        }
      }
      plHTML = `<div class="pl-note"><svg class="i" viewBox="0 0 24 24"><path d="M6 3.5v5a4 4 0 0 0 8 0v-5"/><path d="M10 12.5v2a4.5 4.5 0 0 0 9 0v-2"/><circle cx="19" cy="10.5" r="2"/></svg>
      <div><span class="lbl">Plateau doctor</span><p>No progress in ${pl.stuck} sessions. ${fx}</p>
      <div class="pl-b"><button class="btn sm" data-act="plfix" data-v="${k}">${bt}</button><button class="linkb" data-act="plsnooze" data-v="${ex.id}">Not now</button></div></div></div>`;
    }
    let swapHTML = "";
    if (S.swapEdit === d + ":" + it.i) {
      swapHTML = SWP_ed(d, it.i, wk.ex[it.i], ex);
    }
    const mate = ex.ss ? p.find((x) => x.i === ex.ss - 1 && !x.skip) : null;
    const ss = mate
      ? (() => {
          const so = ssOnX(ex, mate.ex);
          const sk = ssKeyX(ex, mate.ex);
          return `<div class="ss ssw"><span>${so ? `Superset with ${mate.ex.n.split(" (")[0].toLowerCase()}` : "Normal sets \xB7 full rest"}</span><span class="ssw-seg" role="group" aria-label="Superset or normal sets"><button data-act="sstog" data-v="${sk}" data-m="on" aria-pressed="${so}">Superset</button><button data-act="sstog" data-v="${sk}" data-m="off" aria-pressed="${!so}">Normal</button></span></div>`;
        })()
      : "";
    return `<article class="ex ${ok === n ? "all" : ""} ${isCur ? "cur" : ""}" style="--c:${col}" data-card="${k}">
    <header class="ex-h${ok === n && S.open.has(k) ? " tapfold" : ""}"${ok === n && S.open.has(k) ? ` data-act="fold" data-v="${k}" role="button" aria-label="Close ${ex.n}"` : ""}>${SET().ui.figs && FIGS[ex.id] ? "" : `<button class="ex-n" data-act="demo" data-w="${wkKey(d)}" data-v="${it.i}" aria-label="Show how to do ${ex.n}">${i + 1}</button>`}<button class="thumb" ${SET().ui.figs && FIGS[ex.id] ? "" : "hidden"} data-act="demo" data-w="${wkKey(d)}" data-v="${it.i}" aria-label="Show how to do ${ex.n}">${figSVG(ex.id)}<span class="ex-n">${i + 1}</span><span class="play"><svg viewBox="0 0 10 10"><path d="M2.5 1.5v7l6-3.5z"/></svg></span></button><div class="ex-t">${isCur ? '<div class="upnext">Up next</div>' : ""}<h3>${ex.n}</h3>
      <p class="ex-m">${n} \xD7 ${hx ? fmtS(hTg) : ex.r}${ex.per ? " " + ex.per : ""} \xB7 ${eff}${ex.rest ? " \xB7 rest " + ex.restL : ""}</p>${ss}${slotTag(ex)}</div>
      <span class="ex-c num" data-cnt="${k}">${ok}/${n}</span>${ok === n && S.open.has(k) ? '<span class="foldi" aria-hidden="true"><svg class="i" viewBox="0 0 24 24"><path d="M6 14.5l6-6 6 6"/></svg></span>' : ""}</header>
    ${isCur && !ok ? feelPend(d, k) : ""}${wuHTML}${CZ_ex(d, it)}${dsHint}
    ${ex.chk ? "" : `<div class="sets"><div class="set-h"><span>Set</span><span style="text-align:center">${ex.bw ? "+kg" : "kg"}</span><span style="text-align:center">Reps</span><span></span></div>${rows}</div>`}
    ${ex.chk ? `<div class="sets">${rows}</div>` : ""}
    ${extra}
    ${foot ? `<div class="ex-f">${foot}</div>` : ""}
    ${plHTML}
    ${noteHTML}
    ${painHTML}
    ${swapHTML}
    <div class="ex-a">${ex.cue ? `<details class="more"><summary>Form tip</summary><div class="mb"><p>${ex.cue}</p></div></details>` : ""}
      <span class="acts">${!ex.travel && !ex.injS && S.swapEdit !== d + ":" + it.i ? `<button class="linkb swapb" data-act="swapui" data-v="${it.i}"><svg class="i" viewBox="0 0 24 24"><path d="M4 8.5h13.5M14 5l3.5 3.5L14 12"/><path d="M20 15.5H6.5M10 12l-3.5 3.5L10 19"/></svg>Swap</button>` : ""}${xmenu([!note && S.noteEdit !== ex.id && ["note", ex.id, "Add a note", XI.note], !ex.chk && !pn && S.painEdit !== k && ["pain", k, "Flag pain", XI.pain], ok < n && pos < p.length - 1 && ["later", it.i, "Do it later", XI.later], ok === 0 && ["skip", it.i, "Skip today", XI.skip]])}</span></div>
  </article>`;
  }
  // small line under the exercise name: why this exercise or these numbers today
  function slotTag(ex) {
    const nm = (x) => x.split(" (")[0].toLowerCase();
    const T = (ic, t) => `<div class="swp${ic === "inj" ? " inj" : ""}">${XT[ic]}${t}</div>`;
    if (ex.injS) {
      return T("inj", `Easier on your ${ex.inj.toLowerCase()} \xB7 instead of ${nm(ex.sw)}`);
    }
    if (ex.injL) {
      return T("inj", `Lighter for your ${ex.injL.toLowerCase()} \xB7 2 sets, pain-free`);
    }
    if (ex.travel) {
      return T("trav", `Travel version of ${nm(ex.sw)}`);
    }
    if (ex.plr) {
      return T("pl", `Plateau fix \xB7 lower reps until ${fDM(ex.plr)}`);
    }
    if (ex.alt) {
      const pf = plFix()[ex.orig];
      if (pf && pf.kind === "swap" && pf.until >= today()) {
        return T("pl", `Plateau fix \xB7 ${nm(ex.n)} until ${fDM(pf.until)}`);
      }
    }
    return ex.alt
      ? T("swap", `Swapped in for ${nm(ex.sw)}`)
      : ex.pick
        ? T("swap", `Your choice \xB7 instead of ${nm(ex.sw)}`)
        : "";
  }
  const XT = {
    swap: '<svg class="i" viewBox="0 0 24 24"><path d="M4 8.5h13.5M14 5l3.5 3.5L14 12"/><path d="M20 15.5H6.5M10 12l-3.5 3.5L10 19"/></svg>',
    trav: '<svg class="i" viewBox="0 0 24 24"><rect x="4" y="7.5" width="16" height="11.5" rx="2.5"/><path d="M9 7.5V5.5h6v2M9 11v4.5M15 11v4.5"/></svg>',
    inj: '<svg class="i" viewBox="0 0 24 24"><rect x="3.5" y="8.5" width="17" height="7" rx="3.5" transform="rotate(-45 12 12)"/><path d="M11 11.2v.1M13 12.8v.1M11 12.8v.1M13 11.2v.1"/></svg>',
    pl: '<svg class="i" viewBox="0 0 24 24"><path d="M6 3.5v5a4 4 0 0 0 8 0v-5"/><path d="M10 12.5v2a4.5 4.5 0 0 0 9 0v-2"/><circle cx="19" cy="10.5" r="2"/></svg>',
  };
  // the "⋯" menu under an exercise: opens upward inside the card, closes on any other tap
  const XI = {
    note: '<svg class="i" viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
    pain: '<svg class="i" viewBox="0 0 24 24"><path d="M12 3.5l9 16H3z"/><path d="M12 10v4.5M12 17.2v.1"/></svg>',
    later:
      '<svg class="i" viewBox="0 0 24 24"><path d="M5 7h11M5 12h11M5 17h6"/><path d="M15.5 14.5l3 3-3 3"/><path d="M18.5 17.5h-5"/></svg>',
    skip: '<svg class="i" viewBox="0 0 24 24"><path d="M6 6l8 6-8 6z"/><path d="M18 6v12"/></svg>',
  };
  function xmenu(items) {
    items = items.filter(Boolean);
    if (!items.length) return "";
    return `<span class="xm"><button class="linkb xm-b" data-act="xmore" aria-haspopup="menu" aria-expanded="false" aria-label="More: ${items.map((x) => x[2].toLowerCase()).join(", ")}"><svg class="i" viewBox="0 0 24 24"><circle cx="6" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18" cy="12" r="1.3"/></svg></button><span class="xm-p" role="menu">${items.map(([act, v, l, ic]) => `<button class="xm-i" role="menuitem" data-act="${act}" data-v="${v}">${ic}${l}</button>`).join("")}</span></span>`;
  }
  function xmClose(except) {
    document.querySelectorAll(".xm.open").forEach((m) => {
      if (m !== except) {
        m.classList.remove("open");
        const b = m.querySelector(".xm-b");
        if (b) b.setAttribute("aria-expanded", "false");
      }
    });
  }
  document.addEventListener(
    "click",
    (e) => {
      const m = e.target.closest(".xm");
      xmClose(m && !e.target.closest(".xm-i") ? m : null);
    },
    true,
  );
  // the workout has started today: a set is ticked, or the timer has been started
  function liveNow(d) {
    if (d !== wkDay() || wkOf(d).rest || isDone(d)) return false;
    return ["run", "pause", "idle"].includes(tmrState(d)) || counts(d).ok > 0;
  }
  // when that changes, rebuild Today and keep the exercises where they were on screen
  function liveCheck() {
    if (S.tab !== "today" || S.edit || S.liveK == null || S.liveK === S.sel + "|" + liveNow(S.sel))
      return false;
    const l = $("#exlist"),
      t0 = l ? l.getBoundingClientRect().top : 0;
    render(false);
    const l2 = $("#exlist");
    if (l && l2) {
      const dy = l2.getBoundingClientRect().top - t0;
      if (Math.abs(dy) > 1) scrollBy(0, dy);
    }
    return true;
  }

  function refreshToday() {
    if (focusOn()) {
      fxDraw();
      return;
    }
    if (liveCheck()) {
      return;
    }
    const d = S.sel;
    const wk = wkOf(d);
    const c = counts(d);
    const doc = dayDoc(d);
    const r = $("#rval");
    if (r) {
      const C = 2 * Math.PI * 36;
      r.style.strokeDashoffset = (C * (1 - (c.tot ? c.ok / c.tot : 0))).toFixed(1);
    }
    const o = $("#tlbar");
    if (o) {
      o.style.width = (c.tot ? (c.ok / c.tot) * 100 : 0).toFixed(1) + "%";
    }
    const ro = $("#rok");
    if (ro && ro.textContent !== `${c.ok}/${c.tot}`) {
      ro.textContent = `${c.ok}/${c.tot}`;
      bump(ro);
    }
    const bm = $("#bmeta");
    if (bm) {
      bm.textContent = bannerMeta(d);
    }
    plan(d).forEach(({ ex, k, skip }) => {
      if (skip) {
        return;
      }
      const n = setsFor(d, ex, k);
      const arr = (doc && doc.ex && doc.ex[k]) || [];
      const ok = arr.slice(0, n).filter((s) => s && s.ok).length;
      const el = view.querySelector(`[data-cnt="${k}"]`);
      if (el && el.textContent !== `${ok}/${n}`) {
        el.textContent = `${ok}/${n}`;
        bump(el);
      }
      const card = view.querySelector(`[data-card="${k}"]`);
      if (card) {
        const was = card.classList.contains("all");
        card.classList.toggle("all", ok === n);
        const xd = card.querySelector(".xs-del");
        if (xd && arr[n - 1] && arr[n - 1].ok) {
          xd.remove();
        }
        if (!was && ok === n) {
          shine(card);
        }
        if (!was && ok === n && !S.open.has(k)) {
          scheduleFold(k);
        }
        if (ok < n && foldT[k]) {
          clearTimeout(foldT[k]);
          delete foldT[k];
        }
      }
    });
    const fw = $("#finwrap");
    const fb = finBtn(d);
    if (fw && fw._h !== fb) {
      fw.innerHTML = fb;
      fw._h = fb;
    }
    updateCurrent();
    const st = view.querySelector(`.strip [data-d="${d}"] .dot`);
    if (st) {
      const s = statusOf(d);
      st.className = "dot " + (s === "done" ? "full" : s === "partial" ? "half" : "");
    }
  }

  function bump(el) {
    if (REDUCED || !el.animate) return;
    el.animate([{ transform: "scale(1)" }, { transform: "scale(1.22)" }, { transform: "scale(1)" }], {
      duration: 400,
      easing: "cubic-bezier(.3,1.6,.5,1)",
    });
  }
  function shine(card) {
    if (REDUCED) return;
    const fx = document.createElement("span");
    fx.className = "shine-fx";
    card.appendChild(fx);
    setTimeout(() => fx.remove(), 1000);
  }
  function openDemo(wkKey, i, preview) {
    const wk = PROGRAM[wkKey],
      d = S.sel,
      ex = preview || (wk === wkOf(d) ? slotEx(d, i) : wk.ex[i]),
      F = FIGS[ex.id],
      col = TYPES[wk.type];
    const n = setsFor(d, ex);
    $("#sheet").classList.remove("full");
    $("#sheet").style.setProperty("--c", col);
    $("#sheet").innerHTML = `<div class="grab"></div>
    ${
      F
        ? `<div class="demo-fig">${figSVG(ex.id, true)}</div>
    <div class="demo-ctl"><span class="phase-l" id="dphase" aria-live="off">Get set</span>
      <div class="seg"><button data-act="dslow" aria-pressed="false">Slow-mo</button><button data-act="dpause">Pause</button></div></div>`
        : ""
    }
    <h2 style="text-wrap:balance">${ex.n}</h2>
    <div class="demo-meta"><span class="pill">${ex.m === "Lats" ? "Lats & back" : ex.m}</span><span class="pill" style="--c:var(--muted)">${n} × ${ex.r}${ex.per ? " " + ex.per : ""}</span><span class="pill" style="--c:var(--muted)">${effFor(d, ex)}</span>${ex.rest ? `<span class="pill" style="--c:var(--muted)">rest ${ex.restL}</span>` : ""}</div>
    ${F ? `<div><div class="lbl" style="margin-bottom:4px">How to do it</div><p class="how">${F.how}</p></div>` : `<p class="how muted">${XINFO[ex.id] && XINFO[ex.id].mine ? "You created this exercise, so it has no animation. Its sets, records and muscle points count like any other." : "No animation for this one yet."}</p>`}
    ${ex.cue ? `<div><div class="lbl" style="margin-bottom:4px">Form cue</div><p class="how">${ex.cue}</p></div>` : ""}
    <div><div class="lbl" style="margin-bottom:4px">${preview ? "To use it" : ex.alt ? "Swapped" : "Machine taken?"}</div><p class="how">${preview ? "Close this and tap <b>Just today</b> or <b>Every time</b> on the card." : ex.alt ? `You swapped this in for <b>${ex.sw}</b>. Tap <b>Swap</b> on the card to go back.` : ex.sw ? `Tap <b>Swap</b> on the card to switch to <b>${ex.sw}</b>, or choose <b>Do it later</b> in the ••• menu.` : `Choose <b>Do it later</b> in the card’s ••• menu and come back to it at the end.`}</p></div>
    <button class="btn" data-act="close">Got it</button>`;
    figScan($("#sheet"));
    const dfig = $("#sheet svg.fig");
    if (dfig) {
      dfig._time = 0;
      dfig._label = $("#dphase");
      startFigLoop();
    }
    $("#sheet").scrollTop = 0;
    showSheet();
  }

  /* ---------- WEEK ---------- */
  // sets planned / done per muscle for the week starting on Monday `mon`
  function weekVol(mon) {
    const vol = {};
    MUSCLES.forEach((m) => (vol[m[0]] = { p: 0, d: 0 }));
    for (let i = 0; i < 7; i++) {
      const d = addD(mon, i),
        wk = wkOf(d),
        doc = dayDoc(d);
      if (wk.light) continue;
      plan(d).forEach(({ ex, k, skip }) => {
        if (skip) return;
        const n = setsFor(d, ex, k),
          arr = (doc && doc.ex && doc.ex[k]) || [];
        vol[ex.m].p += n;
        vol[ex.m].d += arr.slice(0, n).filter((s) => s && s.ok).length;
      });
    }
    return vol;
  }
  function musclesCard() {
    const R = muscleRanks();
    setTimeout(mrPulse, 500);
    return `<section class="card mr-card" style="--c:var(--push)"><h2 class="sec-t">Muscle ranks</h2><p class="small muted mr-sub">1 point per finished set, 3 more for a record. Tap a muscle for its history. A dot marks a priority muscle.</p>${bodyMap(R)}</section>`;
  }
  function weekSection() {
    const mon = addD(mondayOf(today()), S.weekOff * 7),
      sun = addD(mon, 6),
      t = today();
    const wkName =
      S.weekOff === 0
        ? "This week"
        : S.weekOff === -1
          ? "Last week"
          : S.weekOff === 1
            ? "Next week"
            : S.weekOff > 0
              ? "Ahead"
              : "Earlier";
    const wkDates =
      parse(mon).getMonth() === parse(sun).getMonth()
        ? `${parse(mon).getDate()}–${fDM(sun)}`
        : `${fDM(mon)} – ${fDM(sun)}`;
    let done = 0,
      setsOk = 0,
      setsTot = 0,
      sl = [];
    const vol = {};
    MUSCLES.forEach((m) => (vol[m[0]] = { p: 0, d: 0 }));
    for (let i = 0; i < 7; i++) {
      const d = addD(mon, i),
        wk = wkOf(d),
        doc = dayDoc(d);
      if (!wk.light) {
        if (isDone(d)) done++;
        const c = counts(d);
        setsOk += c.ok;
        setsTot += c.tot;
      }
      const h = sleepH(doc && doc.sleep);
      if (h != null) sl.push(h);
      if (wk.light) continue;
      plan(d).forEach(({ ex, k, skip }) => {
        if (skip) return;
        const n = setsFor(d, ex, k),
          arr = (doc && doc.ex && doc.ex[k]) || [];
        vol[ex.m].p += n;
        vol[ex.m].d += arr.slice(0, n).filter((s) => s && s.ok).length;
      });
    }
    const avgS = sl.length ? sl.reduce((a, b) => a + b, 0) / sl.length : null;
    const bw = weekAvgBW(mon),
      bwPrev = weekAvgBW(addD(mon, -7)),
      delta = bw != null && bwPrev != null ? bw - bwPrev : null;
    const ph = phase(mon);
    let h = `<div class="wk-head"><div><h2>${wkName}</h2><span class="small muted num">${wkDates} · ${ph.w >= 1 ? `week ${ph.w}, ${ph.label.toLowerCase()}` : "before week 1"}</span></div>
      <span class="wk-nav">${S.weekOff !== 0 ? `<button class="linkb" data-act="wk" data-v="0" style="--c:var(--pull)">Now</button>` : ""}<button class="icon-btn" data-act="wk" data-v="-1" aria-label="Previous week">${IC.left}</button><button class="icon-btn" data-act="wk" data-v="1" aria-label="Next week">${IC.right}</button></span></div>`;
    let tilesH = `<div class="tiles">
    <div class="tile" style="--c:var(--push)"><span class="lbl">Workouts</span><b class="num"><span data-count="${done}">${done}</span><small>/ ${weekPlanN(mon)}</small></b><span class="muted">${
      !CUSTOM()
        ? isDone(sun)
          ? "plus Sunday core"
          : "Sunday core is optional"
        : (() => {
            const cd = [0, 1, 2, 3, 4, 5, 6]
              .map((i) => addD(mon, i))
              .filter((d) => wkOf(d).light && !wkOf(d).rest);
            return cd.length
              ? cd.some(isDone)
                ? "plus the core session"
                : "Core is optional"
              : "planned this week";
          })()
    }</span></div>
    <div class="tile" style="--c:var(--pull)"><span class="lbl">Hard sets</span><b class="num"><span data-count="${setsOk}">${setsOk}</span><small>/ ${setsTot}</small></b><span class="muted">planned this week</span></div>
    <div class="tile" style="--c:var(--core)"><span class="lbl">Avg sleep</span><b class="num">${avgS != null ? fH(avgS) : "–"}</b><span class="muted">${sl.length ? `${sl.length} night${sl.length === 1 ? "" : "s"} logged · target ${SLEEP_L}` : "Log nights in the Sleep tab"}</span></div>
    <div class="tile" style="--c:var(--legs)"><span class="lbl">Avg weight</span><b class="num">${bw != null ? `<span data-count="${bw.toFixed(1)}">${bw.toFixed(1)}</span><small>kg</small>` : "–"}</b>
      <span class="muted">${delta != null ? `<span class="${delta >= 0 ? "delta-up" : "delta-dn"}">${delta >= 0 ? "+" : "−"}${Math.abs(delta).toFixed(2)} kg</span> vs the week before` : "Weigh in every morning"}</span></div></div>`;
    const adv = weightAdvice(delta);
    if (adv)
      tilesH += `<section class="card" style="--c:${adv.c}"><span class="pill">${adv.t}</span><p class="small" style="margin-top:8px">${adv.a}</p></section>`;
    h += `<section class="card"><div class="rows">`;
    for (let i = 0; i < 7; i++) {
      const d = addD(mon, i),
        wk = wkOf(d),
        st = statusOf(d),
        c = counts(d),
        doc = dayDoc(d),
        col = TYPES[wk.type];
      const S2 = {
        done: [IC.ok, "Done", col],
        partial: [IC.half, `${c.ok} of ${c.tot} sets`, col],
        today: [IC.dot, "Today", "var(--fg)"],
        upcoming: [IC.dot, "Upcoming", "var(--muted)"],
        missed: [IC.miss, "Missed", "var(--warn)"],
        rest: [IC.dot, "Not started", "var(--muted)"],
      }[st];
      const sh = sleepH(doc && doc.sleep);
      h += `<button class="row" data-act="open" data-d="${d}" style="--c:${col};width:100%;text-align:left">
      <span class="daybar"></span><div class="rk"><div style="font-weight:600">${WD[dow(d)]} ${parse(d).getDate()} · ${wk.name}${isExpress(d) ? ' <span class="muted" style="font-weight:500">· Express</span>' : ""}${d === t ? ' <span class="pill" style="--c:var(--fg);padding:1px 8px;margin-left:4px">today</span>' : ""}</div>
      <div class="status" style="color:${S2[2]}">${S2[0]} ${S2[1]}${doc && doc.rate && (doc.rate.e || doc.rate.p) ? `<span class="muted" style="font-weight:500"> · ${[doc.rate.e ? "energy " + doc.rate.e : "", doc.rate.p ? "pump " + doc.rate.p : ""].filter(Boolean).join(" · ")}</span>` : ""}</div>
      ${doc && doc.rate && doc.rate.note ? `<div class="small muted rate-q">“${escH(doc.rate.note)}”</div>` : ""}</div>
      <div style="text-align:right" class="small muted num">${sh != null ? fH(sh) : ""}${doc && doc.bw != null ? `<br>${kg(doc.bw)} kg` : ""}</div></button>`;
    }
    h += `</div></section>` + tilesH;
    S.bmVol = vol;
    h += `<section class="card" style="--c:var(--push)"><h2 class="sec-t">Muscles ${S.weekOff === 0 ? "this week" : "that week"}</h2><p class="small muted" style="margin-bottom:6px">Each muscle fills up as you do its planned sets.</p>${bodyMap(vol)}
    <p class="small muted" style="margin:14px 0 8px">Sets done vs planned. Bold = your priority muscles.</p>`;
    MUSCLES.forEach(([m, label, pr]) => {
      const v = vol[m];
      if (!v.p) return;
      const pct = Math.min(100, (v.d / v.p) * 100);
      const c = pr
        ? m === "Lats"
          ? "var(--pull)"
          : m === "Abs"
            ? "var(--core)"
            : "var(--push)"
        : "var(--faint)";
      h += `<div class="vb" style="--c:${c}"><span class="nm ${pr ? "pr" : ""}">${label}</span><div class="track"><div class="fill" style="width:${pct}%"></div></div><span class="ct">${v.d}/${v.p}</span></div>`;
    });
    return h + `</section>`;
  }

  let p = 0;

  function smoothPath(t) {
    if (t.length < 3) {
      return t.map((i, l) => `${l ? "L" : "M"}${i.px.toFixed(1)},${i.py.toFixed(1)}`).join("");
    }
    const e = t.length;
    const s = [];
    const a = [];
    const n = [];
    for (let i = 0; i < e - 1; i++) {
      s[i] = t[i + 1].px - t[i].px || 1e-6;
      a[i] = (t[i + 1].py - t[i].py) / s[i];
    }
    n[0] = a[0];
    n[e - 1] = a[e - 2];
    for (let i = 1; i < e - 1; i++) n[i] = a[i - 1] * a[i] <= 0 ? 0 : (a[i - 1] + a[i]) / 2;
    for (let i = 0; i < e - 1; i++) {
      if (a[i] === 0) {
        n[i] = n[i + 1] = 0;
        continue;
      }
      const l = n[i] / a[i];
      const r = n[i + 1] / a[i];
      const c = l * l + r * r;
      if (c > 9) {
        const d = 3 / Math.sqrt(c);
        n[i] = d * l * a[i];
        n[i + 1] = d * r * a[i];
      }
    }
    let o = `M${t[0].px.toFixed(1)},${t[0].py.toFixed(1)}`;
    for (let i = 0; i < e - 1; i++) {
      const l = s[i] / 3;
      o += `C${(t[i].px + l).toFixed(1)},${(t[i].py + n[i] * l).toFixed(1)} ${(t[i + 1].px - l).toFixed(1)},${(t[i + 1].py - n[i + 1] * l).toFixed(1)} ${t[i + 1].px.toFixed(1)},${t[i + 1].py.toFixed(1)}`;
    }
    return o;
  }

  /* ---------- PROGRESS ---------- */
  function lineChart(id, pts, o = {}) {
    const VH = o.h || 190;
    const L = 36;
    const R = 12;
    const T = 14;
    const B = 26;
    const ys = pts.map((p) => p.y).concat(o.extra || []);
    let lo = Math.min(...ys);
    let hi = Math.max(...ys);
    const nt = niceTicks(lo, hi);
    lo = nt.lo;
    hi = nt.hi;
    const d0 = pts[0].date;
    const span = Math.max(1, diffD(d0, pts[pts.length - 1].date));
    const X = (d) => (pts.length === 1 ? (L + 340 - R) / 2 : L + ((340 - L - R) * diffD(d0, d)) / span);
    const Y = (v) => T + (VH - T - B) * (1 - (v - lo) / (hi - lo || 1));
    const P = pts.map((p) => ({
      ...p,
      px: X(p.date),
      py: Y(p.y),
    }));
    CH[id] = {
      pts: P,
      VW: 340,
      VH,
      T,
      B,
    };
    let g = "";
    nt.ticks.forEach((v) => {
      g += `<line class="gl" x1="${L}" x2="${340 - R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${L - 7}" y="${Y(v) + 3.5}" text-anchor="end">${o.fy ? o.fy(v) : v}</text>`;
    });
    const xl = pts.length > 2 ? [P[0], P[Math.floor(P.length / 2)], P[P.length - 1]] : P;
    [...new Set(xl)].forEach((p, i, a) => {
      g += `<text class="ax" x="${p.px}" y="${VH - 7}" text-anchor="${a.length > 1 && i === 0 ? "start" : a.length > 1 && i === a.length - 1 ? "end" : "middle"}">${fDM(p.date)}</text>`;
    });
    const line = smoothPath(P);
    const i = "cg" + id + (p++).toString(36);
    const area =
      P.length > 1
        ? `<defs><linearGradient id="${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--c)" stop-opacity=".42"/><stop offset="1" stop-color="var(--c)" stop-opacity="0"/></linearGradient></defs><path class="ar2" d="${line}L${P[P.length - 1].px.toFixed(1)},${VH - B}L${P[0].px.toFixed(1)},${VH - B}Z" fill="url(#${i})"/>`
        : "";
    let l2 = "";
    if (o.avg && o.avg.length > 1) {
      l2 = `<path class="ln2" d="${o.avg.map((p, i) => `${i ? "L" : "M"}${X(p.date).toFixed(1)},${Y(p.y).toFixed(1)}`).join("")}"/>`;
    }
    let M = -1 / 0;
    let I = "";
    const dots = [];
    if (o.pr) {
      P.forEach((p, i) => {
        if (p.y > M + 1e-9) {
          if (i) {
            dots.push([p, i]);
          }
          M = p.y;
        }
      });
    }
    dots.slice(-5).forEach(([U, G]) => {
      I += `<g transform="translate(${U.px.toFixed(1)} ${U.py.toFixed(1)})"><path class="cstar" style="--i:${G}" d="M0-7.2l2 4.2 4.6.6-3.3 3.2.8 4.6L0 3.2l-4.1 2.2.8-4.6-3.3-3.2 4.6-.6z"/></g>`;
    });
    const v = P[P.length - 1];
    const S = o.fy ? o.fy(v.y) : v.y;
    const q = String(S).length * 7 + 14;
    const O = Math.min(340 - R - q / 2, Math.max(L + q / 2, v.px));
    const Y2 = v.py > VH - B - 44 ? v.py - 16 : VH - B - 14;
    const nt2 = `<circle class="dt" cx="${v.px}" cy="${v.py}" r="5.5"/><circle class="dt-r" cx="${v.px}" cy="${v.py}" r="5.5"/>`;
    const K =
      P.length > 1
        ? `<g class="clab">${Y2 > v.py ? `<line x1="${v.px}" x2="${v.px}" y1="${(v.py + 7).toFixed(1)}" y2="${(Y2 - 10).toFixed(1)}"/>` : ""}<rect x="${(O - q / 2).toFixed(1)}" y="${(Y2 - 10).toFixed(1)}" width="${q}" height="19" rx="9.5"/><text x="${O.toFixed(1)}" y="${(Y2 + 3.8).toFixed(1)}" text-anchor="middle">${S}</text></g>`
        : "";
    return `<div class="chart" data-chart="${id}" style="--c:${o.c || "var(--pull)"}"><svg viewBox="0 0 340 ${VH}" role="img" aria-label="${o.label || "Chart"}">${g}${area}${l2}
    ${P.length > 1 ? `<path class="ln" pathLength="1" d="${line}"/>` : ""}${I}${nt2}${K}
    <line class="xh" x1="0" x2="0" y1="${T}" y2="${VH - B}"/><circle class="fd" r="6" cx="0" cy="0"/></svg><div class="tip"></div></div>`;
  }
  function niceTicks(min, max, n = 4) {
    if (min === max) {
      min -= 1;
      max += 1;
    }
    const raw = (max - min) / n,
      mag = Math.pow(10, Math.floor(Math.log10(raw))),
      f = raw / mag;
    const step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * mag;
    const lo = Math.floor(min / step) * step,
      hi = Math.ceil(max / step) * step,
      ticks = [];
    for (let v = lo; v <= hi + step * 1e-6; v += step) ticks.push(Math.round(v * 1000) / 1000);
    return { lo, hi, ticks };
  }
  function ghostChart(msg, c) {
    const pts = [0, 1, 2, 3, 4, 5, 6].map((i) => ({ x: 20 + i * 50, y: 140 - i * 14 - (i % 2) * 10 }));
    const d = pts.map((p, i) => `${i ? "L" : "M"}${p.x},${p.y}`).join("");
    return `<div class="empty-c" style="--c:${c}"><svg class="ghost" viewBox="0 0 340 170" style="width:100%;height:auto;display:block">
    ${[40, 80, 120, 150].map((y) => `<line x1="10" x2="330" y1="${y}" y2="${y}" stroke="var(--line)"/>`).join("")}
    <path d="${d}" fill="none" stroke="var(--c)" stroke-width="2.2" stroke-linecap="round"/></svg><div class="em">${msg}</div></div>`;
  }
  function allExercises() {
    const seen = new Set(),
      out = [];
    const TK = trainKeys();
    for (const k of TK)
      for (const ex of PROGRAM[k].ex)
        if (!seen.has(ex.id)) {
          seen.add(ex.id);
          out.push({ ...ex, wk: k });
        }
    // alternatives (Swap) that have been logged at least once
    for (const k of TK)
      for (const ex of PROGRAM[k].ex) {
        const a = altOf(ex);
        if (a && !seen.has(a.id) && exHistAll(a.id).length) {
          seen.add(a.id);
          out.push({ ...a, wk: k, swapped: true });
        }
      }
    // travel and injury versions that have been logged (they keep their own history)
    for (const id in EXBY)
      if (!seen.has(id) && !EXBY[id].chk && exHistAll(id).length) {
        const o = EXBY[id].orig || id,
          wk = TK.find((k) => PROGRAM[k].ex.some((e) => e.id === o)) || TK[0] || "pushA";
        seen.add(id);
        out.push({ ...EXBY[id], wk, swapped: true });
      }
    return out;
  }
  /* Consistency: planned lifting days (Mon–Sat) that were finished, per month. Today counts once it is done. */
  function consistency() {
    return memo("cons|" + today() + "|" + getStart(), () => {
      const t = today(),
        first = Object.values(S.docs)
          .filter((x) => x && x.date && x.done)
          .map((x) => x.date)
          .sort()[0];
      const start = [getStart(), first || t].sort()[0],
        M = {};
      let d = start,
        guard = 0;
      while (d <= t && guard++ < 1500) {
        if (!wkOf(d).light && !(d === t && !isDone(t))) {
          const m = M[d.slice(0, 7)] || (M[d.slice(0, 7)] = { m: d.slice(0, 7), plan: 0, done: 0 });
          m.plan++;
          if (isDone(d)) m.done++;
        }
        d = addD(d, 1);
      }
      return Object.values(M).sort((a, b) => (a.m < b.m ? -1 : 1));
    });
  }
  function consCard() {
    const ms = consistency(),
      cur = ms[ms.length - 1],
      open = `<section class="card" style="--c:var(--legs)"><h2 class="sec-t">Consistency</h2>`;
    if (!cur)
      return (
        open +
        `<p class="small muted">The share of planned workouts you actually did. It starts counting after your first planned day.</p></section>`
      );
    const pct = (m) => Math.round((m.done / m.plan) * 100),
      mn = (m) => MNL[+m.m.slice(5, 7) - 1];
    const word = (p) => (p >= 90 ? "Excellent" : p >= 75 ? "Solid" : p >= 50 ? "Patchy" : "Low");
    const bars = ms
      .slice(-4)
      .reverse()
      .map(
        (m) =>
          `<div class="cons-r"><span>${mn(m)}</span><i><em style="width:${pct(m)}%"></em></i><b class="num">${pct(m)}%</b></div>`,
      )
      .join("");
    return (
      open +
      `<div class="reg-top"><b class="num"><span data-count="${pct(cur)}">${pct(cur)}</span><small> %</small></b><span class="pill">${word(pct(cur))}</span></div>
    <p class="small" style="margin:8px 0 10px">${mn(cur)}: <b class="num">${cur.done} of ${cur.plan}</b> planned workouts done. ${CUSTOM() ? (curWeek().includes("core") ? "Core and rest days don't count" : "Rest days don't count") : "Sundays don't count"}, and today counts once you finish it.</p>
    ${ms.length > 1 ? `<div class="cons">${bars}</div>` : ""}</section>`
    );
  }
  // Progress: how long each workout took, last time vs the time before, and the trend of the last 6
  function timesCard() {
    const all = workoutTimes(),
      t = today();
    if (!all.length)
      return `<section class="card"><h2 class="sec-t">Workout times</h2><p class="small muted">Your times appear here after your first timed workout. Tap Start workout when you begin.</p></section>`;
    const keys = [
      ...new Set(
        ["pushA", "pullA", "legsA", "pushB", "pullB", "legsB", "core"].flatMap((k) => [
          k,
          k + "x",
          k + "t",
          k + "xt",
        ]),
      ),
    ].filter((k) => all.some((x) => x.key === k));
    const recent = all.filter((x) => x.d > addD(t, -28) && /[AB]$/.test(x.key) && wtCat(x.d) === "normal"); // full gym workouts in normal weeks only
    const avg = recent.length ? recent.reduce((a, x) => a + x.ms, 0) / recent.length : null;
    const rows = keys
      .map((k) => {
        const xs = all.filter((x) => x.key === k),
          last = xs[xs.length - 1],
          before = xs
            .slice(0, -1)
            .filter((x) => wtCat(x.d) === wtCat(last.d))
            .pop(),
          pk = k.replace(/x?t?$/, ""),
          col = TYPES[(PROGRAM[pk] || PROGRAM.rest).type];
        const c = before ? cmpTime(last.ms, before) : null,
          six = xs.slice(-6),
          mx = Math.max(...six.map((x) => x.ms));
        const bars = six
          .map(
            (x, i) =>
              `<i style="height:${Math.max(18, (x.ms / mx) * 100).toFixed(0)}%" class="${i === six.length - 1 ? "on" : ""}" title="${fShort(x.d)}: ${fMin(x.ms)}"></i>`,
          )
          .join("");
        return `<div class="wt-r" style="--c:${col}"><span class="wt-n"><b>${PROGRAM[pk].name}${/x/.test(k.slice(pk.length)) ? " · Express" : ""}${/t$/.test(k) ? " · Travel" : ""}</b><span class="small muted">${fShort(last.d)}</span></span>
      <span class="wt-bars" aria-hidden="true">${bars}</span>
      <span class="wt-v"><b class="num">${fMin(last.ms)}</b>${c && c.s ? `<span class="tmr-c ${c.c}">${c.s}</span>` : `<span class="small muted">${before ? "same" : "first"}</span>`}</span></div>`;
      })
      .join("");
    return `<section class="card wt"><h2 class="sec-t">Workout times</h2>${avg ? `<p class="small muted" style="margin:-4px 0 6px">Average <b class="num" style="color:var(--fg)">${fMin(avg)}</b> over your last ${recent.length} full workout${recent.length > 1 ? "s" : ""} (4 weeks). Each line: last time and the change from the time before.</p>` : ""}${rows}</section>`;
  }

  const PFOLD_KEY = "aub.pfold";

  const PFOLD_DEF = {
    lift: 1,
  };

  const FOLD_FN = {};

  const pfoldState = () => {
    try {
      const t = JSON.parse(lsGet(PFOLD_KEY) || "null");
      return t && typeof t == "object"
        ? t
        : {
            ...PFOLD_DEF,
          };
    } catch {
      return {
        ...PFOLD_DEF,
      };
    }
  };

  const pfoldSet = (t, e) => {
    const s = pfoldState();
    if (e) {
      s[t] = 1;
    } else {
      delete s[t];
    }
    lsSet(PFOLD_KEY, JSON.stringify(s));
  };

  const foldInner = (t) => {
    const e = t.indexOf("</h2>");
    const s = t.lastIndexOf("</section>");
    return t.slice(e < 0 ? t.indexOf(">") + 1 : e + 5, s < 0 ? t.length : s);
  };

  function progFold(t, e, s, a, n) {
    FOLD_FN[t] = n;
    const o = !!pfoldState()[t];
    return `<section class="card fold${o ? " open" : ""}" data-fold="${t}" style="--c:${a}"><button class="fold-h" data-act="pfold" data-v="${t}" aria-expanded="${o}">
    <span class="fold-t"><span class="sec-t">${e}</span><span class="fold-s small muted">${s}</span></span><svg class="i fold-c" viewBox="0 0 24 24"><path d="M6 9.5l6 6 6-6"/></svg></button>
    <div class="fold-b">${o ? foldInner(n()) : ""}</div></section>`;
  }

  function togglePFold(t) {
    const e = t.dataset.v;
    const s = t.closest(".fold");
    const a = s && s.querySelector(".fold-b");
    if (!a) {
      return;
    }
    const n = !s.classList.contains("open");
    pfoldSet(e, n);
    t.setAttribute("aria-expanded", String(n));
    const o = s.offsetHeight;
    if (n) {
      a.innerHTML = foldInner(FOLD_FN[e] ? FOLD_FN[e]() : "");
    }
    s.classList.toggle("open", n);
    if (REDUCED || !s.animate) {
      if (n) {
        a.querySelectorAll("[data-count]").forEach((i) => (i.textContent = i.dataset.count));
      } else {
        a.innerHTML = "";
      }
      return;
    }
    if (n) {
      const i = s.offsetHeight;
      s.animate(
        [
          {
            height: o + "px",
          },
          {
            height: i + "px",
          },
        ],
        {
          duration: 560,
          easing: "cubic-bezier(.2,1.25,.35,1)",
        },
      );
      [...a.children].forEach((l, r) =>
        l.animate(
          [
            {
              opacity: 0,
              transform: "translateY(18px) scale(.97)",
              filter: "blur(4px)",
            },
            {
              opacity: 1,
              transform: "none",
              filter: "none",
            },
          ],
          {
            duration: 460,
            delay: 70 + r * 60,
            easing: "cubic-bezier(.2,.9,.3,1.15)",
            fill: "backwards",
          },
        ),
      );
      countUp(a);
      a.querySelectorAll(".chart .ln").forEach((l) => {
        l.style.animation = "draw 1s .2s cubic-bezier(.4,.1,.2,1) both";
      });
      if (e === "mr") {
        setTimeout(mrPulse, 450);
      }
      setTimeout(() => {
        const l = s.getBoundingClientRect();
        if (l.bottom > innerHeight - 80) {
          scrollBy({
            top: Math.min(l.top - 80, l.bottom - innerHeight + 100),
            behavior: "smooth",
          });
        }
      }, 200);
    } else {
      const i = s.animate(
        [
          {
            height: o + "px",
          },
          {
            height: t.offsetHeight + "px",
          },
        ],
        {
          duration: 320,
          easing: "cubic-bezier(.4,0,.2,1)",
        },
      );
      i.onfinish = () => {
        if (!s.classList.contains("open")) {
          a.innerHTML = "";
        }
      };
    }
  }

  const foldMuscles = () => {
    const t = muscleRanks();
    return MUSCLES.map(([e, s]) => [s, t[e]])
      .filter((e) => e[1])
      .sort((e, s) => s[1].pts - e[1].pts)
      .slice(0, 3)
      .map(([e, s]) => `<span class="fold-mu"><i style="background:${s.col}"></i>${e} ${s.L}</span>`)
      .join("");
  };

  const foldCons = () => {
    const t = consistency();
    const e = t[t.length - 1];
    return e
      ? `${Math.round((e.done / e.plan) * 100)} % in ${MNL[+e.m.slice(5, 7) - 1]} \xB7 ${e.done} of ${e.plan} done`
      : "Starts after your first planned day";
  };

  const foldTimes = () => {
    const t = workoutTimes();
    const e = t[t.length - 1];
    return e ? `Last one: ${fMin(e.ms)} \xB7 ${fShort(e.d)}` : "No timed workout yet";
  };

  function spark(t, e = 140, s = 30) {
    if (!t || t.length < 2) {
      return `<svg class="spark" viewBox="0 0 ${e} ${s}" aria-hidden="true"><line x1="0" x2="${e}" y1="${s - 2}" y2="${s - 2}" class="sp-0"/></svg>`;
    }
    const a = Math.min(...t);
    const n = Math.max(...t);
    const o = t.map((r, c) => ({
      px: (c / (t.length - 1)) * (e - 6) + 3,
      py: n === a ? s / 2 : s - 4 - ((r - a) / (n - a)) * (s - 8),
    }));
    const i = smoothPath(o);
    const l = o[o.length - 1];
    return `<svg class="spark" viewBox="0 0 ${e} ${s}" aria-hidden="true"><path class="sp-a" d="${i}L${l.px},${s}L${o[0].px},${s}Z"/><path class="sp-l" pathLength="1" d="${i}"/><circle class="sp-d" cx="${l.px}" cy="${l.py}" r="3"/></svg>`;
  }

  function togglePdet(t) {
    const e = S.pdet === t;
    S.pdet = e ? "" : t;
    lsSet("aub.pdet", S.pdet);
    const s = $("#pdet");
    view.querySelectorAll(".pt").forEach((i) => {
      const l = i.dataset.v === S.pdet;
      i.classList.toggle("on", l);
      i.setAttribute("aria-expanded", l);
    });
    ((i) => {
      if (i) {
        if (REDUCED || !i.animate) {
          return i.remove();
        }
        i.style.overflow = "hidden";
        i.animate(
          [
            {
              height: i.offsetHeight + "px",
              opacity: 1,
            },
            {
              height: "0px",
              opacity: 0,
            },
          ],
          {
            duration: 280,
            easing: "cubic-bezier(.4,0,.2,1)",
          },
        ).onfinish = () => i.remove();
      }
    })(s);
    if (e) {
      return;
    }
    const n = view.querySelector(`.pt[data-v="${t}"]`);
    if (!n || !FOLD_FN[t]) {
      return;
    }
    for (const i in CH) {
      if (i === "ex" || i === "bw" || i === "mr") {
        delete CH[i];
      }
    }
    const o = document.createElement("div");
    o.className = "pdet";
    o.id = "pdet";
    o.innerHTML = FOLD_FN[t]();
    n.after(o);
    figScan(o);
    phyGrow(o);
    if (!REDUCED && o.animate) {
      const i = o.offsetHeight;
      o.style.overflow = "hidden";
      o.animate(
        [
          {
            height: "0px",
            opacity: 0,
            transform: "translateY(-8px)",
          },
          {
            height: i + "px",
            opacity: 1,
            transform: "none",
          },
        ],
        {
          duration: 420,
          easing: "cubic-bezier(.25,1.1,.4,1)",
        },
      ).onfinish = () => {
        o.style.overflow = "";
      };
      countUp(o);
      growBars(o);
      o.querySelectorAll(".chart .ln").forEach((l) => {
        l.style.animation = "draw 1s .1s cubic-bezier(.4,.1,.2,1) both";
      });
    } else {
      o.querySelectorAll("[data-count]").forEach((i) => (i.textContent = i.dataset.count));
    }
    setTimeout(() => {
      const i = o.getBoundingClientRect();
      if (i.bottom > innerHeight - 70 || i.top < 70) {
        scrollTo({
          top: scrollY + n.getBoundingClientRect().top - 90,
          behavior: REDUCED ? "auto" : "smooth",
        });
      }
    }, 60);
  }

  function vProgress() {
    setHeader("Since " + fDM(getStart()), "Progress");
    if (S.pdet === void 0) {
      S.pdet = lsGet("aub.pdet") || "";
    }
    const st = streaks();
    const t = today();
    const exs = allExercises();
    if (!S.exSel) {
      const withH = exs.find((e) => exHistory(e.id).length);
      S.exSel = withH ? withH.id : "sdp";
    }
    const ex = exs.find((e) => e.id === S.exSel) || exs[0];
    const hist = exHistory(ex.id);
    const col = TYPES[PROGRAM[ex.wk].type];
    const fl = flameOf(st.cur);
    let l = `<section class="streak ${st.cur > 0 ? "live" : ""}${st.paused ? " pz" : ""}" style="--fl:${fl.col}">${flameHTML(st.cur)}<div class="st">
      <div class="lbl">Current streak${fl.name ? ` \xB7 <span class="fl-n">${fl.name}</span>` : ""}</div><b class="num" data-count="${st.cur}">${st.cur}</b> <span class="muted">${st.cur === 1 ? "day" : "days"}</span>
      <div class="small muted">${st.paused ? (sickNow() ? (st.cur ? "Paused while you're sick: it won't break, and it won't grow until you train again." : "Sick mode is on. Rest and get better.") : "Paused for today. From tomorrow, it counts again.") : st.cur ? (fl.next ? `${fl.next.in} more to the ${fl.next.name.toLowerCase()}` : "The top flame") : isDone(t) ? "" : "Finish today's workout to start one."}</div>
      <div class="st-more num"><span><b>${st.best}</b> best streak</span><span><b>${st.total}</b> workouts done</span>${st.sickAll ? `<span><b>${st.sickAll}</b> sick ${st.sickAll === 1 ? "day" : "days"}</span>` : ""}</div>
      <div class="st-chips">${st.freezeOn ? `<button class="fz-chip" data-act="lvl"><svg class="i" viewBox="0 0 24 24">${IC_SNOW}</svg>${st.freezeLeft ? "1 freeze left" : "Freeze used"}</button>` : ""}<button class="fz-chip sk" data-act="sickopen">${SICK_SVG}${sickNow() ? "Sick mode on" : "Sick?"}</button></div></div></section>`;
    const startMon = addD(mondayOf(t), -15 * 7);
    let cells = "";
    for (let i = 0; i < 16 * 7; i++) {
      const d = addD(startMon, i);
      const wk = wkOf(d);
      const s = statusOf(d);
      const cls = d > t ? "x" : s === "done" ? "f" : s === "partial" ? "p" : "";
      cells += `<i class="${cls} ${d === t ? "t" : ""}" style="--c:${TYPES[wk.type]}" title="${fShort(d)}"></i>`;
    }
    const d = `<section class="card"><h2 class="sec-t">Last 16 weeks</h2><div class="heat" aria-label="Training calendar, one square per day, Monday at the top">${cells}</div>
    <div class="legend" style="margin-top:10px">${[...new Set(planKeys().map((k) => PROGRAM[k].type))].map((t) => `<span><i style="--c:${TYPES[t]}"></i>${TYPE_N[t]}</span>`).join("")}<span class="muted">faded = partly done</span></div></section>`;
    const p = (cells.match(/class="f[ "]/g) || []).length;
    FOLD_FN.mr = musclesCard;
    FOLD_FN.heat = () => d;
    FOLD_FN.cons = consCard;
    FOLD_FN.times = timesCard;
    let opts = "";
    for (const k of trainKeys()) {
      opts += `<optgroup label="${PROGRAM[k].name}">`;
      PROGRAM[k].ex.forEach((e) => {
        if (exs.find((x) => x.id === e.id).wk === k) {
          opts += `<option value="${e.id}" ${e.id === ex.id ? "selected" : ""}>${e.n}${exHistory(e.id).length ? "" : " (no data yet)"}</option>`;
        }
      });
      opts += "</optgroup>";
    }
    if (exs.some((x) => x.swapped)) {
      opts += `<optgroup label="Other exercises you logged">${exs
        .filter((x) => x.swapped)
        .map((e) => `<option value="${e.id}" ${e.id === ex.id ? "selected" : ""}>${e.n}</option>`)
        .join("")}</optgroup>`;
    }
    const metric = ex.bw ? "r" : S.metric;
    const pts = hist.map((x) => ({
      date: x.date,
      y: metric === "w" ? x.top.w : metric === "e" ? Math.round(x.e1 * 10) / 10 : x.br,
      s: x,
    }));
    const unit = metric === "r" ? "reps" : "kg";
    let chart;
    if (pts.length >= 2) {
      chart = lineChart("ex", pts, {
        c: col,
        label: `${ex.n} progress`,
        fy: (v) => v,
        pr: true,
      });
    } else {
      chart = ghostChart(
        pts.length
          ? "Nice, one session logged. The line appears after the second."
          : "Log this exercise twice to see your line.",
        col,
      );
    }
    const first = hist[0];
    const lastH = hist[hist.length - 1];
    const gain =
      first && lastH && hist.length > 1
        ? metric === "w"
          ? lastH.top.w - first.top.w
          : metric === "e"
            ? lastH.e1 - first.e1
            : lastH.br - first.br
        : null;
    const F = `<section class="card" style="--c:${col}"><h2 class="sec-t">Lift progress</h2>
    <select class="sel" id="exsel" aria-label="Exercise">${opts}</select>
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin:12px 0 6px;flex-wrap:wrap">
      ${ex.bw ? '<span class="small muted">Best reps per session</span>' : `<div class="seg" role="group" aria-label="Metric"><button data-act="metric" data-v="w" aria-pressed="${metric === "w"}">Top weight</button><button data-act="metric" data-v="e" aria-pressed="${metric === "e"}">Est. 1-rep max</button></div>`}
      ${gain != null ? `<span class="pill">${gain >= 0 ? "+" : "\u2212"}${kg(Math.abs(gain))} ${unit} since ${fDM(first.date)}</span>` : ""}</div>
    ${chart}
    ${metric === "e" ? '<p class="small muted" style="margin-top:8px">Estimated max = weight \xD7 (1 + reps \xF7 30). Lets you compare a heavy set of 6 with a lighter set of 12.</p>' : ""}</section>`;
    FOLD_FN.lift = () => F;
    const prs = exs
      .map((e) => {
        const hh = exHistAll(e.id); // a record set on a weak day is still a record
        if (!hh.length) {
          return null;
        }
        let b = hh[0];
        hh.forEach((x) => {
          if (x.e1 > b.e1 || (e.bw && x.br > b.br)) {
            b = x;
          }
        });
        return {
          e,
          b,
        };
      })
      .filter(Boolean);
    let h = '<section class="card"><h2 class="sec-t">Personal records</h2>';
    if (prs.length) {
      prs.sort((x, y) => (x.b.date < y.b.date ? 1 : -1));
    } else {
      h +=
        '<p class="small muted">Your best set for every exercise will show up here once you start logging.</p>';
    }
    if (prs.length) {
      h += `<div class="rows">${prs
        .slice(0, S.prAll ? prs.length : 3)
        .map(
          ({ e, b }) =>
            `<button class="row" data-act="pick" data-v="${e.id}" style="width:100%;text-align:left;--c:${TYPES[PROGRAM[e.wk].type]}"><span class="daybar"></span><div class="rk"><div style="font-weight:600">${e.n}</div><div class="small muted">${fShort(b.date)}</div></div><span class="rv num">${e.bw ? `${b.br} reps` : `${kg(b.top.w)} kg \xD7 ${b.top.r}`}</span></button>`,
        )
        .join("")}</div>`;
    }
    if (prs.length > 3) {
      h += `<button class="linkb pr-all" data-act="prall">${S.prAll ? "Show the newest 3" : `Show all ${prs.length} records`}</button>`;
    }
    h += "</section>";
    FOLD_FN.pr = () => h;
    const bws = bwSeries();
    let bwc;
    if (bws.length >= 2) {
      const avg = bws.map((p, i) => {
        const w = bws.filter((q) => diffD(q.date, p.date) >= 0 && diffD(q.date, p.date) < 7);
        return {
          date: p.date,
          y: Math.round((w.reduce((a, b) => a + b.v, 0) / w.length) * 100) / 100,
        };
      });
      bwc = lineChart(
        "bw",
        bws.map((p) => ({
          date: p.date,
          y: p.v,
        })),
        {
          c: "var(--legs)",
          avg,
          label: "Body weight",
          fy: (v) => v.toFixed(1),
        },
      );
    } else {
      bwc = ghostChart(
        "Weigh in on the Today tab. Your trend line starts after two mornings.",
        "var(--legs)",
      );
    }
    const lastBw = bws[bws.length - 1];
    const E = `<section class="card" style="--c:var(--legs)"><h2 class="sec-t">Body weight</h2>
    ${bwc}<p class="small muted" style="margin-top:8px">Solid line = daily weigh-ins. Dashed = 7-day average, the one that matters. Target: +0.2 to +0.35 kg per week.</p></section>`;
    const v = weekAvgBW(mondayOf(t));
    FOLD_FN.bw = () => E;
    const S2 = muscleRanks();
    const q = MUSCLES.map(([$, C]) => [C, S2[$]])
      .filter(($) => $[1] && $[1].pts)
      .sort(($, C) => C[1].pts - $[1].pts);
    const O = consistency();
    const Y = O[O.length - 1];
    const nt = Y ? Math.round((Y.done / Y.plan) * 100) : null;
    const K = workoutTimes();
    const U = K[K.length - 1];
    const G = weekAvgBW(addD(mondayOf(t), -7));
    const R = v != null && G != null ? v - G : null;
    const _ = (() => {
      let $ = "";
      const C = addD(mondayOf(t), -63);
      for (let Z = 0; Z < 70; Z++) {
        const xt = addD(C, Z);
        const wt = statusOf(xt);
        $ += `<i class="${xt > t ? "x" : wt === "done" ? "f" : wt === "partial" ? "p" : ""}" style="--c:${TYPES[wkOf(xt).type]}"></i>`;
      }
      return `<div class="pt-heat">${$}</div>`;
    })();
    const D = ($, C, Z, xt, wt, Pt, Vs) =>
      `<button class="pt${Vs ? " wide" : ""}${S.pdet === $ ? " on" : ""}" data-act="ptile" data-v="${$}" style="--c:${Z}" aria-expanded="${S.pdet === $}"><span class="pt-t">${C}</span><span class="pt-b">${xt}</span><span class="pt-s">${wt}</span>${Pt}</button>`;
    const B = phyState();
    const W = trophies();
    const rt = W.filter(($) => $.got);
    const vt = rt.slice().sort(($, C) => (C.at || 0) - ($.at || 0) || C.met - $.met);
    FOLD_FN.phy = phyCard;
    FOLD_FN.tro = trophiesCard;
    const H = [
      D(
        "lift",
        "Lift progress",
        col,
        gain != null
          ? `${gain >= 0 ? "+" : "\u2212"}${kg(Math.abs(gain))}<small>${unit}</small>`
          : lastH
            ? `${metric === "r" ? lastH.br : kg(lastH.top.w)}<small>${unit}</small>`
            : "\u2013",
        escH(ex.n.split(" (")[0]),
        spark(
          pts.map(($) => $.y),
          300,
          40,
        ),
        true,
      ),
      D(
        "phy",
        "Physique",
        B.v.col,
        `${B.r.toFixed(2)}<small>V-ratio</small>`,
        `Stage: ${B.v.name}`,
        `<span class="pt-phy" style="--t:${B.v.col}">${phySVG(B.p)}</span>`,
      ),
      D(
        "tro",
        "Trophies",
        "#F0AE2E",
        `<b data-count="${rt.length}">${rt.length}</b><small>/ ${W.length}</small>`,
        vt.length ? `Latest: ${vt[0].n}` : "Earn your first",
        `<span class="pt-md">${(vt.length ? vt.slice(0, 5) : W.slice(0, 5)).map(($) => medal($, 26, !$.got)).join("")}</span>`,
      ),
      D(
        "mr",
        "Muscle ranks",
        "var(--push)",
        q.length ? `${mrHex(q[0][1].L, 30)}<span>${q[0][1].L}</span>` : "\u2013",
        q.length ? `Top: ${escH(q[0][0])}` : "Train to rank up",
        `<span class="pt-mu">${q
          .slice(0, 5)
          .map(
            ([$, C]) =>
              `<i style="background:${C.col};--w:${Math.max(18, Math.min(100, (C.L / q[0][1].L) * 100))}%"></i>`,
          )
          .join("")}</span>`,
      ),
      D(
        "pr",
        "Records",
        "#F0AE2E",
        `<b data-count="${prs.length}">${prs.length}</b>`,
        prs.length ? `Newest: ${escH(prs[0].e.n.split(" (")[0])}` : "None yet",
        `<span class="pt-stars">${"\u2605".repeat(Math.min(5, prs.length))}</span>`,
      ),
      D(
        "bw",
        "Body weight",
        "var(--legs)",
        lastBw ? `${kg(lastBw.v)}<small>kg</small>` : "\u2013",
        R != null
          ? `${R >= 0 ? "\u25B2 +" : "\u25BC \u2212"}${Math.abs(R).toFixed(2)} kg vs last week`
          : "Weigh in on Today",
        spark(
          bws.slice(-21).map(($) => $.v),
          140,
          30,
        ),
      ),
      D(
        "cons",
        "Consistency",
        "var(--legs)",
        nt != null ? `<b data-count="${nt}">${nt}</b><small>%</small>` : "\u2013",
        Y ? `${Y.done} of ${Y.plan} in ${MNL[+Y.m.slice(5, 7) - 1]}` : "Starts soon",
        `<span class="pt-bars">${O.slice(-4)
          .map(($) => `<i style="--h:${Math.max(6, Math.round(($.done / $.plan) * 100))}%"></i>`)
          .join("")}</span>`,
      ),
      D("heat", "Calendar", "var(--pull)", `<b data-count="${p}">${p}</b>`, "workouts in 16 weeks", _),
      D(
        "times",
        "Workout times",
        "var(--core)",
        U ? fMin(U.ms) : "\u2013",
        U ? `Last: ${fShort(U.d)}` : "Start a timed workout",
        `<span class="pt-bars">${K.slice(-6)
          .map(
            ($) =>
              `<i style="--h:${Math.round(($.ms / Math.max(...K.slice(-6).map((C) => C.ms))) * 100)}%"></i>`,
          )
          .join("")}</span>`,
      ),
    ];
    if (S.pdet && !FOLD_FN[S.pdet]) {
      S.pdet = "";
    }
    if (S.pdet === "phy") {
      setTimeout(() => phyGrow(view), 60);
    }
    l += yrList()
      .slice(-2)
      .reverse()
      .map((y) => `<div class="yr-c">${yrBtn(y)}</div>`)
      .join("");
    l += `<div class="ptiles">${H.map(($) => $ + (S.pdet && $.includes(`data-v="${S.pdet}"`) ? `<div class="pdet" id="pdet">${FOLD_FN[S.pdet]()}</div>` : "")).join("")}</div>`;
    return l;
  }

  /* ---------- FOOD ---------- */
  /* ---------- Food log: what I ate, how much, what kind. No calorie counting. ----------
   An entry: { id, t: "12:30", n: "chicken and rice", s: "l" | "n" | "b", g: ["p", "s", ...], pm: plan-meal id }.
   Protein is a rough estimate from size + the "protein-rich" tag (plan meals use their real value). */
  const FSIZE = { l: "Light", n: "Normal", b: "Big" };
  const FTAG = [
    ["p", "Protein-rich"],
    ["h", "Heavy"],
    ["s", "Sweet"],
    ["v", "Veg & fruit"],
    ["f", "Fast food"],
    ["d", "Shake or drink"],
  ];
  const FTAGN = Object.fromEntries(FTAG);
  const PGOAL = 4; // protein-rich meals a day (the plan's "4–5 meals of 30–50 g")
  const nowHM = () => {
    const d = new Date();
    return pad(d.getHours()) + ":" + pad(d.getMinutes());
  };
  const planEntry = (m) => ({
    id: "m:" + m.id,
    t: m.t,
    n: m.n,
    s: m.k < 250 ? "l" : m.k < 600 ? "n" : "b",
    g: m.p >= 25 ? ["p"] : [],
    pm: m.id,
  });
  // all entries of a day, by time: the log plus plan meals ticked before the log existed
  function foodEntries(doc) {
    const f = (doc && doc.food) || {},
      log = f.log || [],
      have = new Set(log.map((e) => e.pm).filter(Boolean));
    const old = (f.meals || [])
      .filter((id) => !have.has(id))
      .map((id) => MEALS.find((m) => m.id === id))
      .filter(Boolean)
      .map(planEntry);
    return [...log, ...old].sort((a, b) =>
      (a.t || "") < (b.t || "") ? -1 : (a.t || "") > (b.t || "") ? 1 : 0,
    );
  }
  function entryProtein(e) {
    if (e.pm) {
      const m = MEALS.find((x) => x.id === e.pm);
      if (m) return m.p;
    }
    const rich = (e.g || []).includes("p");
    return rich ? { l: 20, n: 35, b: 50 }[e.s] || 35 : { l: 6, n: 14, b: 22 }[e.s] || 14;
  }
  const dayProtein = (doc) => foodEntries(doc).reduce((a, e) => a + entryProtein(e), 0);
  const richCount = (doc) => foodEntries(doc).filter((e) => (e.g || []).includes("p")).length;
  const entryName = (e) => e.n || (e.s === "l" ? "Light meal or snack" : e.s === "b" ? "Big meal" : "Meal");
  // names you typed in the last 3 weeks, newest first, with the size and tags you used
  function recentFoods() {
    const t = today(),
      seen = new Set(),
      out = [];
    for (let i = 0; i < 21 && out.length < 6; i++) {
      const doc = dayDoc(addD(t, -i)),
        log = ((doc && doc.food && doc.food.log) || []).slice().sort((a, b) => (a.t < b.t ? 1 : -1));
      for (const e of log) {
        const k = (e.n || "").trim().toLowerCase();
        if (!k || e.pm || seen.has(k)) continue;
        seen.add(k);
        out.push(e);
        if (out.length >= 6) break;
      }
    }
    return out;
  }

  function foodEditHTML(e) {
    return `<div class="fl-ed" data-fe="${e.id}">
    <div class="fl-ed-top"><input class="fl-in" data-fl="n" maxlength="60" placeholder="What was it?" value="${escH(e.n)}" aria-label="What you ate" autocapitalize="sentences"><input class="fl-time" type="time" data-fl="t" value="${e.t || ""}" aria-label="Time"></div>
    <div class="seg fl-size" role="group" aria-label="How much">${Object.entries(FSIZE)
      .map(([k, l]) => `<button data-act="fsize" data-v="${k}" aria-pressed="${e.s === k}">${l}</button>`)
      .join("")}</div>
    <div class="fl-tags" role="group" aria-label="What kind">${FTAG.map(([k, l]) => `<button class="tagc" data-act="ftag" data-v="${k}" aria-pressed="${(e.g || []).includes(k)}">${l}</button>`).join("")}</div>
    <div class="fl-ed-b"><button class="linkb" data-act="fdel" style="--c:var(--warn)">Delete</button><button class="btn sm" data-act="fdone" style="flex:0 0 auto;padding:0 22px">Done</button></div></div>`;
  }
  function foodLogCard() {
    const t = today(),
      doc = dayDoc(t),
      es = foodEntries(doc),
      p = es.reduce((a, e) => a + entryProtein(e), 0),
      rich = es.filter((e) => (e.g || []).includes("p")).length;
    const rows = es
      .map((e) =>
        S.foodEdit === e.id && !e.id.startsWith("m:")
          ? foodEditHTML(e)
          : `<button class="fl-row" data-act="fedit" data-v="${e.id}" aria-label="Edit ${escH(entryName(e))}">
      <span class="fl-t num">${e.t || "–"}</span><span class="fl-x"><b>${escH(entryName(e))}</b><span class="fl-s"><i class="sz sz-${e.s}"><u></u><u></u><u></u></i>${FSIZE[e.s] || "Normal"}${(
        e.g || []
      )
        .slice(0, 2)
        .map((k) => ` · <em class="${k === "p" ? "pr" : ""}">${FTAGN[k] || k}</em>`)
        .join("")}${(e.g || []).length > 2 ? ` <em class="more">+${e.g.length - 2}</em>` : ""}</span></span>
      <span class="fl-go">${e.id.startsWith("m:") ? "" : `<svg class="i" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>`}</span></button>`,
      )
      .join("");
    const rec = recentFoods();
    return `<section class="card" id="foodlog" style="--c:var(--pull)">
    <div class="fl-head"><h2 class="sec-t" style="margin:0">What I ate today</h2><span class="small muted num">${es.length} ${es.length === 1 ? "entry" : "entries"}</span></div>
    <div class="fl-goal"><div class="fl-dots" aria-hidden="true">${Array.from({ length: PGOAL }, (_, i) => `<i class="${i < rich ? "on" : ""}"></i>`).join("")}</div>
      <span class="small"><b class="num" id="fl-n">${rich} of ${PGOAL}</b> protein-rich meals</span><span class="small muted num" id="fl-p" style="margin-left:auto">≈ ${p} g</span></div>
    ${es.length ? `<div class="fl-list">${rows}</div>` : `<p class="small muted" style="margin:2px 0 0">Nothing logged yet. One tap adds a meal at the current time; details are optional.</p>`}
    <div class="fl-add"><span class="lbl">Add a meal</span><div class="fl-addb">${Object.entries(FSIZE)
      .map(
        ([k, l]) =>
          `<button data-act="fadd" data-v="${k}"><i class="sz sz-${k}"><u></u><u></u><u></u></i>${l}</button>`,
      )
      .join("")}</div></div>
    ${rec.length ? `<div class="fl-rec"><span class="lbl">Again</span><div class="fl-chips">${rec.map((e) => `<button class="tagc" data-act="fagain" data-v="${e.id}">${escH(e.n)}</button>`).join("")}</div></div>` : ""}</section>`;
  }
  function foodWeekCard() {
    const t = today(),
      days = [];
    const tags = {};
    for (let i = 6; i >= 0; i--) {
      const d = addD(t, -i),
        doc = dayDoc(d),
        es = foodEntries(doc);
      days.push({ d, n: es.length, r: es.filter((e) => (e.g || []).includes("p")).length });
      es.forEach((e) =>
        (e.g || []).forEach((k) => {
          if (k !== "p") tags[k] = (tags[k] || 0) + 1;
        }),
      );
    }
    if (!days.some((x) => x.n)) return "";
    const top = Object.entries(tags)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
    return `<section class="card" id="foodweek" style="--c:var(--pull)"><h2 class="sec-t">Last 7 days</h2><p class="small muted" style="margin-bottom:10px">Protein-rich meals per day. The line is your goal of ${PGOAL}.</p>
    <div class="fe-w">${days.map((x) => `<div class="fw-c${x.d === t ? " now" : ""}"><div class="fw-b"><i class="${x.r >= PGOAL ? "ok" : ""}" style="height:${Math.min(100, (x.r / (PGOAL + 1)) * 100)}%"></i></div><b class="num">${x.n ? x.r : "–"}</b><span>${fmt(x.d, { weekday: "short" }).slice(0, 2)}</span></div>`).join("")}<div class="fw-goal" style="top:${(84 * (1 - PGOAL / (PGOAL + 1))).toFixed(1)}px"></div></div>
    ${top.length ? `<p class="small" style="margin-top:10px">This week: ${top.map(([k, n]) => `<b>${FTAGN[k]}</b> ${n}×`).join(" · ")}</p>` : ""}</section>`;
  }
  // change the food log and redraw only the cards that depend on it
  function foodRefresh() {
    if (S.tab !== "food") {
      return;
    }
    const swap = (id, html) => {
      const a = document.getElementById(id);
      if (!a) {
        return;
      }
      if (!html) {
        return a.remove();
      }
      const tpl = document.createElement("template");
      tpl.innerHTML = html;
      a.replaceWith(tpl.content.firstElementChild);
    };
    swap("fhero", foodHero());
    swap("habits", habitsCard());
    swap("foodlog", foodLogCard());
    swap("pgap", proteinGap(dayProtein(dayDoc(today()))));
    const w = foodWeekCard();
    if (document.getElementById("foodweek")) {
      swap("foodweek", w);
    } else if (w) {
      const g = document.getElementById("pgap");
      if (g) {
        g.insertAdjacentHTML("afterend", w);
      }
    }
    if (document.getElementById("mealplan")) {
      swap("mealplan", mealPlanCard());
    }
  }
  function foodLogOf(t) {
    const doc = ensureDay(t);
    doc.food = doc.food || {};
    doc.food.log = (doc.food.log || []).slice();
    return doc.food;
  }
  function foodAct(a, b) {
    const t = today();
    if (a === "fedit") {
      if (b.dataset.v.startsWith("m:")) return toast("Ticked in the meal plan below. Untick it there.");
      S.foodEdit = b.dataset.v;
      return foodRefresh();
    }
    if (a === "fdone") {
      S.foodEdit = null;
      return foodRefresh();
    }
    const f = foodLogOf(t);
    if (a === "fadd" || a === "fagain") {
      let e = { id: Date.now().toString(36), t: nowHM(), n: "", s: b.dataset.v, g: [] };
      if (a === "fagain") {
        const src = recentFoods().find((x) => x.id === b.dataset.v);
        if (!src) return;
        e = { ...e, n: src.n, s: src.s, g: (src.g || []).slice() };
      }
      f.log.push(e);
      S.foodEdit = a === "fadd" ? e.id : null;
      SND.tick();
      touch("d" + t);
      foodRefresh();
      if (a === "fagain") toast(`Added: ${e.n}`);
      return;
    }
    const i = f.log.findIndex((e) => e.id === S.foodEdit);
    if (i < 0) return;
    const e = (f.log[i] = { ...f.log[i] });
    if (a === "fsize") e.s = b.dataset.v;
    if (a === "ftag") {
      const g = new Set(e.g || []),
        k = b.dataset.v;
      g.has(k) ? g.delete(k) : g.add(k);
      e.g = FTAG.map((x) => x[0]).filter((k) => g.has(k));
    }
    if (a === "fdel") {
      f.log.splice(i, 1);
      S.foodEdit = null;
    }
    touch("d" + t);
    // size and tags: update the open editor in place so the keyboard and the name field are left alone
    if (a === "fsize" || a === "ftag") {
      const ed = document.querySelector(`.fl-ed[data-fe="${e.id}"]`);
      if (ed) {
        ed.querySelectorAll('[data-act="fsize"]').forEach((x) =>
          x.setAttribute("aria-pressed", String(x.dataset.v === e.s)),
        );
        ed.querySelectorAll('[data-act="ftag"]').forEach((x) =>
          x.setAttribute("aria-pressed", String((e.g || []).includes(x.dataset.v))),
        );
      }
      const doc = dayDoc(t),
        rich = richCount(doc),
        dots = document.querySelectorAll("#foodlog .fl-dots i");
      dots.forEach((d, j) => d.classList.toggle("on", j < rich));
      const n = $("#fl-n"),
        pp = $("#fl-p");
      if (n) n.textContent = `${rich} of ${PGOAL}`;
      if (pp) pp.textContent = `≈ ${dayProtein(doc)} g`;
      return;
    }
    foodRefresh();
  }
  function mealPlanCard() {
    const t = today(),
      doc = dayDoc(t),
      on = new Set(
        foodEntries(doc)
          .map((e) => e.pm)
          .filter(Boolean),
      );
    return `<section class="card" id="mealplan" style="--c:var(--push)"><h2 class="sec-t">Meal plan</h2>
    <p class="small muted" style="margin-bottom:10px">Your plan for a full day. Tick a meal if you ate it (or something close) and it goes into today's log.</p>
    <div>${MEALS.map(
      (
        m,
      ) => `<button class="meal ${on.has(m.id) ? "on" : ""}" data-act="meal" data-v="${m.id}" aria-pressed="${on.has(m.id)}">
      <span class="mt num">${m.t}</span><span class="mx"><b>${m.n}</b><span>${m.f}</span></span><span style="display:flex;flex-direction:column;align-items:flex-end;gap:6px"><span class="tick">${IC.check}</span><span class="mk num">${m.p} g</span></span></button>`,
    ).join("")}</div>
</section>`;
  }
  // daily habits: always at the very top of the Food tab
  function habitsCard() {
    const f = (dayDoc(today()) || {}).food || {};
    return `<div class="habits" id="habits" style="--c:var(--push)">${[
      ["creatine", "5 g creatine"],
      ["water", "500 ml water on waking"],
    ]
      .map(
        ([id, l]) =>
          `<button class="meal ${f[id] ? "on" : ""}" data-act="habit" data-v="${id}" aria-pressed="${!!f[id]}"><span class="tick">${IC.check}</span><span class="mx"><b>${l}</b></span></button>`,
      )
      .join("")}</div>`;
  }
  /* "What gets me to my protein?" — typical values for common Swiss supermarket foods (approximate). */
  const PFOODS = [
    ["150 g chicken breast", 35, "ch"],
    ["250 g low-fat quark", 30, "qu"],
    ["1 can of tuna", 26, "tu"],
    ["1 whey shake", 24, "wh"],
    ["200 g cottage cheese", 24, "co"],
    ["3 eggs", 20, "eg"],
    ["1 skyr (170 g)", 17, "sk"],
    ["500 ml milk", 17, "mi"],
    ["2 eggs", 13, "eg"],
    ["250 ml milk", 8, "mi"],
    ["1 egg", 7, "eg"],
  ];
  function proteinCombos(gap) {
    const out = [],
      n = PFOODS.length;
    // every mix of 1 to 3 different foods (never two from the same group, like eggs + eggs) that covers the gap
    const add = (idx) => {
      if (new Set(idx.map((i) => PFOODS[i][2])).size < idx.length) return;
      const tot = idx.reduce((a, i) => a + PFOODS[i][1], 0);
      if (tot >= gap - 2) out.push({ idx, tot, cost: Math.abs(tot - gap) + 5 * (idx.length - 1) });
    };
    for (let a = 0; a < n; a++) {
      add([a]);
      for (let b = a + 1; b < n; b++) {
        add([a, b]);
        for (let c = b + 1; c < n; c++) add([a, b, c]);
      }
    }
    out.sort((x, y) => x.cost - y.cost);
    const pick = [],
      seen = new Set();
    for (const o of out) {
      if (seen.has(o.idx[0])) continue;
      seen.add(o.idx[0]);
      pick.push(o);
      if (pick.length === 3) break;
    } // 3 options with a different main food
    return pick;
  }
  function proteinGap(p) {
    const gap = nutT().prot - p,
      open = `<section class="card" id="pgap" style="--c:var(--pull)"><h2 class="sec-t">What gets me to my protein?</h2>`;
    if (gap <= 0)
      return (
        open +
        `<p class="small"><b style="color:var(--good)">Protein target reached.</b> Nothing more needed today.</p></section>`
      );
    const name = (o) => o.idx.map((i) => PFOODS[i][0]).join(" + ");
    if (gap > 75)
      return (
        open +
        `<p class="small" style="margin-bottom:10px"><b class="num">About ${gap} g</b> still to go. ${BODY() ? "That is most of the day, so put one of these in every meal." : "That is most of the day, so follow the meal plan below."} The foods with the most protein per portion:</p>
    <div class="rows">${PFOODS.slice(0, 4)
      .map(([f, g]) => `<div class="row"><div class="rk">${f}</div><b class="num">≈ ${g} g</b></div>`)
      .join("")}</div></section>`
      );
    const opts = proteinCombos(gap);
    return (
      open +
      `<p class="small" style="margin-bottom:10px"><b class="num">About ${gap} g</b> still to go today. Any one of these covers it:</p>
    <div class="rows">${opts.map((o) => `<div class="row"><div class="rk">${name(o)}</div><b class="num">≈ ${o.tot} g</b></div>`).join("")}</div>
    <p class="small muted" style="margin-top:8px">Your total is a rough estimate from meal size and the protein-rich tag. Food values are typical; check the label.</p></section>`
    );
  }

  function foodHero() {
    const t = today();
    const e = dayDoc(t);
    const s = Math.round(dayProtein(e));
    const a = nutT().prot;
    const n = Math.max(0, a - s);
    const o = foodEntries(e).filter((i) => (i.g || []).includes("p")).length;
    return `<section class="kh" id="fhero" style="--c:var(--pull)"><div class="kh-l">Protein today</div>
    <div class="kh-v">${n ? `<b class="num" data-count="${n}">${n}</b><span>g to go</span>` : "<b>Done</b><span>target reached</span>"}</div>
    <div class="kh-bar"><i style="width:${Math.min(100, (s / a) * 100).toFixed(1)}%"></i></div>
    <div class="kh-s"><span><b class="num">${s}</b> of ${a} g</span><span><b class="num">${Math.min(o, PGOAL)}</b> of ${PGOAL} protein-rich meals</span></div></section>`;
  }

  function vFood() {
    const t = today();
    const doc = dayDoc(t);
    const p = dayProtein(doc);
    setHeader("Nutrition", GOALS[nutT().goal][0]);
    let h = foodHero() + habitsCard() + foodLogCard();
    h += proteinGap(p);
    h += foodWeekCard();
    if (!BODY()) {
      h += mealPlanCard();
    }
    {
      const mon = mondayOf(t);
      const bw = weekAvgBW(mon);
      const bwp = weekAvgBW(addD(mon, -7));
      const adv = weightAdvice(bw != null && bwp != null ? bw - bwp : null);
      if (adv) {
        h += `<section class="card" style="--c:${adv.c}"><span class="pill">${adv.t}</span><p class="small" style="margin-top:8px">${adv.a}</p></section>`;
      }
    }
    h +=
      '<button class="card guide-b" data-act="foodguide" style="--c:var(--legs)"><span class="gb-i"><svg class="i" viewBox="0 0 24 24"><path d="M5 4.5h10.5a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3z"/><path d="M5 16.5a3 3 0 0 1 3-3h10.5"/></svg></span><span class="gb-t"><b>Food guide</b><span class="small muted">Daily targets, the scale table, early-morning rules, supplements</span></span><svg class="i gb-a" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>';
    return h;
  }

  function foodGuideHTML() {
    const t = today();
    let h = "";
    h += `<section class="card" style="--c:var(--push)"><h2 class="sec-t">Daily targets</h2><p class="small muted" style="margin-bottom:10px">For reference. You don't need to count: eat 3 normal-to-big meals and 2 snacks, ${PGOAL} of them protein-rich, and let the scale tell you if it's enough.</p>
    ${(() => {
      const n = nutT();
      return n.legacy
        ? `<div class="macro"><div style="--c:var(--push)"><b class="num">3250</b><span>kcal per day</span></div><div style="--c:var(--pull)"><b class="num">170\u2013190</b><span>g protein</span></div>
    <div style="--c:var(--legs)"><b class="num">430\u2013470</b><span>g carbs</span></div><div style="--c:var(--core)"><b class="num">70\u201390</b><span>g fat</span></div></div>`
        : `<div class="macro"><div style="--c:var(--push)"><b class="num">${n.kcal}</b><span>kcal per day</span></div><div style="--c:var(--pull)"><b class="num">${n.prot - 10}\u2013${n.prot + 10}</b><span>g protein</span></div>
    <div style="--c:var(--legs)"><b class="num">${n.carb[0]}\u2013${n.carb[1]}</b><span>g carbs</span></div><div style="--c:var(--core)"><b class="num">${n.fat[0]}\u2013${n.fat[1]}</b><span>g fat</span></div></div>`;
    })()}</section>`;
    const mon = mondayOf(t);
    const bw = weekAvgBW(mon);
    const bwp = weekAvgBW(addD(mon, -7));
    const adv = weightAdvice(bw != null && bwp != null ? bw - bwp : null);
    h += `<section class="card" style="--c:var(--legs)"><h2 class="sec-t">Adjust with the scale</h2>
    <p class="small muted" style="margin-bottom:10px">Use the weekly average change, two weeks in a row. ${adv ? `This week: <b style="color:${adv.c}">${adv.t}</b>.` : "Weigh in daily on the Today tab and this updates itself."}</p>
    <div style="overflow-x:auto"><table class="t"><tr><th>Per week</th><th>Means</th><th>Do</th></tr>
    ${ADJ_ROWS[nutT().goal].map(
      ([r, m, d, w], i) =>
        `<tr class="${adv && adv.row === i ? "hl" : ""}"${w ? ' style="--c:var(--warn)"' : ""}><td class="num">${r}</td><td>${m}</td><td>${d}</td></tr>`,
    ).join(`
    `)}</table></div></section>`;
    h += `<section class="card" style="--c:var(--pull)"><h2 class="sec-t">${BODY() ? "Everyday rules" : "Rules for early mornings"}</h2><ul class="bul">
    <li>Drink about 500 ml of water when you wake up.</li>
    ${BODY() ? "<li>Eat a meal with protein within 1\u20132 h after training.</li>" : "<li>Training within 45 min of waking: a banana or nothing is fine. Eat a real breakfast with protein within 1\u20132 h after.</li>"}
    <li>Spread protein over 4\u20135 meals of 30\u201350 g.</li>
    <li>Prep lunch the evening before. Rice + chicken or pasta + mince keep 3 days in the fridge.</li>
    <li>Cafeteria day: pick the meal with the most meat or fish and add a skyr.</li>
    <li>Cheap protein in Swiss supermarkets: skyr, low-fat quark, eggs, chicken breast, lean mince, canned tuna, milk, cottage cheese.</li></ul></section>`;
    h += `<section class="card" style="--c:var(--core)"><h2 class="sec-t">Supplements worth the money</h2><div class="rows">
    <div class="row"><div class="rk"><b>Creatine monohydrate</b><div class="small muted">5 g every day, any time. Expect +1\u20132 kg of water weight in the first weeks.</div></div></div>
    <div class="row"><div class="rk"><b>Whey protein</b><div class="small muted">1\u20132 scoops only if you can't reach protein with food.</div></div></div>
    <div class="row"><div class="rk"><b>Vitamin D</b><div class="small muted">Common to be low in Swiss winters. Ask a doctor or pharmacist about the dose.</div></div></div></div></section>`;
    {
      const n = nutT();
      h += n.legacy
        ? '<section class="card small muted">Numbers come from your plan: estimated maintenance plus about 250 kcal for a lean bulk. The scale decides, not the formula.</section>'
        : `<section class="card small muted">Numbers come from your profile: ${n.b.h} cm, ${n.b.w} kg, ${n.b.age} y \u2192 maintenance \u2248 ${n.keep} kcal${n.add > 0 ? `, +${n.add} kcal for a lean bulk` : n.add < 0 ? `, \u2212${-n.add} kcal to lose fat` : ""}. The scale decides, not the formula. Change them in Settings \u2192 Body and goal.</section>`;
    }
    return h;
  }
  // quick weigh-in from Home
  function openBW() {
    const t = today(),
      doc = dayDoc(t),
      prev = bwSeries()
        .filter((x) => x.date < t)
        .pop(),
      sh = $("#sheet");
    sh.classList.remove("full");
    sh.style.setProperty("--c", "var(--legs)");
    sh.innerHTML = `<div class="grab"></div><h2 class="sec-t" style="margin:4px 2px 2px">Morning weight</h2><p class="small muted" style="margin:0 2px 14px">After the toilet, before eating${prev ? ` · last: <b class="num">${kg(prev.v)} kg</b> (${fShort(prev.date)})` : ""}</p>
    <div class="bwq"><button class="bwq-s" data-act="bwstep" data-v="-0.1" aria-label="Minus 0.1 kg">−</button><input class="in num" id="bwq" inputmode="decimal" value="${doc && doc.bw != null ? kg(doc.bw) : prev ? kg(prev.v) : ""}" placeholder="kg" aria-label="Weight in kg"><span class="unit">kg</span><button class="bwq-s" data-act="bwstep" data-v="0.1" aria-label="Plus 0.1 kg">+</button></div>
    <div class="bwq-b"><button class="btn ghost" data-act="close">Cancel</button><button class="btn" data-act="bwsave" style="--c:var(--legs)">Save</button></div>`;
    showSheet();
    setTimeout(() => {
      const i = $("#bwq");
      if (i) i.select();
    }, 450);
  }
  function openFoodGuide() {
    const sh = $("#sheet");
    sh.classList.add("full");
    sh.style.setProperty("--c", "var(--legs)");
    sh.innerHTML = `<div class="grab"></div><h2 class="sec-t" style="font-size:28px;margin:4px 2px 12px">Food guide</h2><div class="fg">${foodGuideHTML()}</div><button class="btn" data-act="close" style="--c:var(--legs);margin-top:4px">Close</button>`;
    showSheet();
  }

  /* ---------- SLEEP ---------- */
  /* ---------- Garmin watch → Sleep tab (Garmin Connect Personal API) ----------
   The key lives ONLY in this phone's storage ("aub.garmin"): it is not part of the app's data, backups, cloud copy or
   the website, so anyone else who uses the app has no key and sees none of this. Requests go straight from this phone
   to Garmin. Nights you typed yourself are never overwritten. */
  const GAR = {
    base: "https://personal.connectapi.garmin.com",
    token: "/personalapitoken-service/personal-api/personal-api-key/token",
    every: 30 * 60e3,
  };
  const garGet = () => {
    try {
      return JSON.parse(localStorage.getItem("aub.garmin") || "{}");
    } catch (e) {
      return {};
    }
  };
  const garSet = (o) => {
    try {
      localStorage.setItem("aub.garmin", JSON.stringify({ ...garGet(), ...o }));
    } catch (e) {}
  };
  let garBusy = false;
  function garUrl(path) {
    const g = garGet();
    return (g.relay ? g.relay.replace(/\/+$/, "") : GAR.base) + path;
  }
  async function garToken(force) {
    const g = garGet();
    if (!g.key) throw { kind: "nokey" };
    if (!force && g.tok && g.exp - Date.now() / 1000 > 3600) return g.tok;
    let r;
    try {
      r = await fetch(garUrl(GAR.token), {
        method: "POST",
        headers: { Accept: "*/*", Authorization: "ApiKey " + g.key },
      });
    } catch (e) {
      throw { kind: "blocked" };
    }
    if (!r.ok) throw { kind: r.status === 401 || r.status === 403 ? "key" : "http", status: r.status };
    const tok = (await r.text()).trim();
    let exp = Date.now() / 1000 + 20 * 3600;
    try {
      exp = JSON.parse(atob(tok.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).exp || exp;
    } catch (e) {}
    garSet({ tok, exp });
    return tok;
  }
  // Garmin's field names aren't documented, so look for any object that carries a sleep start and end.
  function garNights(json) {
    const out = [];
    const seen = new Set();
    const pick = (o, re) => {
      const k = Object.keys(o).find((k) => re.test(k) && o[k] != null && typeof o[k] != "object");
      return k ? [k, o[k]] : null;
    };
    const hm = (k, v) => {
      let d;
      if (typeof v == "number") {
        if (v < 1e11) {
          v *= 1e3;
        }
        d = new Date(v);
        if (/local/i.test(k)) {
          return {
            hm: pad(d.getUTCHours()) + ":" + pad(d.getUTCMinutes()),
            date: d.toISOString().slice(0, 10),
          };
        }
      } else {
        d = new Date(
          /z$|[+-]\d\d:?\d\d$/i.test(v) || (/gmt|utc/i.test(k) && !/z$/i.test(v))
            ? /z$|[+-]\d\d:?\d\d$/i.test(v)
              ? v
              : v + "Z"
            : v,
        );
      }
      return isNaN(d)
        ? null
        : {
            hm: pad(d.getHours()) + ":" + pad(d.getMinutes()),
            date: ymd(d),
          };
    };
    const qs = (i, re) => {
      const k = Object.keys(i).find(
        (r) => re.test(r) && typeof i[r] == "number" && isFinite(i[r]) && i[r] >= 0,
      );
      return k == null ? null : i[k];
    };
    const qz = (i, bd, wk) => {
      let v = qs(i, /^sleep_?time_?(in_?)?(seconds|secs?)$/i);
      if (v == null) {
        v = qs(i, /^total_?sleep_?(time|duration)?_?(in_?)?(seconds|secs?)$/i);
      }
      if (v == null) {
        const g = [/^deep/i, /^light/i, /^rem/i].map((x) => qs(i, new RegExp(x.source + ".*sec", "i")));
        if (g.filter((x) => x != null).length >= 2) {
          v = g.reduce((x, y) => x + (y || 0), 0);
        }
      }
      if (v == null) {
        const du = qs(i, /^duration_?in_?seconds$/i);
        const aw = qs(i, /^awake.*sec/i);
        if (du != null && aw != null) {
          v = du - aw;
        }
      }
      if (v == null || v <= 0) {
        return 0;
      }
      if (v > 2e5) {
        v /= 1e3;
      }
      const m = Math.round(v / 60);
      const b = Math.round(
        sleepH({
          bed: bd,
          wake: wk,
        }) * 60,
      );
      return m < 30 ? 0 : Math.min(m, b);
    };
    (function walk(o, depth) {
      if (!o || typeof o != "object" || depth > 6) {
        return;
      }
      if (Array.isArray(o)) {
        return o.forEach((x) => walk(x, depth + 1));
      }
      const st =
        pick(o, /sleep.*start.*local/i) ||
        pick(o, /sleep.*start/i) ||
        pick(o, /^(start|bed).*(time|timestamp)/i);
      const en =
        pick(o, /sleep.*end.*local/i) || pick(o, /sleep.*end/i) || pick(o, /^(end|wake).*(time|timestamp)/i);
      if (st && en) {
        const a = hm(st[0], st[1]);
        const b = hm(en[0], en[1]);
        const cd = pick(o, /calendarDate/i);
        if (a && b) {
          const date = cd && /^\d{4}-\d\d-\d\d/.test(cd[1]) ? String(cd[1]).slice(0, 10) : b.date;
          if (!seen.has(date)) {
            seen.add(date);
            out.push({
              date,
              bed: a.hm,
              wake: b.hm,
              slp: qz(o, a.hm, b.hm),
            });
          }
        }
      }
      for (const k in o) walk(o[k], depth + 1);
    })(json, 0);
    return out;
  }
  // what the answer looked like (names and types only, no values), for fixing the reader if Garmin's format differs
  const garShape = (o, d = 0) =>
    o === null
      ? "null"
      : Array.isArray(o)
        ? `[${o.length ? garShape(o[0], d + 1) : ""}] ×${o.length}`
        : typeof o === "object"
          ? d > 3
            ? "{…}"
            : "{" +
              Object.keys(o)
                .slice(0, 40)
                .map((k) => k + ":" + garShape(o[k], d + 1))
                .join(", ") +
              "}"
          : typeof o;

  async function garSync(manual) {
    if (!(!garGet().key || garBusy)) {
      garBusy = true;
      garStatus();
      try {
        const t = today();
        const from = addD(t, -6);
        const get = async (tok) =>
          fetch(garUrl(`/sleep-service/sleep/dailySleepSummariesByDate?startDate=${from}&endDate=${t}`), {
            headers: {
              Accept: "application/json",
              Authorization: "Bearer " + tok,
            },
          });
        let r;
        try {
          r = await get(await garToken());
          if (r.status === 401) {
            r = await get(await garToken(true));
          }
        } catch (e) {
          throw e && e.kind
            ? e
            : {
                kind: "blocked",
              };
        }
        if (!r.ok) {
          throw {
            kind: r.status === 401 || r.status === 403 ? "key" : "http",
            status: r.status,
          };
        }
        const json = await r.json();
        const nights = garNights(json).filter((n) => n.date >= from && n.date <= t);
        let added = 0;
        for (const n of nights) {
          const doc = ensureDay(n.date);
          const old = doc.sleep;
          if (!(
            (old && old.bed && old.src !== "garmin") ||
            (old && old.bed === n.bed && old.wake === n.wake && (old.slp || 0) === n.slp)
          )) {
            doc.sleep = {
              ...(old || {}),
              bed: n.bed,
              wake: n.wake,
              slp: n.slp,
              src: "garmin",
            };
            if (!n.slp) {
              delete doc.sleep.slp;
            }
            touch("d" + n.date);
            added++;
          }
        }
        garSet({
          last: Date.now(),
          state: nights.length ? "ok" : "empty",
          n: nights.length,
          shape: nights.length && nights.some((c) => c.slp) ? "" : garShape(json).slice(0, 1500),
          err: "",
        });
        if (added && S.tab === "sleep") {
          const y = scrollY;
          render(false);
          scrollTo(0, y);
        }
        if (manual) {
          toast(
            nights.length
              ? added
                ? `${added} night${added > 1 ? "s" : ""} updated from your watch`
                : "Already up to date"
              : "Garmin answered, but no sleep was found",
          );
        }
      } catch (e) {
        garSet({
          last: Date.now(),
          state: e.kind || "http",
          err: e.status ? "HTTP " + e.status : "",
        });
        if (manual) {
          toast(garMsg(garGet()));
        }
      }
      garBusy = false;
      garStatus();
    }
  }
  function garMsg(g) {
    if (!g.key) return "Not connected.";
    if (garBusy) return "Syncing…";
    const when = g.last
      ? ((d) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`)(
          new Date(g.last),
        )
      : "";
    return g.state === "ok"
      ? `Synced at ${when} · ${g.n} night${g.n === 1 ? "" : "s"} from your watch`
      : g.state === "empty"
        ? "Connected, but the app couldn't read the sleep data Garmin sent. Tap “Copy details” and send them to Claude."
        : g.state === "blocked"
          ? "This phone couldn't reach Garmin. Either you're offline, or Garmin doesn't accept requests from web apps. If your internet works, tell Claude: a small relay is needed."
          : g.state === "key"
            ? "Garmin refused the key. It may be mistyped or expired. Create a new one and connect again."
            : g.state === "http"
              ? `Garmin answered with an error (${g.err || "unknown"}). Try again later.`
              : "Connected. Not synced yet.";
  }

  function garStatusText(t) {
    if (!t.key) {
      return "Not connected";
    }
    if (garBusy) {
      return "Syncing\u2026";
    }
    const e = t.last
      ? ((s) => `${String(s.getHours()).padStart(2, "0")}:${String(s.getMinutes()).padStart(2, "0")}`)(
          new Date(t.last),
        )
      : "";
    return t.state === "ok"
      ? `Watch synced at ${e}`
      : t.state === "empty"
        ? "Watch: no sleep data read. See Settings"
        : t.state === "blocked"
          ? "Watch: can't reach Garmin"
          : t.state === "key"
            ? "Watch: key refused. See Settings"
            : t.state === "http"
              ? "Watch: Garmin error, try later"
              : "Watch connected";
  }

  function garStatus() {
    document
      .querySelectorAll("[data-garmsg]")
      .forEach(
        (e) => (e.textContent = e.dataset.garmsg === "s" ? garStatusText(garGet()) : garMsg(garGet())),
      );
    document.querySelectorAll("[data-garbtn]").forEach((b) => (b.disabled = garBusy));
  }
  function garAuto() {
    const g = garGet();
    if (g.key && !garBusy && navigator.onLine !== false && Date.now() - (g.last || 0) > GAR.every)
      garSync(false);
  }

  function garSettings() {
    const g = garGet();
    return `<div class="sgroup"><div class="lbl sg-l"><span class="sg-i" style="--c:var(--core)" aria-hidden="true"><svg class="i" viewBox="0 0 24 24"><rect x="6.5" y="6.5" width="11" height="11" rx="3"/><path d="M9 6.5l.6-3h4.8l.6 3M9 17.5l.6 3h4.8l.6-3M12 9.6V12l1.6 1"/></svg></span>Garmin watch</div><div class="sbox" style="--c:var(--core)">
      <div class="srow stack"><span>Sleep from your watch<small data-garmsg>${escH(garMsg(g))}</small></span>
        ${g.key ? `<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" data-act="garsync" data-garbtn style="--c:var(--core)">Sync now</button>${g.state === "empty" || g.shape ? '<button class="btn sm ghost" data-act="garcopy">Copy details</button>' : ""}<button class="btn sm ghost" data-act="garoff">Disconnect</button></div>` : '<input class="fl-in" id="garkey" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Paste your Garmin personal API key" aria-label="Garmin personal API key"><button class="btn sm" data-act="garon" style="--c:var(--core);flex:0 0 auto;align-self:flex-start;padding:0 22px">Connect</button>'}</div>
      ${g.key && (g.state === "blocked" || g.relay) ? `<div class="srow stack"><span>Relay address<small>Only if Claude gave you one. Leave empty otherwise.</small></span><input class="fl-in" id="garrelay" type="url" autocapitalize="off" spellcheck="false" placeholder="https://\u2026" value="${escH(g.relay || "")}" aria-label="Relay address"><button class="btn sm ghost" data-act="garrelay" style="flex:0 0 auto;align-self:flex-start">Save</button></div>` : ""}
    </div><p class="small muted" style="margin:8px 4px 0">${g.key ? "The key is stored on this phone only. It is not in your backups and not on the website, so nobody else using the app can see your sleep. Nights you typed yourself are never replaced." : "Get the key in Garmin Connect on the web: Settings \u2192 Personal API token. It stays on this phone only, so nobody else using the app can see your sleep."}</p></div>`;
  }
  /* Sleep target: 8 h 15 a night. Every sleep number, message, chart line and bedtime uses these two. */
  const SLEEP_T = 8.25,
    SLEEP_L = "8 h 15";
  /* Sleep debt: hours behind the target a night over the last 7 nights (good nights pay some of it back). */
  function debtInfo(nights) {
    const xs = nights.slice(-7).filter((n) => n.h != null);
    if (!xs.length)
      return {
        num: "–",
        word: "No data",
        col: "var(--muted)",
        detail: `<p class="small muted">Log a few nights and this shows how far behind you are in total, against ${SLEEP_L} a night.</p>`,
      };
    const debt = Math.max(
        0,
        xs.reduce((a, n) => a + (SLEEP_T - n.h), 0),
      ),
      min = Math.round(debt * 60);
    const lvl =
      min < 30
        ? ["None", "var(--good)"]
        : min < 120
          ? ["Low", "var(--good)"]
          : min < 240
            ? ["Building", "var(--warn)"]
            : ["High", "var(--warn)"];
    const k = Math.min(7, Math.ceil(min / 40));
    const txt =
      min < 30
        ? `You are on track over your last ${xs.length} logged night${xs.length > 1 ? "s" : ""}. Nothing to catch up.`
        : `Over your last ${xs.length} logged night${xs.length > 1 ? "s" : ""} you are <b class="num">${fH(debt)}</b> short in total, against ${SLEEP_L} a night. To catch up, go to bed 30–45 min earlier for the next ${k >= 7 ? "week" : k + (k > 1 ? " nights" : " night")}. Keep your wake-up time, and don't sleep in more than 1 hour on days off, or your rhythm shifts.`;
    return {
      num: `${Math.floor(min / 60)}<small>h</small>${pad(min % 60)}`,
      word: lvl[0],
      col: lvl[1],
      detail: `<p class="small">${txt}</p>${xs.length < 7 ? `<p class="small muted" style="margin-top:6px">${xs.length} of the last 7 nights logged. Unlogged nights are left out.</p>` : ""}`,
    };
  }
  /* Wind-down: three habits to tick before bed tonight. */
  const WIND = [
    ["screens", "Screens off", "30 min before bed"],
    ["alarm", "Alarm set", "and phone out of reach"],
    ["room", "Room cool and dark", "window open for a few minutes"],
  ];
  function windCard() {
    const t = today(),
      w = (dayDoc(t) || {}).wind || {},
      wake = (S.docs.settings && S.docs.settings.wake) || "05:30";
    return `<section class="card" style="--c:var(--core)"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px"><h2 class="sec-t" style="margin:0">Before bed tonight</h2><b class="num muted" id="windn">${WIND.filter(([k]) => w[k]).length}/${WIND.length}</b></div>
    <div class="wind-t"><label for="calcwake" class="small muted">Alarm at</label><input type="time" id="calcwake" class="in" value="${wake}"><span class="small muted">→ lights out by</span><b class="num" id="calcout">${bedFor(wake)}</b></div>
    <p class="small muted" style="margin:0 0 10px">${SLEEP_L} of sleep plus about 15 minutes to fall asleep.</p>
    ${WIND.map(([k, a, b]) => `<button class="meal ${w[k] ? "on" : ""}" data-act="wind" data-v="${k}" aria-pressed="${!!w[k]}" style="align-items:center"><span class="tick">${IC.check}</span><span class="mx"><b>${a}</b><span>${b}</span></span></button>`).join("")}</section>`;
  }
  /* Sleep regularity: how much the bedtime moves around its own average (last 7 logged nights of the past 14). */
  const bedMin = (hm) => {
    const [h, m] = hm.split(":").map(Number);
    return (h * 60 + m + 720) % 1440;
  }; // minutes after noon, so 23:30 and 00:30 sit next to each other
  const minHM = (v) => {
    const x = (((Math.round(v) - 720) % 1440) + 1440) % 1440;
    return pad(Math.floor(x / 60)) + ":" + pad(x % 60);
  };
  function regularity(nights) {
    const xs = nights.filter((n) => n.h != null && n.bed).slice(-7);
    if (xs.length < 3) return { n: xs.length };
    const b = xs.map((n) => bedMin(n.bed)),
      avg = b.reduce((a, c) => a + c, 0) / b.length;
    const dev = b.reduce((a, c) => a + Math.abs(c - avg), 0) / b.length; // average distance from the usual bedtime, in minutes
    const score = Math.max(0, Math.min(100, Math.round(100 - dev * 1.1)));
    return { n: xs.length, xs, b, avg, dev, score };
  }
  function regInfo(nights) {
    const r = regularity(nights);
    if (r.score == null)
      return {
        num: "–",
        word: `After ${3 - r.n} more night${3 - r.n > 1 ? "s" : ""}`,
        detail: `<p class="small muted">Log ${3 - r.n} more night${3 - r.n > 1 ? "s" : ""} to see how regular your bedtime is. Going to bed at the same time every night matters almost as much as the hours.</p>`,
      };
    const word =
      r.score >= 85
        ? "Very regular"
        : r.score >= 65
          ? "Fairly regular"
          : r.score >= 40
            ? "Irregular"
            : "All over the place";
    const tip =
      r.score >= 85
        ? "Keep it. A fixed bedtime makes early mornings much easier."
        : r.score >= 65
          ? "Good. Try to keep every night within 30 min of your usual time."
          : "Pick one bedtime and hold it within 30 min, weekends included.";
    // dot plot: one dot per night, height = bedtime, dashed line = your average
    const W = 300,
      H = 74,
      lo = Math.min(...r.b, r.avg - 45),
      hi = Math.max(...r.b, r.avg + 45),
      Y = (v) => 10 + ((v - lo) / (hi - lo)) * (H - 30),
      X = (i) => 46 + (r.xs.length === 1 ? 0 : (i * (W - 62)) / (r.xs.length - 1));
    const dots = r.xs
      .map(
        (n, i) =>
          `<circle cx="${X(i).toFixed(1)}" cy="${Y(r.b[i]).toFixed(1)}" r="4.5" fill="var(--core)"/><text x="${X(i).toFixed(1)}" y="${H - 2}" text-anchor="middle" font-size="9.5" fill="var(--muted)">${fmt(addD(n.date, -1), { weekday: "short" }).slice(0, 2)}</text>`,
      )
      .join("");
    return {
      num: `${r.score}<small>/100</small>`,
      word,
      detail: `<p class="small">Over your last ${r.xs.length} logged nights, lights out was around <b class="num">${minHM(r.avg)}</b>, give or take <b class="num">${Math.round(r.dev)} min</b>. ${tip}</p>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Bedtime of each night compared with your average">
      <line x1="40" x2="${W - 4}" y1="${Y(r.avg).toFixed(1)}" y2="${Y(r.avg).toFixed(1)}" stroke="var(--muted)" stroke-width="1" stroke-dasharray="3 4"/>
      <text x="0" y="${(Y(r.avg) + 3.5).toFixed(1)}" font-size="10" fill="var(--muted)">${minHM(r.avg)}</text>
      <text x="0" y="${(Y(lo) + 3.5).toFixed(1)}" font-size="9" fill="var(--faint)">earlier</text><text x="0" y="${(Y(hi) + 3.5).toFixed(1)}" font-size="9" fill="var(--faint)">later</text>${dots}</svg>`,
    };
  }
  // times of a night: watch nights are read-only until you tap Edit; nights you typed stay editable
  function sleepTimesHTML(s, n, bed, wake) {
    const watch = s && (s.src === "garmin" || s.fw) && sleepH(s) != null;
    return watch && S.sleepEdit !== n
      ? `<div class="sl-ro" id="sl-times" data-m="ro"><span><small>Lights out</small><b class="num">${bed}</b></span><span><small>Woke up</small><b class="num">${wake}</b></span>${
          s.slp > 0
            ? ((w) =>
                `<span><small>Awake</small><b class="num">${w < 60 ? w + " min" : Math.floor(w / 60) + "h" + pad(w % 60)}</b></span>`)(
                Math.max(
                  0,
                  Math.round(
                    sleepH({
                      bed: s.bed,
                      wake: s.wake,
                    }) *
                      60 -
                      s.slp,
                  ),
                ),
              )
            : ""
        }<button class="linkb" data-act="sledit" aria-label="Edit this night's times">Edit</button></div>`
      : `<div id="sl-times" data-m="ed"><div class="times"><label for="bed">Lights out<input type="time" id="bed" data-f="bed" value="${bed}"></label><label for="wake">Woke up<input type="time" id="wake" data-f="wake" value="${wake}"></label></div>${watch ? '<div class="sl-done"><button class="linkb" data-act="sldone">Done</button></div>' : ""}</div>`;
  }
  // last 7 nights in one card: four numbers, one verdict each; sleep debt and regularity open their explanation on tap
  function sleepSum(nights, avg7, onT, n7) {
    const dI = debtInfo(nights),
      rI = regInfo(nights),
      open = S.slX;
    const hm = (v) => {
      const m = Math.round(v * 60);
      return `${Math.floor(m / 60)}<small>h</small>${pad(m % 60)}`;
    };
    const cell = (lbl, num, sub, col, key) =>
      key
        ? `<button class="ss-c tap ${key === "debt" && col !== "var(--muted)" ? "tint" : ""} ${open === key ? "on" : ""}" data-act="slx" data-v="${key}" aria-expanded="${open === key}" style="--dc:${col}"><span class="lbl">${lbl}<svg class="i" viewBox="0 0 24 24"><path d="M6 9.5l6 6 6-6"/></svg></span><b class="num">${num}</b><span class="ss-v" style="color:${col}">${sub}</span></button>`
        : `<div class="ss-c"><span class="lbl">${lbl}</span><b class="num">${num}</b><span class="ss-v">${sub}</span></div>`;
    const rCol =
      rI.word === "Very regular" || rI.word === "Fairly regular"
        ? "var(--good)"
        : rI.num === "–"
          ? "var(--muted)"
          : "var(--warn)";
    return `<section class="card slsum" id="sl-sum" style="--c:var(--core)"><h2 class="sec-t">Last 7 nights</h2>
    <div class="ss-g">${cell("Average", avg7 != null ? hm(avg7) : "–", `target ${SLEEP_L}`)}
      ${cell("On target", `${onT}<small>/${n7 || 7}</small>`, `nights ≥ ${SLEEP_L}`)}
      ${cell("Sleep debt", dI.num, dI.word, dI.col, "debt")}
      ${cell("Regularity", rI.num, rI.word, rCol, "reg")}</div>
    ${open === "debt" ? `<div class="ss-x reg"><b>Sleep debt</b>${dI.detail}</div>` : open === "reg" ? `<div class="ss-x reg"><b>Regularity</b>${rI.detail}</div>` : ""}</section>`;
  }

  function vSleep() {
    const t = today();
    const n = S.night;
    const doc = dayDoc(n);
    const s = (doc && doc.sleep) || null;
    const h0 = sleepH(s);
    setHeader("Sleep", "Recovery");
    let chips = "";
    for (let i = 0; i < 7; i++) {
      const d = addD(t, -i);
      const x = dayDoc(d);
      const has = x && x.sleep && sleepH(x.sleep) != null;
      chips += `<button data-act="night" data-v="${d}" aria-pressed="${d === n}">${
        i === 0
          ? "Last night"
          : i === 1
            ? "Night before"
            : fmt(addD(d, -1), {
                weekday: "short",
              }) + " night"
      }${has ? "<i></i>" : ""}</button>`;
    }
    const wake = (s && s.wake) || (S.docs.settings && S.docs.settings.wake) || "05:30";
    const bed = (s && s.bed) || bedPlus15(wake);
    const shown =
      h0 != null
        ? h0
        : sleepH({
            bed,
            wake,
          });
    let h = `<div class="nights" id="sl-nights" style="--c:var(--core)">${chips}</div>`;
    const tier = h0 == null ? null : sleepTier(shown);
    h += `<section class="card sl-now ${tier ? "q-" + tier.k : "q-none"}" id="sl-card" style="--c:${tier ? tier.c : "var(--muted)"}">
    <div class="sl-top"><div><div class="lbl">${n === t ? "Last night" : "Night ending " + fShort(n)}</div>
      <div class="big-h num" id="sl-big" style="${h0 == null ? "color:var(--faint)" : "color:color-mix(in srgb, var(--c) 62%, var(--fg))"}">${Math.floor(Math.round(shown * 60) / 60)}<small>h</small>${pad(Math.round(shown * 60) % 60)}<small>min</small></div></div>
      <span id="sl-src" class="sl-src">${s && s.src === "garmin" ? '<span class="pill">From watch</span>' : s && s.fw ? '<span class="pill">Watch \xB7 edited</span>' : ""}</span></div>
    <p id="sl-msg" class="small ${h0 == null ? "muted" : ""}">${sleepMsg(h0, shown)}</p>
    ${sleepTimesHTML(s, n, bed, wake)}
    ${garGet().key ? `<p class="small muted gar-line"><svg class="i" viewBox="0 0 24 24"><rect x="7" y="6.5" width="10" height="11" rx="3"/><path d="M9.5 6.5l.6-3h3.8l.6 3M9.5 17.5l.6 3h3.8l.6-3"/></svg><span data-garmsg="s">${escH(garStatusText(garGet()))}</span><button class="linkb" data-act="garsync" data-garbtn>Sync</button></p>` : ""}
    <div id="sl-save">${h0 == null ? '<button class="btn" data-act="logsleep" style="margin-top:12px;--c:var(--core)">Save this night</button>' : ""}</div></section>`;
    const nights = [];
    for (let i = 13; i >= 0; i--) {
      const d = addD(t, -i);
      const x = dayDoc(d);
      nights.push({
        date: d,
        h: sleepH(x && x.sleep),
        q: x && x.sleep && x.sleep.q,
        bed: x && x.sleep && x.sleep.bed,
        wake: x && x.sleep && x.sleep.wake,
      });
    }
    const logged = nights.filter((x) => x.h != null);
    const last7 = nights.slice(7).filter((x) => x.h != null);
    const avg7 = last7.length ? last7.reduce((a, b) => a + b.h, 0) / last7.length : null;
    const onT = last7.filter((x) => x.h >= SLEEP_T).length;
    h += sleepSum(nights, avg7, onT, last7.length);
    h += `<section class="card" id="sl-chart" style="--c:var(--core)"><h2 class="sec-t">Last 14 nights</h2>${logged.length ? barChart(nights) : ghostChart("Log a few nights to see the pattern.", "var(--core)")}
    <div class="legend" style="margin-top:8px"><span><i style="--c:var(--core)"></i>\u2265 ${SLEEP_L}</span><span><i style="--c:color-mix(in srgb, var(--core) 35%, var(--surface-2))"></i>below target</span><span class="muted">dashed = ${SLEEP_L}</span></div></section>`;
    h += windCard();
    h += `<section class="card"><h2 class="sec-t">Why it matters</h2><ul class="bul" style="--c:var(--core)">
    <li>Sleep is where recovery and muscle growth happen. Your target is ${SLEEP_L}; under 7 hours regularly slows both.</li>
    <li>The last-night card is coloured by length:<div class="sq-scale">${SLEEP_TIERS.map((t) => `<span style="--c:${t.c}"><i></i>${t.r}</span>`).join("")}</div></li>
    <li>Screens off 30 min before bed. Phone outside arm's reach.</li>
    <li>Same wake time on weekends, within an hour.</li>
    <li>No caffeine after about 14:00.</li></ul></section>`;
    return h;
  }
  // the bedtime that gives exactly the target (no 15 min to fall asleep): the default shown before a night is logged
  function bedPlus15(w) {
    const [h, m] = w.split(":").map(Number);
    let t = h * 60 + m - Math.round(SLEEP_T * 60);
    t = ((t % 1440) + 1440) % 1440;
    return `${pad(Math.floor(t / 60))}:${pad(t % 60)}`;
  }
  /* How good a night was, by length. Sources: National Sleep Foundation (18–25 y: 7–9 h recommended, 6 h "may be appropriate",
   under 6 h or over 11 h "not recommended"); AASM: 7 h or more for adults; 2021 athlete consensus (BJSM): under 7 h is a sign of
   too little sleep for athletes. The top band is your own target, 8 h 15, the upper part of the 7–9 h range. */
  const SLEEP_TIERS = [
    { k: "great", min: SLEEP_T, c: "var(--core)", w: "Great night", r: `${SLEEP_L} or more` },
    { k: "ok", min: 7, c: "var(--good)", w: "Enough sleep", r: `7 h to ${SLEEP_L}` },
    { k: "short", min: 6, c: "var(--orng)", w: "A bit short", r: "6 to 7 h" },
    { k: "low", min: 0, c: "var(--bad)", w: "Not enough sleep", r: "under 6 h" },
  ];
  const sleepTier = (h) =>
    h == null
      ? null
      : h >= 11
        ? { k: "long", c: "var(--orng)", w: "Very long night" }
        : SLEEP_TIERS.find((t) => h >= t.min - 1e-9);
  const sleepMsg = (h0, shown) => {
    if (h0 == null) return "Not logged yet. Change a time, or tap Save if these are right.";
    const t = sleepTier(shown),
      gap = Math.round((SLEEP_T - shown) * 60),
      w = `<b class="sq-w">${t.w}.</b> `;
    if (t.k === "great") return w + "This is where muscle gets built.";
    if (t.k === "ok")
      return (
        w +
        `${gap >= 60 ? Math.floor(gap / 60) + " h " + pad(gap % 60) : gap + " min"} short of ${SLEEP_L}. Fine for training today${gap > 30 ? "; try 30 min earlier tonight" : ""}.`
      );
    if (t.k === "short") return w + "Train as planned, but get to bed 30–45 min earlier tonight.";
    if (t.k === "low")
      return w + "Keep today's sets at the easy end of the RIR range, and get to bed early tonight.";
    return w + "Fine to catch up once. If it happens often, sleep more during the week instead.";
  };
  function bedFor(w) {
    const [h, m] = w.split(":").map(Number);
    let t = h * 60 + m - Math.round(SLEEP_T * 60) - 15;
    t = ((t % 1440) + 1440) % 1440;
    return `${pad(Math.floor(t / 60))}:${pad(t % 60)}`;
  }
  function growBars(root) {
    const bars = [...root.querySelectorAll(".chart rect.bar[data-b]")];
    if (!bars.length || REDUCED) return;
    const T0 = performance.now(),
      D = 700,
      ease = (x) => 1 - Math.pow(1 - x, 3);
    const fin = bars.map((r) => ({ r, y: +r.dataset.y, b: +r.dataset.b }));
    fin.forEach((f) => {
      f.r.setAttribute("y", f.b);
      f.r.setAttribute("height", 0);
    });
    const step = (now) => {
      let busy = false;
      fin.forEach((f, i) => {
        const q = Math.min(1, Math.max(0, (now - T0 - i * 30) / D));
        if (q < 1) busy = true;
        const y = f.b - (f.b - f.y) * ease(q);
        f.r.setAttribute("y", y.toFixed(1));
        f.r.setAttribute("height", (f.b - y).toFixed(1));
      });
      if (busy && fin[0].r.isConnected) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function barChart(nights) {
    const VW = 340,
      VH = 180,
      L = 30,
      R = 8,
      T = 12,
      B = 26,
      max = 10;
    const bw = (VW - L - R) / nights.length,
      Y = (v) => T + (VH - T - B) * (1 - v / max);
    let g = "";
    [0, 2, 4, 6, 8, 10].forEach(
      (v) =>
        (g += `<line class="gl" x1="${L}" x2="${VW - R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${L - 6}" y="${Y(v) + 3.5}" text-anchor="end">${v}h</text>`),
    );
    const pts = [];
    nights.forEach((n, i) => {
      const x = L + i * bw + bw * 0.18,
        w = bw * 0.64,
        cx = x + w / 2;
      if (n.h != null) {
        const y = Y(Math.min(max, n.h));
        g += `<rect class="bar ${n.h < SLEEP_T ? "lo" : ""}" data-i="${i}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${(VH - B - y).toFixed(1)}" rx="3" data-y="${y.toFixed(1)}" data-b="${VH - B}"/>`;
      }
      pts.push({
        date: n.date,
        y: n.h,
        px: cx,
        py: n.h != null ? Y(Math.min(max, n.h)) : Y(0),
        bar: true,
        q: n.q,
        bed: n.bed,
        wake: n.wake,
      });
      if (i % 2 === 1 || i === nights.length - 1)
        if (i === nights.length - 1 || i % 4 === 1)
          g += `<text class="ax" x="${cx}" y="${VH - 8}" text-anchor="middle">${parse(n.date).getDate()}</text>`;
    });
    g += `<line class="tl" x1="${L}" x2="${VW - R}" y1="${Y(SLEEP_T)}" y2="${Y(SLEEP_T)}"/>`;
    CH.sl = { pts, VW, VH, T, B };
    return `<div class="chart" data-chart="sl" style="--c:var(--core)"><svg viewBox="0 0 ${VW} ${VH}" role="img" aria-label="Hours slept, last 14 nights">${g}</svg><div class="tip"></div></div>`;
  }

  /* ================= chart tooltips ================= */
  function chartAt(el, clientX) {
    const id = el.dataset.chart,
      c = CH[id];
    if (!c) return;
    const r = el.querySelector("svg").getBoundingClientRect(),
      vx = ((clientX - r.left) / r.width) * c.VW;
    let best = null,
      bd = 1e9;
    for (const p of c.pts) {
      if (p.y == null) continue;
      const dd = Math.abs(p.px - vx);
      if (dd < bd) {
        bd = dd;
        best = p;
      }
    }
    if (!best) return;
    el.classList.add("on");
    const tip = el.querySelector(".tip"),
      sc = r.width / c.VW;
    if (best.bar) {
      el.querySelectorAll(".bar").forEach((b) =>
        b.classList.toggle("pick", +b.dataset.i === c.pts.indexOf(best)),
      );
      tip.innerHTML = `${fH(best.y)}<small>${best.bed ? best.bed + " → " + best.wake : ""}</small><small>Night to ${fShort(best.date)}</small>`;
    } else {
      const xh = el.querySelector(".xh"),
        fd = el.querySelector(".fd");
      xh.setAttribute("x1", best.px);
      xh.setAttribute("x2", best.px);
      fd.setAttribute("cx", best.px);
      fd.setAttribute("cy", best.py);
      const s = best.s;
      if (id === "bw") tip.innerHTML = `${kg(best.y)} kg<small>${fShort(best.date)}</small>`;
      if (id === "ex") {
        const exo = allExercises().find((e) => e.id === S.exSel);
        tip.innerHTML =
          exo && exo.bw
            ? `${best.y} reps<small>${fShort(best.date)}</small>`
            : `${S.metric === "e" ? kg(best.y) + " kg est. max" : kg(best.y) + " kg"}<small>${s ? `best ${kg(s.top.w)} × ${s.top.r} · ` : ""}${fShort(best.date)}</small>`;
      }
    }
    const half = Math.min(r.width / 2, (tip.offsetWidth || 120) / 2 + 2),
      tx = Math.max(half, Math.min(r.width - half, best.px * sc));
    tip.style.left = tx + "px";
    tip.style.top = Math.max(-8, best.py * sc - (tip.offsetHeight || 44) - 8) + "px";
  }
  document.addEventListener("pointerdown", (e) => {
    const el = e.target.closest(".chart");
    document.querySelectorAll(".chart.on").forEach((c) => {
      if (c !== el) c.classList.remove("on");
    });
    if (el) chartAt(el, e.clientX);
  });
  document.addEventListener("pointermove", (e) => {
    const el = e.target.closest(".chart");
    if (el && (e.pointerType === "mouse" || e.buttons)) chartAt(el, e.clientX);
  });
  document.addEventListener(
    "pointerleave",
    (e) => {
      if (e.target.classList && e.target.classList.contains("chart") && e.pointerType === "mouse")
        e.target.classList.remove("on");
    },
    true,
  );

  /* ================= rest timer ================= */
  let T = null,
    tIv = null,
    actx = null;
  // hx = { id, d, next }: which lift's past sessions to show while resting (next = it is the upcoming exercise)
  function startTimer(sec, label, color, hx) {
    const st = SET();
    if (!sec || !st.rest.auto) {
      if (T && T.over) endTimer(); // the next set is done, so the extra rest is too
      return;
    }
    sec = hx && hx.fixed ? sec : Math.max(15, sec + (st.rest.adj || 0)); // the superset switch isn't stretched by the rest setting
    T = { end: Date.now() + sec * 1000, total: sec, label, lastS: null, hx: hx || null, over: false };
    timerHist();
    const el = $("#timer");
    el.style.setProperty("--c", color);
    el.classList.remove("over");
    el.classList.add("show");
    $("#tlab").textContent = (hx && hx.fixed ? "" : "Rest · ") + label;
    clearInterval(tIv);
    tIv = setInterval(tick, 200);
    tick();
  }
  function endTimer() {
    T = null;
    clearInterval(tIv);
    $("#timer").classList.remove("show", "over");
    restInline(0);
  }
  // after zero the rest counts up ("+0:12"), only to look at: nothing is saved
  const EXTRA_MAX = 30 * 60000; // forgotten timers go away by themselves
  const extraTxt = () => {
    const x = Math.max(0, Math.floor((Date.now() - T.end) / 1e3));
    return `+${Math.floor(x / 60)}:${pad(x % 60)}`;
  };
  const EXBY = {};
  for (const k in PROGRAM)
    for (const ex of PROGRAM[k].ex) {
      EXBY[ex.id] = ex;
      const a = altOf(ex);
      if (a && !EXBY[a.id]) EXBY[a.id] = a;
    }
  for (const k in PROGRAM)
    for (const ex of PROGRAM[k].ex) {
      const t = TRAVEL[ex.id];
      if (t && !EXBY[t]) EXBY[t] = mkEx(ex, t, { travel: true });
    }
  function setsLine(sets, ex) {
    const W = (w) => (ex.bw ? (w ? "+" + kg(w) + " kg" : "body weight") : kg(w) + " kg");
    if (sets.every((x) => x.w === sets[0].w)) return `${W(sets[0].w)} × ${sets.map((x) => x.r).join(", ")}`;
    return sets.map((x) => `${ex.bw ? (x.w ? "+" + kg(x.w) : "BW") : kg(x.w)}×${x.r}`).join(", ");
  }
  function timerHist() {
    const el = $("#thist");
    if (!el) return;
    const hx = T && T.hx,
      ex = hx && EXBY[hx.id];
    const hs =
      ex && !ex.chk && SET().rest.hist
        ? exHistory(hx.id)
            .filter((h) => h.date < hx.d)
            .slice(-3)
            .reverse()
        : [];
    if (!hs.length) {
      el.hidden = true;
      el.innerHTML = "";
      return;
    }
    el.hidden = false;
    el.innerHTML =
      `<div class="th-t">${hx.next ? "Next · " + escH(ex.n.split(" (")[0]) : "Your last sessions"}</div>` +
      hs
        .map(
          (h) =>
            `<div class="th-r"><span>${fDM(h.date)}</span><b class="num">${setsLine(h.sets, ex)}</b></div>`,
        )
        .join("");
  }
  // the next exercise that still has open sets (after the current one, else the first open one)
  function nextOpen(d, k) {
    const doc = dayDoc(d),
      p = plan(d).filter((x) => !x.skip),
      i = p.findIndex((x) => x.k === k);
    const open = (x) => {
      const n = setsFor(d, x.ex, x.k),
        a = (doc && doc.ex && doc.ex[x.k]) || [];
      return a.slice(0, n).filter((q) => q && q.ok).length < n;
    };
    return p.slice(i + 1).find(open) || p.find((x) => x.k !== k && open(x)) || null;
  }

  function tick() {
    if (!T) {
      return;
    }
    const left = Math.max(0, T.end - Date.now());
    const s = Math.ceil(left / 1e3);
    if (s !== T.lastS) {
      if (s >= 1 && s <= 3 && T.lastS != null) {
        SND.count();
      }
      T.lastS = s;
    }
    const el = $("#timer");
    const fixed = !!(T.hx && T.hx.fixed);
    const first = left <= 0 && !T.over;
    if (first) {
      T.over = true;
    }
    if (T.over && !fixed && Date.now() - T.end > EXTRA_MAX) {
      endTimer();
      fxSync();
      return;
    }
    $("#ttime").textContent = !T.over ? `${Math.floor(s / 60)}:${pad(s % 60)}` : fixed ? "Go" : extraTxt();
    el.querySelector('[data-act="tskip"]').textContent = T.over ? "Hide" : "Skip";
    $("#tval").style.strokeDashoffset = (113.1 * (1 - left / (T.total * 1e3))).toFixed(1);
    el.style.setProperty("--rp", Math.max(0, Math.min(1, left / (T.total * 1e3))).toFixed(3));
    restInline(left);
    fxTick();
    if (!T.over || first) {
      restGlow(left);
    }
    if (first) {
      el.classList.add("over");
      $("#tlab").textContent = fixed
        ? T.label.replace("Superset \xB7 now", "Go:")
        : "Extra rest \xB7 " + T.label;
      if (Date.now() - T.end <= 3e3) {
        SND.timer();
      }
      if (fixed) {
        // the superset switch isn't a rest: it says Go and leaves
        clearInterval(tIv);
        T = null;
        restInline(0);
        fxSync();
        setTimeout(() => {
          if (!T) {
            el.classList.remove("show", "over");
          }
        }, 5e3);
      } else {
        fxSync();
      }
    }
  }
  function beep() {
    try {
      if (!actx) return;
      const o = actx.createOscillator(),
        g = actx.createGain();
      o.connect(g);
      g.connect(actx.destination);
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.0001, actx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.25, actx.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + 0.5);
      o.start();
      o.stop(actx.currentTime + 0.55);
    } catch (e) {}
  }
  function unlockAudio() {
    SND.unlock();
  }

  /* ================= confetti + toast ================= */
  function confetti() {
    if (REDUCED) {
      return;
    }
    const cv = $("#fx");
    const ctx = cv.getContext("2d");
    const dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = innerWidth * dpr;
    cv.height = innerHeight * dpr;
    ctx.scale(dpr, dpr);
    const cs = getComputedStyle(document.documentElement);
    const cols = ["--push", "--pull", "--legs", "--core", "--warn"].map((v) => cs.getPropertyValue(v).trim());
    const o = cosmPick(CFX, SET().cfx);
    const i = ["\u{1F4AA}", "\u{1F525}", "\u{1F3C6}", "\u2B50", "\u{1F389}"];
    const l = ["#FF4A1A", "#FF7A1A", "#FFB020", "#FFD055"];
    const P = Array.from(
      {
        length: o === "emoji" ? 70 : 140,
      },
      () => ({
        e: i[Math.floor(Math.random() * i.length)],
        hc: l[Math.floor(Math.random() * l.length)],
        x: innerWidth / 2,
        y: innerHeight * 0.32,
        vx: (Math.random() - 0.5) * 13,
        vy: -Math.random() * 13 - 4,
        r: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.4,
        w: 5 + Math.random() * 6,
        h: 3 + Math.random() * 4,
        c: cols[Math.floor(Math.random() * cols.length)],
      }),
    );
    const t0 = performance.now();
    const step = (t) => {
      const el = t - t0;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (const p of P) {
        p.vy += 0.38;
        p.vx *= 0.985;
        p.x += p.vx;
        p.y += p.vy;
        p.r += p.vr;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - el / 2200);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        cfxDraw(ctx, p, o);
        ctx.restore();
      }
      if (el < 2200) {
        requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, innerWidth, innerHeight);
      }
    };
    requestAnimationFrame(step);
  }

  function cfxDraw(t, e, s) {
    if (s === "classic") {
      t.fillStyle = e.c;
      t.fillRect(-e.w / 2, -e.h / 2, e.w, e.h);
      return;
    }
    if (s === "coins") {
      const n = e.w * 0.9;
      t.scale(Math.cos(e.r * 3), 1);
      const o = t.createRadialGradient(-n * 0.3, -n * 0.3, 1, 0, 0, n);
      o.addColorStop(0, "#FFF6C8");
      o.addColorStop(0.5, "#F7B829");
      o.addColorStop(1, "#A86A08");
      t.fillStyle = o;
      t.beginPath();
      t.arc(0, 0, n, 0, 7);
      t.fill();
      return;
    }
    if (s === "fire") {
      t.shadowColor = e.hc;
      t.shadowBlur = 10;
      t.fillStyle = e.hc;
      t.beginPath();
      t.arc(0, 0, e.h * 0.7, 0, 7);
      t.fill();
      return;
    }
    if (s === "emoji") {
      t.font = `${Math.round(e.w * 2.4)}px system-ui`;
      t.textAlign = "center";
      t.textBaseline = "middle";
      t.fillText(e.e, 0, 0);
      return;
    }
    const a = e.w * 0.95;
    t.fillStyle =
      s === "hearts"
        ? e.c === e.hc
          ? "#FF4F7B"
          : ["#FF4F7B", "#FF7AA2", "#E8336A"][Math.floor(e.w) % 3]
        : ["#FFC53D", "#FFE27A", "#FFB020"][Math.floor(e.w) % 3];
    t.beginPath();
    if (s === "hearts") {
      t.moveTo(0, a * 0.35);
      t.bezierCurveTo(-a * 1.2, -a * 0.4, -a * 0.5, -a * 1.1, 0, -a * 0.45);
      t.bezierCurveTo(a * 0.5, -a * 1.1, a * 1.2, -a * 0.4, 0, a * 0.35);
    } else {
      for (let n = 0; n < 10; n++) {
        const o = -Math.PI / 2 + (n * Math.PI) / 5;
        const i = n % 2 ? a * 0.45 : a;
        t.lineTo(Math.cos(o) * i, Math.sin(o) * i);
      }
    }
    t.fill();
  }
  let toastT,
    UNDO = null;
  function toast(m, undo) {
    const el = $("#toast");
    el.textContent = m;
    UNDO = undo || null;
    if (undo) {
      const b = document.createElement("button");
      b.className = "tundo";
      b.dataset.act = "undo";
      b.textContent = "Undo";
      el.appendChild(b);
    }
    el.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(
      () => {
        el.classList.remove("show");
        UNDO = null;
      },
      undo ? 4000 : 2600,
    );
  }

  /* ================= settings sheet ================= */
  function openSheet() {
    if (S.guide) {
      return openGuide();
    }
    const st = SET();
    const sh = $("#sheet");
    const y =
      S.setY != null
        ? S.setY
        : sh.classList.contains("show") && sh.classList.contains("full")
          ? sh.scrollTop
          : 0;
    S.setY = null;
    const store =
      {
        cloud:
          "Saved to your Claude account. Private to you, and it follows you to any device where you open this page.",
        local: !window.claude
          ? "Saved on this iPhone, inside the app. Copy a backup now and then and keep it in Notes."
          : "Saved on this phone only (in this browser). Open the app while signed in to Claude to keep it in your account.",
        loading: "Connecting\u2026",
      }[S.mode] || "";
    const SWI = (k, label, sub) =>
      `<div class="srow"><span>${label}${sub ? `<small>${sub}</small>` : ""}</span><button class="sw" role="switch" aria-checked="${!!getPath(k)}" data-act="set" data-k="${k}" aria-label="${label}"></button></div>`;
    const SEG = (k, label, opts, sub) =>
      `<div class="srow"><span>${label}${sub ? `<small>${sub}</small>` : ""}</span><div class="seg" role="group" aria-label="${label}">${opts.map(([v, l]) => `<button data-act="set" data-k="${k}" data-v="${v}" aria-pressed="${String(getPath(k)) === String(v)}">${l}</button>`).join("")}</div></div>`;
    const lt = isLightNow();
    const pal = (id, p) => {
      const { g, a } = famNow(p);
      return `<button class="pal" data-act="set" data-k="palette" data-v="${id}" aria-pressed="${st.palette === id}" style="background:${g[0]};color:${lt ? "#131720" : "#EEF1F6"};--ring:${g[2]}"><span class="dots">${a.map((c) => `<i style="background:${c};box-shadow:0 0 0 2px ${g[0]}"></i>`).join("")}</span><span class="pcard" style="background:${g[1]}"></span>${p.n}</button>`;
    };
    sh.classList.add("full");
    sh.style.removeProperty("--c");
    sh.innerHTML = `<div class="grab" style="margin-top:8px"></div><div class="sheet-h" style="padding-top:2px"><h2>Settings</h2><button class="linkb" data-act="close" style="--c:var(--pull);font-size:16px">Done</button></div>
    ${fbOK() ? `<div class="sgroup"><div class="lbl sg-l"><span class="sg-i" style="--c:var(--pull)" aria-hidden="true"><svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c.8-3.6 3.6-5.6 7-5.6s6.2 2 7 5.6"/></svg></span>Account</div><div class="sbox"><button class="srow g-open" data-act="account"><span>${FB.user ? escH(FB.user.displayName || "Your account") : "Create an account or sign in"}<small>${FB.user ? (S.mode === "cloud" ? "Private backup on \xB7 " : "Connecting \xB7 ") + escH(FB.user.email || "") : "Private backup of your workouts, and a leaderboard with friends"}</small></span><svg class="i" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button></div></div>` : ""}
    <div class="sgroup"><div class="lbl sg-l"><span class="sg-i" style="--c:var(--core)" aria-hidden="true"><svg class="i" viewBox="0 0 24 24"><path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.3-1.2-1.6-1.2-2.8 0-1 .8-1.6 1.9-1.6h2.2c2.2 0 3.8-1.6 3.8-3.9C20.5 6.6 16.8 3.5 12 3.5z"/><circle cx="7.8" cy="11" r="1"/><circle cx="10.5" cy="7.6" r="1"/><circle cx="14.8" cy="7.8" r="1"/></svg></span>Appearance</div><div class="sbox">
      <div class="srow stack"><span>Style<small>Track: italic sport type, cut corners and faster, harder animations. Works with every theme and color.</small></span>
        <div class="stys">${[
          ["classic", "Classic", "Rounded and calm"],
          ["track", "Track", "Sport, italic, fast"],
        ]
          .map(
            ([c, d, p]) =>
              `<button class="sty" data-act="set" data-k="style" data-v="${c}" aria-pressed="${st.style === c}"><span class="sty-p${c === "track" ? " tr" : ""}" aria-hidden="true"><b>Legs A</b><i></i></span>${d}<small>${p}</small></button>`,
          )
          .join("")}</div></div>
      ${(() => {
        const v = palVals(st);
        const sw = {
          auto: `linear-gradient(135deg, ${v.bl[0]} 50%, ${v.bd[0]} 50%)`,
          light: v.bl[0],
          soft: softFam(v.bl)[0],
          dim: dimFam(v.bd)[0],
          dark: v.bd[0],
        };
        return `<div class="srow stack"><span>Theme<small>Soft and Dim sit between Light and Dark</small></span><div class="seg themes" role="group" aria-label="Theme">${[
          ["auto", "Auto"],
          ["light", "Light"],
          ["soft", "Soft"],
          ["dim", "Dim"],
          ["dark", "Dark"],
        ]
          .map(
            ([k, l]) =>
              `<button data-act="set" data-k="theme" data-v="${k}" aria-pressed="${st.theme === k}"><i style="background:${sw[k]}"></i>${l}</button>`,
          )
          .join("")}</div></div>`;
      })()}
      <div class="srow stack"><span>Colors<small>Used for the background, workout types, charts and buttons</small></span>
        <div class="pals">${Object.entries(PALS)
          .map(([id, p]) => pal(id, p))
          .join("")}</div>
        <div class="pals" style="grid-template-columns:1fr;padding-top:0"><label class="pal" style="flex-direction:row;justify-content:center;gap:12px" aria-pressed="${st.palette === "custom"}">Custom color <input type="color" id="custom" value="${/^#[0-9a-f]{6}$/i.test(st.custom) ? st.custom : "#FF6A2B"}" aria-label="Custom color"></label></div></div>
      ${SEG(
        "bg",
        "Background",
        [
          ["plain", "Plain"],
          ["soft", "Color"],
          ["vivid", "Vivid"],
        ],
        "How much color the page, cards and bars take",
      )}${
        st.bg === "plain"
          ? ""
          : SEG(
              "bgc",
              "Background color",
              [
                ["mix", "Mix"],
                ["push", "Push"],
                ["pull", "Pull"],
                ["legs", "Legs"],
                ["core", "Core"],
              ],
              "Which of your colors tints everything",
            ).replace('class="srow"', 'class="srow stack"')
      }${SEG(
        "coach",
        "Smart coach",
        [
          ["on", "Full"],
          ["quiet", "In exercises"],
          ["off", "Off"],
        ],
        "Full: coach card on Today plus targets in each exercise. In exercises: hides the Today card.",
      ).replace('class="srow"', 'class="srow stack"')}
      ${SEG(
        "motion",
        "Animations",
        [
          ["on", "On"],
          ["system", "iPhone"],
          ["off", "Off"],
        ],
        MQ.matches ? "Reduce Motion is on in your iPhone settings" : "",
      )}
      ${(() => {
        const L = levelNow().L;
        const cur = SET().boot || "default";
        const tv = (() => {
          try {
            return bootVars();
          } catch {
            return null;
          }
        })();
        return `<div class="srow stack"><span>Opening animation<small>New styles unlock with your titles. \u201CTheme\u201D follows the colors above.</small></span>
        <div class="bstyles">${BOOTS.map(([id, name, lv, v]) => {
          const lock = L < lv;
          const c = v || {
            ba: "var(--push)",
            bbg: "var(--bg)",
          };
          return `<button class="bsty ${lock ? "lock" : ""}" data-act="bootstyle" data-v="${id}" aria-pressed="${cur === id}" ${lock ? `aria-label="${name}, unlocks at level ${lv}"` : ""}><i style="background:linear-gradient(160deg, ${c.ba} 0 48%, ${c.bbg} 52%)">${lock ? '<svg class="i" viewBox="0 0 24 24"><rect x="5.5" y="10.5" width="13" height="9" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>' : ""}</i><span>${name}</span><small class="num">${lock ? "Level " + lv : id === "default" ? "Default" : "Unlocked"}</small></button>`;
        }).join("")}</div>
        <button class="linkb bprev" data-act="bootprev"><svg class="i" viewBox="0 0 24 24"><path d="M8 5.5l10 6.5-10 6.5z"/></svg>Preview</button></div>`;
      })()}
      <div class="srow stack"><span>Badge frame<small>Around your level badge. More unlock as you level up.</small></span>${cosmPicker("frame")}</div>
      <div class="srow stack"><span>Confetti<small>When you finish a workout or level up</small></span>${cosmPicker("cfx")}<button class="linkb bprev" data-act="cfxprev"><svg class="i" viewBox="0 0 24 24"><path d="M8 5.5l10 6.5-10 6.5z"/></svg>Preview</button></div>
    </div></div>
    <div class="sgroup"><div class="lbl sg-l"><span class="sg-i" style="--c:var(--push)" aria-hidden="true"><svg class="i" viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg></span>Sounds</div><div class="sbox">
      ${SWI("snd.on", "Sounds")}
      ${
        st.snd.on
          ? `
      ${SWI("snd.timer", "Rest timer alert")}
      <div class="srow stack"><span>Alert tone</span><div class="seg" role="group" aria-label="Alert tone">${[
        ["chime", "Chime"],
        ["bell", "Bell"],
        ["beep", "Beep"],
        ["soft", "Soft"],
      ]
        .map(
          ([v, l]) =>
            `<button data-act="set" data-k="snd.tone" data-v="${v}" aria-pressed="${st.snd.tone === v}">${l}</button>`,
        )
        .join("")}</div></div>
      ${SWI("snd.count", "Countdown beeps", "Last 3 seconds of rest")}
      ${SWI("snd.tick", "Tick when you check a set")}
      ${SWI("snd.done", "Fanfare when you finish")}
      <div class="srow stack"><span>Volume</span><input type="range" class="vol" id="vol" min="0.1" max="1" step="0.05" value="${st.snd.vol}" aria-label="Volume"></div>
      <div class="srow"><span><small style="margin:0">No sound? Check that the silent switch on your iPhone is off.</small></span><button class="btn ghost" data-act="testsnd" style="width:auto;height:38px;padding:0 14px;font-size:14px">Test</button></div>`
          : ""
      }
    </div></div>
    <div class="sgroup"><div class="lbl sg-l"><span class="sg-i" style="--c:var(--legs)" aria-hidden="true"><svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="13.5" r="7"/><path d="M12 10v3.8l2.4 1.6M9.5 3.5h5"/></svg></span>Rest timer</div><div class="sbox">
      ${SWI("rest.auto", "Start after each set")}
      ${SEG("rest.adj", "Rest length", [
        [-15, "\u221215 s"],
        [0, "Plan"],
        [30, "+30 s"],
      ])}
      ${SWI("rest.hist", "History while you rest", "Your last 3 sessions of the lift, shown in the timer")}
      ${SWI("rest.glow", "Glowing screen edges", "They breathe while you rest, turn orange near the end and red when it's time")}
      ${PN_row()}
    </div></div>
    <div class="sgroup"><div class="lbl sg-l"><span class="sg-i" style="--c:var(--push)" aria-hidden="true"><svg class="i" viewBox="0 0 24 24"><path d="M3.5 9v6M6.5 7v10M17.5 7v10M20.5 9v6M6.5 12h11"/></svg></span>Workout screen</div><div class="sbox">
      ${SEG(
        "ui.layout",
        "Today layout",
        [
          ["timeline", "Timeline"],
          ["list", "List"],
          ["tiles", "Tiles"],
        ],
        "Timeline: your session as a thin path. List: a calm list. In both, the exercise you're on opens. Tiles: one square per exercise",
      )}
      ${SWI("ui.focus", "Focus mode", "Only the essentials while you train: one set at a time, big numbers, the rest timer. Also the button at the top of Today.")}
      ${SWI("ui.figs", "Exercise pictures on cards", "Tap a picture to see it move")}
      ${SWI("ui.confetti", "Confetti when you finish")}
      ${SWI("ui.intro", "Countdown intro", "3, 2, 1, GO! when you tap Start workout")}
      ${SWI("ui.freeze", "Streak freeze", "One missed training day a week doesn't break your streak")}
      ${SWI("ui.scroll", "Scroll to the next exercise")}
      ${SWI("ui.swipe", "Swipe to change day")}
      ${(() => {
        const c = injCur();
        return `<button class="srow g-open" data-act="injopen"><span>Injury mode<small>${c && c.to >= today() ? `On \xB7 ${c.area.toLowerCase()} until ${fShort(c.to)}` : "Something sore? Swap, skip or lighten what loads it"}</small></span><svg class="i" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>`;
      })()}
      ${(() => {
        const p = sickNow();
        const e = !p && sickEnding();
        return `<button class="srow g-open" data-act="sickopen"><span>Sick mode<small>${p ? `On since ${fShort(p.from)} \xB7 your streak is paused` : e ? "Ends tonight" : "Sick? Your streak pauses instead of breaking"}</small></span><svg class="i" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>`;
      })()}
      <div class="srow"><span>Travel mode<small>Dumbbells, a bench and body weight only, from the day you're on</small></span><button class="sw" role="switch" aria-checked="${travelOn(S.sel)}" data-act="travel" data-v="set" aria-label="Travel mode"></button></div>
    </div></div>
    ${garSettings()}
    <div class="sgroup"><div class="lbl sg-l"><span class="sg-i" style="--c:var(--pull)" aria-hidden="true"><svg class="i" viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg></span>Tabs</div><div class="sbox">
      ${(() => {
        const o = tabOrder();
        const hid = new Set(tabHidden());
        return o
          .map(
            (
              t,
              i,
            ) => `<div class="srow tabrow${hid.has(t) ? " off" : ""}"><span class="tabname"><svg class="i" viewBox="0 0 24 24">${TAB_DEF[t][1]}</svg>${TAB_DEF[t][0]}${i === o.findIndex((x) => !hid.has(x)) ? "<small>opens first</small>" : ""}</span>
        <span class="tabctl"><button class="tmv" data-act="tabmv" data-v="${t}" data-dir="-1" ${i === 0 ? "disabled" : ""} aria-label="Move ${TAB_DEF[t][0]} left"><svg class="i" viewBox="0 0 24 24"><path d="M6 14.5l6-6 6 6"/></svg></button><button class="tmv" data-act="tabmv" data-v="${t}" data-dir="1" ${i === o.length - 1 ? "disabled" : ""} aria-label="Move ${TAB_DEF[t][0]} right"><svg class="i" viewBox="0 0 24 24"><path d="M6 9.5l6 6 6-6"/></svg></button>
        <button class="sw" role="switch" aria-checked="${!hid.has(t)}" data-act="tabhide" data-v="${t}" aria-label="Show ${TAB_DEF[t][0]}"></button></span></div>`,
          )
          .join("");
      })()}
    </div><p class="small muted" style="margin:8px 4px 0">The order here is the order in the bottom bar. The top one opens first.</p></div>
    <div class="sgroup"><div class="lbl sg-l"><span class="sg-i" style="--c:var(--legs)" aria-hidden="true"><svg class="i" viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 9.5h16M8.5 3v4M15.5 3v4M8 13.5h3M8 16.5h6"/></svg></span>Program</div><div class="sbox">
      <button class="srow g-open" data-act="news"><span>What's new<small>The latest changes to the app</small></span><svg class="i" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>
      <button class="srow g-open" data-act="tour"><span>Show the app tour<small>The four cards you saw on the first day</small></span><svg class="i" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>
      <button class="srow g-open" data-act="progedit"><span>Your program<small>${escH(progName())} \xB7 build your own, or change any day, exercise, set and rep</small></span><svg class="i" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>
      ${BODY() ? `<button class="srow g-open" data-act="bodyedit"><span>Body and goal<small>${GOALS[BODY().goal] ? GOALS[BODY().goal][1] : "Build muscle"} \xB7 ${nutT().kcal} kcal, ${nutT().prot} g protein a day</small></span><svg class="i" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>` : ""}
      <button class="srow g-open" data-act="guide"><span>How the plan works<small>Goal, weekly split, phases, effort and progression</small></span><svg class="i" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>
      <div class="srow stack"><span>Week 1 starts on<small>Re-entry, build, push and deload weeks count from this Monday</small></span><input type="date" id="start" value="${getStart()}"></div>
    </div></div>
    <div class="sgroup"><div class="lbl sg-l"><span class="sg-i" style="--c:var(--sick)" aria-hidden="true"><svg class="i" viewBox="0 0 24 24"><ellipse cx="12" cy="6.5" rx="7" ry="2.8"/><path d="M5 6.5v11c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-11M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8"/></svg></span>Your data</div><div class="sbox">
      <button class="srow g-open" data-act="datasafe"><span>Your data and backups<small>${escH(dataLine())}</small></span><svg class="i" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>
      <div class="srow"><span>Backup<small>Copies all your logs as text</small></span><button class="btn ghost" data-act="backup" style="width:auto;height:38px;padding:0 14px;font-size:14px">Copy</button></div>
      <div class="srow"><span>Restore a backup<small>Paste a backup copied from this app. It only adds what's missing</small></span><button class="btn ghost" data-act="importopen" style="width:auto;height:38px;padding:0 14px;font-size:14px">Import</button></div>
      ${
        S.importing
          ? `<div class="srow stack"><textarea id="importtxt" rows="4" placeholder="Paste the backup text here" style="width:100%;border-radius:12px;border:1.5px solid var(--line);background:var(--surface);color:var(--fg);padding:10px;font:inherit;font-size:14px"></textarea>
        <div style="display:flex;gap:8px"><button class="btn ghost" data-act="importcancel" style="height:42px">Cancel</button><button class="btn" data-act="importgo" style="height:42px;--c:var(--good)">Import</button></div></div>`
          : ""
      }
      <div class="srow"><span>Problem log<small>${
        errLog().length
          ? errLog().length +
            " problem" +
            (errLog().length > 1 ? "s" : "") +
            " recorded (errors and freezes), last " +
            new Date(errLog().slice(-1)[0].t).toLocaleString("en-GB", {
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            })
          : "No errors or freezes recorded"
      }</small></span><button class="btn ghost" data-act="copyerr" style="width:auto;height:38px;padding:0 14px;font-size:14px" ${errLog().length ? "" : "disabled"}>Copy</button></div>
      ${(() => {
        let L = [];
        try {
          L = JSON.parse(lsGet("aub.perf") || "[]");
        } catch {}
        if (!Array.isArray(L) || !L.length) {
          return "";
        }
        const x = L[0];
        const sec = (ms) => (ms / 1e3).toFixed(1).replace(/\.0$/, "") + " s";
        return `<div class="srow"><span>Opening speed<small>Last time ${sec(x.total)}: the phone loading the app ${sec(x.load)}, getting your data ready ${sec(x.prep)}, the animation ${sec(x.anim + 450)}</small></span></div>`;
      })()}
      <div class="srow"><span>Reset settings<small>Your logs are kept</small></span><button class="btn ghost" data-act="resetset" style="width:auto;height:38px;padding:0 14px;font-size:14px">Reset</button></div>
    </div></div>
    <div class="sgroup"><div class="lbl sg-l"><span class="sg-i" style="--c:var(--warn)" aria-hidden="true"><svg class="i" viewBox="0 0 24 24"><path d="M4 11l8-6.5 8 6.5M6.5 9.5V19h11V9.5"/><path d="M10 19v-5h4v5"/></svg></span>Home screen</div><div class="sbox"><div class="srow stack" style="padding:12px 0">
      <ol class="bul small" style="padding-left:20px"><li>Open this page in <b>Safari</b>.</li><li>Tap <b>Share</b>, then <b>Add to Home Screen</b>.</li><li>Keep \u201COpen as Web App\u201D on and tap <b>Add</b>.</li></ol></div></div></div>
    <div style="height:18px"></div>`;
    showSheet();
    sh.scrollTop = y;
  }
  /* ---------- "How the plan works" (Settings → Program) ---------- */
  function openGuide() {
    const sh = $("#sheet"),
      t = today(),
      ph = phase(t),
      w = ph.w;
    const DAYS = [1, 2, 3, 4, 5, 6, 0],
      DN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const W7 = curWeek(),
      week = DAYS.map((i) => {
        const k = W7[i],
          p = PROGRAM[k];
        return `<div class="g-day${dow(t) === i ? " now" : ""}" style="--c:${TYPES[p.type]}"><b>${DN[i]}</b><span>${p.name}</span><small>${p.focus} · ${p.time}</small></div>`;
      }).join("");
    // weekly hard sets per muscle, counted from the plan itself
    const sets = {};
    for (const k of W7) {
      if (PROGRAM[k].light) continue;
      for (const e of PROGRAM[k].ex) sets[e.m] = (sets[e.m] || 0) + e.s;
    }
    const PRI = new Set(BODY() ? [] : ["Lats", "Side delts", "Abs", "Rear delts"]),
      mx = Math.max(1, ...Object.values(sets));
    const bars = Object.entries(sets)
      .sort((a, b) => PRI.has(b[0]) - PRI.has(a[0]) || b[1] - a[1])
      .map(
        ([m, n]) =>
          `<div class="g-bar${PRI.has(m) ? " pri" : ""}"><span>${m}</span><i><em style="width:${Math.round((n / mx) * 100)}%"></em></i><b class="num">${n}</b></div>`,
      )
      .join("");
    const PH = [
      ["re", "1–2", "Re-entry", 2.2],
      ["build", "3–4", "Build", 1.9],
      ["push", "5–8", "Push", 3],
      ["deload", "9", "Deload", 1.9],
    ];
    const inFirst = w >= 1 && w <= 9;
    const tl = PH.map(
      ([k, wk, l, n]) =>
        `<div class="g-ph g-${k}${inFirst && ph.key === k ? " now" : ""}" style="flex:${n}"><b>${l}</b><small>wk ${wk}</small></div>`,
    ).join("");
    const where =
      w < 1 ? `Week 1 starts on ${fShort(getStart())}.` : `You are in <b>week ${w}</b> · ${ph.label}.`;
    const H = (title, body, c) =>
      `<div class="sgroup"><div class="lbl">${title}</div><div class="sbox g-box"${c ? ` style="--c:${c}"` : ""}>${body}</div></div>`;
    sh.classList.add("full");
    sh.style.removeProperty("--c");
    sh.innerHTML = `<div class="grab" style="margin-top:8px"></div><div class="sheet-h" style="padding-top:2px"><button class="linkb g-back" data-act="guideback" style="--c:var(--pull)"><svg class="i" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>Settings</button><button class="linkb" data-act="close" style="--c:var(--pull);font-size:16px">Done</button></div>
    <h2 class="g-title">How ${CUSTOM() ? "your" : "the"} plan works</h2>
    <p class="g-lead">${where} Here is what the plan is built to do, and why each part is there.</p>

    ${
      BODY()
        ? H(
            "The goal",
            `<p><b>${GOALS[nutT().goal][1]}.</b> ${{ bulk: "Build muscle and strength all over, and gain weight slowly so it stays lean.", keep: "Get stronger and build muscle while your weight stays about the same.", cut: "Lose fat slowly while keeping your muscle and strength." }[nutT().goal]}</p>
      <p>The program trains every major muscle at least twice a week, adds weight or reps over time, and builds in easy weeks so you keep progressing without getting hurt.</p>`,
          )
        : ""
    }
    ${
      BODY()
        ? ""
        : H(
            "The goal",
            `<p>An upper body that looks wide and athletic: the classic <b>V-shape</b>.</p>
      <ul class="bul" style="--c:var(--push)">
        <li><b>Wider shoulders</b> from the side delts. They create the width at the top.</li>
        <li><b>A wider back</b> from the lats. They make the waist look smaller.</li>
        <li><b>Visible abs</b>, trained directly 4 times a week and kept visible by gaining slowly.</li>
        <li><b>Legs in proportion.</b> Enough to stay balanced and strong, not a priority.</li>
      </ul>
      <p>You eat a small surplus (a <b>lean bulk</b>) so you build muscle with as little fat as possible.</p>`,
          )
    }

    ${
      CUSTOM()
        ? H(
            "Your week",
            `<p><b>${escH(progName())}</b>: ${(() => {
              const n = W7.filter((k) => !PROGRAM[k].light).length,
                r = W7.filter((k) => k === "rest").length;
              return `${n} training day${n === 1 ? "" : "s"}${r ? ` and ${r} rest day${r === 1 ? "" : "s"}` : ""}`;
            })()}. Change days or exercises in Settings → Your program.</p>
      <div class="g-week">${week}</div>`,
          )
        : H(
            "Your week",
            `<p>Six training days and one light day. Each muscle is trained <b>twice a week</b>: once on an A day and once on a B day, with different exercises.</p>
      <div class="g-week">${week}</div>
      <p class="small muted">Push = chest, shoulders, triceps. Pull = back, rear delts, biceps. Sessions stay around 45–60 minutes because the small exercises at the end are done in supersets.</p>`,
          )
    }

    ${H(
      "Where the work goes",
      `<p>Hard sets per muscle in one full week. Muscles grow best between about 10 and 20 hard sets a week, so the plan puts your priority muscles at the top of that range and keeps the others lower.</p>
      <div class="g-bars">${bars}</div>
      ${BODY() ? "" : `<p class="small muted"><span class="g-key"></span> Priority muscles. Rear delts get extra indirect work from rows and pull-ups.</p>`}`,
    )}

    ${H(
      "The phases",
      `<p>${beginner() ? "The weeks follow a cycle so you start safely, then keep progressing without burning out." : "The weeks follow a cycle so you come back from your break safely, then keep progressing without burning out."}</p>
      <div class="g-tl">${tl}</div>
      <div class="g-rows">
        ${
          beginner()
            ? `<div><b>Weeks 1–2 · Easy start.</b> 2 sets per exercise with light weights, 3–4 reps short of failure. Learn each movement; tendons and joints need time to get used to training. Easy now means no injuries later.</div>`
            : `<div><b>Weeks 1–2 · Re-entry.</b> 2 sets per exercise at about 70% of your old weights, 3–4 reps short of failure. Muscle comes back fast after a break; tendons and joints need longer. Easy now means no injuries later.</div>`
        }
        <div><b>Weeks 3–4 · Build.</b> All sets, still 2–3 reps short of failure. Add weight every week.</div>
        <div><b>Weeks 5–8 · Push.</b> Efforts as written on each exercise. This is where most growth happens.</div>
        <div><b>Week 9 · Deload.</b> Half the sets, same weights. Fatigue drops, strength shows up.</div>
        <div><b>After that:</b> 6 Push weeks + 1 Deload week, repeating as long as you follow the plan.</div>
      </div>`,
    )}

    ${H(
      "How hard to go: RIR",
      `<p><b>RIR</b> means <b>reps in reserve</b>: how many more reps you could still have done with good form.</p>
      <ul class="bul" style="--c:var(--pull)">
        <li><b>RIR 2</b>: you stop with 2 good reps left.</li>
        <li><b>RIR 0</b>: you couldn't do one more. That is failure.</li>
        <li>Big lifts (presses, squats, rows) stay at <b>RIR 1–2</b>. Failing there is risky and costs a lot of recovery.</li>
        <li>Small isolation work (laterals, curls, flyes) goes to <b>RIR 0–1</b>. It's safe and recovers fast.</li>
        <li>Lateral raises: the last set goes to failure, because side delts respond well to it.</li>
      </ul>`,
    )}

    ${H(
      "How you progress",
      `<p>Every exercise has a rep range, for example <b>8–12</b>. The plan uses <b>double progression</b>:</p>
      <ol class="bul g-ol" style="--c:var(--legs)">
        <li>Pick a weight you can lift for the bottom of the range.</li>
        <li>Each session, try to add a rep on some sets.</li>
        <li>Once <b>every set</b> reaches the top of the range, add weight: about 2.5 kg on barbells and machines, 1–2 kg on dumbbells and cables.</li>
        <li>You drop back to the bottom of the range and build up again.</li>
      </ol>
      <p class="small muted">The Today tab does this for you: it shows your last numbers and says “Top of range hit” when it's time to add weight.</p>`,
    )}

    ${H(
      "How a session is built",
      `<ul class="bul" style="--c:var(--push)">
        <li><b>Heaviest lift first</b>, while you're fresh. It gets a warm-up and 2–3 min of rest.</li>
        <li><b>Then the secondary lifts</b>, with about 2 min of rest.</li>
        <li><b>Small exercises last</b>, with 60–90 s of rest.${CUSTOM() ? "" : " Two of them are paired as a superset to save time."}</li>
        <li>The rest timer starts by itself when you tick a set.</li>
      </ul>`,
    )}

    ${H(
      "Busy weeks",
      `<ul class="bul" style="--c:var(--core)">
        <li><b>Express</b> keeps only the 3 exercises per day that matter most${CUSTOM() ? " (the first three of the day)" : " for shoulders, lats and abs"} (about 25 min). Turn on <b>Exam week</b> to use it for a whole week.</li>
        <li>Short on time on a single exercise? <b>Skip it</b>. One missed exercise changes nothing.</li>
        <li>Missed a whole day? Just do today's workout. Don't do two in one day.</li>
        ${CUSTOM() ? "<li><b>Rest days</b> are part of the plan. A walk or some stretching is plenty.</li>" : "<li><b>Sunday</b> is core and mobility, 15 minutes, optional. If you're sore or slept badly, skip it.</li>"}
      </ul>`,
    )}

    ${H(
      "Food and sleep",
      `<ul class="bul" style="--c:var(--legs)">
        <li>About <b>${nutT().kcal} kcal</b> and <b>${nutT().prot} g protein</b> a day.</li>
        <li>${{ bulk: "Aim to gain about <b>0.2–0.35 kg a week</b>.", keep: "Keep your weekly average within about <b>0.2 kg</b>.", cut: "Aim to lose about <b>0.25–0.75 kg a week</b>." }[nutT().goal]} The Progress tab compares your weekly average weight and tells you if you should eat more or less.</li>
        <li><b>${SLEEP_L}</b> of sleep. It's when the muscle you trained for actually gets built.</li>
      </ul>`,
    )}

    ${H(
      "When something isn't working",
      `<ul class="bul" style="--c:var(--warn)">
        <li><b>A lift is stuck for 2–3 weeks:</b> check your sleep and your weight trend first. If both are fine, swap the exercise for the alternative shown on its card.</li>
        <li><b>Something hurts</b> (joint pain, not normal muscle burn): swap to the alternative or skip the exercise that day.</li>
        <li><b>Always tired, everything feels heavy:</b> take a deload week early. That's a normal adjustment, not giving up.</li>
      </ul>`,
    )}
    <div style="height:18px"></div>`;
    showSheet();
    sh.scrollTop = 0;
  }
  /* sheets: freeze the page behind them, drag down to close */
  // The page stays exactly where it is (no re-layout, nothing jumps); scrolling behind an open sheet is simply blocked.
  function lockScroll(on) {
    document.documentElement.classList.toggle("locked", on);
  }
  document.addEventListener(
    "touchmove",
    (e) => {
      if (!document.documentElement.classList.contains("locked") || e.target.closest("input,textarea,select"))
        return;
      const sh = e.target.closest("#sheet");
      if (!sh || sh.scrollHeight <= sh.clientHeight + 1) e.preventDefault();
    },
    { passive: false },
  );
  new MutationObserver(() =>
    document.body.classList.toggle("timer-on", $("#timer").classList.contains("show")),
  ).observe($("#timer"), { attributes: true, attributeFilter: ["class"] });
  const unstick = () => {
    const sh = $("#sheet"),
      sc = $("#scrim");
    if (sh.classList.contains("show")) return;
    if (sc.classList.contains("show")) {
      sc.classList.remove("show");
      logErr("unstick: scrim was left on");
    }
    if (document.documentElement.classList.contains("locked")) {
      lockScroll(false);
      logErr("unstick: scroll lock was left on");
    }
    if (sc.style.opacity || sh.style.transform) {
      sc.style.opacity = "";
      sc.style.transition = "";
      sh.style.transform = "";
      sh.style.transition = "";
    }
  };
  document.addEventListener("pointerdown", unstick, { capture: true });
  document.addEventListener("touchstart", unstick, { capture: true, passive: true });

  function showSheet() {
    FIG_PAUSE = true;
    setTimeout(() => {
      FIG_PAUSE = false;
    }, 430);
    const t = $("#sheet");
    if (!REDUCED && !t.classList.contains("show")) {
      t.classList.remove("pop");
      t.offsetWidth;
      t.classList.add("pop");
      setTimeout(() => t.classList.remove("pop"), 900);
    }
    t.classList.add("show");
    $("#scrim").classList.add("show");
    lockScroll(true);
  }
  (() => {
    const sh = $("#sheet"),
      scrim = $("#scrim");
    let dr = null,
      raf = 0;
    const H = () => sh.getBoundingClientRect().height || 500;
    const apply = () => {
      raf = 0;
      if (!dr) return;
      const y = dr.dy >= 0 ? dr.dy : dr.dy / 4; // light resistance when pulled up
      sh.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
      scrim.style.opacity = String(Math.max(0, 1 - Math.max(0, dr.dy) / H()));
    };
    sh.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length !== 1 || e.target.closest("input,textarea,select")) {
          dr = null;
          return;
        }
        const t = e.touches[0];
        dr = { x0: t.clientX, y0: t.clientY, dy: 0, on: false, top: sh.scrollTop <= 0, s: [] };
      },
      { passive: true },
    );
    sh.addEventListener(
      "touchmove",
      (e) => {
        if (!dr) return;
        const t = e.touches[0],
          dy = t.clientY - dr.y0,
          dx = t.clientX - dr.x0;
        if (!dr.on) {
          if (dr.top && sh.scrollTop <= 0 && dy > 4 && dy > Math.abs(dx)) {
            dr.on = true;
            FIG_PAUSE = true;
            sh.style.transition = "none";
            scrim.style.transition = "none";
            sh.classList.add("dragging");
          } else {
            if (Math.abs(dy) > 6 || Math.abs(dx) > 6) dr = null;
            return;
          }
        }
        e.preventDefault();
        dr.dy = t.clientY - dr.y0;
        const now = performance.now();
        dr.s.push([now, dr.dy]);
        while (dr.s.length > 2 && now - dr.s[0][0] > 90) dr.s.shift();
        if (!raf) raf = requestAnimationFrame(apply);
      },
      { passive: false },
    );
    const end = () => {
      if (!dr || !dr.on) {
        dr = null;
        return;
      }
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      const s = dr.s,
        a = s[0],
        z = s[s.length - 1],
        v = s.length > 1 ? (z[1] - a[1]) / Math.max(8, z[0] - a[0]) : 0; // px per ms
      const dy = Math.max(0, dr.dy),
        h = H();
      dr = null;
      sh.classList.remove("dragging");
      if (dy > Math.min(140, h * 0.3) || (v > 0.45 && dy > 20)) {
        // finish the throw at roughly the finger's speed
        const dur = Math.round(Math.max(160, Math.min(340, (h - dy) / Math.max(0.9, v))));
        sh.style.transition = `transform ${dur}ms cubic-bezier(.2,.75,.35,1)`;
        scrim.style.transition = `opacity ${dur}ms linear`;
        sh.style.transform = `translate3d(0,${h + 30}px,0)`;
        scrim.style.opacity = "0";
        setTimeout(() => {
          closeSheet(true);
          sh.style.transition = "none";
          sh.style.transform = "";
          scrim.style.transition = "";
          scrim.style.opacity = "";
          requestAnimationFrame(() => {
            sh.style.transition = "";
            FIG_PAUSE = false;
          });
        }, dur);
      } else {
        sh.style.transition = "transform .42s cubic-bezier(.3,1.35,.45,1)";
        scrim.style.transition = "opacity .3s ease";
        sh.style.transform = "";
        scrim.style.opacity = "";
        setTimeout(() => {
          sh.style.transition = "";
          scrim.style.transition = "";
          FIG_PAUSE = false;
        }, 430);
      }
    };
    sh.addEventListener("touchend", end);
    sh.addEventListener("touchcancel", end);
    scrim.addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });
  })();
  function closeSheet(thrown) {
    S.guide = false;
    S.pe = null;
    S.bf = null;
    if (S.obWait) setTimeout(obResume, 380);
    if (S.lbStale) {
      S.lbStale = false;
      setTimeout(lbRedraw, 380);
    }
    $("#sheet").classList.remove("show");
    $("#scrim").classList.remove("show");
    lockScroll(false);
    setTimeout(() => {
      if (!$("#sheet").classList.contains("show")) $("#sheet").classList.remove("full");
    }, 450);
  }

  /* ================= events ================= */
  function go(tab, anim = true) {
    const dir = Math.sign(TABS.indexOf(tab) - TABS.indexOf(S.tab));
    S.tab = tab;
    if (location.hash !== "#" + tab) location.hash = tab;
    if (tab === "home") S.weekOff = 0;
    if (tab === "friends") FBS.at = 0; // opening the tab always fetches the latest numbers
    scrollTo(0, 0);
    render(anim, dir);
    scrollTo(0, 0);
    syncStw();
    saveUI(); // new tab opens at the top (measured there too)
  }

  document.querySelector(".tabs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-tab]");
    if (b) {
      if (b.dataset.tab !== S.tab) {
        go(b.dataset.tab);
      } else if (S.tab === "today") {
        goToday();
      }
    }
  });
  window.addEventListener("hashchange", () => {
    const t = location.hash.slice(1);
    if (TABS.includes(t) && t !== S.tab) {
      go(t);
    }
  });
  ["click", "input", "change"].forEach((t) =>
    document.addEventListener(t, () => view.classList.remove("enter", "in-r", "in-l"), true),
  );
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) {
      return;
    }
    const a = b.dataset.act;
    if (a === "sheet") {
      S.guide = false;
      return openSheet();
    }
    if (/^stw(pause|go|reset|start)?$/.test(a)) {
      return stwAct(a);
    }
    if (a === "startwk") {
      stwAct("stwstart");
      if (TABS.includes("today")) {
        S.sel = today();
        S.edit = false;
        go("today");
      }
      return;
    }
    if (a === "news") {
      closeSheet();
      setTimeout(() => openNews(true), 350);
      return;
    }
    if (a === "newsall") {
      return openNews(true);
    }
    if (a === "bootstyle") {
      const sty = BOOTS.find((x) => x[0] === b.dataset.v);
      if (!sty) {
        return;
      }
      if (levelNow().L < sty[2]) {
        return toast(`${sty[1]} unlocks at level ${sty[2]}`);
      }
      setPath("boot", sty[0]);
      saveBootTheme();
      openSheet();
      return;
    }
    if (a === "cosm") {
      const a = b.dataset.k === "frame" ? FRAMES : CFX;
      const n = a.find((o) => o[0] === b.dataset.v);
      if (!n) {
        return;
      }
      if (levelNow().L < n[2]) {
        return toast(`${n[1]} unlocks at level ${n[2]}`);
      }
      setPath(b.dataset.k === "frame" ? "frame" : "cfx", n[0]);
      applyFrame();
      if (b.dataset.k === "cfx") {
        confetti();
      }
      openSheet();
      return;
    }
    if (a === "cfxprev") {
      confetti();
      return;
    }
    if (a === "sharecard") {
      shareCard(b.dataset.d);
      return;
    }
    if (a === "bootprev") {
      closeSheet();
      setTimeout(() => playBoot(bootVars()), 380);
      return;
    }
    if (a === "tour") {
      closeSheet();
      setTimeout(() => tour(0), 350);
      return;
    }
    if (a === "foodguide") {
      return openFoodGuide();
    }
    if (a === "bwq") {
      return openBW();
    }
    if (a === "wutip") {
      b.classList.toggle("open");
      return;
    }
    if (a === "bwstep") {
      const i = $("#bwq");
      const v = num(i.value);
      i.value = kg(Math.round(((v ?? 84) + +b.dataset.v) * 10) / 10);
      return;
    }
    if (a === "bwsave") {
      const v = num($("#bwq").value);
      if (v == null || v < 30 || v > 250) {
        return toast("Type your weight in kg");
      }
      const doc = ensureDay(today());
      doc.bw = Math.round(v * 10) / 10;
      touch("d" + today());
      closeSheet();
      toast(`${kg(doc.bw)} kg saved`);
      if (S.tab === "today") {
        softRender();
      }
      return;
    }
    if (a === "prall") {
      S.prAll = !S.prAll;
      softRenderAnim();
      return;
    }
    if (a === "lvreplay") {
      closeSheet();
      const v = levelNow();
      setTimeout(
        () =>
          lvlFX(
            {
              L: v.L,
              L0: Math.max(1, v.L - 1),
              tierIx: TIERS.filter(([n]) => v.L - 1 >= n).length - 1,
            },
            true,
          ),
        380,
      );
      return;
    }
    if (a === "rate") {
      return setRate(b);
    }
    if (a === "lvl") {
      return openLevel();
    }
    if (a === "bm") {
      const m = b.dataset.m;
      const r = muscleRanks()[m];
      const L = (MUSCLES.find((x) => x[0] === m) || [m, m])[1];
      const cap = $("#bm-cap");
      document.querySelectorAll(".bm-m.sel,.mg-c.sel").forEach((x) => x.classList.remove("sel"));
      document
        .querySelectorAll(`.bm-m[data-m="${m}"],.mg-c[data-m="${m}"]`)
        .forEach((x) => x.classList.add("sel"));
      if (cap && r) {
        cap.innerHTML = `<b>${L}</b> \xB7 level ${r.L} <b style="color:${r.col}">${r.pts ? r.tier : "Untrained"}</b>`;
      }
      return openMuscle(m);
    }
    if (a === "garon") {
      const k = ($("#garkey") || {}).value || "";
      return k.trim().length < 8
        ? toast("Paste the key first")
        : (garSet({
            key: k.trim(),
            tok: "",
            exp: 0,
            last: 0,
            state: "",
          }),
          openSheet(),
          garSync(true).then(() => {
            if ($("#sheet").classList.contains("show") && !S.guide) {
              openSheet();
            }
          }));
    }
    if (a === "garsync") {
      return garSync(true).then(() => {
        if ($("#sheet").classList.contains("show") && !S.guide && $("[data-act=garoff]")) {
          openSheet();
        }
      });
    }
    if (a === "garoff") {
      try {
        localStorage.removeItem("aub.garmin");
      } catch {}
      toast("Disconnected. The key was deleted from this phone.");
      return openSheet();
    }
    if (a === "garrelay") {
      garSet({
        relay: (($("#garrelay") || {}).value || "").trim(),
        tok: "",
        exp: 0,
      });
      openSheet();
      return garSync(true).then(() => openSheet());
    }
    if (a === "garcopy") {
      const txt = "Garmin sleep answer (field names only): " + (garGet().shape || "none");
      try {
        navigator.clipboard.writeText(txt).then(
          () => toast("Copied. Paste it in the chat with Claude."),
          () => toast("Couldn't copy"),
        );
      } catch {
        toast("Couldn't copy");
      }
      return;
    }
    if (a === "xmore") {
      const m = b.closest(".xm");
      const on = !m.classList.contains("open");
      m.classList.toggle("open", on);
      b.setAttribute("aria-expanded", String(on));
      return;
    }
    if (a === "czpick") {
      return CZ_pick(b);
    }
    if (a === "czall") {
      return CZ_all(b);
    }
    if (a === "feelset") {
      return feelSetAct(b);
    }
    if (a === "feelday") {
      return feelDayAct(b);
    }
    if (a === "feelend") {
      return feelEndAct(b);
    }
    if (/^easy(go|no|end)$/.test(a)) {
      return easyAct(a, b);
    }
    if (a === "focus") {
      return fxToggle();
    }
    if (/^fx/.test(a)) {
      return fxAct(a, b);
    }
    if (a === "czhide") {
      return CZ_hide();
    }
    if (a === "dropset") {
      return toggleDrop(b.dataset.v);
    }
    if (a === "sstog") {
      return ssSetX(b.dataset.v, b.dataset.m === "on");
    }
    if (a === "xset" || a === "xsetdel") {
      const k = b.dataset.v;
      const d = S.sel;
      const doc = ensureDay(d);
      doc.xs = {
        ...(doc.xs || {}),
      };
      if (a === "xset") {
        doc.xs[k] = (doc.xs[k] || 0) + 1;
        if (doc.done) {
          reopenDay(doc, d);
        }
      } else {
        const it = plan(d).find((x) => x.k === k);
        const n = setsFor(d, it.ex, k);
        const arr = doc.ex && doc.ex[k];
        const lx = arr && arr[n - 1];
        if (lx && lx.ok) {
          return toast("Untick the extra set first");
        }
        if (arr && arr.length >= n) {
          arr.length = n - 1;
        }
        doc.xs[k] = Math.max(0, (doc.xs[k] || 0) - 1);
        if (!doc.xs[k]) {
          delete doc.xs[k];
        }
      }
      touch("d" + d);
      S.open.delete(k);
      if (!replaceCard(k)) {
        flipList();
      }
      refreshToday();
      if (a === "xsetdel") {
        const c = counts(d);
        if (c.tot && c.ok === c.tot && !doc.done) {
          doc.done = true;
          touch("d" + d);
          celebrate();
          refreshToday();
        }
      }
      return;
    }
    if (a === "pain") {
      S.painEdit = b.dataset.v;
      if (!replaceCard(b.dataset.v)) {
        flipList();
      }
      return;
    }
    if (a === "paincancel") {
      const k = S.painEdit;
      S.painEdit = null;
      if (!replaceCard(k)) {
        flipList();
      }
      return;
    }
    if (a === "painset") {
      const d = S.sel;
      const doc = ensureDay(d);
      const k = b.dataset.v;
      doc.pain = {
        ...(doc.pain || {}),
        [k]: b.dataset.a,
      };
      S.painEdit = null;
      touch("d" + d);
      if (!replaceCard(k)) {
        flipList();
      }
      toast("Flagged. You'll see a reminder here next time.");
      return;
    }
    if (a === "painclear") {
      const d = S.sel;
      const doc = ensureDay(d);
      const k = b.dataset.v;
      if (doc.pain) {
        const pz = {
          ...doc.pain,
        };
        delete pz[k];
        doc.pain = pz;
      }
      touch("d" + d);
      if (!replaceCard(k)) {
        flipList();
      }
      return;
    }
    if (a === "wind") {
      const t = today();
      const doc = ensureDay(t);
      const w = {
        ...(doc.wind || {}),
      };
      const k = b.dataset.v;
      if (w[k]) {
        delete w[k];
      } else {
        w[k] = true;
      }
      doc.wind = w;
      touch("d" + t);
      b.classList.toggle("on", !!w[k]);
      b.setAttribute("aria-pressed", String(!!w[k]));
      if (w[k]) {
        SND.tick();
      }
      const n = $("#windn");
      if (n) {
        n.textContent = `${WIND.filter(([x]) => w[x]).length}/${WIND.length}`;
      }
      return;
    }
    if (a === "gotab") {
      const v = b.dataset.v;
      return TABS.includes(v)
        ? (v === "today" && ((S.sel = today()), (S.edit = false)),
          v === "sleep" && (S.night = today()),
          go(v))
        : void 0;
    }
    if (a === "tabmv") {
      const o = tabOrder();
      const i = o.indexOf(b.dataset.v);
      const j = i + +b.dataset.dir;
      return i < 0 || j < 0 || j >= o.length
        ? void 0
        : (([o[i], o[j]] = [o[j], o[i]]), setPath("ui.tabs", o), openSheet());
    }
    if (a === "tabhide") {
      const h = new Set(tabHidden());
      const t = b.dataset.v;
      if (h.has(t)) {
        h.delete(t);
      } else {
        if (tabOrder().filter((x) => !h.has(x)).length <= 1) {
          return toast("Keep at least one tab");
        }
        h.add(t);
      }
      setPath("ui.hide", [...h]);
      return openSheet();
    }
    if (a === "guide") {
      S.setY = null;
      S.guideFrom = $("#sheet").scrollTop;
      S.guide = true;
      return openSheet();
    }
    if (a === "guideback") {
      S.guide = false;
      S.setY = S.guideFrom || 0;
      return openSheet();
    }
    if (a === "close") {
      return closeSheet();
    }
    if (a === "tlnote") {
      S.noteOpen = !S.noteOpen;
      const a = $("#quest");
      if (a) {
        a.outerHTML = tlNote(S.sel);
      }
      return;
    }
    if (a === "t15") {
      if (T && !T.over) {
        T.end += 15e3;
        T.total += 15;
      }
      return;
    }
    if (a === "tskip") {
      endTimer();
      return;
    }
    if (a === "day") {
      if (b.dataset.d !== S.sel) {
        S.sel = b.dataset.d;
        S.edit = false;
        S.open.clear();
        render(true, 0);
      }
      return;
    }
    if (a === "open") {
      S.sel = b.dataset.d;
      S.edit = false;
      go("today");
      return;
    }
    if (a === "wk") {
      const dir = +b.dataset.v;
      S.weekOff = dir === 0 ? 0 : S.weekOff + dir;
      const box = $("#weeksec");
      if (!box) {
        return render(false);
      }
      box.innerHTML = weekSection();
      if (!REDUCED && box.animate) {
        box.animate(
          [
            {
              opacity: 0.3,
              transform: `translateX(${dir >= 0 ? 14 : -14}px)`,
            },
            {
              opacity: 1,
              transform: "none",
            },
          ],
          {
            duration: 240,
            easing: "cubic-bezier(.2,.8,.2,1)",
          },
        );
      }
      box.querySelectorAll("[data-count]").forEach((e) => (e.textContent = e.dataset.count));
      return;
    }
    if (a === "metric") {
      S.metric = b.dataset.v;
      softRenderAnim();
      return;
    }
    if (a === "pfold") {
      return togglePFold(b);
    }
    if (a === "yropen") {
      return openYear(b.dataset.v);
    }
    if (a === "yrhide") {
      yrSeen(b.dataset.v);
      toast("It stays in Progress");
      return softRender();
    }
    if (a === "ptile") {
      return togglePdet(b.dataset.v);
    }
    if (a === "trinfo") {
      return trophyInfo(b.dataset.v);
    }
    if (a === "pick") {
      S.exSel = b.dataset.v;
      S.pdet = "lift";
      lsSet("aub.pdet", "lift");
      softRenderAnim();
      view.querySelector("#exsel").scrollIntoView({
        behavior: REDUCED ? "auto" : "smooth",
        block: "center",
      });
      return;
    }
    if (a === "gotoday") {
      return goToday();
    }
    if (a === "demo") {
      return openDemo(b.dataset.w, +b.dataset.v);
    }
    if ((a === "swpg" || a === "swpmore" || a === "swppick") && SWP_act(a, b)) {
      return;
    }
    if (a === "swapui") {
      const d = S.sel;
      const i = +b.dataset.v;
      S.swpSt = null;
      S.swapEdit = d + ":" + i;
      if (!replaceCard(slotEx(d, i).id + "@" + i)) {
        flipList();
      }
      revealBelow(".swap-ed");
      return;
    }
    if (a === "swapcancel") {
      const d = S.sel;
      const i = S.swapEdit ? +S.swapEdit.split(":")[1] : null;
      S.swapEdit = null;
      S.swpSt = null;
      if (!(i != null && replaceCard(slotEx(d, i).id + "@" + i))) {
        flipList();
      }
      return;
    }
    if (a === "swapdemo") {
      const d = S.sel;
      if (!S.swapEdit) {
        return;
      }
      const i = +S.swapEdit.split(":")[1];
      const base = wkOf(d).ex[i];
      return openDemo(wkKey(d), i, SWP_ex(base, b.dataset.v || base.id));
    }
    if (a === "swapset") {
      SWP_set(b);
      return;
    }
    if (a === "note") {
      S.noteEdit = b.dataset.v;
      flipList();
      setTimeout(() => {
        const el = $("#note-" + b.dataset.v);
        if (el) {
          el.focus();
        }
      }, 60);
      return;
    }
    if (a === "notedone") {
      S.noteEdit = null;
      flipList();
      return;
    }
    if (a === "tileopen" || a === "tilelog") {
      const k = b.dataset.v;
      const d = S.sel;
      const it = plan(d).find((x) => x.k === k);
      if (!it) {
        return;
      }
      const n = setsFor(d, it.ex, k);
      if (
        ((dayDoc(d) && dayDoc(d).ex && dayDoc(d).ex[k]) || []).slice(0, n).filter((x) => x && x.ok).length ===
        n
      ) {
        S.open.add(k);
      }
      S.tile = tileKey(d, k);
      flipList();
      const card = () => view.querySelector(`.tl-open[data-tile="${k}"]`);
      if (a === "tilelog") {
        const c = card();
        const btn = c && c.querySelector(".set:not(.ok) .chk");
        const row = btn && btn.closest(".set");
        const wi = row && row.querySelector('[data-f="w"]');
        const ri = row && row.querySelector('[data-f="r"]');
        const miss =
          wi && !wi.value && num(wi.placeholder) == null
            ? wi
            : ri && !ri.value && !/^\d+$/.test(ri.placeholder)
              ? ri
              : null;
        if (miss) {
          setTimeout(() => miss.focus(), 60);
        } else if (btn) {
          toggleSet(btn);
        }
      }
      requestAnimationFrame(() => {
        const c = card();
        if (c) {
          const y = c.getBoundingClientRect().top + scrollY - 92;
          if (Math.abs(y - scrollY) > 40) {
            scrollTo({
              top: y,
              behavior: REDUCED ? "auto" : "smooth",
            });
          }
        }
      });
      return;
    }
    if (a === "tileclose") {
      S.open.delete(b.dataset.v);
      S.tile = null;
      flipList();
      return;
    }
    if (a === "dayopts") {
      return openDayOpts();
    }
    if (a === "tlopen") {
      const a = b.dataset.v;
      S.open.add(a);
      flipList();
      requestAnimationFrame(() => {
        const n = view.querySelector(`.tln[data-k="${a}"]`);
        if (n) {
          const o = n.getBoundingClientRect().top + scrollY - 92;
          if (Math.abs(o - scrollY) > 40) {
            scrollTo({
              top: o,
              behavior: REDUCED ? "auto" : "smooth",
            });
          }
        }
      });
      return;
    }
    if (a === "tlclose") {
      S.open.delete(b.dataset.v);
      flipList();
      return;
    }
    if (a === "expand") {
      S.open.add(b.dataset.v);
      if (!replaceCard(b.dataset.v)) {
        flipList();
      }
      return;
    }
    if (a === "fold") {
      S.open.delete(b.dataset.v);
      if (!replaceCard(b.dataset.v)) {
        flipList();
      }
      return;
    }
    if (a === "retry") {
      render(true);
      return;
    }
    if (a === "copyerr") {
      const t = JSON.stringify(errLog(), null, 1);
      try {
        navigator.clipboard.writeText(t).then(
          () => toast("Error log copied"),
          () => toast("Copy isn't allowed here"),
        );
      } catch {
        toast("Copy isn't allowed here");
      }
      return;
    }
    if (a === "undo") {
      if (UNDO) {
        UNDO();
        UNDO = null;
      }
      $("#toast").classList.remove("show");
      return;
    }
    if (a === "set") {
      const k = b.dataset.k;
      const cur = getPath(k);
      const v =
        b.dataset.v === void 0 ? !cur : /^-?\d+(\.\d+)?$/.test(b.dataset.v) ? +b.dataset.v : b.dataset.v;
      setPath(k, v);
      if (k === "snd.tone") {
        SND.timer(true);
      }
      openSheet();
      const y = scrollY;
      render(false);
      scrollTo(0, y);
      return;
    }
    if (a === "importopen") {
      S.importing = true;
      openSheet();
      setTimeout(() => {
        const t = $("#importtxt");
        if (t) {
          t.focus();
        }
      }, 80);
      return;
    }
    if (a === "importcancel") {
      S.importing = false;
      openSheet();
      return;
    }
    if (a === "importgo") {
      let data;
      try {
        data = JSON.parse(($("#importtxt").value || "").trim());
      } catch {
        toast("That text isn't a backup from this app");
        return;
      }
      const keys =
        data && typeof data == "object" && !Array.isArray(data)
          ? Object.keys(data).filter(
              (k) => k === "settings" || k === "notes" || /^d\d{4}-\d{2}-\d{2}$/.test(k),
            )
          : [];
      if (!keys.length) {
        toast("No workouts found in that text");
        return;
      }
      const inc = {};
      for (const k of keys) {
        const c = cleanDoc(k, data[k]);
        if (c) {
          inc[k] = c;
        }
      }
      const cnt = addCount(S.docs, inc);
      idbSnap("import");
      for (const k in inc) {
        if (k === "settings" && S.docs.settings) {
          continue;
        }
        const m = addMerge(k, S.docs[k], inc[k]);
        if (stableStr(m) !== stableStr(S.docs[k])) {
          S.docs[k] = m;
          touch(k);
        }
      }
      S.importing = false;
      applySettings();
      openSheet();
      render(false);
      toast(
        cnt.total
          ? `Added back: ${addWords(cnt)}. Nothing you had was changed.`
          : "Nothing new in that backup: you already have all of it",
      );
      return;
    }
    if (a === "pnset") {
      PN_toggle();
      return;
    }
    if (a === "pnurl") {
      PN_saveUrl();
      return;
    }
    if (a === "pntest") {
      PN_test();
      return;
    }
    if (a === "testsnd") {
      SND.unlock();
      SND.timer(true);
      return;
    }
    if (a === "backup") {
      const txt = JSON.stringify(S.docs);
      const done = () => toast("Backup copied. Paste it into Notes to keep it.");
      try {
        navigator.clipboard.writeText(txt).then(done, () => toast("Copy isn't allowed here"));
      } catch {
        toast("Copy isn't allowed here");
      }
      return;
    }
    if (a === "resetset") {
      const keep = S.docs.settings || {};
      S.docs.settings = {
        start: keep.start,
        wake: keep.wake,
        expressWeeks: keep.expressWeeks,
        swaps: keep.swaps,
        picks: keep.picks,
        trav: keep.trav,
        inj: keep.inj,
        easy: keep.easy,
        plFix: keep.plFix,
        progs: keep.progs,
        body: keep.body,
      };
      touch("settings");
      applySettings();
      openSheet();
      render(false);
      toast("Settings reset");
      return;
    }
    if (a === "motion") {
      S.docs.settings = {
        ...(S.docs.settings || {}),
        motion: b.dataset.v,
      };
      touch("settings");
      applyMotion();
      if ($("#sheet").classList.contains("show") && $("#sheet [data-act=motion]") && !view.contains(b)) {
        openSheet();
      }
      const y = scrollY;
      render(!REDUCED);
      scrollTo(0, y);
      toast(REDUCED ? "Animations off" : "Animations on");
      return;
    }
    if (a === "dpause") {
      const f = $("#sheet svg.fig");
      if (f) {
        f._paused = !f._paused;
        b.textContent = f._paused ? "Play" : "Pause";
      }
      return;
    }
    if (a === "dslow") {
      const f = $("#sheet svg.fig");
      if (f) {
        f._speed = f._speed === 0.4 ? 1 : 0.4;
        b.setAttribute("aria-pressed", f._speed === 0.4);
      }
      return;
    }
    if (["mode", "expweek", "travel"].includes(a) && $("#sheet.show .dayopts")) {
      setTimeout(openDayOpts, 0);
    }
    if (a === "edit" && $("#sheet.show .dayopts")) {
      closeSheet();
    }
    if (a === "mode") {
      return setDayMode(b.dataset.v);
    }
    if (a === "expweek") {
      return toggleExpWeek();
    }
    if (a === "edit") {
      S.edit = !S.edit;
      const lb = view.querySelector('.tbar [data-act="edit"]');
      if (lb) {
        lb.textContent = S.edit ? "Done" : "Reorder";
      }
      flipList();
      return;
    }
    if (a === "up" || a === "down") {
      return moveEx(+b.dataset.v, a === "up" ? -1 : 1);
    }
    if (a === "later") {
      return doLater(+b.dataset.v);
    }
    if (a === "skip" || a === "unskip") {
      return setSkip(+b.dataset.v, a === "skip");
    }
    if (a === "account" || /^fb/.test(a)) {
      return fbAct(a, b);
    }
    if (a === "friends" || /^lb/.test(a)) {
      return lbAct(a, b);
    }
    if (a === "progedit" || /^pe/.test(a)) {
      return peAct(a, b);
    }
    if (a === "bodyedit" || a === "bfback" || a === "bfsave") {
      return bfAct(a, b);
    }
    if (a === "datasafe" || /^ds/.test(a) || /^bk(now|rules|retry)$/.test(a)) {
      return dsAct(a, b);
    }
    if (a === "keepslot") {
      const d = S.sel;
      const doc = ensureDay(d);
      const s = new Set(doc.keep || []);
      s.add(+b.dataset.v);
      doc.keep = [...s];
      touch("d" + d);
      flipList();
      refreshToday();
      return;
    }
    if (a === "travel") {
      return toggleTravel(b.dataset.v === "set");
    }
    if (/^sick/.test(a)) {
      return sickAct(a, b);
    }
    if (a === "injopen") {
      const c = injCur();
      S.injDraft = {
        area: b.dataset.a || (c ? c.area : null),
        days: c && c.to >= today() ? Math.min(14, Math.max(3, diffD(today(), c.to) + 1)) : 7,
      };
      return openInjury();
    }
    if (a === "injarea") {
      (
        S.injDraft ||
        (S.injDraft = {
          days: 7,
        })
      ).area = b.dataset.v;
      return openInjury(true);
    }
    if (a === "injdur") {
      (
        S.injDraft ||
        (S.injDraft = {
          area: null,
        })
      ).days = +b.dataset.v;
      return openInjury(true);
    }
    if (a === "injstart") {
      return injStart();
    }
    if (a === "injend") {
      return injEnd();
    }
    if (a === "injext") {
      return injExt();
    }
    if (a === "plfix" || a === "plsnooze") {
      const d = S.sel;
      const F = {
        ...plFix(),
      };
      if (a === "plsnooze") {
        const id = b.dataset.v;
        const pv = F[id];
        F[id] = {
          d,
          kind: "snooze",
          tried: (pv && pv.tried) || [],
        };
        setPath("plFix", F);
        flipList();
        return toast("OK. It checks again after a few more sessions");
      }
      const k = b.dataset.v;
      const i = +k.split("@")[1];
      const ex = slotEx(d, i);
      const pl = plateauOf(ex, d);
      if (!pl) {
        return;
      }
      const pv = F[ex.id];
      const tried = [...((pv && pv.tried) || []).filter((x) => x !== pl.fix), pl.fix];
      const doc = ensureDay(d);
      if (pl.fix === "reset") {
        const W = plReset(ex, pl.last.top.w);
        doc.plw = {
          ...(doc.plw || {}),
          [k]: W,
        };
        F[ex.id] = {
          d,
          kind: "reset",
          tried,
        };
        toast(`Reset day: ${kg(W)} kg on every set`);
      } else {
        if (pl.fix === "reps") {
          F[ex.id] = {
            d,
            kind: "reps",
            until: addD(d, 20),
            r: lowRange(ex.r),
            tried,
          };
          toast(`${lowRange(ex.r)} reps for the next 3 weeks`);
        } else {
          F[ex.id] = {
            d,
            kind: "swap",
            until: addD(d, 27),
            tried,
          };
          doc.swap = {
            ...(doc.swap || {}),
            [i]: true,
          };
          toast(`${pl.sw.n.split(" (")[0]} for 4 weeks, then back`);
        }
      }
      setPath("plFix", F);
      touch("d" + d);
      flipList();
      refreshToday();
      return;
    }
    if (a === "resetorder") {
      const doc = ensureDay(S.sel);
      delete doc.order;
      touch("d" + S.sel);
      flipList();
      return;
    }
    if (a === "wu") {
      SND.unlock();
      const d = S.sel;
      const doc = ensureDay(d);
      doc.wu = doc.wu || {};
      const k = b.dataset.v;
      const on = !doc.wu[k];
      if (on) {
        doc.wu[k] = true;
      } else {
        delete doc.wu[k];
      }
      const row = b.closest(".wu-row");
      if (row) {
        row.classList.toggle("ok", on);
        b.setAttribute("aria-pressed", on);
      }
      if (on) {
        burst(b);
        SND.tick();
        if (row) {
          row.classList.add("just");
          setTimeout(() => row.classList.remove("just"), 700);
        }
        liveTick(doc, d);
        startTimer(60, "after warm-up", TYPES[wkOf(d).type], {
          id: k.split("@")[0],
          d,
          wu: true,
        });
      }
      touch("d" + d);
      if (focusOn()) {
        fxDraw();
      } else if (!row && tilesOn()) {
        flipList();
      }
      return;
    }
    if (a === "chk") {
      const r0 = b.closest(".set");
      if (HT && !HT.cd && r0 && r0.dataset.ex === HT.k && +r0.dataset.i === HT.j) {
        const k = HT.k;
        const j = HT.j;
        hStop(true);
        const st = (((dayDoc(S.sel) || {}).ex || {})[k] || [])[j];
        if (st && st.ok) {
          return;
        }
        const nb = view.querySelector(`.ex[data-card="${k}"] .set[data-i="${j}"] .chk`);
        return nb ? toggleSet(nb) : void 0;
      }
      return toggleSet(b);
    }
    if (/^h(start|stop|ed|again|edone)$/.test(a)) {
      return hAct(a, b);
    }
    if (a === "fin") {
      return toggleFinish();
    }
    if (a === "meal" || a === "habit") {
      return toggleFood(a, b);
    }
    if (/^f(add|again|edit|done|size|tag|del)$/.test(a)) {
      return foodAct(a, b);
    }
    if (a === "night") {
      S.night = b.dataset.v;
      render(false);
      return;
    }
    if (a === "q") {
      const doc = ensureDay(S.night);
      doc.sleep = {
        ...(doc.sleep || {
          bed: ($("#bed") || {}).value || "22:00",
          wake: ($("#wake") || {}).value || "05:30",
        }),
        q: +b.dataset.v,
      };
      touch("d" + S.night);
      render(false);
      return;
    }
    if (a === "slx") {
      S.slX = S.slX === b.dataset.v ? null : b.dataset.v;
      const t = $("#sl-sum");
      const tpl = document.createElement("template");
      tpl.innerHTML = vSleep();
      const nw = tpl.content.getElementById("sl-sum");
      if (t && nw) {
        t.replaceWith(nw);
      }
      return;
    }
    if (a === "sledit") {
      S.sleepEdit = S.night;
      const t = $("#sl-times");
      const tpl = document.createElement("template");
      tpl.innerHTML = vSleep();
      const nw = tpl.content.getElementById("sl-times");
      if (t && nw) {
        t.replaceWith(nw);
      }
      return;
    }
    if (a === "sldone") {
      S.sleepEdit = null;
      const t = $("#sl-times");
      const tpl = document.createElement("template");
      tpl.innerHTML = vSleep();
      const nw = tpl.content.getElementById("sl-times");
      if (t && nw) {
        t.replaceWith(nw);
      }
      return;
    }
    if (a === "logsleep") {
      const doc = ensureDay(S.night);
      doc.sleep = {
        src: "me",
        bed: $("#bed").value || bedPlus15("05:30"),
        wake: $("#wake").value || "05:30",
        ...(doc.sleep && doc.sleep.q
          ? {
              q: doc.sleep.q,
            }
          : {}),
      };
      touch("d" + S.night);
      toast("Night saved");
      render(false);
      return;
    }
  });
  function softRenderAnim() {
    const y = scrollY;
    render(false);
    scrollTo(0, y);
    if (!REDUCED)
      view.querySelectorAll(".chart .ln").forEach((l) => {
        l.style.animation = "draw 1s cubic-bezier(.4,.1,.2,1) both";
      });
  }

  function toggleSet(btn) {
    unlockAudio();
    const row = btn.closest(".set,.fxs");
    const k = row.dataset.ex;
    const i = +row.dataset.i;
    const d = S.sel;
    const wk = wkOf(d);
    const ex = slotEx(d, +k.split("@")[1]);
    const doc = ensureDay(d);
    const arr = doc.ex[k] || (doc.ex[k] = []);
    for (; arr.length <= i;) arr.push(null);
    const st = arr[i] || (arr[i] = {});
    if (st.ok) {
      st.ok = false;
      for (const f of ["dk", "h", "ha", "tg", "df", "pf"]) {
        delete st[f];
      }
      S.lastTick = null;
      if (st.pr) {
        st.pr = false;
        row.classList.remove("pr");
        row.querySelector(".sn").textContent = i + 1;
      }
      row.classList.remove("ok");
      if (row.nextElementSibling && row.nextElementSibling.classList.contains("cz-ef")) {
        row.nextElementSibling.remove();
      }
      feelFresh(d);
      btn.setAttribute("aria-pressed", "false");
    } else {
      if (!ex.chk && !holdOf(ex)) {
        const it = plan(d).find((x) => x.k === k);
        const g = it && setGoal(d, it, i);
        if (focusOn() && g && !ex.bw && st.w == null && num(g.w) == null && S.askW !== k) {
          S.askW = k; // asks once per exercise, a second tap logs it without a weight
          toast("Type your weight first, the coach needs it for the next sets");
          row.querySelector('[data-f="w"]').focus();
          return;
        }
        if (g) {
          const pw = row.querySelector('[data-f="w"]').placeholder;
          const pr = row.querySelector('[data-f="r"]').placeholder;
          st.tg = [num(pw), /^\d+$/.test(pr) && /^\d+$/.test(g.r) ? +pr : null, g.pw];
          const P = d === today() ? CZ_plan(d, it) : null;
          if (P && P.df && !arr.some((x) => x && x !== st && x.ok)) {
            st.df = Math.round(P.df * 1000) / 1000;
          }
          const pf = CZ_pre(d, k);
          if (!arr.some((x) => x && x !== st && x.ok) && pf != null) {
            st.pf = P && P.pf != null ? P.pf : pf;
          }
        }
      }
      if (!ex.chk) {
        const wi = row.querySelector('[data-f="w"]');
        const ri = row.querySelector('[data-f="r"]');
        if (st.w == null && num(wi.placeholder) != null) {
          st.w = num(wi.placeholder);
          wi.value = kg(st.w);
        }
        if (st.r == null && /^\d+$/.test(ri.placeholder)) {
          st.r = num(ri.placeholder);
          ri.value = st.r;
        }
        snapDrop(doc, d, ex, k);
        const dwi = row.querySelector('[data-f="dw"]');
        const dri = row.querySelector('[data-f="dr"]');
        if (dwi && dropOn(d, ex, k)) {
          st.dk = 1;
          if (st.dw == null && num(dwi.placeholder) != null) {
            st.dw = num(dwi.placeholder);
            dwi.value = kg(st.dw);
          }
          if (st.dr == null && /^\d+$/.test(dri.placeholder)) {
            st.dr = num(dri.placeholder);
            dri.value = st.dr;
          }
        }
      }
      const fe = feelNow(d, k); // carried over until you say otherwise
      st.ok = true;
      if (fe) {
        st.h = fe;
        st.ha = 1;
      }
      S.lastTick = { d, k, i, at: Date.now() };
      row.classList.add("ok", "just");
      btn.setAttribute("aria-pressed", "true");
      liveTick(doc, d);
      dataChanged();
      feelRowDom(row, d, k, i);
      if (!ex.chk && (st.w != null || st.r != null)) {
        const sc = score(ex, st.w, st.r);
        const prev = bestBefore(ex, d);
        const todayBest = Math.max(
          0,
          ...arr.filter((x, j) => x && x.ok && j !== i && x.pr).map((x) => score(ex, x.w, x.r)),
        );
        if (prev > 0 && sc > prev + 0.01 && sc > todayBest) {
          st.pr = true;
          row.classList.add("pr");
          row.querySelector(".sn").textContent = "PR";
          setTimeout(() => {
            SND.pr();
            toast(
              `New record: ${ex.bw ? `${st.r} reps${st.w ? " +" + kg(st.w) + " kg" : ""}` : `${kg(st.w)} kg \xD7 ${st.r}`}`,
            );
          }, 350);
          if (!focusOn()) {
            funRecord(row);
          }
          trackBoom(
            row.closest(".ex"),
            `Record \xB7 ${ex.n.split(" (")[0]} \xB7 ${ex.bw ? `${st.r} reps` : `${kg(st.w)} \xD7 ${st.r}`}`,
            TYPES[wk.type],
          );
        }
      }
      burst(btn);
      SND.tick();
      setTimeout(() => row.classList.remove("just"), 800);
      xpFly(btn, st.pr ? 5 : 1);
      const n = setsFor(d, ex, k);
      const lastSet = arr.slice(0, n).filter((s) => s && s.ok).length === n;
      const c = counts(d);
      if (!st.pr && !focusOn()) {
        if (lastSet && c.ok < c.tot) {
          funStamp(row, TYPES[wk.type]);
        } else if (c.ok < c.tot) {
          funTick(btn, c, TYPES[wk.type]);
        }
      }
      if (c.ok < c.tot && d === wkDay() && !doc.done) {
        const mate = ex.ss ? plan(d).find((x) => x.i === ex.ss - 1 && !x.skip) : null;
        const myOk = arr.slice(0, n).filter((s) => s && s.ok).length;
        const mN = mate ? setsFor(d, mate.ex, mate.k) : 0;
        const mOk = mate ? (doc.ex[mate.k] || []).slice(0, mN).filter((s) => s && s.ok).length : 0;
        if (mate && ssOnX(ex, mate.ex) && mOk < mN && mOk < myOk) {
          startTimer(15, "Superset \xB7 now " + mate.ex.n.split(" (")[0].toLowerCase(), TYPES[wk.type], {
            id: mate.ex.id,
            d,
            next: true,
            fixed: true,
            s: [k, i],
          });
        } else {
          const nx = lastSet ? nextOpen(d, k) : null;
          startTimer(ex.rest, lastSet ? "next exercise" : ex.n, TYPES[wk.type], {
            id: nx ? nx.ex.id : ex.id,
            d,
            next: !!nx,
            s: [k, i],
          });
        }
      } else if (T && T.over) {
        endTimer();
      }
      if (lastSet && c.ok < c.tot && SET().ui.scroll) {
        const cards = [...view.querySelectorAll(".ex[data-card]:not(.skipped)")];
        const me = cards.indexOf(row.closest(".ex"));
        const next =
          cards.slice(me + 1).find((el) => !el.classList.contains("all")) ||
          cards.find((el) => !el.classList.contains("all") && el !== row.closest(".ex"));
        if (next) {
          const nk = next.dataset.card;
          clearTimeout(window.__scrollT);
          window.__scrollT = setTimeout(() => {
            const el = view.querySelector(`[data-card="${nk}"]`);
            if (el) {
              const y = el.getBoundingClientRect().top + scrollY - 92;
              scrollTo({
                top: y,
                behavior: REDUCED ? "auto" : "smooth",
              });
            }
          }, 1150);
        }
      }
    }
    touch("d" + d);
    const c = counts(d);
    if (c.ok === c.tot && !doc.done) {
      doc.done = true;
      touch("d" + d);
      celebrate();
    }
    CZ_sync(d, k);
    if (focusOn()) {
      S.fxR = st.ok && !T && !doc.done ? Date.now() : null;
      S.fxTap = false;
      if (S.fxK && okSetsOf(doc, S.fxK).length) {
        S.fxK = okSetsOf(doc, S.fxK).length < setsFor(d, slotEx(d, +S.fxK.split("@")[1]), S.fxK) ? S.fxK : null;
      }
    }
    refreshToday();
  }

  function ssKeyX(t, e) {
    return [t.id, e.id].sort().join("+");
  }

  function ssOnX(t, e) {
    return !((S.docs.settings || {}).ssoff || {})[ssKeyX(t, e)];
  }

  function ssSetX(t, e) {
    const s = {
      ...((S.docs.settings || {}).ssoff || {}),
    };
    if (!s[t] === e) {
      return;
    }
    if (e) {
      delete s[t];
    } else {
      s[t] = true;
    }
    setPath("ssoff", s);
    toast(
      e
        ? "Superset: 15 s switch to the partner, then the full rest"
        : "Normal sets: full rest after each set. Kept for next time",
    );
    const a = scrollY;
    render(false);
    scrollTo(0, a);
  }
  // Dropsets on or off for one exercise: kept for the next sessions too
  function toggleDrop(k) {
    const d = S.sel,
      ex = slotEx(d, +k.split("@")[1]);
    if (!dropOK(ex)) return;
    const on = !dropOn(d, ex, k),
      dr = { ...((S.docs.settings || {}).drops || {}) };
    if (on) dr[ex.id] = true;
    else delete dr[ex.id];
    setPath("drops", dr);
    const doc = ensureDay(d);
    doc.drop = { ...(doc.drop || {}), [k]: on };
    touch("d" + d);
    const nm = ex.n.split(" (")[0];
    toast(on ? `Dropsets on for ${nm}. Kept for next time` : `Dropsets off for ${nm}`);
    const y = scrollY;
    render(false);
    scrollTo(0, y);
  }
  /* ---- reorder / skip / express ---- */
  const foldT = {};
  function scheduleFold(k) {
    clearTimeout(foldT[k]);
    foldT[k] = setTimeout(() => {
      delete foldT[k];
      foldCard(k);
    }, 850);
  }
  // scroll just enough that a panel that opened low on the screen sits above the rest timer and the tab bar
  function revealBelow(sel) {
    requestAnimationFrame(() => {
      const el = $(sel);
      if (!el) return;
      let lim = innerHeight - 12;
      for (const b of document.querySelectorAll(".tabs, #timer.show")) {
        const r = b.getBoundingClientRect();
        if (r.height && r.top < innerHeight && r.bottom > 0) lim = Math.min(lim, r.top - 12);
      }
      const r = el.getBoundingClientRect(),
        dy = r.bottom - lim;
      if (dy > 0)
        scrollBy({ top: Math.min(dy, Math.max(0, r.top - 80)), behavior: REDUCED ? "auto" : "smooth" });
    });
  }

  function replaceCard(k) {
    const d = S.sel;
    const list = $("#exlist");
    const card = list && list.querySelector(`.ex[data-card="${k}"]`);
    if (!card || S.edit) {
      return false;
    }
    const p = plan(d);
    const it = p.find((x) => x.k === k);
    if (!it) {
      return false;
    }
    const sibs = [];
    for (let e = card.nextElementSibling; e; e = e.nextElementSibling) sibs.push(e);
    const before = sibs.map((e) => e.getBoundingClientRect().top);
    const tmp = document.createElement("div");
    tmp.innerHTML = exCard(d, wkOf(d), it, p.indexOf(it), dayDoc(d), p, false);
    const nc = tmp.firstElementChild;
    if (notTiles() && nc.classList.contains("fold")) {
      return false;
    }
    nc.querySelectorAll(".note-pill").forEach((x) => {
      x.querySelector("span").textContent = notes()[x.dataset.v] || "";
    });
    card.replaceWith(nc);
    updateCurrent();
    if (REDUCED || !nc.animate) {
      return true;
    }
    const after = sibs.map((e) => e.getBoundingClientRect().top);
    nc.animate(
      [
        {
          opacity: 0.5,
          transform: "scale(.985)",
        },
        {
          opacity: 1,
          transform: "none",
        },
      ],
      {
        duration: 280,
        easing: "ease-out",
      },
    );
    sibs.forEach((e, i) => {
      const dy = before[i] - after[i];
      if (Math.abs(dy) > 1) {
        e.animate(
          [
            {
              transform: `translateY(${dy}px)`,
            },
            {
              transform: "none",
            },
          ],
          {
            duration: 400,
            easing: "cubic-bezier(.3,1.15,.4,1)",
          },
        );
      }
    });
    return true;
  }

  function foldCard(k) {
    if (notTiles()) {
      if (S.open.has(k) || S.edit) {
        return;
      }
      flipList();
      const p = view.querySelector(`.tln[data-k="${k}"] .tln-d`);
      if (p && !REDUCED && p.animate) {
        p.animate(
          trackOn()
            ? [
                {
                  transform: "skewX(-14deg) translateX(-26px) scaleX(.3)",
                  opacity: 0,
                },
                {
                  transform: "skewX(-14deg) scaleX(1.35)",
                  opacity: 1,
                  offset: 0.5,
                },
                {
                  transform: "skewX(-14deg)",
                },
              ]
            : [
                {
                  transform: "scale(.3) rotate(-90deg)",
                },
                {
                  transform: "scale(1.4) rotate(8deg)",
                  offset: 0.55,
                },
                {
                  transform: "none",
                },
              ],
          {
            duration: trackOn() ? 480 : 650,
            easing: "cubic-bezier(.3,1.4,.5,1)",
          },
        );
      }
      const h = view.querySelector(".tln.now");
      if (h && !REDUCED && h.animate) {
        h.animate(
          [
            {
              opacity: 0,
              transform: "translateY(16px) scale(.97)",
            },
            {
              opacity: 1,
              transform: "none",
            },
          ],
          {
            duration: 520,
            delay: 120,
            easing: "cubic-bezier(.2,1.2,.3,1)",
            fill: "backwards",
          },
        );
      }
      if (h && SET().ui.scroll) {
        setTimeout(() => {
          const f = h.getBoundingClientRect().top + scrollY - 92;
          if (Math.abs(f - scrollY) > 40) {
            scrollTo({
              top: f,
              behavior: REDUCED ? "auto" : "smooth",
            });
          }
        }, 160);
      }
      return;
    }
    if (tilesOn()) {
      if (S.tile === tileKey(S.sel, k) && !S.open.has(k)) {
        S.tile = null;
        flipList();
        const t = view.querySelector(`.tl[data-tile="${k}"]`);
        if (t && !REDUCED && t.animate) {
          t.animate(
            [
              {
                transform: "scale(.9)",
              },
              {
                transform: "scale(1.04)",
                offset: 0.6,
              },
              {
                transform: "none",
              },
            ],
            {
              duration: 560,
              easing: "cubic-bezier(.3,1.3,.5,1)",
            },
          );
        }
      }
      return;
    }
    const d = S.sel;
    const list = $("#exlist");
    const card = list && list.querySelector(`.ex[data-card="${k}"]`);
    if (!card || !card.classList.contains("all") || S.edit || S.open.has(k)) {
      return;
    }
    const p = plan(d);
    const it = p.find((x) => x.k === k);
    if (!it) {
      return;
    }
    const sibs = [];
    for (let e = card.nextElementSibling; e; e = e.nextElementSibling) sibs.push(e);
    const before = sibs.map((e) => e.getBoundingClientRect().top);
    const tmp = document.createElement("div");
    tmp.innerHTML = exCard(d, wkOf(d), it, p.indexOf(it), dayDoc(d), p, false);
    const nc = tmp.firstElementChild;
    card.replaceWith(nc);
    updateCurrent();
    if (REDUCED || !nc.animate) {
      return;
    }
    const after = sibs.map((e) => e.getBoundingClientRect().top);
    nc.animate(
      [
        {
          opacity: 0.5,
          transform: "scale(.985)",
        },
        {
          opacity: 1,
          transform: "none",
        },
      ],
      {
        duration: 300,
        easing: "ease-out",
      },
    );
    sibs.forEach((e, i) => {
      const dy = before[i] - after[i];
      if (Math.abs(dy) > 1) {
        e.animate(
          [
            {
              transform: `translateY(${dy}px)`,
            },
            {
              transform: "none",
            },
          ],
          {
            duration: 420,
            easing: "cubic-bezier(.3,1.15,.4,1)",
          },
        );
      }
    });
  }

  function updateCurrent() {
    const d = S.sel;
    const doc = dayDoc(d);
    const cur =
      d === wkDay() && !isDone(d)
        ? plan(d).find(
            (it) =>
              !it.skip &&
              ((doc && doc.ex && doc.ex[it.k]) || [])
                .slice(0, setsFor(d, it.ex, it.k))
                .filter((x) => x && x.ok).length < setsFor(d, it.ex, it.k),
          )
        : null;
    view.querySelectorAll(".ex.cur").forEach((e) => {
      if (!cur || e.dataset.card !== cur.k) {
        e.classList.remove("cur");
        const u = e.querySelector(".upnext");
        if (u) {
          u.remove();
        }
      }
    });
    if (cur) {
      const el = view.querySelector(`.ex[data-card="${cur.k}"]:not(.fold)`);
      if (el && !el.classList.contains("cur")) {
        el.classList.add("cur");
        const t = el.querySelector(".ex-t");
        if (t && !t.querySelector(".upnext")) {
          t.insertAdjacentHTML("afterbegin", '<div class="upnext">Up next</div>');
        }
      }
    }
    const a = view.querySelector("#exlist .tlx");
    if (a && !S.edit && !S.tlFix && a.dataset.cur !== (cur ? cur.k : "") && !Object.keys(foldT).length) {
      S.tlFix = true;
      setTimeout(() => {
        S.tlFix = false;
        flipList();
      }, 30);
    }
  }

  function flipList() {
    const list = $("#exlist");
    if (!list) {
      return render(false);
    }
    const before = {};
    const s = () =>
      [...list.querySelectorAll("[data-card],[data-k]")].filter((a) => {
        const n = a.parentElement && a.parentElement.closest("[data-card],[data-k]");
        return !n || !list.contains(n);
      });
    s().forEach((el) => (before[el.dataset.card || el.dataset.k] = el.getBoundingClientRect().top));
    list.innerHTML = exList(S.sel);
    list.querySelectorAll(".note-pill").forEach((b) => {
      b.querySelector("span").textContent = notes()[b.dataset.v] || "";
    });
    figScan(list);
    refreshToday();
    if (!(REDUCED || !list.animate)) {
      s().forEach((el, j) => {
        const id = el.dataset.card || el.dataset.k;
        const b0 = before[id];
        if (b0 == null) {
          el.animate(
            [
              {
                opacity: 0,
                transform: "translateY(10px)",
              },
              {
                opacity: 1,
                transform: "none",
              },
            ],
            {
              duration: 320,
              delay: j * 30,
              easing: "ease-out",
              fill: "backwards",
            },
          );
          return;
        }
        const dy = b0 - el.getBoundingClientRect().top;
        if (Math.abs(dy) > 1) {
          el.animate(
            [
              {
                transform: `translateY(${dy}px)`,
              },
              {
                transform: "none",
              },
            ],
            {
              duration: 420,
              easing: "cubic-bezier(.3,1.15,.4,1)",
            },
          );
        }
      });
    }
  }
  function checkAutoDone(d) {
    const doc = ensureDay(d),
      c = counts(d);
    if (c.tot > 0 && c.ok === c.tot && !doc.done) {
      doc.done = true;
      touch("d" + d);
      celebrate();
      refreshToday();
    }
  }
  function moveEx(i, dir) {
    const d = S.sel,
      doc = ensureDay(d),
      full = fullOrder(d),
      vis = plan(d).map((x) => x.i);
    const p = vis.indexOf(i),
      q = p + dir;
    if (p < 0 || q < 0 || q >= vis.length) return;
    const a = full.indexOf(vis[p]),
      b = full.indexOf(vis[q]);
    [full[a], full[b]] = [full[b], full[a]];
    doc.order = full;
    touch("d" + d);
    flipList();
  }
  function doLater(i) {
    const d = S.sel,
      doc = ensureDay(d),
      full = fullOrder(d).filter((x) => x !== i);
    full.push(i);
    doc.order = full;
    touch("d" + d);
    flipList();
    toast("Moved to the end of today's list");
  }
  function setSkip(i, on) {
    const d = S.sel,
      doc = ensureDay(d),
      s = new Set(doc.skip || []);
    on ? s.add(i) : s.delete(i);
    doc.skip = [...s];
    touch("d" + d);
    flipList();
    if (on) toast("Exercise skipped", () => setSkip(i, false));
    if (on) checkAutoDone(d);
  }
  function setDayMode(v) {
    const d = S.sel,
      doc = ensureDay(d);
    if (isExpress(d) === (v === "express")) return;
    doc.mode = v;
    delete doc.order;
    touch("d" + d);
    const y = scrollY;
    render(false);
    scrollTo(0, y);
    animList();
    checkAutoDone(d);
  }
  function expWhy(d) {
    const p = plan(d)
        .filter((x) => !x.skip)
        .map((x) => x.ex.n.split(" (")[0].replace(/^(Seated|Single-arm|Kneeling single-arm) /, "")),
      t = p.join(", ");
    return p.length
      ? t.charAt(0).toUpperCase() +
          t
            .slice(1)
            .toLowerCase()
            .replace(/\brdl\b/g, "RDL") +
          "."
      : EXPRESS_WHY[wkKey(d)] || "";
  }
  // Travel mode: on from the selected day until switched off
  function toggleTravel(fromSet) {
    const d = S.sel,
      L = travList().map((p) => ({ ...p })),
      j = L.findIndex((p) => p.from <= d && (!p.to || d <= p.to)),
      on = j < 0;
    if (on) {
      for (let x = L.length - 1; x >= 0; x--) if (L[x].from > d) L.splice(x, 1);
      L.push({ from: d, to: null });
    } else {
      L[j].to = addD(d, -1);
      if (L[j].to < L[j].from) L.splice(j, 1);
    }
    setPath("trav", L.slice(-30));
    toast(on ? "Travel mode: dumbbells, a bench and body weight" : "Back to the gym plan");
    if (fromSet) openSheet();
    const y = scrollY;
    render(false);
    scrollTo(0, y);
    if (!fromSet) animList();
    checkAutoDone(d);
  }
  function travSum(d) {
    const p = plan(d),
      sw = p.filter((x) => x.ex.travel).length,
      sk = p.filter((x) => x.auto === "travel").length;
    return sw || sk
      ? ` ${sw ? `${sw} swapped` : ""}${sw && sk ? ", " : ""}${sk ? `${sk} skipped (nothing fits)` : ""}.`
      : "";
  }
  /* ---------- Sick mode ---------- */
  // Home and Today, while you're sick
  function sickCard() {
    const t = today(),
      p = sickNow();
    if (!p || isDone(t)) return "";
    const st = streaks(),
      n = diffD(p.from, t) + 1;
    return `<section class="card ready sick" style="--c:var(--sick)"><span class="pill">${SICK_SVG}Sick · day ${n}</span>
    <p style="margin:9px 0 0;font-weight:600">${st.cur ? `Your ${st.cur}-day streak is paused` : "Rest and get better"}</p>
    <p class="small muted" style="margin:3px 0 0">${st.cur ? "It won't break while you're sick, and it won't grow. " : ""}${n >= 7 ? "It has been a week: if it isn't getting better, see a doctor." : "Rest, drink, sleep. The gym can wait."}</p>
    <div class="inj-b"><button class="btn sm" data-act="sickend" style="--c:var(--good)">I'm better</button><button class="btn sm ghost" data-act="sickopen">Details</button></div></section>`;
  }
  function sickDayCard(d) {
    const t = today();
    if (isDone(d) || d > t || !sickOn(d)) return "";
    if (d === t && sickNow()) return sickCard();
    const msg =
      d === t
        ? "<b>Sick mode ends tonight.</b> Today is still covered. From tomorrow, your streak counts again."
        : "<b>Sick day.</b> It paused your streak instead of breaking it.";
    return `<section class="card small sk-note" style="--c:var(--sick)"><span class="sk-ic">${SICK_SVG}</span><span>${msg}</span></section>`;
  }
  // days you can say you got sick on: today and up to 6 days back, but not past a finished workout
  function sickFroms() {
    const t = today(),
      L = [t];
    for (let i = 1; i <= 6; i++) {
      const d = addD(t, -i);
      if (isDone(d)) break;
      L.push(d);
    }
    return L;
  }
  function sickStart(from) {
    const t = today();
    if (!from || from > t) from = t;
    const L = sickList()
        .map((p) => ({ ...p }))
        .filter((p) => p.from < from)
        .sort((a, b) => (a.from < b.from ? -1 : 1)),
      last = L[L.length - 1];
    if (last && (!last.to || last.to >= addD(from, -1)))
      last.to = null; // touches the last one: carry it on
    else L.push({ from, to: null });
    setPath("sick", L.slice(-60));
  }
  // trained → today wasn't a sick day; "I'm better" → today stays covered, tomorrow counts again
  function sickEnd(trained) {
    const t = today(),
      L = sickList().map((p) => ({ ...p })),
      p = L.find((q) => q.from <= t && !q.to);
    if (!p) return false;
    p.to = trained ? addD(t, -1) : t;
    if (p.to < p.from) L.splice(L.indexOf(p), 1);
    setPath("sick", L);
    return true;
  }
  function openSick(keep) {
    const t = today(),
      now = sickNow(),
      end = !now && sickEnding(),
      st = streaks(),
      sh = $("#sheet");
    sh.classList.remove("full");
    sh.style.setProperty("--c", "var(--sick)");
    const dl = (d) =>
      d === t ? "Today" : d === addD(t, -1) ? "Yesterday" : fmt(d, { weekday: "short", day: "numeric" });
    const head = (h, s) =>
      `<div class="grab"></div><div class="sk-hero"><span class="sk-i">${SICK_SVG}</span><div><h2>${h}</h2><span class="small muted">${s}</span></div></div>`;
    const counts = st.sickAll
      ? `<div class="sk-n num"><div><b>${st.sickCur}</b><span>sick ${st.sickCur === 1 ? "day" : "days"} in this streak</span></div><div><b>${st.sickAll}</b><span>sick ${st.sickAll === 1 ? "day" : "days"} on all your streaks</span></div></div>`
      : "";
    let h;
    if (now) {
      const n = diffD(now.from, t) + 1;
      h =
        head(
          "You're on sick mode",
          `Since ${now.from === t ? "today" : fmt(now.from, { weekday: "long", day: "numeric", month: "long" })} · day ${n}`,
        ) +
        `
      <p class="sk-p">${st.cur ? `Your <b>${st.cur}-day streak</b> is paused. It won't break while you're sick, and it won't grow until you train again.` : "You had no streak running, so there's nothing to pause. Your sick days are still noted."}</p>
      ${counts}
      <p class="small muted sk-p">Finishing a workout turns sick mode off by itself.${n >= 7 ? " It has been a week: if it isn't getting better, see a doctor." : ""}</p>
      <div class="bwq-b"><button class="btn ghost" data-act="close">Close</button><button class="btn" data-act="sickend" style="--c:var(--good)">I'm better</button></div>
      <button class="linkb sk-undo" data-act="sickundo">Turned it on by mistake? Remove these days</button>`;
    } else if (end) {
      h =
        head("Sick mode ends tonight", "Glad you're better") +
        `
      <p class="sk-p">Today is still covered. From tomorrow, your streak counts again.</p>${counts}
      <div class="bwq-b"><button class="btn ghost" data-act="sickkeep">Still sick</button><button class="btn" data-act="close">OK</button></div>`;
    } else {
      const F = sickFroms();
      if (!F.includes(S.sickFrom)) S.sickFrom = t;
      const pvOf = (d) => streaksCalc([...sickList(), { from: d, to: null }]).cur,
        pv = pvOf(S.sickFrom);
      const back = F.slice(1).find((d) => d < S.sickFrom && pvOf(d) > pv); // an earlier start would save more of your streak
      h =
        head("Sick mode", "Being sick shouldn't cost you your streak") +
        `
      <p class="sk-p">While it's on, your streak is <b>paused</b>: it doesn't break, and it doesn't grow, because you're not training. Every sick day is counted, so you can see them later.</p>
      <div class="lbl" style="margin:14px 2px 6px">Sick since</div>
      <div class="pain-ch">${F.map((d) => `<button data-act="sickfrom" data-v="${d}" aria-pressed="${S.sickFrom === d}">${dl(d)}</button>`).join("")}</div>
      <p class="small sk-pv">${pv > st.cur ? `Your streak comes back: <b>${pv} days</b>, paused.` : pv ? `Your <b>${pv}-day streak</b> stays safe while you're sick.` : "No streak running right now. Your sick days are still noted."}${back ? ` Already sick ${back === addD(t, -1) ? "yesterday" : "on " + fmt(back, { weekday: "long" })}? Start from there and your <b>${pvOf(back)}-day streak</b> comes back.` : ""}</p>
      ${counts}
      <div class="bwq-b"><button class="btn ghost" data-act="close">Cancel</button><button class="btn" data-act="sickon">Turn on sick mode</button></div>`;
    }
    sh.innerHTML = h;
    if (!keep) sh.scrollTop = 0;
    if (!sh.classList.contains("show")) showSheet();
  }
  function sickAct(a, b) {
    const t = today(),
      after = (msg) => {
        closeSheet();
        toast(msg);
        const y = scrollY;
        render(false);
        scrollTo(0, y);
      };
    if (a === "sickopen") {
      S.sickFrom = t;
      return openSick();
    }
    if (a === "sickfrom") {
      S.sickFrom = b.dataset.v;
      return openSick(true);
    }
    if (a === "sickon") {
      sickStart(S.sickFrom);
      return after("Sick mode on. Your streak is paused");
    }
    if (a === "sickend") {
      sickEnd(false);
      return after("Glad you're better. Your streak counts again from tomorrow");
    }
    if (a === "sickkeep") {
      const L = sickList().map((p) => ({ ...p })),
        p = L.find((q) => q.from <= t && q.to === t);
      if (p) {
        p.to = null;
        setPath("sick", L);
      }
      return after("Sick mode stays on");
    }
    if (a === "sickundo") {
      setPath(
        "sick",
        sickList().filter((p) => !(p.from <= t && !p.to)),
      );
      return after("Sick mode removed");
    }
  }
  // Injury mode card on Today: while it's on, and a check-in once the days are over
  function injCard(d) {
    const cur = injCur(),
      t = today(),
      area = injOn(d);
    if (d === t && cur && cur.to < t) {
      const days = diffD(cur.from, t);
      return `<section class="card ready inj" style="--c:var(--warn)"><span class="pill">Check-in · ${cur.area.toLowerCase()}</span>
      <p style="margin:9px 0 0;font-weight:600">Is your ${cur.area.toLowerCase()} better?</p>
      <p class="small muted" style="margin:3px 0 0">Injury mode ended ${cur.to === addD(t, -1) ? "yesterday" : "on " + fShort(cur.to)}. Still sore keeps it on 3 more days.${days >= 14 ? ` It has been ${days} days: if it still hurts, get it checked by a physio or doctor.` : ""}</p>
      <div class="inj-b"><button class="btn sm" data-act="injend" style="--c:var(--good)">Yes, all good</button><button class="btn sm ghost" data-act="injext">Still sore</button></div></section>`;
    }
    if (!area) return "";
    const p = plan(d),
      sw = p.filter((x) => x.ex.injS).length,
      sk = p.filter((x) => x.auto === "injury").length,
      li = p.filter((x) => x.ex.injL).length,
      until = injList().find((q) => q.from <= d && d <= q.to).to;
    const bits = [
      sw && `${sw} swapped for gentler ones`,
      sk && `${sk} skipped`,
      li && `${li} lighter (about 60%, 2 sets)`,
    ].filter(Boolean);
    return `<section class="card ready inj" style="--c:var(--warn)"><span class="pill">${XT.inj}${area} · until ${fShort(until)}</span>
    <p class="small" style="margin:8px 0 0">${bits.length ? `Today: ${bits.join(", ")}.` : "Nothing today loads it, so the plan stays the same."} Only do what feels fine.</p>
    ${d >= t ? `<div class="inj-b"><button class="btn sm" data-act="injend" style="--c:var(--good)">It's better</button><button class="btn sm ghost" data-act="injopen">Change</button></div>` : ""}</section>`;
  }
  function openInjury(keep) {
    const cur = injCur(),
      t = today(),
      D = S.injDraft || (S.injDraft = { area: cur ? cur.area : null, days: 7 }),
      sh = $("#sheet");
    sh.classList.remove("full");
    sh.style.setProperty("--c", "var(--warn)");
    // preview on the next training day (today, or the next non-rest day)
    let pv = "";
    if (D.area) {
      let pd = t;
      for (let j = 0; j < 7 && wkOf(pd).light; j++) pd = addD(pd, 1);
      const tr = travelOn(pd),
        L = [];
      for (const i of fullOrder(pd)) {
        const base = wkOf(pd).ex[i],
          x =
            tr && base.id in TRAVEL
              ? TRAVEL[base.id]
                ? mkEx(base, TRAVEL[base.id], { travel: true })
                : null
              : swapOn(pd, dayDoc(pd), base, i)
                ? altOf(base)
                : base;
        if (!x) continue;
        const r = injFor(pd, i, D.area, x.id, tr);
        if (r === "skip") L.push(`<li class="p-sk"><b>${x.n}</b><span>Skipped</span></li>`);
        else if (r === "light") L.push(`<li class="p-li"><b>${x.n}</b><span>Lighter · 2 sets</span></li>`);
        else if (r) L.push(`<li class="p-sw"><b>${x.n}</b><span>→ ${exInfo(r).n}</span></li>`);
      }
      pv = `<div class="lbl" style="margin:16px 2px 6px">${pd === t ? "Today" : fShort(pd)} · ${wkOf(pd).name}</div>${L.length ? `<ul class="inj-pv">${L.join("")}</ul>` : `<p class="small muted" style="margin:0 2px">Nothing that day loads your ${D.area.toLowerCase()}.</p>`}`;
    }
    sh.innerHTML = `<div class="grab"></div><h2 class="sec-t" style="margin:4px 2px 2px">Injury mode</h2>
    <p class="small muted" style="margin:0 2px 14px">Pick what's sore. For those days, exercises that load it are swapped for gentler ones, skipped, or done lighter. At the end, the app asks if it's better.</p>
    <div class="lbl" style="margin:0 2px 6px">What hurts?</div>
    <div class="pain-ch">${INJ_AREAS.map((a) => `<button data-act="injarea" data-v="${a}" aria-pressed="${D.area === a}">${a}</button>`).join("")}</div>
    <div class="lbl" style="margin:16px 2px 6px">For how long?</div>
    <div class="seg" role="group" aria-label="How long">${[
      [3, "3 days"],
      [7, "1 week"],
      [14, "2 weeks"],
    ]
      .map(([v, l]) => `<button data-act="injdur" data-v="${v}" aria-pressed="${D.days === v}">${l}</button>`)
      .join("")}</div>
    ${pv}
    <p class="small muted" style="margin:16px 2px 0">Sharp pain, swelling, numbness, or pain that lasts more than 2 weeks: see a physio or doctor. This mode doesn't replace that.</p>
    <div class="bwq-b"><button class="btn ghost" data-act="${cur && cur.to >= t ? "injend" : "close"}">${cur && cur.to >= t ? "End injury mode" : "Cancel"}</button><button class="btn" data-act="injstart" ${D.area ? "" : "disabled"}>${cur && cur.to >= t ? "Update" : "Start"}</button></div>`;
    if (!keep) sh.scrollTop = 0;
    if (!$("#sheet").classList.contains("show")) showSheet();
  }
  function injStart() {
    const D = S.injDraft,
      t = today();
    if (!D || !D.area) return;
    const L = injList().map((p) => ({ ...p })),
      cur = L.length && !L[L.length - 1].done ? L[L.length - 1] : null;
    if (cur) {
      if (cur.from >= t) L.pop();
      else {
        if (cur.to >= t) cur.to = addD(t, -1);
        cur.done = true;
      }
    }
    L.push({ area: D.area, from: t, to: addD(t, D.days - 1), ext: 0 });
    setPath("inj", L.slice(-20));
    S.injDraft = null;
    closeSheet();
    toast(`${D.area} mode until ${fShort(addD(t, D.days - 1))}`);
    const y = scrollY;
    render(false);
    scrollTo(0, y);
    animList();
    checkAutoDone(S.sel);
  }
  function injEnd() {
    const t = today(),
      L = injList().map((p) => ({ ...p })),
      cur = L.length && !L[L.length - 1].done ? L[L.length - 1] : null;
    if (!cur) return;
    if (cur.to >= t) cur.to = addD(t, -1);
    cur.done = true;
    if (cur.to < cur.from) L.pop();
    setPath("inj", L);
    S.injDraft = null;
    if ($("#sheet").classList.contains("show")) closeSheet();
    toast("Back to the normal plan. Take the first session easy");
    const y = scrollY;
    render(false);
    scrollTo(0, y);
    animList();
  }
  function injExt() {
    const t = today(),
      L = injList().map((p) => ({ ...p })),
      cur = L[L.length - 1];
    if (!cur || cur.done) return;
    cur.to = addD(t, 2);
    cur.ext = (cur.ext || 0) + 1;
    setPath("inj", L);
    toast(`${cur.area} mode until ${fShort(cur.to)}`);
    const y = scrollY;
    render(false);
    scrollTo(0, y);
    animList();
  }
  function toggleExpWeek() {
    const mon = mondayOf(S.sel),
      w = new Set(expWeeks()),
      on = !w.has(mon);
    on ? w.add(mon) : w.delete(mon);
    S.docs.settings = { ...(S.docs.settings || {}), expressWeeks: [...w].sort().slice(-30) };
    touch("settings");
    for (let j = 0; j < 7; j++) {
      const x = dayDoc(addD(mon, j));
      if (x && (x.mode || x.order)) {
        delete x.mode;
        delete x.order;
        touch("d" + x.date);
      }
    }
    toast(on ? "Exam week: Express every day this week" : "Back to full workouts this week");
    const y = scrollY;
    render(false);
    scrollTo(0, y);
    animList();
  }
  function animList() {
    if (REDUCED) return;
    view.querySelectorAll("#exlist > *").forEach(
      (el, j) =>
        el.animate &&
        el.animate(
          [
            { opacity: 0, transform: "translateY(12px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 380, delay: j * 45, easing: "cubic-bezier(.2,.75,.2,1)", fill: "backwards" },
        ),
    );
  }
  function burst(btn) {
    if (REDUCED) return;
    btn.querySelectorAll(".rip,.spk").forEach((e) => e.remove());
    const r = document.createElement("span");
    r.className = "rip";
    btn.appendChild(r);
    for (let i = 0; i < 10; i++) {
      const s = document.createElement("span");
      s.className = "spk";
      s.style.setProperty("--a", (i * 36 + Math.random() * 14 - 7).toFixed(0) + "deg");
      s.style.setProperty("--r", (-30 - Math.random() * 12).toFixed(0) + "px");
      s.style.setProperty("--dl", (40 + Math.random() * 60).toFixed(0) + "ms");
      btn.appendChild(s);
    }
    setTimeout(() => btn.querySelectorAll(".rip,.spk").forEach((e) => e.remove()), 900);
  }

  function summary(d) {
    const doc = dayDoc(d);
    const wk = wkOf(d);
    const c = counts(d);
    const col = TYPES[wk.type];
    const st = streaks();
    let vol = 0;
    let prs = 0;
    for (const k in (doc && doc.ex) || {})
      for (const x of doc.ex[k] || []) {
        if (x && x.ok) {
          if (x.w > 0 && x.r > 0) {
            vol += x.w * x.r;
          }
          if (x.pr) {
            prs++;
          }
        }
      }
    const m = sessionMin(doc);
    const next = wkOf(addD(d, 1));
    const sh = $("#sheet");
    sh.classList.remove("full");
    sh.style.setProperty("--c", col);
    sh.innerHTML = `<div class="grab"></div>
    <div class="sum-h"><span class="lbl" style="color:var(--c)">${wk.name} \xB7 ${fShort(d)}</span><h2>${wk.light ? "Session" : "Workout"} complete</h2></div>
    <div class="tiles">
      <div class="tile"><span class="sum-ic" aria-hidden="true"><svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="13" r="7.5"/><path d="M12 9v4.2l2.8 1.8M9.5 3h5"/></svg></span><span class="lbl">Time</span><b class="num">${m != null ? `<span data-count="${m}">${m}</span><small>min</small>` : "\u2013"}</b>${
        m != null && doc.end
          ? (() => {
              const c = cmpTime(sessionMs(doc), prevTime(d));
              return c.s ? `<span class="tmr-c ${c.c}">${c.s} vs last time</span>` : "";
            })()
          : ""
      }</div>
      <div class="tile"><span class="sum-ic" aria-hidden="true"><svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M8 12.3l2.8 2.8L16.2 9.6"/></svg></span><span class="lbl">Sets</span><b class="num"><span data-count="${c.ok}">${c.ok}</span><small>/ ${c.tot}</small></b></div>
      <div class="tile"><span class="sum-ic" aria-hidden="true"><svg class="i" viewBox="0 0 24 24"><path d="M3.5 9v6M6.5 7v10M17.5 7v10M20.5 9v6M6.5 12h11"/></svg></span><span class="lbl">Volume</span><b class="num">${vol ? `<span data-count="${Math.round(vol)}">${Math.round(vol)}</span><small>kg</small>` : "\u2013"}</b><span class="muted">weight \xD7 reps</span></div>
      <div class="tile"><span class="sum-ic" aria-hidden="true"><svg class="i" viewBox="0 0 24 24"><path d="M12 3.2l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.5l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg></span><span class="lbl">Records</span><b class="num"><span data-count="${prs}">${prs}</span></b><span class="muted">${prs ? "new personal bests" : "next time"}</span></div></div>
    ${wk.light ? "" : `<div class="rate" style="padding:2px 2px 4px"><h2 class="sec-t">How did it go?</h2>${rateRows(d)}</div>`}
    <div class="card" style="background:var(--surface-2);display:flex;gap:12px;align-items:center">${flameHTML(st.cur, "sm")}<p class="small"><b>${st.cur}-day streak.</b> Next up: <b>${next.name}</b> (${next.focus.toLowerCase()}). ${new Date().getHours() < 11 ? "Eat a proper breakfast with protein" : "Have a meal with protein"} in the next 1\u20132 hours.</p></div>
    ${levelRow(S.lvUp)}
    <button class="btn ghost sum-share" data-act="sharecard" data-d="${d}"><svg class="i" viewBox="0 0 24 24"><path d="M12 15V4M7.5 8.5 12 4l4.5 4.5"/><path d="M5 13v5.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V13"/></svg>Share card</button>
    <button class="btn" data-act="close">Nice</button>`;
    S.lvUp = false;
    showSheet();
    slotRoll(sh);
  }

  function celebrate() {
    const dd = ensureDay(S.sel);
    if (!dd.end && dd.start) {
      dd.end = sessionEnd({
        ...dd,
        done: false,
      });
      touch("d" + S.sel);
    }
    const sd = S.sel;
    S.fxEnd = sd; // focus mode has its own last screen instead of the summary
    setTimeout(
      () => {
        if (
          S.tab === "today" &&
          S.sel === sd &&
          isDone(sd) &&
          !focusOn() &&
          !$("#sheet").classList.contains("show")
        ) {
          summary(sd);
        }
      },
      REDUCED ? 0 : 1100,
    );
    endTimer();
    const skOff = S.sel === today() && sickEnd(true);
    xpFly(null, wkOf(sd).light ? 8 : 15, {
      label: "XP \xB7 done",
    });
    if (SET().ui.confetti) {
      confetti();
    }
    SND.done();
    {
      const i = counts(sd);
      trackBand(`${wkOf(sd).name} done \xB7 ${i.ok} sets`, TYPES[wkOf(sd).type]);
    }
    funFireworks();
    const s = streaks();
    const up = checkLevel();
    const pw = checkPerfect();
    S.lvUp = !!up;
    if (up) {
      const i = xpLandAt - Date.now();
      if (i > 0 && !REDUCED) {
        setTimeout(() => lvlFX(up), i + 300);
      } else {
        lvlFX(up);
      }
    } else {
      const w = wkOf(S.sel).light ? "Session" : "Workout";
      toast(
        (pw
          ? `Perfect week: ${weekPlanN()} of ${weekPlanN()}`
          : s.cur > 1
            ? `${w} done. ${s.cur}-day streak`
            : `${w} done. Streak started`) + (skOff ? ". Sick mode off" : ""),
      );
    }
  }
  // reopening a finished workout: today's clock waits, paused at the finish time (the next set or Resume carries on)
  function reopenDay(doc, d) {
    doc.done = false;
    if (d === wkDay() && doc.start && doc.end) {
      doc.pz = doc.pz || doc.end;
      delete doc.end;
    }
  }
  function toggleFinish() {
    const d = S.sel,
      doc = ensureDay(d);
    if (doc.done) reopenDay(doc, d);
    else doc.done = true;
    touch("d" + d);
    if (doc.done) celebrate();
    refreshToday();
  }
  function toggleFood(a, b) {
    const t = today(),
      doc = ensureDay(t);
    doc.food = doc.food || {};
    if (a === "meal") {
      const v = b.dataset.v,
        log = (doc.food.log || []).slice(),
        i = log.findIndex((e) => e.pm === v),
        old = doc.food.meals || [];
      if (i >= 0 || old.includes(v)) {
        if (i >= 0) log.splice(i, 1);
        doc.food.meals = old.filter((x) => x !== v);
      } else {
        const m = MEALS.find((x) => x.id === v);
        log.push({ ...planEntry(m), id: Date.now().toString(36), t: nowHM() });
        SND.tick();
      }
      doc.food.log = log;
    } else doc.food[b.dataset.v] = !doc.food[b.dataset.v];
    touch("d" + t);
    foodRefresh();
  }
  view.addEventListener("input", (e) => {
    const el = e.target;
    if (el.dataset.note) {
      const nt = { ...notes() };
      const v = el.value.trim();
      if (v) nt[el.dataset.note] = v;
      else delete nt[el.dataset.note];
      S.docs.notes = nt;
      touch("notes");
      return;
    }
    if (el.dataset.f === "w" || el.dataset.f === "r" || el.dataset.f === "dw" || el.dataset.f === "dr") {
      const row = el.closest(".set,.fxs");
      if (!row) return;
      const doc = ensureDay(S.sel),
        k = row.dataset.ex,
        i = +row.dataset.i,
        arr = doc.ex[k] || (doc.ex[k] = []);
      while (arr.length <= i) arr.push(null);
      const st = arr[i] || (arr[i] = {});
      st[el.dataset.f] = num(el.value);
      const exD = slotEx(S.sel, +k.split("@")[1]);
      if (exD) snapDrop(doc, S.sel, exD, k);
      touch("d" + S.sel);
      if (st.ok) CZ_sync(S.sel, k);
      if (el.dataset.f === "w" && exD) {
        const di = row.querySelector('[data-f="dw"]');
        if (di) {
          const v = dropW(exD, num(el.value));
          di.placeholder = v != null ? kg(v) : "kg";
        }
      }
      if (el.dataset.f === "w") {
        const ws = document.getElementById("wu-" + k),
          itw = plan(S.sel).find((x) => x.k === k);
        if (ws && itw) {
          const p0 = plan(S.sel),
            t = wuText(S.sel, itw, p0.find((x) => !x.skip && !x.ex.chk) === itw);
          if (t) ws.innerHTML = t.sets;
        }
      }
      if (el.dataset.f === "w") {
        const pl = document.getElementById("pl-" + k),
          wk2 = wkOf(S.sel),
          it2 = plan(S.sel).find((x) => x.k === k);
        if (pl && it2) {
          const W = workWeight(S.sel, it2);
          pl.innerHTML = W
            ? plateText(W) + ` <span class="muted">· ${pl.dataset.note}</span>`
            : `<span class="muted">Type a weight to see the plates per side</span>`;
        }
      }
    } else if (el.dataset.f === "bw") {
      const doc = ensureDay(S.sel);
      doc.bw = num(el.value);
      touch("d" + S.sel);
    } else if (el.dataset.f === "bed" || el.dataset.f === "wake") sleepTime(el);
    else if (el.id === "calcwake" && el.value) $("#calcout").textContent = bedFor(el.value);
  });
  // Save a bedtime / wake-up change and refresh the numbers around it, without rebuilding the page.
  // (Rebuilding removed the time field while the iPhone picker was still open, which closed it after every spin.)
  function sleepTime(el) {
    const bed = $("#bed");
    const wake = $("#wake");
    if (!bed || !wake) {
      return;
    }
    const v = {
      bed: bed.value,
      wake: wake.value,
    };
    if (!v.bed || !v.wake) {
      return;
    }
    const doc = ensureDay(S.night);
    const old = doc.sleep || {};
    if (!(old.bed === v.bed && old.wake === v.wake)) {
      doc.sleep = {
        ...old,
        ...v,
        src: "me",
        ...(old.src === "garmin" || old.fw
          ? {
              fw: 1,
            }
          : {}),
      };
      if (old.slp > 0 && old.bed && old.wake) {
        ((c) => (c > 0 ? (doc.sleep.slp = c) : delete doc.sleep.slp))(
          Math.round(
            sleepH(v) * 60 -
              (sleepH({
                bed: old.bed,
                wake: old.wake,
              }) *
                60 -
                old.slp),
          ),
        );
      }
      touch("d" + S.night);
      patchSleep();
    }
  }
  function patchSleep() {
    if (S.tab !== "sleep") return;
    const tpl = document.createElement("template");
    for (const k in CH) delete CH[k];
    tpl.innerHTML = vSleep();
    const nScroll = ($("#sl-nights") || {}).scrollLeft || 0;
    ["sl-nights", "sl-big", "sl-src", "sl-msg", "sl-save", "sl-sum", "sl-chart"].forEach((id) => {
      const a = document.getElementById(id),
        b = tpl.content.getElementById(id);
      if (a && b) a.replaceWith(b);
    });
    {
      const a = $("#sl-card"),
        b = tpl.content.getElementById("sl-card");
      if (a && b) {
        a.className = b.className;
        a.style.cssText = b.style.cssText;
      }
    }
    {
      const a = $("#sl-times"),
        b = tpl.content.getElementById("sl-times");
      if (a && b && (a.dataset.m === "ro" || b.dataset.m === "ro")) a.replaceWith(b);
    }
    const n = $("#sl-nights");
    if (n) n.scrollLeft = nScroll;
  }
  view.addEventListener("change", (e) => {
    const el = e.target;
    if (el.id === "exsel") {
      S.exSel = el.value;
      softRenderAnim();
    } else if (el.dataset.f === "bed" || el.dataset.f === "wake") {
      sleepTime(el);
    } else if (el.id === "calcwake" && el.value) {
      $("#calcout").textContent = bedFor(el.value);
      S.docs.settings = { ...(S.docs.settings || {}), wake: el.value };
      touch("settings");
    }
  });
  $("#sheet").addEventListener("input", (e) => {
    if (e.target.id === "vol") {
      const st = JSON.parse(JSON.stringify(S.docs.settings || {}));
      st.snd = { ...(st.snd || {}), vol: +e.target.value };
      S.docs.settings = st;
      touch("settings");
    }
    if (e.target.id === "custom") {
      const st = JSON.parse(JSON.stringify(S.docs.settings || {}));
      st.custom = e.target.value;
      st.palette = "custom";
      S.docs.settings = st;
      applySettings();
    }
  });
  $("#sheet").addEventListener("change", (e) => {
    if (e.target.id === "vol") {
      SND.unlock();
      SND.timer(true);
      return;
    }
    if (e.target.id === "custom") {
      touch("settings");
      openSheet();
      render(false);
      return;
    }
    if (e.target.id === "start" && e.target.value) {
      S.docs.settings = { ...(S.docs.settings || {}), start: e.target.value };
      touch("settings");
      toast(`Week 1 now starts ${fShort(mondayOf(e.target.value))}`);
      render(false);
    }
  });

  setInterval(() => {
    if (S.tab === "today" && !document.hidden) {
      const d0 = dayDoc(S.sel);
      if (d0 && d0.start && !d0.done) {
        const bm = $("#bmeta");
        if (bm) bm.textContent = bannerMeta(S.sel);
      }
    }
  }, 20000);

  view.addEventListener("keydown", (e) => {
    if (e.target.dataset && e.target.dataset.note && e.key === "Enter") {
      e.preventDefault();
      S.noteEdit = null;
      flipList();
    }
  });

  /* swipe left/right on Today to change day */
  let sw = null;
  view.addEventListener(
    "touchstart",
    (e) => {
      if (
        S.tab !== "today" ||
        S.edit ||
        !SET().ui.swipe ||
        focusOn() ||
        e.touches.length !== 1 ||
        e.target.closest("input,select,.chart,.nights")
      ) {
        sw = null;
        return;
      }
      sw = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() };
    },
    { passive: true },
  );
  view.addEventListener(
    "touchend",
    (e) => {
      if (!sw) return;
      const t = e.changedTouches[0],
        dx = t.clientX - sw.x,
        dy = t.clientY - sw.y;
      const quick = Date.now() - sw.t < 600;
      sw = null;
      if (!quick || Math.abs(dx) < 70 || Math.abs(dy) > 45) return;
      S.sel = addD(S.sel, dx < 0 ? 1 : -1);
      render(false);
      view.classList.add(dx < 0 ? "swipe-l" : "swipe-r");
    },
    { passive: true },
  );

  /* remember where you were, so a restart by iOS doesn't throw you back to the top */
  const UIK = "aub.ui";
  function saveUI() {
    try {
      localStorage.setItem(
        UIK,
        JSON.stringify({
          tab: S.tab,
          sel: S.sel,
          y: Math.round(scrollY),
          t: Date.now(),
          day: today(),
          timer: T
            ? {
                end: T.end,
                total: T.total,
                label: T.label,
                hx: T.hx,
                c: $("#timer").style.getPropertyValue("--c"),
              }
            : null,
        }),
      );
    } catch (e) {}
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) saveUI();
  });
  addEventListener("pagehide", saveUI);
  let UI0 = null;
  try {
    UI0 = JSON.parse(localStorage.getItem(UIK) || "null");
  } catch (e) {}
  if (UI0 && Date.now() - UI0.t > 45 * 60000) UI0 = null;

  /* ================= boot ================= */
  const h0 = location.hash.slice(1);
  buildTabs(); // the user's tab order; the first visible tab (Home by default) is where the app opens
  S.tab = TABS.includes(h0) ? h0 : UI0 && TABS.includes(UI0.tab) ? UI0.tab : TABS[0];
  if (UI0 && UI0.day === today() && UI0.sel) S.sel = UI0.sel;
  applySettings();
  MQ.addEventListener &&
    MQ.addEventListener("change", () => {
      applyMotion();
      render(false);
    });
  let BOOT_HTML = "";
  const PERF = { s: window.__ps || 0, r0: performance.now() };

  if (!SET().ui.tlMig) {
    setPath("ui.layout", "timeline");
    setPath("ui.tlMig", 1);
  }
  render(!document.getElementById("boot"));
  BOOTED = true;
  PERF.r1 = performance.now();
  {
    // loading screen: stays at least ~0.95 s so the entrance can finish, then the two halves slide apart
    const bt = document.getElementById("boot");
    // start the entrance once a frame of the page has been drawn, then let it play in full (it used to be timed from when the
    // app was launched, so a slow start after a while away cut it short)
    if (bt) {
      BOOT_HTML = bt.outerHTML;
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          PERF.p = performance.now();
          bt.classList.remove("hold");
          setTimeout(() => bootOut(bt), REDUCED ? 250 : 950);
        }),
      );
    }
  }
  // how long the last openings took, shown in Settings → Problem log (to see where the time goes on the phone itself)
  function perfSave() {
    try {
      const nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
      const e = {
        t: Date.now(),
        load: Math.round(PERF.s || (nav ? nav.domInteractive : 0)),
        prep: Math.round((PERF.r1 || 0) - (PERF.s || PERF.r0)),
        anim: Math.round((PERF.g || 0) - (PERF.p || 0)),
        total: Math.round(PERF.g + 450),
      };
      let L = [];
      try {
        L = JSON.parse(localStorage.getItem("aub.perf") || "[]");
      } catch (x) {}
      if (!Array.isArray(L)) L = [];
      L.unshift(e);
      localStorage.setItem("aub.perf", JSON.stringify(L.slice(0, 10)));
    } catch (x) {}
  }
  // coming back to the app after a while (it was in the background, not closed) plays the loading animation again,
  // except during a workout, so switching to music between sets never gets in the way
  function bootOut(bt) {
    if (!PERF.g) {
      PERF.g = performance.now();
      setTimeout(() => {
        const ph = $("#mr-later");
        if (ph) {
          const t = document.createElement("template");
          t.innerHTML = musclesCard();
          ph.replaceWith(t.content.firstElementChild);
        }
        perfSave();
      }, 650);
    }
    requestAnimationFrame(() => {
      const R = document.documentElement;
      R.classList.add("booting");
      bt.classList.add("gone");
      R.classList.remove("bootin");
      if (window.__tc) {
        document
          .querySelectorAll('meta[name="theme-color"]')
          .forEach((m) => m.setAttribute("content", window.__tc));
        window.__tc = "";
      }
      // remove it once fully transparent, then repaint the page under it once (iOS can keep a stale frame of a removed layer)
      setTimeout(() => {
        bt.remove();
        R.classList.remove("booting");
        const v = document.getElementById("view");
        if (v) {
          v.style.outline = "1px solid transparent";
          requestAnimationFrame(() => {
            v.style.outline = "";
          });
        }
      }, 560);
    });
  }
  function playBoot(vars) {
    if (!BOOT_HTML || document.getElementById("boot")) return;
    const tpl = document.createElement("template");
    tpl.innerHTML = BOOT_HTML;
    const bt = tpl.content.firstElementChild;
    bt.classList.remove("gone", "sheen", "hold");
    if (vars) {
      for (const k in vars) if (k !== "cls") bt.style.setProperty("--" + k, vars[k]);
      if (vars.cls) bt.classList.add(vars.cls);
    }
    document.documentElement.classList.add("bootin", "booting");
    document.body.appendChild(bt);
    setTimeout(() => bootOut(bt), REDUCED ? 250 : 950);
  }
  let HIDDEN_AT = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      HIDDEN_AT = Date.now();
      return;
    }
    const away = HIDDEN_AT ? Date.now() - HIDDEN_AT : 0;
    HIDDEN_AT = 0;
    const st = stwState(dayDoc(wkDay()));
    if (!BOOT_HTML || away < 20000 || st === "run" || st === "pause" || document.getElementById("boot"))
      return;
    playBoot(bootVars());
  });
  if (UI0 && UI0.y && (TABS.includes(h0) ? h0 === UI0.tab : true))
    requestAnimationFrame(() => scrollTo(0, UI0.y));
  if (
    UI0 &&
    UI0.timer &&
    UI0.timer.end > Date.now() + (UI0.timer.hx && UI0.timer.hx.fixed ? 1000 : -EXTRA_MAX)
  ) {
    const tm = UI0.timer;
    T = { end: tm.end, total: tm.total, label: tm.label, lastS: null, hx: tm.hx || null, over: false };
    setTimeout(timerHist, 0);
    const el = $("#timer");
    el.style.setProperty("--c", tm.c || "var(--pull)");
    el.classList.add("show");
    $("#tlab").textContent = (tm.hx && tm.hx.fixed ? "" : "Rest · ") + tm.label;
    clearInterval(tIv);
    tIv = setInterval(tick, 200);
    tick();
    fxSync();
  }
  connect();
  if (fbOK() && lsGet("aub.fb.uid")) fbStart();
  // keep "today" fresh if the app stays open overnight
  let lastDay = today();
  function onResume() {
    try {
      // a new day: move to it, unless a session started before midnight is still going (checked again on the next resume)
      if (today() !== lastDay && wkDay() !== lastDay) {
        if (S.sel === lastDay) S.sel = today();
        if (S.night === lastDay) S.night = today();
        lastDay = today();
        S.open.clear();
        render(false);
      } else if (S.tab === "today") {
        const bm = $("#bmeta");
        if (bm) bm.textContent = bannerMeta(S.sel);
      }
      if (T) {
        clearInterval(tIv);
        tIv = setInterval(tick, 200);
        tick();
      }
      if (bkOn() && Date.now() - BK.chk > 30 * 60000) bkCheck();
    } catch (e) {
      logErr("resume: " + ((e && e.stack) || e));
    }
  }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) onResume();
  });
  addEventListener("pageshow", (e) => {
    if (e.persisted) onResume();
  });
  addEventListener("focus", onResume);
  document.addEventListener("freeze", () => {
    if (saveT) saveNow();
    saveUI();
  });
})();
