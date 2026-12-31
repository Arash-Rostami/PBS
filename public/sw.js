const CACHE = "pbs-v1";
const HASHED = "/_next/static/";
const SKIP = /\.(mp4|webm|pdf)$/i;

const cacheable = (url) => url.origin === self.location.origin && !url.pathname.startsWith("/api/") && !SKIP.test(url.pathname);
const cached = (request) => caches.match(request, { ignoreVary: true });

const save = (request, response) => {
  if (response.status === 200) {
    const copy = response.clone();
    caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
  }
  return response;
};

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then((cache) => cache.add("/")));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener("message", (event) => {
  const urls = event.data.filter((url) => cacheable(new URL(url)));
  event.waitUntil(caches.open(CACHE).then(async (cache) => {
    const old = (await cache.keys()).filter((request) => request.url.includes(HASHED) && !urls.includes(request.url));
    await Promise.all(old.map((request) => cache.delete(request)));
    await Promise.allSettled(urls.map(async (url) => (await cached(url)) || cache.add(url)));
  }));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || request.headers.has("range") || !cacheable(url)) return;
  const keep = !(request.mode === "navigate" && url.search);
  const network = () => fetch(request).then((response) => keep ? save(request, response) : response);
  event.respondWith(url.pathname.startsWith(HASHED)
    ? cached(request).then((hit) => hit || network())
    : network().catch(async () => (await cached(request)) || (request.mode === "navigate" && await cached("/")) || Response.error()));
});
