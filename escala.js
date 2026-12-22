// Escala del mapa (0.39): cuánto mide una casilla en la escena y distancias entre fichas.
// Problema real: muchos mapas se suben gigantes y se reescalan, o las fichas se agrandan para que
// coincidan con las casillas dibujadas. Entonces la cuadrícula de Owlbear no dice la verdad.
// Modos (se eligen en Plantillas → Escala del mapa; se guardan en este navegador):
//   fichas    → (por defecto) la casilla es el tamaño típico de las fichas de la escena: la mediana de
//               dpi × escala de cada ficha. Si las fichas están reescaladas junto con el mapa, sigue valiendo.
//   rejilla   → la cuadrícula de Owlbear tal cual.
//   mapa      → la casilla del mapa (su cuadrícula × su escala), para mapas reescalados sin tocar las fichas.
//   manual    → medida guardada con «Medir con la selección» (px de una casilla).
const CAL = "mr-plant-cal";
export const leerCal = () => { try { return JSON.parse(localStorage.getItem(CAL)) || {}; } catch { return {}; } };
export const ponerCal = (c) => { try { localStorage.setItem(CAL, JSON.stringify(c)); } catch {} };
export const MODOS = [["fichas", "Tamaño de las fichas (recomendado)"], ["rejilla", "Cuadrícula de Owlbear"], ["mapa", "Cuadrícula del mapa (mapa reescalado)"], ["manual", "Medida a mano"]];

import { leerEnMetros } from "./unidades.js?v=0.44.1";
const mediana = (l) => { const s = l.slice().sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : 0; };
// Tamaño dibujado de una ficha en la escena (px).
export function tamPx(it, dpi) {
  if (it?.image && it.grid?.dpi) return { w: (it.image.width / it.grid.dpi) * dpi * Math.abs(it.scale?.x || 1), h: (it.image.height / it.grid.dpi) * dpi * Math.abs(it.scale?.y || 1) };
  return { w: dpi * Math.abs(it?.scale?.x || 1), h: dpi * Math.abs(it?.scale?.y || 1) };
}

// { px: tamaño de una casilla en la escena, metros: metros por casilla, modo, nota }
export async function escala(OBR, items) {
  let dpi = 150, e = { multiplier: 5, unit: "ft" };
  try { dpi = await OBR.scene.grid.getDpi(); e = (await OBR.scene.grid.getScale()).parsed || e; } catch {}
  const cal = leerCal(), modo = cal.modo || (cal.px ? "manual" : "fichas");
  const metrosEscena = /^m$|metro/i.test(e.unit || "ft") ? (e.multiplier || 1.5) : (e.multiplier || 5) * 0.3;
  const metros = +cal.pies > 0 ? +cal.pies * 0.3 : metrosEscena;
  let px = dpi, nota = "cuadrícula de Owlbear";
  try {
    if (modo === "manual" && +cal.px > 0) { px = +cal.px; nota = "medida a mano"; }
    else if (modo === "fichas" || modo === "mapa") {
      items ||= await OBR.scene.items.getItems();
      if (modo === "fichas") {
        // dpi × escala de cada ficha con imagen (una ficha mediana a escala 1 mide justo una casilla).
        const l = items.filter((i) => i.layer === "CHARACTER" && i.image && i.grid?.dpi).map((i) => dpi * Math.abs(i.scale?.x || 1) * (i.image.width / i.grid.dpi >= 1.5 ? 1 / Math.round(i.image.width / i.grid.dpi) : 1));
        const m = mediana(l);
        if (l.length && Math.abs(m - dpi) / dpi > 0.1) { px = m; nota = `tamaño de las fichas (${l.length})`; }
        else nota = l.length ? "fichas a la medida de la cuadrícula" : "cuadrícula de Owlbear (no hay fichas para medir)";
      } else {
        const mapa = items.filter((i) => i.layer === "MAP" && i.image).sort((a, b) => b.image.width * Math.abs(b.scale?.x || 1) - a.image.width * Math.abs(a.scale?.x || 1))[0];
        if (mapa) { px = dpi * Math.abs(mapa.scale?.x || 1); nota = `cuadrícula de «${mapa.name || "el mapa"}»`; } else nota = "cuadrícula de Owlbear (no hay mapa)";
      }
    }
  } catch {}
  return { px, metros, modo, nota, dpi, texto: `1 casilla = ${String(Math.round(metros * 10) / 10).replace(".", ",")} m` };
}
export async function pxPorMetro(OBR, items) { const e = await escala(OBR, items); return e.px / e.metros; }

// Distancia en metros entre dos fichas, de borde a borde, contando casillas como en 5.ª (diagonal = 1).
export async function distancia(OBR, a, b, items) {
  const e = await escala(OBR, items);
  const ta = tamPx(a, e.dpi), tb = tamPx(b, e.dpi);
  const dx = Math.abs(a.position.x - b.position.x) - (ta.w + tb.w) / 2 + e.px, dy = Math.abs(a.position.y - b.position.y) - (ta.h + tb.h) / 2 + e.px;
  const casillas = Math.max(0, Math.round(Math.max(dx, dy) / e.px));
  return { metros: Math.max(e.metros, casillas * e.metros), casillas: Math.max(1, casillas), escala: e };
}
// "distancia 24/96 m", "alcance 3 m", "36 m", "Toque", "80/320 pies" → { normal, largo } en metros
export function alcanceDe(t, cuerpo = true) {
  const s = leerEnMetros(t || "").toLowerCase().replace(/,/g, ".");
  const d = /(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)\s*m/.exec(s); if (d) return { normal: +d[1], largo: +d[2], dist: true };
  if (/toque|^propio|personal/.test(s)) return { normal: 1.5, largo: 1.5 };
  const a = /alcance\s*(\d+(?:\.\d+)?)\s*m/.exec(s); if (a) return { normal: +a[1], largo: +a[1] };
  const m = /(\d+(?:\.\d+)?)\s*m\b/.exec(s); if (m && !cuerpo) return { normal: +m[1], largo: +m[1], dist: true };
  return cuerpo ? { normal: /alcance/.test(s) ? 3 : 1.5, largo: /alcance/.test(s) ? 3 : 1.5 } : null;
}
