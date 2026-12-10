// Offline-Unterstützung: App-Dateien werden zwischengespeichert. Daten kommen live aus Supabase.
const CACHE = "schmankerl-v40";
const SHELL = ["./", "index.html", "config.js", "vendor/supabase.js", "art.js?v=28", "manifest.webmanifest", "icons/icon-192-w.png", "icons/apple-touch-icon-w.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.hostname.endsWith("supabase.co") || url.hostname.endsWith("supabase.in")) return; // Daten nie aus dem Cache
  const isFont = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (url.origin !== location.origin && !isFont) return;
  if (req.mode === "navigate" || url.pathname.endsWith("index.html") || url.pathname.endsWith("config.js") || url.pathname.endsWith("art.js")) {
    // Immer zuerst die neueste Version holen, offline den Zwischenspeicher nutzen
    e.respondWith(fetch(req, { cache: "no-cache" }).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); return r; }).catch(() => caches.match(req).then(r => r || caches.match("index.html"))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok || r.type === "opaque") { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); } return r; })));
});
