// Piezas comunes de las hojas de otros sistemas (sistemas.js): botones, campos y lista de personajes.
// Cada hoja guarda { cur, ver, pj: [personaje…] } y usa las clases .ft de sistemas.css.
import { limitePersonajes } from "./premium.js?v=0.48.1";

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const sg = (n) => (n >= 0 ? "+" : "−") + Math.abs(n);
export const copia = (o) => JSON.parse(JSON.stringify(o));
export const btn = (a, txt, d = "", cls = "") => `<button type="button" data-a="x-${a}" ${d} class="${cls}">${txt}</button>`;
export const op = (l, cur) => l.map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(cur) ? " selected" : ""}>${t}</option>`).join("");
export const campo = (ruta, v, et, ph = "", max = 120) => `<input data-sxf="${ruta}" value="${esc(v)}" aria-label="${esc(et)}" placeholder="${esc(ph)}" maxlength="${max}">`;

// Opciones que se eligen con un toque (en vez de abrir una lista). La hoja recibe la acción «set».
export const seg = (k, l, cur, et) => `<div class="ft-seg" role="group" aria-label="${esc(et)}">${l.map(([v, t]) => btn("set", t, `data-k="${k}" data-v="${v}" aria-pressed="${String(v) === String(cur)}"`)).join("")}</div>`;
export const pestanas = (l, v) => `<nav class="ft-tabs" role="tablist">${l.map(([k, n]) => btn("ver", n, `role="tab" data-k="${k}" aria-selected="${v === k}"`)).join("")}</nav>`;

export const activo = (S) => S.pj[S.cur] || (S.cur = 0, S.pj[0]);
// El nombre es también la lista de personajes: una sola línea en vez de dos.
export const selector = (S) => `<div class="ft-quien"><label><span class="ft-oculto">Personaje</span><select data-sxf="$cur" class="ft-elige">${S.pj.map((x, i) => `<option value="${i}"${i === S.cur ? " selected" : ""} data-no-traducir>${esc(x.nombre || "Sin nombre")}</option>`).join("")}</select></label>${btn("nuevo", "Nuevo")}</div>`;
export const borrarHtml = (S) => (S.borrar ? `${btn("borrarsi", "Sí, borrar este personaje", "", "ft-rojo")}${btn("borrarno", "Cancelar")}` : btn("borrar", "Borrar personaje"));

// Nuevo y borrar. Devuelve false si el botón no era de la lista (la hoja no se redibuja).
export function accionLista(a, S, vacio, sistema) {
  switch (a) {
    case "nuevo": {
      const max = limitePersonajes();
      if (S.pj.length >= max) { window.__avisar?.(`Tu plan guarda hasta ${max} personajes de ${sistema}. Borra uno o mejora tu plan.`, "WARNING"); return false; }
      S.pj.push(vacio()); S.cur = S.pj.length - 1; S.ver = "personaje"; S.borrar = 0; return true;
    }
    case "borrar": S.borrar = 1; return true;
    case "borrarno": S.borrar = 0; return true;
    case "borrarsi": S.pj.splice(S.cur, 1); S.cur = 0; S.borrar = 0; if (!S.pj.length) S.pj.push(vacio()); return true;
  }
  return false;
}
// Guarda un campo por su ruta («asp.0», «hab.pelea»); «$cur» cambia de personaje.
export function escribir(S, ruta, valor) {
  if (ruta === "$cur") { S.cur = +valor; S.borrar = 0; return; }
  const c = ruta.split("."), k = c.pop(); let o = activo(S); for (const x of c) o = o[x];
  o[k] = valor;
}
// Tras tirar: en el celular el botón queda lejos del resultado.
export const irAlResultado = () => requestAnimationFrame(() => document.querySelector("main > section:not([hidden]) .ft-tir")?.scrollIntoView({ block: "start" }));
