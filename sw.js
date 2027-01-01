// NoamX – עובד רקע לשימוש בלי אינטרנט
const CACHE = "noamx-v43";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./fonts/heebo.css", "./icons/icon-192.png", "./icons/icon-512.png"];
// שתי הרשימות מתמלאות ב-scripts/postbuild.mjs. APP: מה שבלעדיו האפליקציה לא נפתחת. MORE: מבחנים, סטטיסטיקה וגופנים
const APP = ["./_next/static/css/4d7a8689a1c9b23c.css", "./_next/static/css/6352a4e393d5dc99.css", "./_next/static/chunks/webpack-2bccda23e4a5c68f.js", "./_next/static/chunks/8e872b0e-c0589a5cc3eef0a5.js", "./_next/static/chunks/573-d8ffcfa1209e4803.js", "./_next/static/chunks/main-app-b88fea9547f25d24.js", "./_next/static/chunks/app/error-6e57774fe96126ab.js", "./_next/static/chunks/6d3b98aa-ece7a41fefb2c9be.js", "./_next/static/chunks/916-53c97a8bf293d78d.js", "./_next/static/chunks/app/page-7d91ba6e3c9a9adb.js", "./_next/static/chunks/app/global-error-6dcec2c6d684a10f.js"];
const MORE = ["./_next/static/chunks/11.b5f03c757da55449.js", "./_next/static/chunks/135.536d406f158087c9.js", "./_next/static/chunks/341.6c8f5f5c28804bf3.js", "./_next/static/chunks/503.65ded3497c9c1895.js", "./_next/static/chunks/765.cb4af997611d8174.js", "./_next/static/chunks/813.cf28c6fb303ea615.js", "./_next/static/media/KaTeX_AMS-Regular.a79f1c31.woff2", "./_next/static/media/KaTeX_Caligraphic-Bold.ec17d132.woff2", "./_next/static/media/KaTeX_Caligraphic-Regular.55fac258.woff2", "./_next/static/media/KaTeX_Fraktur-Bold.d42a5579.woff2", "./_next/static/media/KaTeX_Fraktur-Regular.d3c882a6.woff2", "./_next/static/media/KaTeX_Main-Bold.c3fb5ac2.woff2", "./_next/static/media/KaTeX_Main-BoldItalic.6f2bb1df.woff2", "./_next/static/media/KaTeX_Main-Italic.8916142b.woff2", "./_next/static/media/KaTeX_Main-Regular.0462f03b.woff2", "./_next/static/media/KaTeX_Math-BoldItalic.572d331f.woff2", "./_next/static/media/KaTeX_Math-Italic.f28c23ac.woff2", "./_next/static/media/KaTeX_SansSerif-Bold.8c5b5494.woff2", "./_next/static/media/KaTeX_SansSerif-Italic.3b1e59b3.woff2", "./_next/static/media/KaTeX_SansSerif-Regular.ba21ed5f.woff2", "./_next/static/media/KaTeX_Script-Regular.03e9641d.woff2", "./_next/static/media/KaTeX_Size1-Regular.eae34984.woff2", "./_next/static/media/KaTeX_Size2-Regular.5916a24f.woff2", "./_next/static/media/KaTeX_Size3-Regular.b4230e7e.woff2", "./_next/static/media/KaTeX_Size4-Regular.10d95fd3.woff2", "./_next/static/media/KaTeX_Typewriter-Regular.a8709e36.woff2", "./fonts/heebo-hebrew-400-normal.woff2", "./fonts/heebo-hebrew-500-normal.woff2", "./fonts/heebo-hebrew-600-normal.woff2", "./fonts/heebo-hebrew-700-normal.woff2", "./fonts/heebo-hebrew-800-normal.woff2", "./fonts/heebo-hebrew-900-normal.woff2", "./fonts/heebo-latin-400-normal.woff2", "./fonts/heebo-latin-500-normal.woff2", "./fonts/heebo-latin-600-normal.woff2", "./fonts/heebo-latin-700-normal.woff2", "./fonts/heebo-latin-800-normal.woff2", "./fonts/heebo-latin-900-normal.woff2"];
// השאלות: קובץ לכל כיתה (g1 עד g12) ולמסלול של 3 יחידות (u3). שומרים רק את הכיתות שהתלמיד פתח
const QUESTIONS = {g1: ["./_next/static/chunks/q-g1.6d6c5a7facbc13f5.js"], g10: ["./_next/static/chunks/q-g10.207b422e19ab02ea.js"], g11: ["./_next/static/chunks/q-g11.c41ce6bf44f3355b.js"], g12: ["./_next/static/chunks/q-g12.caccb52fa45a868f.js"], g2: ["./_next/static/chunks/q-g2.a5588fed58d8cbea.js"], g3: ["./_next/static/chunks/q-g3.d13c621182b14964.js"], g4: ["./_next/static/chunks/q-g4.24d7f2cdbbd4715e.js"], g5: ["./_next/static/chunks/q-g5.220c4e3c9ce0141d.js"], g6: ["./_next/static/chunks/q-g6.c123716c4f705b3c.js"], g7: ["./_next/static/chunks/q-g7.a680748263cf848f.js"], g8: ["./_next/static/chunks/q-g8.7d643e03cdb85de5.js"], g9: ["./_next/static/chunks/q-g9.29b72c9c4cc1fd77.js"], u3: ["./_next/static/chunks/q-u3.c2c7396813af7b62.js"], x45: ["./_next/static/chunks/q-x45.c116a04983dc48e5.js"]};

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
