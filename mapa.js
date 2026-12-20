// Fichas del mapa: PG, CA y condiciones de cualquier ficha (personajes unidos a una hoja,
// criaturas del bestiario o fichas con «Stat Bubbles for D&D»), iconos de condición sobre la ficha
// y aplicar daño o curación. Lo usan la hoja (token.js) y el menú contextual (condiciones.html).
// Condiciones del SRD 5.1 / 5.2.1 (CC BY 4.0), con nombres y textos propios.

export const META_PJ = "rodeo.mesaderol.hojas/pj";          // { n, pg, pgMax, tmp, ca, jugador }
export const META_M = "rodeo.mesaderol.hojas/monstruo";     // del bestiario: { pg, pgMax, ca, ... }
export const META_COND = "rodeo.mesaderol.hojas/cond";      // { l: [claves], agot: 0–6, conc: "" }
export const META_ICONO = "rodeo.mesaderol.hojas/icono";    // { de: id de la ficha }
export const BURBUJAS = "com.owlbear-rodeo-bubbles-extension/metadata";

export const CONDICIONES = [
  ["asustado", "Asustado", "😱", "Desventaja en pruebas y ataques mientras ve la fuente del miedo; no puede acercarse a ella."],
  ["aturdido", "Aturdido", "😵", "Incapacitado; falla salvaciones de Fuerza y Destreza; los ataques contra él tienen ventaja."],
  ["agarrado", "Agarrado", "✊", "Velocidad 0 mientras dure el agarre."],
  ["apresado", "Apresado", "⛓️", "Velocidad 0; desventaja al atacar y en salvaciones de Destreza; los ataques contra él tienen ventaja."],
  ["cegado", "Cegado", "🙈", "No ve; falla pruebas que piden vista; sus ataques tienen desventaja y los ataques contra él, ventaja."],
  ["derribado", "Derribado", "🛌", "Solo se arrastra; desventaja al atacar; ataques cuerpo a cuerpo contra él con ventaja, a distancia con desventaja."],
  ["envenenado", "Envenenado", "🤢", "Desventaja en tiradas de ataque y pruebas de característica."],
  ["hechizado", "Hechizado", "💘", "No puede atacar a quien lo hechizó; ese ser tiene ventaja social con él."],
  ["incapacitado", "Incapacitado", "💫", "No puede hacer acciones ni reacciones."],
  ["inconsciente", "Inconsciente", "💤", "Incapacitado, suelta lo que lleva y cae derribado; los golpes a 1,5 m son críticos."],
  ["invisible", "Invisible", "👻", "No se le ve sin magia; sus ataques tienen ventaja y los ataques contra él, desventaja."],
  ["paralizado", "Paralizado", "⚡", "Incapacitado y no se mueve; los golpes a 1,5 m son críticos."],
  ["petrificado", "Petrificado", "🗿", "Convertido en piedra: incapacitado, resiste todo el daño."],
  ["sordo", "Ensordecido", "🔇", "No oye; falla pruebas que piden oído."],
];
const ICONO = Object.fromEntries(CONDICIONES.map(([k, , i]) => [k, i]));

