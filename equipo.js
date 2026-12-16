// Equipo del SRD (5.1 y 5.2.1, CC-BY-4.0): armaduras, escudo y armas.
// El inventario reconoce estos objetos por su nombre y con ellos se calculan la CA y los ataques.

const md = (v) => Math.floor(((+v || 10) - 10) / 2);
const sg = (n) => (n < 0 ? "-" : "+") + Math.abs(n);

// [nombre, CA base, tipo: ligera|media|pesada|escudo, nota]
export const ARMADURAS = [
  ["Armadura acolchada", 11, "ligera", "Desventaja en Sigilo"],
  ["Armadura de cuero", 11, "ligera", ""],
  ["Armadura de cuero tachonado", 12, "ligera", ""],
  ["Armadura de pieles", 12, "media", ""],
  ["Camisa de malla", 13, "media", ""],
  ["Cota de escamas", 14, "media", "Desventaja en Sigilo"],
  ["Coraza", 14, "media", ""],
  ["Media armadura", 15, "media", "Desventaja en Sigilo"],
  ["Cota de anillas", 14, "pesada", "Desventaja en Sigilo"],
  ["Cota de malla", 16, "pesada", "Fue 13 · desventaja en Sigilo"],
  ["Armadura de bandas", 17, "pesada", "Fue 15 · desventaja en Sigilo"],
  ["Armadura de placas", 18, "pesada", "Fue 15 · desventaja en Sigilo"],
  ["Escudo", 2, "escudo", "+2 a la CA"],
];
// [nombre, daño, tipo de daño, categoría (s = sencilla, m = marcial), distancia (true = a distancia), propiedades]
export const ARMAS = [
  ["Bastón", "1d6", "Contundente", "s", false, "Versátil (1d8)"],
  ["Clava", "1d4", "Contundente", "s", false, "Ligera"],
  ["Daga", "1d4", "Perforante", "s", false, "Sutil, ligera, arrojadiza (6/18 m)"],
  ["Gran clava", "1d8", "Contundente", "s", false, "A dos manos"],
  ["Hacha de mano", "1d6", "Cortante", "s", false, "Ligera, arrojadiza (6/18 m)"],
  ["Jabalina", "1d6", "Perforante", "s", false, "Arrojadiza (9/36 m)"],
  ["Martillo ligero", "1d4", "Contundente", "s", false, "Ligera, arrojadiza (6/18 m)"],
  ["Maza", "1d6", "Contundente", "s", false, ""],
  ["Hoz", "1d4", "Cortante", "s", false, "Ligera"],
  ["Lanza", "1d6", "Perforante", "s", false, "Arrojadiza (6/18 m), versátil (1d8)"],
  ["Ballesta ligera", "1d8", "Perforante", "s", true, "Munición (24/96 m), recarga, a dos manos"],
  ["Dardo", "1d4", "Perforante", "s", true, "Sutil, arrojadiza (6/18 m)"],
  ["Arco corto", "1d6", "Perforante", "s", true, "Munición (24/96 m), a dos manos"],
  ["Honda", "1d4", "Contundente", "s", true, "Munición (9/36 m)"],
  ["Hacha de batalla", "1d8", "Cortante", "m", false, "Versátil (1d10)"],
  ["Mangual", "1d8", "Contundente", "m", false, ""],
  ["Guja", "1d10", "Cortante", "m", false, "Pesada, alcance, a dos manos"],
  ["Gran hacha", "1d12", "Cortante", "m", false, "Pesada, a dos manos"],
  ["Gran espada", "2d6", "Cortante", "m", false, "Pesada, a dos manos"],
  ["Alabarda", "1d10", "Cortante", "m", false, "Pesada, alcance, a dos manos"],
  ["Espada larga", "1d8", "Cortante", "m", false, "Versátil (1d10)"],
  ["Mazo", "2d6", "Contundente", "m", false, "Pesada, a dos manos"],
  ["Lucero del alba", "1d8", "Perforante", "m", false, ""],
  ["Pica", "1d10", "Perforante", "m", false, "Pesada, alcance, a dos manos"],
  ["Estoque", "1d8", "Perforante", "m", false, "Sutil"],
  ["Cimitarra", "1d6", "Cortante", "m", false, "Sutil, ligera"],
  ["Espada corta", "1d6", "Perforante", "m", false, "Sutil, ligera"],
  ["Martillo de guerra", "1d8", "Contundente", "m", false, "Versátil (1d10)"],
  ["Pico de guerra", "1d8", "Perforante", "m", false, ""],
  ["Látigo", "1d4", "Cortante", "m", false, "Sutil, alcance"],
  ["Ballesta de mano", "1d6", "Perforante", "m", true, "Munición (9/36 m), ligera, recarga"],
  ["Ballesta pesada", "1d10", "Perforante", "m", true, "Munición (30/120 m), pesada, recarga, a dos manos"],
  ["Arco largo", "1d8", "Perforante", "m", true, "Munición (45/180 m), pesada, a dos manos"],
];

