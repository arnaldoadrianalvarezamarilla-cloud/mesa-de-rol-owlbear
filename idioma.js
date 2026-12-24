// Idioma de la extensión: español (original) o inglés.
// El código y los datos siguen escritos en español; con inglés elegido, este módulo traduce lo que
// aparece en pantalla (textos y atributos title/placeholder/aria-label/alt) con el diccionario de
// idioma-en.js, y vuelve a traducir cada vez que la hoja cambia (MutationObserver).
// Lo que el jugador escribe (nombres, notas, valores de campos) no se toca.
// También pasa las distancias a pies o metros según lo elegido (unidades.js), en los dos idiomas.
// Cambiar de idioma guarda la elección y recarga la extensión.

import { detectarUnidad, ponerUnidad, aPies, aMetros } from "./unidades.js?v=0.48.1";

const CLAVE = "mr-idioma";
const ATRS = ["title", "placeholder", "aria-label", "alt"];

function guardado() {
  try { return window.__almacen?.getItem(CLAVE) || localStorage.getItem(CLAVE); } catch { return null; }
}
function detectar() {
  const q = new URLSearchParams(location.search).get("lang");
  if (q === "en" || q === "es") return q;
  const g = guardado();
  if (g === "en" || g === "es") return g;
  // Primera vez: idioma del navegador; si no está en español, la zona horaria decide
  // (países hispanohablantes → español). No se consulta ningún servidor.
  const navs = navigator.languages?.length ? navigator.languages : [navigator.language || "es"];
  if (navs.some((l) => /^es\b/i.test(l))) return "es";
  return zonaHispana() ? "es" : "en";
}
const ZONAS_ES = /^(America\/(Argentina\/.*|Buenos_Aires|Cordoba|Mendoza|Asuncion|Montevideo|Santiago|Punta_Arenas|La_Paz|Lima|Guayaquil|Bogota|Caracas|Panama|Costa_Rica|Managua|Tegucigalpa|El_Salvador|Guatemala|Mexico_City|Monterrey|Merida|Cancun|Chihuahua|Ciudad_Juarez|Hermosillo|Mazatlan|Matamoros|Ojinaga|Bahia_Banderas|Tijuana|Havana|Santo_Domingo|Puerto_Rico)|Europe\/Madrid|Atlantic\/Canary|Africa\/(Ceuta|Malabo)|Pacific\/Galapagos|Pacific\/Easter)$/;
function zonaHispana() {
  try { return ZONAS_ES.test(Intl.DateTimeFormat().resolvedOptions().timeZone || ""); } catch { return false; }
}

export const IDIOMA = detectar();
export const enIngles = () => IDIOMA === "en";
export const UNIDAD = detectarUnidad(IDIOMA); // "m" o "pies"
export const enPies = () => UNIDAD === "pies";
const ACTIVO = IDIOMA === "en" || UNIDAD === "pies"; // en español con metros no hay nada que cambiar

export function ponerIdioma(l) {
  try { localStorage.setItem(CLAVE, l); } catch {}
  try { window.__almacen?.setItem(CLAVE, l); } catch {}
  const u = new URL(location.href); u.searchParams.delete("lang");
  // Con «#…» en la dirección, replace a la misma URL no recarga la página.
  if (u.href === location.href) location.reload(); else location.replace(u.href);
}

let DIC = null, PLANTILLAS = null, REGLAS = [], COMODINES = [];
const MEMO = new Map();

const SOLO_MEDIDA = /^[+\-−]?\d+(?:[.,]\d+)?(?: ?\/ ?\d+(?:[.,]\d+)?)? k?m$/;
// Distancias en la unidad elegida, en un texto ya traducido (o en español).
function medidas(s) {
  const r = UNIDAD === "pies" || DIC ? aPies(s, DIC ? "en" : "es") : s;
  return UNIDAD === "m" && DIC ? aMetros(r) : r;
}

// Traduce una cadena suelta (para avisos y textos que no pasan por la pantalla).
export function t(s) {
  if ((!DIC && UNIDAD !== "pies") || s == null) return s;
  const str = String(s);
  if (MEMO.has(str)) return MEMO.get(str);
  const m = str.match(/^(\s*)([\s\S]*?)(\s*)$/);
  const r = !DIC || SOLO_MEDIDA.test(m[2]) ? null : traducir(m[2]);
  const out = m[1] + medidas(r ?? m[2]) + m[3];
  if (MEMO.size > 20000) MEMO.clear();
  MEMO.set(str, out);
  return out;
}

const NUM = /[+\-−]?\d+(?:[.,]\d+)?/g;
const LETRAS = /[A-Za-zÁÉÍÓÚáéíóúñÑ]/;