// ---------- Defensas de un monstruo (0.38): resistencias, vulnerabilidades, inmunidades y salvaciones ----------
import { MONSTRUOS } from "./bestiario-datos.js?v=0.40.1";
const TIPOS_DANO = ["ácido", "contundente", "cortante", "frío", "fuego", "fuerza", "necrótico", "perforante", "psíquico", "radiante", "relámpago", "trueno", "veneno"];
const INGLES = { acid: "ácido", bludgeoning: "contundente", slashing: "cortante", cold: "frío", fire: "fuego", force: "fuerza", necrotic: "necrótico", piercing: "perforante", psychic: "psíquico", radiant: "radiante", lightning: "relámpago", thunder: "trueno", poison: "veneno" };
const sinTilde = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
// "Cortante", "fuego y radiante", "Slashing" → "cortante" (el primero que se reconoce).
export function tipoDano(t) {
  const x = sinTilde(t); if (!x) return "";
  for (const [en, es] of Object.entries(INGLES)) if (x.includes(en)) return es;
  let mejor = "", pos = 1e9;
  for (const k of TIPOS_DANO) { const i = x.indexOf(sinTilde(k)); if (i >= 0 && i < pos) { pos = i; mejor = k; } }
  return mejor;
}
const AB_SV = ["fue", "des", "con", "int", "sab", "car"];
export function defensasDe(it) {
  const mo = it?.metadata?.[META_M]; if (!mo) return null;
  const m = (mo.id && MONSTRUOS.find((x) => x.id === mo.id)) || mo.def || null;
  if (!m) return null;
  const ab = Array.isArray(m.ab) ? m.ab : m.ab && typeof m.ab === "object" ? AB_SV.map((k) => +m.ab[k] || 10) : null;
  const salv = {}; for (const x of String(m.salv || "").split(",")) { const r = /(FUE|DES|CON|INT|SAB|CAR)\s*([+\-−]\s*\d+)/i.exec(x); if (r) salv[r[1].toLowerCase()] = +r[2].replace(/[−\s]/g, (c) => (c === "−" ? "-" : "")); }
  return { vul: sinTilde(m.vul), resi: sinTilde(m.resi), inm: sinTilde(m.inm), ab, salv };
}
// Bonificador de salvación del monstruo para una característica ("des").
export function salvacionDe(def, k) {
  if (!def) return null; if (def.salv[k] != null) return def.salv[k];
  const i = AB_SV.indexOf(k); return def.ab && i >= 0 ? Math.floor((def.ab[i] - 10) / 2) : null;
}
// Daño ajustado por defensas: inmune → 0, resistente → mitad, vulnerable → doble.
export function ajustarDano(def, tipo, n) {
  const t = sinTilde(tipoDano(tipo));
  if (!def || !t || !n) return { n, nota: "" };
  const esta = (s) => new RegExp(`(^|[^a-z])${t}`).test(s || "");
  const es = tipoDano(tipo);
  if (esta(def.inm)) return { n: 0, nota: `inmune a ${es}` };
  if (esta(def.resi)) return { n: Math.floor(n / 2), nota: `resistente a ${es}${/no magic/.test(def.resi) && ["contundente", "perforante", "cortante"].includes(es) ? " (si el arma no es mágica)" : ""}` };
  if (esta(def.vul)) return { n: n * 2, nota: `vulnerable a ${es}` };
  return { n, nota: "" };
}

let sdkMod = null;
async function sdk() {
  if (sdkMod) return sdkMod;
  try { sdkMod = await import("https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm"); } catch { sdkMod = {}; }
  return sdkMod;
}

// Datos de vida de una ficha, sea del tipo que sea. null si no sabemos sus PG.
export function vidaDe(it) {
  const m = it?.metadata || {}, pj = m[META_PJ], mo = m[META_M], b = m[BURBUJAS];
  if (pj) return { tipo: "pj", pg: +pj.pg || 0, pgMax: +pj.pgMax || 0, tmp: +pj.tmp || 0, ca: +pj.ca || null };
  if (mo) return { tipo: "monstruo", pg: +mo.pg || 0, pgMax: +mo.pgMax || 0, tmp: 0, ca: +mo.ca || null };
  if (b && b["max health"] != null) return { tipo: "burbujas", pg: +b.health || 0, pgMax: +b["max health"] || 0, tmp: +b["temporary health"] || 0, ca: +b["armor class"] || null };
  return null;
}
export const caDe = (it) => vidaDe(it)?.ca ?? null;
export const condDe = (it) => it?.metadata?.[META_COND] || { l: [], agot: 0, conc: "" };

