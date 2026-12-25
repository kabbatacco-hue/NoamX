// NoamX – עובד רקע לשימוש בלי אינטרנט
const CACHE = "noamx-v13";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./fonts/heebo.css", "./icons/icon-192.png", "./icons/icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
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
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok && res.type === "basic") {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put("./index.html", copy));
          }
          return res;
        })
        .catch(() => caches.match("./index.html")),
    );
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
