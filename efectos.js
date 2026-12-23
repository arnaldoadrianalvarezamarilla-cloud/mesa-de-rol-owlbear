// Efectos visuales en el mapa (0.36, de pago): al atacar o lanzar un conjuro contra un objetivo,
// un proyectil sale de tu ficha hacia la del objetivo y, si hay daño, estalla con el color del
// tipo de daño. Son formas temporales que se borran solas (~1,5 s) y todos los ven.
import { esPremium, salaDesbloqueada } from "./premium.js?v=0.48.0";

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

// ---------- Conjuros de área (0.42) ----------
// Al resolver un conjuro de área (area.js), la plantilla se enciende con el elemento del daño:
// fuego, hielo, rayo, trueno, ácido, veneno, necrótico, radiante, fuerza o psíquico. Destello sobre
// la forma exacta de la plantilla y chispas repartidas dentro. Se borra solo en ~1,5 s y todos lo ven.
const ELEMENTO = {
  fuego: ["#ff7a1a", "🔥", "#ffd166"], frío: ["#7fdbff", "❄", "#ffffff"], relámpago: ["#fff35c", "⚡", "#9fd3ff"], trueno: ["#9fb3ff", "💨", "#ffffff"],
  ácido: ["#7bd148", "🧪", "#e6ff8a"], veneno: ["#2ecc71", "☠", "#c3f7d3"], necrótico: ["#8e44ad", "💀", "#2b1a33"], radiante: ["#ffe066", "✨", "#ffffff"],
  fuerza: ["#b58cff", "✦", "#ffffff"], psíquico: ["#ff6ec7", "🌀", "#ffffff"], contundente: ["#c9b38a", "💥", "#ffffff"], cortante: ["#d0d6e0", "💥", "#ffffff"], perforante: ["#d0d6e0", "💥", "#ffffff"],
};
const sinTilde = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export function elementoDe(tipo) {
  const t = sinTilde(tipo);
  for (const [k, v] of Object.entries(ELEMENTO)) if (t.includes(sinTilde(k).slice(0, 5))) return v;
  if (/fire/.test(t)) return ELEMENTO.fuego; if (/cold|ice/.test(t)) return ELEMENTO["frío"]; if (/lightning/.test(t)) return ELEMENTO["relámpago"];
  return ["#ff4d4d", "💥", "#ffffff"];
}
// Puntos de la plantilla en coordenadas del mapa (posición + rotación + escala de la forma).
function puntosMundo(pl) {
  const r = ((pl.rotation || 0) * Math.PI) / 180, sx = pl.scale?.x || 1, sy = pl.scale?.y || 1, c = Math.cos(r), sn = Math.sin(r);
  return (pl.points || []).map((p) => { const x = p.x * sx, y = p.y * sy; return { x: pl.position.x + x * c - y * sn, y: pl.position.y + x * sn + y * c }; });
}
function dentro(pt, poly) {
  let ok = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a.y > pt.y) !== (b.y > pt.y) && pt.x < ((b.x - a.x) * (pt.y - a.y)) / (b.y - a.y) + a.x) ok = !ok;
  }
  return ok;
}
export function chispasDentro(poly, n) {
  if (poly.length < 3) return [];
  const xs = poly.map((p) => p.x), ys = poly.map((p) => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), out = [];
  for (let k = 0; k < n * 30 && out.length < n; k++) { const p = { x: x0 + Math.random() * (x1 - x0), y: y0 + Math.random() * (y1 - y0) }; if (dentro(p, poly)) out.push(p); }
  return out;
}
export async function efectoArea(idPlantilla, tipo) {
  if (!OBR || !activo() || !(esPremium() || salaDesbloqueada() || window.__areaDemo)) return;
  const m = await sdk();
  const [pl] = await OBR.scene.items.getItems([idPlantilla]); if (!pl?.points) return;
  const dpi = await OBR.scene.grid.getDpi().catch(() => 150);
  const [c, e, brillo] = elementoDe(tipo), nuevo = (x) => ({ ...x, metadata: { [META]: true } });
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches || !!window.__menosMovimiento;
  const destello = nuevo(m.buildCurve().points(pl.points).closed(true).tension(0).position(pl.position).rotation(pl.rotation || 0).scale(pl.scale || { x: 1, y: 1 })
    .fillColor(c).fillOpacity(0.7).strokeColor(brillo).strokeOpacity(0.9).strokeWidth(8).layer("ATTACHMENT").locked(true).disableHit(true).name("Efecto").build());
  const poly = puntosMundo(pl), area = Math.abs(poly.reduce((s, p, i) => { const q = poly[(i + 1) % poly.length]; return s + p.x * q.y - q.x * p.y; }, 0) / 2);
  const n = Math.max(4, Math.min(14, Math.round(area / (dpi * dpi) / 2)));
  const centros = {};
  const chispas = m.buildText ? chispasDentro(poly, n).map((p) => { const it = nuevo(m.buildText().plainText(e).textType("PLAIN").fontSize(Math.round(dpi * 0.55)).textAlign("CENTER").textAlignVertical("MIDDLE").width(dpi).height(dpi)
    .fillColor(brillo).position({ x: p.x - dpi / 4, y: p.y - dpi / 4 }).scale({ x: 0.5, y: 0.5 }).layer("ATTACHMENT").locked(true).disableHit(true).name("Efecto").build()); centros[it.id] = p; return it; }) : [];
  await OBR.scene.items.addItems([destello, ...chispas]);
  const ids = [destello.id, ...chispas.map((x) => x.id)];
  try {
    const pasos = quieto ? 1 : 7;
    for (let k = 1; k <= pasos; k++) {
      await pausa(quieto ? 900 : 140);
      const parpadeo = /⚡/.test(e) ? (k % 2 ? 0.15 : 0.75) : Math.max(0.05, 0.7 - k * 0.09);
      const s = 0.5 + k * 0.14;
      await OBR.scene.items.updateItems(ids, (l) => { for (const i of l) {
        if (i.id === destello.id) { if (i.style) i.style.fillOpacity = parpadeo; }
        else { const c = centros[i.id]; i.scale = { x: s, y: s }; if (c) i.position = { x: c.x - (dpi / 2) * s, y: c.y - (dpi / 2) * s }; } // crece desde su centro, sin moverse
      } });
    }
  } finally { await OBR.scene.items.deleteItems(ids).catch(() => {}); }
}

export function iniciarEfectos(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar;
  window.__efectoArea = (id, tipo) => efectoArea(id, tipo).catch((e) => console.warn("Efecto de área", e));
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
  (window.__menuExtra ||= []).push(() => (document.body.dataset.sys === "d20" ? `<button data-mr-efectos>Efectos de ataques y conjuros en el mapa: ${activo() ? "sí" : "no"} ★</button>` : ""));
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
