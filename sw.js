// NoamX – עובד רקע לשימוש בלי אינטרנט
const CACHE = "noamx-v46";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./fonts/heebo.css", "./icons/icon-192.png", "./icons/icon-512.png"];
// שתי הרשימות מתמלאות ב-scripts/postbuild.mjs. APP: מה שבלעדיו האפליקציה לא נפתחת. MORE: מבחנים, סטטיסטיקה וגופנים
const APP = ["./_next/static/css/4d7a8689a1c9b23c.css", "./_next/static/css/0102510b092384d0.css", "./_next/static/chunks/webpack-adce0edbbdc7b337.js", "./_next/static/chunks/4bd1b696-c023c6e3521b1417.js", "./_next/static/chunks/255-10e97c251ad6d290.js", "./_next/static/chunks/main-app-194fdcfe8b3a163f.js", "./_next/static/chunks/app/error-ed9d4f758a0ac77e.js", "./_next/static/chunks/d3ac728e-75221fa8d98c5950.js", "./_next/static/chunks/165-9cbcb4233f639234.js", "./_next/static/chunks/app/page-a2e714c8d5a0643b.js", "./_next/static/chunks/app/global-error-65fbc020e2801016.js"];
const MORE = ["./_next/static/chunks/128.e52f10e5c50c8b02.js", "./_next/static/chunks/376.8d7db6d900e0256b.js", "./_next/static/chunks/392.cd460e90117781eb.js", "./_next/static/chunks/753.19e726c1a08f44bc.js", "./_next/static/chunks/793.e406c3b2228366bc.js", "./_next/static/chunks/905.c5385dce3bdcdda9.js", "./_next/static/chunks/995.702c4cc44f43e505.js", "./_next/static/media/KaTeX_AMS-Regular.a79f1c31.woff2", "./_next/static/media/KaTeX_Caligraphic-Bold.ec17d132.woff2", "./_next/static/media/KaTeX_Caligraphic-Regular.55fac258.woff2", "./_next/static/media/KaTeX_Fraktur-Bold.d42a5579.woff2", "./_next/static/media/KaTeX_Fraktur-Regular.d3c882a6.woff2", "./_next/static/media/KaTeX_Main-Bold.c3fb5ac2.woff2", "./_next/static/media/KaTeX_Main-BoldItalic.6f2bb1df.woff2", "./_next/static/media/KaTeX_Main-Italic.8916142b.woff2", "./_next/static/media/KaTeX_Main-Regular.0462f03b.woff2", "./_next/static/media/KaTeX_Math-BoldItalic.572d331f.woff2", "./_next/static/media/KaTeX_Math-Italic.f28c23ac.woff2", "./_next/static/media/KaTeX_SansSerif-Bold.8c5b5494.woff2", "./_next/static/media/KaTeX_SansSerif-Italic.3b1e59b3.woff2", "./_next/static/media/KaTeX_SansSerif-Regular.ba21ed5f.woff2", "./_next/static/media/KaTeX_Script-Regular.03e9641d.woff2", "./_next/static/media/KaTeX_Size1-Regular.eae34984.woff2", "./_next/static/media/KaTeX_Size2-Regular.5916a24f.woff2", "./_next/static/media/KaTeX_Size3-Regular.b4230e7e.woff2", "./_next/static/media/KaTeX_Size4-Regular.10d95fd3.woff2", "./_next/static/media/KaTeX_Typewriter-Regular.a8709e36.woff2", "./fonts/heebo-hebrew-400-normal.woff2", "./fonts/heebo-hebrew-500-normal.woff2", "./fonts/heebo-hebrew-600-normal.woff2", "./fonts/heebo-hebrew-700-normal.woff2", "./fonts/heebo-hebrew-800-normal.woff2", "./fonts/heebo-hebrew-900-normal.woff2", "./fonts/heebo-latin-400-normal.woff2", "./fonts/heebo-latin-500-normal.woff2", "./fonts/heebo-latin-600-normal.woff2", "./fonts/heebo-latin-700-normal.woff2", "./fonts/heebo-latin-800-normal.woff2", "./fonts/heebo-latin-900-normal.woff2"];
// השאלות: קובץ לכל כיתה (g1 עד g12) ולמסלול של 3 יחידות (u3). שומרים רק את הכיתות שהתלמיד פתח
const QUESTIONS = {g1: ["./_next/static/chunks/q-g1.771b4162304ca039.js"], g10: ["./_next/static/chunks/q-g10.3cc9958746b9c69c.js"], g11: ["./_next/static/chunks/q-g11.0e7e4a419f9cd121.js"], g12: ["./_next/static/chunks/q-g12.0a614fb90b0f6f2c.js"], g2: ["./_next/static/chunks/q-g2.5e6dcfcaa4defbf9.js"], g3: ["./_next/static/chunks/q-g3.d71921f1e4e5b59a.js"], g4: ["./_next/static/chunks/q-g4.350a961db828fec5.js"], g5: ["./_next/static/chunks/q-g5.35762a6ddaec4a36.js"], g6: ["./_next/static/chunks/q-g6.2215747da6852ccd.js"], g7: ["./_next/static/chunks/q-g7.642eba5bc1942a1b.js"], g8: ["./_next/static/chunks/q-g8.33c69f32b303a4f5.js"], g9: ["./_next/static/chunks/q-g9.37c5c632d344526a.js"], u3: ["./_next/static/chunks/q-u3.3e7da9e7ca429a63.js"], x45: ["./_next/static/chunks/q-x45.68fa5e35bd367273.js"]};

