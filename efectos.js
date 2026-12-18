// Efectos visuales en el mapa (0.36, de pago): al atacar o lanzar un conjuro contra un objetivo,
// un proyectil sale de tu ficha hacia la del objetivo y, si hay daño, estalla con el color del
// tipo de daño. Son formas temporales que se borran solas (~1,5 s) y todos los ven.
import { esPremium, salaDesbloqueada } from "./premium.js?v=0.37.4";

let OBR = null, avisar = () => {};
const CLAVE = "mr-efectos";
const activo = () => { try { return localStorage.getItem(CLAVE) !== "0"; } catch { return true; } };
const META = "rodeo.mesaderol.hojas/efecto";
const pausa = (ms) => new Promise((r) => setTimeout(r, ms));
async function sdk() { const m = await import("https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm"); if (!m.buildShape) throw new Error("sin SDK"); return m; }

// Tipo de daño por palabras del nombre (conjuro o arma) y del texto.
const TIPOS = [
  [/escarcha|hielo|fr[ií]o|g[ée]lid/i, "#7fdbff", "❄"],
  [/sagrad|radiante|guardi[aá]n de la fe|luz/i, "#ffe066", "✨"],
  [/fuego|llama|abrasador|ardiente|ígne|igne|calor/i, "#ff7a1a", "🔥"],
  [/rel[aá]mpago|rayo|tormenta|choque/i, "#fff35c", "⚡"],
  [/trueno|atronador|onda/i, "#9fb3ff", "💨"],
  [/necr|plaga|vamp[ií]ric|marchit/i, "#8e44ad", "💀"],
  [/[aá]cido/i, "#7bd148", "🧪"],
  [/veneno|venenos/i, "#2ecc71", "☠"],
  [/ps[ií]quic|burla|mente/i, "#ff6ec7", "🌀"],
  [/proyectil m[aá]gico|fuerza|sobrenatural|arcano/i, "#b58cff", "✦"],
];
function estilo(t) { for (const [re, c, e] of TIPOS) if (re.test(t)) return { c, e }; return { c: "#ff4d4d", e: "💥" }; }

async function dibujar({ titulo = "", texto = "", dano = 0 }) {
  const obj = window.__objetivo?.actual?.(); if (!obj?.id) return;
  const desde = window.__hojas?.getD?.().token;
  const m = await sdk();
  const ids = [obj.id, desde].filter(Boolean), its = await OBR.scene.items.getItems(ids);
  const a = its.find((i) => i.id === obj.id); if (!a) return;
  const b = its.find((i) => i.id === desde);
  const dpi = await OBR.scene.grid.getDpi().catch(() => 150);
  const { c, e } = estilo(`${titulo} ${texto}`);
  const nuevo = (x) => ({ ...x, metadata: { [META]: true } });
  // 1) Proyectil de tu ficha al objetivo.
  if (b && b.id !== a.id) {
    const bola = nuevo(m.buildShape().shapeType("CIRCLE").width(dpi * 0.35).height(dpi * 0.35).fillColor(c).fillOpacity(0.9)
      .strokeColor("#ffffff").strokeOpacity(0.8).strokeWidth(3).position(b.position).layer("ATTACHMENT").locked(true).disableHit(true).name("Efecto").build());
    await OBR.scene.items.addItems([bola]);
    for (let k = 1; k <= 6; k++) {
      await pausa(60);
      const f = k / 6, p = { x: b.position.x + (a.position.x - b.position.x) * f, y: b.position.y + (a.position.y - b.position.y) * f };
      await OBR.scene.items.updateItems([bola.id], (l) => { for (const i of l) i.position = p; });
    }
    await OBR.scene.items.deleteItems([bola.id]);
  }
  if (!(dano > 0)) return;
  // 2) Estallido sobre el objetivo.
  const aro = nuevo(m.buildShape().shapeType("CIRCLE").width(dpi).height(dpi).fillColor(c).fillOpacity(0.45).strokeColor(c).strokeWidth(6)
    .position(a.position).scale({ x: 0.4, y: 0.4 }).layer("ATTACHMENT").locked(true).disableHit(true).name("Efecto").build());
  const fs = Math.round(dpi * 0.5);
  const ico = m.buildText ? nuevo(m.buildText().plainText(`${e} ${dano}`).textType("PLAIN").fontSize(fs).fontWeight(700).textAlign("CENTER").width(dpi * 2).height("AUTO")
    .fillColor("#ffffff").strokeColor("#000000").strokeWidth(4).position({ x: a.position.x - dpi, y: a.position.y - dpi * 1.2 })
    .layer("ATTACHMENT").locked(true).disableHit(true).name("Efecto").build()) : null;
  await OBR.scene.items.addItems(ico ? [aro, ico] : [aro]);
  for (let k = 1; k <= 5; k++) {
    await pausa(90);
    const s = 0.4 + k * 0.3;
    await OBR.scene.items.updateItems([aro.id], (l) => { for (const i of l) { i.scale = { x: s, y: s }; if (i.style) i.style.fillOpacity = Math.max(0.05, 0.45 - k * 0.08); } });
  }
  await pausa(700);
  await OBR.scene.items.deleteItems(ico ? [aro.id, ico.id] : [aro.id]);
}

export function iniciarEfectos(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar;
  const obj = window.__objetivo;
  if (obj && !obj.__efectos) {
    const orig = obj.mostrar;
    obj.mostrar = (x) => {
      const r = orig(x);
      if (activo() && (esPremium() || salaDesbloqueada())) dibujar(x).catch((e) => console.warn("Efecto", e));
      return r;
    };
    obj.__efectos = true;
  }
  (window.__menuExtra ||= []).push(() => (document.body.dataset.sys === "d20" ? `<button data-mr-efectos>✨ Efectos de ataques y conjuros en el mapa: ${activo() ? "sí" : "no"} ★</button>` : ""));
  document.addEventListener("click", (ev) => {
    if (!ev.target.closest("[data-mr-efectos]")) return;
    const mn = document.getElementById("mr-menu"); if (mn) mn.hidden = true;
    if (!esPremium() && !salaDesbloqueada()) return avisar("Los efectos en el mapa son de pago (★ Héroe o Leyenda, o una mesa desbloqueada por el máster).");
    try { localStorage.setItem(CLAVE, activo() ? "0" : "1"); } catch {}
    avisar(activo() ? "Efectos en el mapa activados: se ven al atacar o lanzar un conjuro con un objetivo." : "Efectos en el mapa desactivados.");
  });
  // Limpieza: si quedó algún efecto a medias (pestaña cerrada), se borra al abrir.
  OBR.onReady?.(async () => { try { const l = await OBR.scene.items.getItems((i) => i.metadata?.[META]); if (l.length) await OBR.scene.items.deleteItems(l.map((i) => i.id)); } catch {} });
}
