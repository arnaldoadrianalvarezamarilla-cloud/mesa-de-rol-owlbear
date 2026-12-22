// Reglas para frases armadas con piezas (t traduce una pieza; si no la conoce, la deja igual).
export const REGLAS = [
  [/^Borrar (.+)$/, (a, t) => "Delete " + t(a[1])],
  [/^Quitar (.+)$/, (a, t) => "Remove " + t(a[1])],
  [/^Competencia en (.+)$/, (a, t) => "Proficiency in " + t(a[1])],
  [/^requiere (.+) (\d+)$/, (a, t) => "requires " + t(a[1]) + " " + a[2]],
  [/^Subir (.+)$/, (a, t) => "Raise " + t(a[1])],
  [/^Bajar (.+)$/, (a, t) => "Lower " + t(a[1])],
  [/^Marcar (.+)$/, (a, t) => "Mark " + t(a[1])],
  [/^Tirar ([+\-−]?\d+) (.+)$/, (a, t) => "Roll " + a[1] + " " + t(a[2])],
  [/^Uso (\d+) de (.+)$/, (a, t) => "Use " + a[1] + " of " + t(a[2])],
  // Emoji o símbolo delante o detrás: «💡 Texto», «Texto 🔒».
  [/^(\p{Extended_Pictographic}\uFE0F?) (.+)$/u, (a, t) => a[1] + " " + t(a[2])],
  [/^(.+?) (\p{Extended_Pictographic}\uFE0F?)$/u, (a, t) => t(a[1]) + " " + a[2]],
  [/^(.+?) ★$/, (a, t) => t(a[1]) + " ★"],
  [/^(.+?):$/, (a, t) => t(a[1]) + ":"],
  [/^(.+?)\.$/, (a, t) => t(a[1]) + "."],
  [/^(.+?) (\d+)$/, (a, t) => t(a[1]) + " " + a[2]],
  [/^(.+?) \(([^()]+)\)$/, (a, t) => t(a[1]) + " (" + t(a[2]) + ")"],
  [/^(.+?) y (.+)$/, (a, t) => t(a[1]) + " and " + t(a[2])],
  [/^(\d+(?:[.,]\d+)?) m$/, (a) => Math.round(parseFloat(a[1].replace(",", ".")) / 0.3) + " ft"],
];

// Metros → pies en lo ya traducido (5 pies por cada 1,5 m, como en las reglas en inglés).
export const PIES = (s) => s.replace(/(\d+(?:[.,]\d+)?) m\b/g, (m, n) => Math.round(parseFloat(n.replace(",", ".")) / 0.3) + " ft");
