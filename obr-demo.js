// Sustituto mínimo de Owlbear para abrir hojas.html?demo en un navegador normal.
// No hay Dice+ ni sala: las tiradas usan el dado interno y todo se guarda en el navegador.
const subs = {};
// Los datos de la sala se comparten entre pestañas de demo (localStorage), para probar
// máster y jugador a la vez: hojas.html?demo (máster) y hojas.html?demo&rol=jugador.
const CL = "mr-demo-sala", rol = new URLSearchParams(location.search).get("rol") === "jugador" ? "PLAYER" : "GM";
const bc = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("mr-demo") : { postMessage() {} };
bc.onmessage = (e) => { const { ch, data } = e.data || {}; (subs[ch] || []).forEach((f) => f({ data })); };
let meta = {}; try { meta = JSON.parse(localStorage.getItem(CL)) || {}; } catch {}
const avisarMeta = () => (subs["__meta"] || []).forEach((f) => f(meta));
addEventListener("storage", (e) => { if (e.key === CL) { try { meta = JSON.parse(e.newValue) || {}; } catch { meta = {}; } avisarMeta(); } });
export const OBRdemo = window.__OBRdemo = {
  isAvailable: false,
  onReady: (cb) => setTimeout(cb, 0),
  // ?demo&rol=jugador simula a un jugador; por defecto, máster.
  player: { getId: async () => (rol === "GM" ? "demo" : "demo-jugador"), getName: async () => (rol === "GM" ? "Demo (máster)" : "Demo (jugador)"), getRole: async () => rol, getSelection: async () => ["ficha-demo"] },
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
    items: {
      _f: [{ id: "ficha-demo", name: "Ficha demo", layer: "CHARACTER", metadata: {} }],
      async getItems(ids) { return this._f.filter((i) => !ids || ids.includes(i.id)); },
      async updateItems(ids, fn) { const xs = this._f.filter((i) => ids.includes(i.id)); fn(xs); (this._s || []).forEach((f) => f(this._f)); },
      onChange(cb) { (this._s ||= []).push(cb); return () => {}; },
    },
  },
  notification: { show: async (m) => { console.info("[aviso]", m); } },
  modal: { open: async ({ url }) => { window.open(url, "_blank"); } },
  broadcast: {
    onMessage(ch, cb) { (subs[ch] ||= []).push(cb); return () => { subs[ch] = subs[ch].filter((x) => x !== cb); }; },
    async sendMessage(ch, data, o = {}) { try { bc.postMessage({ ch, data, de: rol }); } catch {} if (o.destination === "ALL" || o.destination === "LOCAL") (subs[ch] || []).forEach((f) => f({ data })); },
  },
};
