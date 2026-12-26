const CACHE = "personal-standard-v6";
const ASSETS = [
  "./",
  "./index.html",
  "./css/app.css?v=3",
  "./js/app.js?v=3",
  "./manifest.webmanifest",
  "./apple-touch-icon.png?v=2",
  "./icons/icon-192.png?v=2",
  "./icons/icon-512.png?v=2",
  "./icons/favicon-32.png?v=2"
];

function isExternalBypass(url) {
  return url.hostname.indexOf("supabase.co") !== -1 || url.hostname.indexOf("jsdelivr.net") !== -1;
}

function isNetworkFirst(url) {
  const path = url.pathname;
  return path.endsWith("/") ||
    path.endsWith("/index.html") ||
    path.endsWith("/css/app.css") ||
    path.endsWith("/js/app.js") ||
    path.endsWith("/sw.js");
}

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (isExternalBypass(url)) return;
  if (url.origin !== self.location.origin) return;

  if (isNetworkFirst(url)) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy)).catch(() => {});
          return response;
        })
        .catch(() => caches.match(event.request).then((cached) => cached || caches.match("./index.html")))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fetched = fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy)).catch(() => {});
          return response;
        })
        .catch(() => cached);
      return cached || fetched;
    })
  );
});
