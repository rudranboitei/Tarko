// Only shows an offline page. Nothing else is cached, so answers and scores are never stale.
self.addEventListener("install", (e) => e.waitUntil(caches.open("tarko-v6").then((c) => c.add("/offline.html"))));
self.addEventListener("activate", (e) => e.waitUntil(Promise.all([caches.delete("kq-v1"), caches.delete("tarko-v1"), caches.delete("tarko-v3"), caches.delete("tarko-v4"), caches.delete("tarko-v5")])));
self.addEventListener("fetch", (e) => {
  if (e.request.mode === "navigate") e.respondWith(fetch(e.request).catch(() => caches.match("/offline.html")));
});
