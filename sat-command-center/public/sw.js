const SHELL_CACHE = "sat-command-center-shell-v3";
const DATA_CACHE = "sat-command-center-data-v1";
const SHELL = ["/", "/index.html", "/assets/app.js", "/assets/styles.css", "/manifest.webmanifest", "/favicon.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => ![SHELL_CACHE, DATA_CACHE].includes(key)).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || request.method !== "GET") return;
  if (url.pathname.startsWith("/api/")) {
    event.respondWith((async () => {
      const cache = await caches.open(DATA_CACHE);
      try {
        const response = await fetch(request);
        if (response.ok) cache.put(request, response.clone());
        return response;
      } catch (error) {
        const fallback = await cache.match(request);
        if (fallback) return fallback;
        throw error;
      }
    })());
    return;
  }
  // Network-first for application assets: users must receive updates, with cache as offline fallback.
  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response.ok && (url.pathname === "/" || url.pathname.startsWith("/assets/") || SHELL.includes(url.pathname))) {
        const cache = await caches.open(SHELL_CACHE);
        await cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      const cached = await caches.match(request);
      if (cached) return cached;
      const fallback = await caches.match("/index.html");
      if (fallback && (url.pathname === "/" || !url.pathname.includes("."))) return fallback;
      throw error;
    }
  })());
});
