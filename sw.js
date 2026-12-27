const CACHE_NAME = "money-simple-shell-v2";
const OFFLINE_URL = "/offline.html";

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      cache.addAll(["/", OFFLINE_URL, "/style.css"])
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name !== CACHE_NAME).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || event.request.mode !== "navigate") return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(event.request);
      if (response && response.ok) {
        cache.put(event.request, response.clone()).catch(() => {});
      }
      return response;
    } catch (error) {
      const savedPage = await cache.match(event.request, { ignoreSearch: true });
      if (savedPage) return savedPage;
      const offlinePage = await cache.match(OFFLINE_URL);
      if (offlinePage) return offlinePage;
      return new Response(
        "<!doctype html><html lang=\"en\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Offline | Money Simple</title><body><h1>You are offline</h1><p>This page is not available offline yet. Please reconnect and try again.</p><p><a href=\"/\">Money Simple home</a></p></body></html>",
        { headers: { "Content-Type": "text/html; charset=utf-8" }, status: 200 }
      );
    }
  })());
});
