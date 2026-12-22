// Medidas en metros o en pies (0.44), aparte del idioma.
// Las reglas y los cálculos de la extensión usan siempre metros; aquí solo se cambia lo que se lee
// en pantalla (lo aplica idioma.js) y lo que se escribe en los campos de distancia.
// Equivalencias de las reglas: 5 pies = 1,5 m (una casilla) y 1 milla = 1,5 km.
// Primera vez: pies en inglés, metros en español. La elección se guarda en «mr-unidad».

const CLAVE = "mr-unidad";
const valida = (u) => (u === "m" || u === "pies" ? u : null);

function guardada() {
  try { return valida(window.__almacen?.getItem(CLAVE)) || valida(localStorage.getItem(CLAVE)); } catch { return null; }
}
export function detectarUnidad(idioma) {
  return valida(new URLSearchParams(location.search).get("unidad")) || guardada() || (idioma === "en" ? "pies" : "m");
}
export function ponerUnidad(u) {
  try { localStorage.setItem(CLAVE, u); } catch {}
  try { window.__almacen?.setItem(CLAVE, u); } catch {}
  const url = new URL(location.href); url.searchParams.delete("unidad");
  // Con «#…» en la dirección, replace a la misma URL no recarga la página.
  if (url.href === location.href) location.reload(); else location.replace(url.href);
}

// ---------- Números ----------
const n = (s) => parseFloat(String(s).replace(",", "."));
const redondo = (x, d) => Math.round(x * 10 ** d + 1e-6) / 10 ** d;
export const metrosAPies = (m) => redondo(m / 0.3, 0);
export const piesAMetros = (p) => redondo(p * 0.3, 2);

// ---------- Textos ----------
const NUM = "\\d+(?:[.,]\\d+)?";
// Lo de delante evita tocar «d8 m» o códigos; lo de detrás, «3 más» o «3 min».
const METRICO = new RegExp(`(^|[^\\p{L}\\d.,/])(?:(${NUM})( ?/ ?))?(${NUM}) (m|km|cm)(?![\\p{L}\\d²])`, "gu");
const NOMBRES = {
  es: { m: ["pie", "pies"], km: ["milla", "millas"], cm: ["pulgada", "pulgadas"] },
  en: { m: ["ft", "ft"], km: ["mile", "miles"], cm: ["inch", "inches"] },
};
const FACTOR = { m: 0.3, km: 1.5, cm: 2.5 };

// «24/96 m» → «80/320 pies», «1,5 km» → «1 milla».
export function aPies(s, idioma = "es") {
  if (!/\d (?:m|km|cm)/.test(s)) return s;
  const r = s.replace(METRICO, (_, antes, a, barra, b, u) => {
    const v = (x) => redondo(n(x) / FACTOR[u], 0), x = v(b);
    return `${antes}${a ? v(a) + barra : ""}${x} ${NOMBRES[idioma][u][x === 1 ? 0 : 1]}`;
  });
  return r.replace(/(\d+ pies?) \(\1\)/g, "$1"); // «1,5 m (5 pies)» no se repite
}

// Textos en inglés (vienen en pies) → metros: «80/320 ft» → «24/96 m», «15-ft cone» → «4.5-m cone».
const IMPERIAL = /(^|[^\p{L}\d.,/])(?:(\d+(?:\.\d+)?)( ?\/ ?))?(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)([ -])(ft|feet|foot|miles?|inch(?:es)?)(?![\p{L}\d])/gu;
export function aMetros(s) {
  if (!/\d[ -](?:f|mile|inch)/.test(s)) return s;
  return s.replace(IMPERIAL, (_, antes, a, barra, b, sep, u) => {
    const k = u[0] === "f" ? "m" : u[0] === "m" ? "km" : "cm", v = (x) => redondo(parseFloat(x.replace(/,/g, "")) * FACTOR[k], 2);
    return `${antes}${a ? v(a) + barra : ""}${v(b)}${sep}${k}`;
  });
}

// Para leer distancias que alguien escribió en pies («alcance 10 pies», «80/320 ft») como metros.
export function leerEnMetros(s) {
  return String(s ?? "").replace(/(?:(\d+(?:[.,]\d+)?)(\s*\/\s*))?(\d+(?:[.,]\d+)?)[\s-]*(?:pies?|ft|feet|foot)(?![\p{L}\d])/giu,
    (_, a, barra, b) => `${a ? piesAMetros(n(a)) + barra : ""}${piesAMetros(n(b))} m`.replace(/\./g, ","));
}
