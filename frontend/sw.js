const V = "kk-v4", PRECACHE = ["/", "/index.html", "/services.html", "/about.html", "/contact.html", "/dashboard.html",
  "/css/style.css", "/js/config.js", "/js/data.js", "/js/layout.js", "/js/main.js", "/js/hero.js", "/js/dashboard.js", "/icons/icon-192.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(PRECACHE).catch(() => {}))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  // never touch the Vercel API (different origin) or non-GET
  if (r.method !== "GET" || (u.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com|jsdelivr/.test(u.host))) return;
  // same-origin pages + css/js: network first (always fresh), cache only as offline fallback
  if (r.mode === "navigate" || u.origin === location.origin) {
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); return res; })
      .catch(() => caches.match(r).then(m => m || (r.mode === "navigate" ? caches.match("/index.html") : undefined))));
  } else {   // fonts / icon-font from CDN: cache first
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); return res; })));
  }
});