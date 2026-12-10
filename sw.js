// Permite abrir la app sin conexión. Con conexión, carga siempre la última versión.
const CACHE = "mis-gastos-app";
const FILES = ["./", "manifest.json", "icono.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  const key = e.request.mode === "navigate" ? "./" : e.request;
  const net = fetch(e.request.url, { cache: "no-cache" }).then(async r => {
    if (r.ok) await (await caches.open(CACHE)).put(key, r.clone());
    return r;
  });
  e.waitUntil(net.catch(() => {}));
  const saved = async () => (await caches.open(CACHE)).match(key);
  const slow = new Promise(ok => setTimeout(ok, 3000)).then(saved);
  e.respondWith(Promise.race([net, slow.then(r => r || net)]).catch(async () => (await saved()) || Response.error()));
});
