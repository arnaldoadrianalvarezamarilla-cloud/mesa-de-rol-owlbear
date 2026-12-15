// Sustituto mínimo de Owlbear para abrir hojas.html?demo en un navegador normal.
// No hay Dice+ ni sala: las tiradas usan el dado interno y todo se guarda en el navegador.
const subs = {};
let meta = {};
export const OBRdemo = {
  isAvailable: false,
  onReady: (cb) => setTimeout(cb, 0),
  player: { getId: async () => "demo", getName: async () => "Demo" },
  room: { getMetadata: async () => meta, setMetadata: async (u) => { meta = { ...meta, ...u }; } },
  notification: { show: async (m) => { console.info("[aviso]", m); } },
  modal: { open: async ({ url }) => { window.open(url, "_blank"); } },
  broadcast: {
    onMessage(ch, cb) { (subs[ch] ||= []).push(cb); return () => { subs[ch] = subs[ch].filter((x) => x !== cb); }; },
    async sendMessage() {},
  },
};