// Plantillas con «#» que pueden ser cualquier cosa (nombres, frases): solo las que tienen bastante
// texto fijo, para no tocar lo que escribió el jugador. Primero las más largas.
function prepararComodines() {
  COMODINES = Object.entries(PLANTILLAS)
    .map(([k, v]) => {
      const fijo = k.replace(/#/g, "");
      if ((fijo.match(/[A-Za-zÁÉÍÓÚáéíóúñÑ]/g) || []).length < 6) return null;
      const partes = k.split("#").map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
      const largo = partes.reduce((a, p) => (p.length > a.length ? p : a), "");
      try { return { re: new RegExp("^" + partes.join("([\\s\\S]+?)") + "$"), v, pista: k.split("#").reduce((a, p) => (p.length > a.length ? p : a), ""), n: fijo.length }; }
      catch { return null; }
    })
    .filter(Boolean)
    .sort((a, b) => b.n - a.n);
}

function traducir(k, prof = 0) {
  if (!k || prof > 3 || !LETRAS.test(k)) return null;
  if (Object.prototype.hasOwnProperty.call(DIC, k)) return DIC[k];
  // Plantillas con números: «Nivel 3» → «Level 3».
  const nums = k.match(NUM);
  if (nums) {
    const p = PLANTILLAS[k.replace(NUM, "#")];
    if (p != null) { let i = 0; return p.replace(/#/g, () => nums[i++] ?? ""); }
  }
  // Plantillas con piezas que cambian: se traduce cada pieza si se puede.
  for (const c of COMODINES) {
    if (!k.includes(c.pista)) continue;
    const m = k.match(c.re);
    if (!m) continue;
    let i = 1;
    return c.v.replace(/#/g, () => { const x = m[i++] ?? ""; return traducir(x.trim(), prof + 1) != null ? x.replace(x.trim(), traducir(x.trim(), prof + 1)) : x; });
  }
  // Partes separadas por « · », « — », etc.: se traduce cada una que se conozca.
  for (const sep of [" · ", " — ", " – ", " | ", ": ", " / ", ", ", "\n"]) {
    if (!k.includes(sep)) continue;
    let alguna = false;
    const tr = k.split(sep).map((p) => {
      const pm = p.match(/^(\s*)([\s\S]*?)(\s*)$/);
      const r = traducir(pm[2], prof + 1);
      if (r != null) alguna = true;
      return r == null ? p : pm[1] + r + pm[3];
    });
    if (alguna) return tr.join(sep);
  }
  for (const [re, f] of REGLAS) {
    if (!re.test(k)) continue;
    // Solo vale si se conocen todas las piezas: así no sale «Remove último nivel».
    let falla = false;
    const r = k.replace(re, (...a) => f(a, (x) => {
      const y = traducir(x, prof + 1);
      if (y == null && LETRAS.test(x)) falla = true;
      return y ?? x;
    }));
    if (!falla && r !== k) return r;
  }
  return null;
}

const vistos = new WeakMap(); // nodo → último texto que pusimos (para no traducir dos veces)
const origen = new WeakMap(); // nodo traducido → su texto en español

// Texto en español de un elemento aunque ya esté traducido en pantalla: para el código que reconoce
// bloques o pestañas por su título (con textContent solo funcionaría en español).
export function textoOriginal(el) {
  if (!el) return "";
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let s = "", x;
  while ((x = w.nextNode())) s += vistos.get(x) === x.nodeValue ? origen.get(x) ?? x.nodeValue : x.nodeValue;
  return s;
}

function nodoTexto(n) {
  const v = n.nodeValue;
  if (!v || vistos.get(n) === v) return;
  const p = n.parentNode;
  if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName) || p.closest?.("[contenteditable=''],[contenteditable=true],[data-no-traducir]")) return;
  const r = t(v);
  if (r !== v) { vistos.set(n, r); origen.set(n, v); n.nodeValue = r; } else { vistos.set(n, v); origen.delete(n); }
}
function atributos(el) {
  if (el.closest?.("[data-no-traducir]")) return;
  for (const a of ATRS) {
    const v = el.getAttribute(a);
    if (v && /[A-Za-zÁÉÍÓÚáéíóúñÑ]/.test(v)) { const r = t(v); if (r !== v) el.setAttribute(a, r); }
  }
  if (el.nodeName === "INPUT" && /^(button|submit|reset)$/.test(el.type) && el.value) { const r = t(el.value); if (r !== el.value) el.value = r; }
  if (el.nodeName === "OPTION" && el.label && el.label !== el.textContent) { const r = t(el.label); if (r !== el.label) el.label = r; }
}
function recorrer(n) {
  if (n.nodeType === 3) return nodoTexto(n);
  if (n.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(n.nodeName)) return;
  atributos(n);
  const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let x;
  while ((x = w.nextNode())) { if (x.nodeType === 3) nodoTexto(x); else if (!/^(SCRIPT|STYLE)$/.test(x.nodeName)) atributos(x); }
}

// También lo usan las pruebas (tools/i18n) para traducir sin navegador.
export function cargarDiccionario(m) {
  DIC = m.EN; PLANTILLAS = m.PLANTILLAS || {}; REGLAS = m.REGLAS || [];
  MEMO.clear();
  prepararComodines();
}

export async function iniciarIdioma() {
  document.documentElement.lang = IDIOMA;
  window.__idioma = IDIOMA;
  window.__ponerIdioma = ponerIdioma;
  window.__t = (s) => s;
  window.__unidad = UNIDAD;
  window.__ponerUnidad = ponerUnidad;
  if (!ACTIVO) return;
  if (IDIOMA === "en") try {
    cargarDiccionario(await import("./idioma-en.js?v=0.48.1"));
  } catch (e) { console.warn("Rolario: no se pudo cargar el inglés", e); return; }
  window.__t = t;
  document.title = t(document.title);
  recorrer(document.body);
  const ob = new MutationObserver((ms) => {
    for (const r of ms) {
      if (r.type === "characterData") nodoTexto(r.target);
      else if (r.type === "attributes") atributos(r.target);
      else r.addedNodes.forEach(recorrer);
    }
  });
  ob.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATRS });
  // Ventanas del navegador.
  for (const f of ["alert", "confirm", "prompt"]) {
    const o = window[f]?.bind(window);
    if (o) window[f] = (msg, ...r) => o(t(msg), ...r);
  }
}

// Envuelve los avisos de Owlbear para que también salgan traducidos.
export function traducirAvisos(OBR) {
  if (!ACTIVO || !OBR?.notification?.show) return;
  const o = OBR.notification.show.bind(OBR.notification);
  try { OBR.notification.show = (msg, ...r) => o(t(msg), ...r); } catch {}
}
