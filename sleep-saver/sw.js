const ROOT = self.registration.scope;
const PREFIX = 'copy20261120-sleep-saver:' + ROOT + ':';
const CACHE = PREFIX + '7';
const CORE = [
  ROOT,
  new URL("../protocol-header.css?v=aventure-3", ROOT).href,
  new URL("../protocol-brand.js?v=flottant-1", ROOT).href,
  new URL("../hungarian.js?v=commun-3", ROOT).href,
  new URL("../preferences.js?v=aventure-3", ROOT).href,
  new URL("../site-navigation.js?v=aventure-3", ROOT).href,
  new URL("styles.css?v=3", ROOT).href,
  new URL("app.js?v=4", ROOT).href,
  new URL("components.js", ROOT).href,
  new URL("screens.js", ROOT).href,
  new URL("icon.svg", ROOT).href,
  new URL("manifest.webmanifest", ROOT).href
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response.ok && response.status !== 206) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE).then(cache => cache.put(event.request, copy)).catch(() => {}));
        }
        return response;
      })
      .catch(() => caches.open(CACHE).then(cache => cache.match(event.request).then(hit => hit || (event.request.mode === "navigate" ? cache.match(ROOT) : Response.error()))))
  );
});
