const CACHE = "sleep-saver-v6";
const CORE = [
  "/sleep-saver/",
  "/protocol-header.css?v=aventure-3",
  "/protocol-brand.js?v=flottant-1",
  "/hungarian.js?v=commun-3",
  "/preferences.js?v=aventure-3",
  "/site-navigation.js?v=aventure-3",
  "/sleep-saver/styles.css?v=3",
  "/sleep-saver/app.js?v=3",
  "/sleep-saver/components.js",
  "/sleep-saver/screens.js",
  "/sleep-saver/icon.svg",
  "/sleep-saver/manifest.webmanifest"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request)
      .then(response => {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request).then(hit => hit || caches.match("/sleep-saver/")))
  );
});
