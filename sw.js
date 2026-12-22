// Modo sin conexión (0.42): guarda una copia de los archivos de la extensión para que la hoja siga
// abriendo y funcionando aunque se corte internet en la mesa física (sobre todo la hoja del celular,
// hojas.html?demo&rol=jugador&movil). Los personajes ya se guardan en el navegador; esto cubre el código.
//  · Archivos propios: primero la red (siempre la versión nueva); sin red, la copia guardada.
//  · SDK de Owlbear y fuentes: primero la copia guardada (no cambian).
//  · Llamadas al servidor (cuentas, nube) y Discord: nunca se guardan.
const CACHE = "mr-sin-conexion-1";
const BASE = new URL("./", self.location).pathname;
const INICIO = ["hojas.html", "app.webmanifest", "icon.svg", "img/marca/rolario-app.svg", "extension.css", "diseno.css", "tema.css", "skins.css"];
const FIJOS = /^https:\/\/(cdn\.jsdelivr\.net\/npm\/@owlbear-rodeo\/sdk@|fonts\.(googleapis|gstatic)\.com\/)/;

self.addEventListener("install", (ev) => {
  ev.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(INICIO.map((f) => c.add(BASE + f)))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (ev) => {
  ev.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("mr-sin-conexion-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

// Guarda la respuesta y borra versiones viejas del mismo archivo (?v= distinto) para no llenar el disco.
async function guardar(req, res) {
  const c = await caches.open(CACHE), u = new URL(req.url);
  await c.put(req, res);
  if (u.origin !== self.location.origin) return;
  const v = u.searchParams.get("v"); if (!v) return;
  for (const k of await c.keys()) { const x = new URL(k.url), xv = x.searchParams.get("v"); if (x.pathname === u.pathname && xv && xv !== v && !/\.html$/.test(x.pathname)) await c.delete(k); }
}

self.addEventListener("fetch", (ev) => {
  const req = ev.request;
  if (req.method !== "GET") return;
  const u = new URL(req.url);
  if (FIJOS.test(req.url)) {
    ev.respondWith(caches.match(req).then((r) => r || fetch(req).then((res) => { if (res.ok || res.type === "opaque") guardar(req, res.clone()); return res; })));
    return;
  }
  if (u.origin !== self.location.origin || !u.pathname.startsWith(BASE) || u.pathname.includes("/servidor/")) return;
  ev.respondWith(fetch(req).then((res) => { if (res.ok) guardar(req, res.clone()); return res; })
    .catch(async () => (await caches.match(req)) || (await caches.match(req, { ignoreSearch: true })) || new Response("Sin conexión", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } })));
});
