const CACHE_NAME = "pracownicy-cache-v1";
const ASSETS = [
  "/",
  "/manifest-terminal.webmanifest",
  "/manifest-worker.webmanifest",
  "/manifest-admin.webmanifest",
  "/next.svg",
  "/globe.svg",
  "/file.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))),
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  event.respondWith(
    caches.match(req).then((cached) => {
      const fetchPromise = fetch(req).then((network) => {
        const copy = network.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        return network;
      }).catch(() => cached);
      return cached || fetchPromise;
    }),
  );
});
