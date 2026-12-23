// Sangre de la hoja de Terror (estilo «Sangre»): con la vida completa no hay nada; cada punto perdido suma gotas.
// Las gotas salen siempre en el mismo sitio, así que la mancha crece en vez de cambiar de lugar.
// Nunca tapa la lectura: en la cabecera corre por detrás del texto; en el papel cae por los bordes de la hoja y
// en la franja de los títulos, a la derecha, donde no hay letras.
const ROJO = "#b0101a", OSCURO = "#5e060c";
const azar = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const n1 = (x) => Math.round(x * 10) / 10;

// Chorro con gota al final. x en % del ancho; a = grosor; l = largo.
function chorro(x, a, l, color, nuevo) {
  const r = a * 0.95, h = l - r;
  return `<svg x="${x}%" overflow="visible"><path${nuevo ? ' class="cae"' : ""} fill="${color}" d="M${n1(-a * 1.6)} 0C${n1(-a * 0.6)} 1 ${n1(-a / 2)} ${n1(h * 0.18)} ${n1(-a * 0.38)} ${n1(h * 0.5)}L${n1(-r)} ${n1(h)}A${n1(r)} ${n1(r)} 0 1 0 ${n1(r)} ${n1(h)}L${n1(a * 0.38)} ${n1(h * 0.5)}C${n1(a / 2)} ${n1(h * 0.18)} ${n1(a * 0.6)} 1 ${n1(a * 1.6)} 0Z"/></svg>`;
}
// Salpicadura: mancha irregular, gotas que salen disparadas y puntos finos. f = cuánto se ha perdido (0 a 1).
function salpicadura(semilla, f, w, h) {
  const r = azar(semilla), cx = w * (0.55 + r() * 0.2), cy = h * 0.42, R = h * (0.1 + 0.2 * f); let s = "";
  const pts = Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 6.283, k = R * (0.72 + r() * 0.55); return [cx + Math.cos(a) * k * 1.15, cy + Math.sin(a) * k]; });
  const m = (p, q) => `${n1((p[0] + q[0]) / 2)} ${n1((p[1] + q[1]) / 2)}`;
  s += `<path d="M${m(pts[13], pts[0])}${pts.map((p, i) => `Q${n1(p[0])} ${n1(p[1])} ${m(p, pts[(i + 1) % 14])}`).join("")}Z"/>`;
  for (let i = 0; i < 34; i++) {
    const a = r() * 6.283, d = R * 1.25 + r() * r() * w * 0.42, g = 0.6 + r() * r() * 3.2, largo = 1 + r() * 1.6;
    if (i > 4 + 30 * f) continue;
    s += `<ellipse rx="${n1(g * largo)}" ry="${n1(g)}" transform="translate(${n1(cx + Math.cos(a) * d)} ${n1(cy + Math.sin(a) * d * 0.55)}) rotate(${Math.round((a * 180) / Math.PI)})"/>`;
  }
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" fill="${ROJO}">${s}</svg>`)}")`;
}
// x %, grosor, largo máximo, desde qué pérdida aparece. En el papel, los largos van pegados a los bordes.
const CAB = [[93, 5, 74, 0.01], [47, 4, 46, 0.12], [71, 6, 88, 0.22], [6, 4, 60, 0.3], [84, 3.4, 52, 0.4], [30, 5, 78, 0.5], [59, 4, 100, 0.6], [97.5, 6, 124, 0.7], [18, 6, 112, 0.8], [39, 3.4, 64, 0.9]];
const PAPEL = [[98.6, 3.4, 120, 0.01], [1.3, 3, 70, 0.2], [82, 3, 20, 0.28], [35, 3, 19, 0.38], [96.4, 2.4, 40, 0.48], [64, 3.4, 22, 0.55], [1.9, 3.6, 210, 0.65], [16, 3, 20, 0.72], [98, 4, 320, 0.8], [50, 3.4, 22, 0.88]];
const chorros = (l, f, antes, color) => l.filter((c) => f >= c[3]).map(([x, a, max, d]) => chorro(x, a, Math.max(a * 3, max * Math.min(1, 0.45 + (f - d) * 1.6)), color, antes < d)).join("");

let previo = {};
// Devuelve { estilo, cab, papel } para la hoja. quien = clave del personaje, para animar solo la sangre nueva.
export function sangre(quien, perdida) {
  const f = Math.max(0, Math.min(1, perdida)), antes = previo.quien === quien ? previo.f : f;
  previo = { quien, f };
  if (!f) return { estilo: "", cab: "", papel: "" };
  const capa = (cls, l, c) => `<svg class="te-sangre ${cls}${globalThis.__menosMovimiento ? " quieta" : ""}" aria-hidden="true" width="100%">${chorros(l, f, antes, c)}</svg>`;
  return {
    estilo: ` style='${[7, 4211, 90533].map((s, i) => `--sg${i + 1}:${salpicadura(s, f, 190, 58).replace(/'/g, "%27")}`).join(";")}'`,
    cab: capa("te-sg-cab", CAB, OSCURO), papel: capa("te-sg-papel", PAPEL, ROJO),
  };
}