// "Dos espadas cortas" → "dos espada corta": sin tildes, minúsculas y en singular.
const sing = (w) => (w.length > 3 && w.endsWith("s") ? (/[lrndz]es$/.test(w) ? w.slice(0, -2) : w.slice(0, -1)) : w);
const norm = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(Boolean).map(sing).join(" ");
const nA = ARMADURAS.map((a) => [norm(a[0]), a]).sort((x, y) => y[0].length - x[0].length);
const nW = ARMAS.map((a) => [norm(a[0]), a]).sort((x, y) => y[0].length - x[0].length);
const dentro = (t, k) => (" " + t + " ").includes(" " + k + " ");
export const armaduraDe = (nombre) => { const t = norm(nombre); return (nA.find(([k]) => dentro(t, k)) || [])[1] || null; };
export const armaDe = (nombre) => { const t = norm(nombre); return (nW.find(([k]) => dentro(t, k)) || [])[1] || null; };

// CA a partir del equipo. null = el inventario no tiene armaduras ni escudos reconocidos (se usa la CA de la clase).
export function caDe(D, inv, clases) {
  const objs = (inv?.equipo || []).map((o) => ({ o, a: armaduraDe(o.nombre) })).filter((x) => x.a);
  if (!objs.length) return null;
  const des = md(D.ab?.des), puestos = objs.filter((x) => x.o.equipado);
  const arm = puestos.map((x) => x.a).filter((a) => a[2] !== "escudo").sort((a, b) => b[1] - a[1])[0];
  const escudo = puestos.some((x) => x.a[2] === "escudo");
  let ca;
  if (arm) ca = arm[2] === "ligera" ? arm[1] + des : arm[2] === "media" ? arm[1] + Math.min(2, des) : arm[1];
  else if ((clases || []).includes("barbaro")) ca = 10 + des + md(D.ab?.con);
  else if ((clases || []).includes("monje") && !escudo) ca = 10 + des + md(D.ab?.sab);
  else ca = 10 + des;
  return ca + (escudo ? 2 : 0);
}

// ¿Competencia con el arma? Según las clases del personaje y la edición.
function competente(w, clases, ed) {
  if (w[3] === "s") return true;
  const props = w[5].toLowerCase();
  return clases.some((k) => {
    if (["barbaro", "guerrero", "paladin", "explorador"].includes(k)) return true;
    if (k === "picaro") return ed === "2014" ? ["Ballesta de mano", "Espada larga", "Estoque", "Espada corta"].includes(w[0]) : /sutil|ligera/.test(props);
    if (k === "bardo") return ed === "2014" ? ["Ballesta de mano", "Espada larga", "Estoque", "Espada corta"].includes(w[0]) : false;
    if (k === "monje") return ed === "2014" ? w[0] === "Espada corta" : /ligera/.test(props) && !w[4];
    return false;
  });
}

// Ataque y daño calculados para un arma del SRD.
export function ataqueSRD(w, D, info) {
  const fue = md(D.ab?.fue), des = md(D.ab?.des), props = w[5].toLowerCase();
  const m = w[4] ? des : /sutil/.test(props) ? Math.max(fue, des) : fue;
  const comp = competente(w, info.mc || [D.clase], D.edicion === "2014" ? "2014" : "2024");
  const at = m + (comp ? info.pb || 2 : 0);
  return { ataque: `1d20${sg(at)}`, bonif: at, dano: m ? `${w[1]}${sg(m)}` : w[1], tipo: w[2], props: w[5], comp };
}

// Peso en kg (SRD: libras / 2). Solo se usa si el jugador activa el control de peso.
const PESO_LB = {
  "Armadura acolchada": 8, "Armadura de cuero": 10, "Armadura de cuero tachonado": 13, "Armadura de pieles": 12, "Camisa de malla": 20,
  "Cota de escamas": 45, "Coraza": 20, "Media armadura": 40, "Cota de anillas": 40, "Cota de malla": 55, "Armadura de bandas": 60, "Armadura de placas": 65, "Escudo": 6,
  "Bastón": 4, "Clava": 2, "Daga": 1, "Gran clava": 10, "Hacha de mano": 2, "Jabalina": 2, "Martillo ligero": 2, "Maza": 4, "Hoz": 2, "Lanza": 3,
  "Ballesta ligera": 5, "Dardo": 0.25, "Arco corto": 2, "Honda": 0, "Hacha de batalla": 4, "Mangual": 2, "Guja": 6, "Gran hacha": 7, "Gran espada": 6,
  "Alabarda": 6, "Espada larga": 3, "Mazo": 10, "Lucero del alba": 4, "Pica": 18, "Estoque": 2, "Cimitarra": 3, "Espada corta": 2, "Martillo de guerra": 2,
  "Pico de guerra": 2, "Látigo": 3, "Ballesta de mano": 3, "Ballesta pesada": 18, "Arco largo": 2,
};
// "Dos dagas", "4 jabalinas": cuántas unidades dice el nombre.
const NUM = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, diez: 10, veinte: 20 };
function unidades(nombre) { const w = String(nombre || "").trim().split(/\s+/)[0].toLowerCase(); return /^\d+$/.test(w) ? +w : NUM[w] || 1; }
export function pesoSRD(nombre) {
  const a = armaduraDe(nombre) || armaDe(nombre);
  return a && PESO_LB[a[0]] != null ? (PESO_LB[a[0]] / 2) * unidades(nombre) : null;
}
