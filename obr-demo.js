// Sustituto mínimo de Owlbear para abrir hojas.html?demo en un navegador normal.
// No hay Dice+ ni sala: las tiradas usan el dado interno y todo se guarda en el navegador.
const subs = {};
// Los datos de la sala se comparten entre pestañas de demo (localStorage), para probar
// máster y jugador a la vez: hojas.html?demo (máster) y hojas.html?demo&rol=jugador.
const CL = "mr-demo-sala", rol = new URLSearchParams(location.search).get("rol") === "jugador" ? "PLAYER" : "GM";
let rolDemo = rol;
const bc = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("mr-demo") : { postMessage() {} };
bc.onmessage = (e) => { const { ch, data } = e.data || {}; (subs[ch] || []).forEach((f) => f({ data })); };
let meta = {}; try { meta = JSON.parse(localStorage.getItem(CL)) || {}; } catch {}
const avisarMeta = () => (subs["__meta"] || []).forEach((f) => f(meta));
addEventListener("storage", (e) => { if (e.key === CL) { try { meta = JSON.parse(e.newValue) || {}; } catch { meta = {}; } avisarMeta(); } });
export const OBRdemo = window.__OBRdemo = {
  isAvailable: false,
  onReady: (cb) => setTimeout(cb, 0),
  // ?demo&rol=jugador simula a un jugador; por defecto, máster.
  player: { getId: async () => (rol === "GM" ? "demo" : "demo-jugador"), getName: async () => (rol === "GM" ? "Demo (máster)" : "Demo (jugador)"), getRole: async () => rolDemo, getSelection: async () => ["ficha-demo"],
    onChange: (cb) => { (subs["__jugador"] ||= []).push(cb); return () => {}; } },
  // Para probar el cambio de rol: __OBRdemo.cambiarRol("GM")
  cambiarRol(r) { rolDemo = r; (subs["__jugador"] || []).forEach((f) => f({ id: "demo", name: "Demo", role: r })); },
  viewport: { getWidth: async () => 1000, getHeight: async () => 800, inverseTransformPoint: async (p) => p },
  party: {
    getPlayers: async () => [rol === "GM" ? { id: "demo-jugador", name: "Demo (jugador)", role: "PLAYER" } : { id: "demo", name: "Demo (máster)", role: "GM" }],
    onChange: () => () => {},
  },
  room: {
    getMetadata: async () => meta,
    setMetadata: async (u) => { meta = { ...meta, ...u }; try { localStorage.setItem(CL, JSON.stringify(meta)); } catch {} avisarMeta(); },
    onMetadataChange: (cb) => { (subs["__meta"] ||= []).push(cb); return () => {}; },
  },
  // Escena mínima con una ficha seleccionada, para probar la iniciativa.
  scene: {
    isReady: async () => true,
    grid: { getDpi: async () => 150, getScale: async () => ({ raw: "1.5m", parsed: { multiplier: 1.5, unit: "m", digits: 1 } }) },
    items: {
      _f: [{ id: "ficha-demo", name: "Ficha demo", layer: "CHARACTER", position: { x: 500, y: 400 }, image: { width: 300, height: 300 }, grid: { dpi: 300 }, scale: { x: 0.5, y: 0.5 }, metadata: {} }, { id: "goblin-1", name: "Goblin", layer: "CHARACTER", position: { x: 800, y: 400 }, metadata: {} }, { id: "goblin-2", name: "Goblin arquero", layer: "CHARACTER", position: { x: 500, y: 1400 }, metadata: {} }],
      async getItems(ids) { return this._f.filter((i) => !ids || ids.includes(i.id)); },
      async updateItems(ids, fn) { const xs = this._f.filter((i) => ids.includes(i.id)); for (const x of xs) x.metadata = JSON.parse(JSON.stringify(x.metadata || {})); fn(xs); (this._s || []).forEach((f) => f(this._f)); },
      onChange(cb) { (this._s ||= []).push(cb); return () => {}; },
      async addItems(xs) { this._f.push(...xs); (this._s || []).forEach((f) => f(this._f)); },
      async deleteItems(ids) { this._f = this._f.filter((i) => !ids.includes(i.id)); (this._s || []).forEach((f) => f(this._f)); },
    },
  },
  notification: { show: async (m) => { console.info("[aviso]", m); } },
  modal: { open: async ({ url }) => { window.open(url, "_blank"); } },
  broadcast: {
    onMessage(ch, cb) { (subs[ch] ||= []).push(cb); return () => { subs[ch] = subs[ch].filter((x) => x !== cb); }; },
    async sendMessage(ch, data, o = {}) { try { bc.postMessage({ ch, data, de: rol }); } catch {} if (o.destination === "ALL" || o.destination === "LOCAL") (subs[ch] || []).forEach((f) => f({ data })); },
  },
};
