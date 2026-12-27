// NoamX – עובד רקע לשימוש בלי אינטרנט
const CACHE = "noamx-v27";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./fonts/heebo.css", "./icons/icon-192.png", "./icons/icon-512.png"];
// שתי הרשימות מתמלאות ב-scripts/postbuild.mjs. APP: מה שבלעדיו האפליקציה לא נפתחת. MORE: מבחנים, סטטיסטיקה וגופנים
const APP = ["./_next/static/css/4d7a8689a1c9b23c.css", "./_next/static/css/d98db649d72bf85d.css", "./_next/static/chunks/webpack-c12024cf1d879006.js", "./_next/static/chunks/4bd1b696-c023c6e3521b1417.js", "./_next/static/chunks/255-10e97c251ad6d290.js", "./_next/static/chunks/main-app-b32d22477c1fdb45.js", "./_next/static/chunks/app/error-ad539d8fc90e5c93.js", "./_next/static/chunks/q-grade9-83915a4cf6339ed1.js", "./_next/static/chunks/q-grade8-b709bb936c0d0d98.js", "./_next/static/chunks/q-grade7-79db1a34e0a522a8.js", "./_next/static/chunks/q-grade6-22ce6c47ae564e37.js", "./_next/static/chunks/q-grade5-495bfb3f6074a35a.js", "./_next/static/chunks/q-grade4-05d575dd83236355.js", "./_next/static/chunks/q-grade3-e7d7f6a349536d9f.js", "./_next/static/chunks/q-grade2-6c0af2d99bfc9e27.js", "./_next/static/chunks/q-grade12-43127a20cc334544.js", "./_next/static/chunks/q-grade11-20bd2eac6be7ad66.js", "./_next/static/chunks/q-grade1-e759288ae5e3cd3f.js", "./_next/static/chunks/d3ac728e-75221fa8d98c5950.js", "./_next/static/chunks/591-dbac0357b174dced.js", "./_next/static/chunks/app/page-22565aaf5ef4da10.js", "./_next/static/chunks/app/global-error-35a0d94bbbae092b.js"];
const MORE = ["./_next/static/chunks/103.1961e487037549ca.js", "./_next/static/chunks/128.88ff6df32cffcb6c.js", "./_next/static/chunks/15.1b27cbb705954caf.js", "./_next/static/chunks/963.4d25e26b7bd0e2f9.js", "./_next/static/media/KaTeX_AMS-Regular.a79f1c31.woff2", "./_next/static/media/KaTeX_Caligraphic-Bold.ec17d132.woff2", "./_next/static/media/KaTeX_Caligraphic-Regular.55fac258.woff2", "./_next/static/media/KaTeX_Fraktur-Bold.d42a5579.woff2", "./_next/static/media/KaTeX_Fraktur-Regular.d3c882a6.woff2", "./_next/static/media/KaTeX_Main-Bold.c3fb5ac2.woff2", "./_next/static/media/KaTeX_Main-BoldItalic.6f2bb1df.woff2", "./_next/static/media/KaTeX_Main-Italic.8916142b.woff2", "./_next/static/media/KaTeX_Main-Regular.0462f03b.woff2", "./_next/static/media/KaTeX_Math-BoldItalic.572d331f.woff2", "./_next/static/media/KaTeX_Math-Italic.f28c23ac.woff2", "./_next/static/media/KaTeX_SansSerif-Bold.8c5b5494.woff2", "./_next/static/media/KaTeX_SansSerif-Italic.3b1e59b3.woff2", "./_next/static/media/KaTeX_SansSerif-Regular.ba21ed5f.woff2", "./_next/static/media/KaTeX_Script-Regular.03e9641d.woff2", "./_next/static/media/KaTeX_Size1-Regular.eae34984.woff2", "./_next/static/media/KaTeX_Size2-Regular.5916a24f.woff2", "./_next/static/media/KaTeX_Size3-Regular.b4230e7e.woff2", "./_next/static/media/KaTeX_Size4-Regular.10d95fd3.woff2", "./_next/static/media/KaTeX_Typewriter-Regular.a8709e36.woff2", "./fonts/heebo-hebrew-400-normal.woff2", "./fonts/heebo-hebrew-500-normal.woff2", "./fonts/heebo-hebrew-600-normal.woff2", "./fonts/heebo-hebrew-700-normal.woff2", "./fonts/heebo-hebrew-800-normal.woff2", "./fonts/heebo-hebrew-900-normal.woff2", "./fonts/heebo-latin-400-normal.woff2", "./fonts/heebo-latin-500-normal.woff2", "./fonts/heebo-latin-600-normal.woff2", "./fonts/heebo-latin-700-normal.woff2", "./fonts/heebo-latin-800-normal.woff2", "./fonts/heebo-latin-900-normal.woff2"];

// בשם של קבצים ב-_next/static יש טביעה של התוכן: אם הקובץ כבר שמור מגרסה קודמת, מעתיקים אותו ולא מורידים שוב
async function keep(cache, url) {
  const old = url.startsWith("./_next/static/") ? await caches.match(url) : undefined;
  if (old) return cache.put(url, old);
  return cache.add(url);
}

self.addEventListener("install", (e) => {
  e.waitUntil(
    (async () => {
      const c = await caches.open(CACHE);
      // ישר מהרשת ולא ממטמון הדפדפן, כדי שהדף והקבצים שלו יהיו מאותה גרסה
      await c.addAll(CORE.map((u) => new Request(u, { cache: "reload" })));
      // אם קובץ מ-APP לא ירד, ההתקנה נכשלת והגרסה הקודמת ממשיכה לעבוד עד הפתיחה הבאה
      await Promise.all(APP.map((u) => keep(c, u)));
      await Promise.all(MORE.map((u) => keep(c, u).catch(() => {})));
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