// בשם של קבצים ב-_next/static יש טביעה של התוכן: אם הקובץ כבר שמור מגרסה קודמת, מעתיקים אותו ולא מורידים שוב
async function keep(cache, url) {
  const old = url.startsWith("./_next/static/") ? await caches.match(url) : undefined;
  if (old) return cache.put(url, old);
  return cache.add(url);
}

// הכיתות שכבר שמורות במכשיר. עד גרסה 28 כל הכיתות נשמרו מראש (q-gradeN), ומי שהיו לו כולן ממשיך עם כולן
async function savedParts() {
  const parts = new Set();
  for (const name of (await caches.keys()).filter((k) => k.startsWith("noamx-")))
    for (const req of await (await caches.open(name)).keys()) {
      if (/\/q-grade\d+-/.test(req.url)) return Object.keys(QUESTIONS);
      const m = /\/q-(g\d+|u3|x45)\.[0-9a-f]+\.js$/.exec(new URL(req.url).pathname);
      if (m) parts.add(m[1]);
    }
  return [...parts];
}

function keepParts(cache, parts) {
  const files = [...new Set(parts.flatMap((p) => (Object.hasOwn(QUESTIONS, p) ? QUESTIONS[p] : [])))];
  return Promise.all(files.map(async (u) => (await cache.match(u)) || keep(cache, u).catch(() => {})));
}

// האפליקציה מודיעה אילו כיתות נטענו (src/lib/questionLoader.ts), והקבצים שלהן נשמרים לשימוש בלי אינטרנט
self.addEventListener("message", (e) => {
  const parts = e.data && e.data.keep;
  if (Array.isArray(parts)) e.waitUntil(caches.open(CACHE).then((c) => keepParts(c, parts)));
});

self.addEventListener("install", (e) => {
  e.waitUntil(
    (async () => {
      const c = await caches.open(CACHE);
      // ישר מהרשת ולא ממטמון הדפדפן, כדי שהדף והקבצים שלו יהיו מאותה גרסה
      await c.addAll(CORE.map((u) => new Request(u, { cache: "reload" })));
      // אם קובץ מ-APP לא ירד, ההתקנה נכשלת והגרסה הקודמת ממשיכה לעבוד עד הפתיחה הבאה
      await Promise.all(APP.map((u) => keep(c, u)));
      await Promise.all(MORE.map((u) => keep(c, u).catch(() => {})));
      await keepParts(c, await savedParts());
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // דפים: קודם רשת (כדי לקבל עדכונים), ובלי אינטרנט – מהמטמון
  const scope = new URL(self.registration.scope);
  // מטפלים רק בדפים ובקבצים של האפליקציה עצמה. תיקיות אחרות באותה כתובת (למשל אתר המותג ב-site/) לא נוגעים בהן
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname) || url.pathname.startsWith(scope.pathname + "site/")) return;
  if (req.mode === "navigate") {
    const isApp = url.pathname === scope.pathname || url.pathname === scope.pathname + "index.html";
    if (!isApp) return;
    // הדף השמור מתחלף רק בהתקנה של עובד רקע חדש, יחד עם הקבצים שלו. לכן בכל פרסום מעלים את המספר ב-CACHE
    e.respondWith(fetch(req).catch(() => caches.open(CACHE).then((c) => c.match("./index.html"))));
    return;
  }
  // קבצים סטטיים וגופנים: מהמטמון, ובמקביל רענון
  // רק קבצים מהאתר עצמו (אין בקשות לשרתים חיצוניים)
  const cacheable = url.origin === self.location.origin;
  if (!cacheable) return;
  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req)
        .then((res) => {
          if (res && res.ok && res.type === "basic") {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => hit);
      return hit || net;
    }),
  );
});