// Resta (n > 0) o suma (n < 0) PG en la ficha. Los PG temporales se gastan primero.
export async function aplicarDano(OBR, id, n) {
  let res = null;
  await OBR.scene.items.updateItems([id], (its) => {
    for (const it of its) {
      const v = vidaDe(it); if (!v) continue;
      let { pg, tmp } = v;
      if (n > 0) { const t = Math.min(tmp, n); tmp -= t; pg = Math.max(0, pg - (n - t)); }
      else pg = Math.min(v.pgMax || pg - n, pg - n);
      const m = it.metadata;
      if (m[META_PJ]) Object.assign(m[META_PJ], { pg, tmp });
      if (m[META_M]) m[META_M].pg = pg;
      if (m[BURBUJAS]) Object.assign(m[BURBUJAS], { health: pg, "temporary health": tmp });
      res = { nombre: it.name, pg, pgMax: v.pgMax, tipo: v.tipo };
    }
  });
  return res;
}

// Tamaño en píxeles de escena de una ficha (para poner los iconos encima).
async function tamano(OBR, it) {
  try {
    const dpi = await OBR.scene.grid.getDpi();
    if (it.image && it.grid?.dpi) return { w: (it.image.width / it.grid.dpi) * dpi * Math.abs(it.scale?.x || 1), h: (it.image.height / it.grid.dpi) * dpi * Math.abs(it.scale?.y || 1) };
    return { w: dpi, h: dpi };
  } catch { return { w: 150, h: 150 }; }
}
export function textoIconos(c) {
  const l = (c?.l || []).filter((k) => ICONO[k]).map((k) => ICONO[k]);
  if (c?.agot > 0) l.push(`😩${c.agot}`);
  if (c?.conc) l.push("🧠");
  return l.join(" ");
}
// Pone (o quita) la fila de iconos sobre cada ficha, según sus condiciones guardadas.
export async function pintarIconos(OBR, ids) {
  const todos = await OBR.scene.items.getItems();
  const fichas = todos.filter((i) => ids.includes(i.id));
  const viejos = todos.filter((i) => ids.includes(i.metadata?.[META_ICONO]?.de));
  const m = await sdk();
  const nuevos = [], borrar = [];
  for (const f of fichas) {
    const tx = textoIconos(condDe(f)), ya = viejos.filter((v) => v.metadata[META_ICONO].de === f.id);
    if (ya.length === 1 && ya[0].metadata[META_ICONO].tx === tx && tx) continue;
    borrar.push(...ya.map((v) => v.id));
    if (!tx) continue;
    const { w, h } = await tamano(OBR, f), fs = Math.max(18, Math.round(w / 4.5));
    const pos = { x: f.position.x - w / 2, y: f.position.y - h / 2 - fs * 1.35 };
    const meta = { [META_ICONO]: { de: f.id, tx } };
    if (m.buildText) {
      nuevos.push(m.buildText().plainText(tx).textType("PLAIN").fontSize(fs).textAlign("CENTER").width(w).height("AUTO")
        .strokeColor("#000000").strokeWidth(0).fillColor("#ffffff").position(pos).attachedTo(f.id).layer("ATTACHMENT")
        .locked(true).disableHit(true).visible(f.visible !== false).name(`Condiciones de ${f.name}`).metadata(meta).build());
    } else nuevos.push({ id: "ic-" + Math.random().toString(36).slice(2, 8), name: `Condiciones de ${f.name}`, layer: "ATTACHMENT", attachedTo: f.id, position: pos, text: { plainText: tx }, metadata: meta });
  }
  if (borrar.length) await OBR.scene.items.deleteItems(borrar);
  if (nuevos.length) await OBR.scene.items.addItems(nuevos);
}
// Cambia las condiciones de varias fichas y redibuja sus iconos.
export async function ponerCondiciones(OBR, ids, cambio) {
  await OBR.scene.items.updateItems(ids, (its) => { for (const it of its) it.metadata[META_COND] = cambio({ l: [], agot: 0, conc: "", ...(it.metadata[META_COND] || {}) }); });
  await pintarIconos(OBR, ids);
}
