// Logros: medallas graciosas por personaje. Se guardan en la hoja (D.logros), así viajan con el .json.
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
import { personal, REGLAS, bloqueoPremium } from "./premium.js?v=0.36.1";
// [clave, icono, nombre, descripción, condición (t = totales del personaje, s = sesión actual, e = evento)]
// Logros extra: solo se ganan con Héroe o Leyenda (los ya ganados se conservan).
const EXTRA = new Set(["crit10", "dano500", "recib100", "sinflechas", "tiradas100", "maraton"]);
const puedeExtra = () => personal(REGLAS.logrosExtra);
const LOGROS = [
  ["n20", "🎯", "¡Natural!", "Sacaste tu primer 20 natural.", (t) => t.n20 >= 1],
  ["n1x3", "🧈", "Dedos de mantequilla", "Tres 1 naturales en una misma sesión.", (t, s) => s.n1 >= 3],
  ["crit10", "💥", "Coleccionista de críticos", "Diez golpes críticos.", (t) => t.criticos >= 10],
  ["dano500", "🥩", "Picadora de carne", "500 puntos de daño repartidos.", (t) => t.danoHecho >= 500],
  ["recib100", "🥊", "Saco de boxeo", "Recibiste 100 puntos de daño. ¿Seguro que llevas armadura?", (t) => t.recibido >= 100],
  ["cero", "🪦", "Besar el suelo", "Caíste a 0 puntos de golpe.", (t, s, e) => e === "cero"],
  ["vuelta", "🐈", "Siete vidas", "Volviste a levantarte después de caer a 0.", (t, s, e) => e === "vuelta"],
  ["pociones5", "🧪", "Sed de aventuras", "Bebiste cinco pociones.", (t) => t.pociones >= 5],
  ["sinflechas", "🏹", "Carcaj vacío", "Te quedaste sin munición en el peor momento.", (t, s, e) => e === "sinflechas"],
  ["companero", "🐾", "Amigo peludo", "Adoptaste un compañero.", (t, s, e) => e === "companero"],
  ["insp3", "✨", "Musa de la mesa", "Recibiste tres inspiraciones heroicas.", (t) => t.insp >= 3],
  ["tiradas100", "🎲", "Adicto a los dados", "Cien tiradas con este personaje.", (t) => t.tiradas >= 100],
  ["maraton", "⏰", "Maratón", "Una sesión de más de cuatro horas.", (t, s) => (s.ultimo || 0) - (s.inicio || 0) > 4 * 3600e3],
  ["nivel", "⬆", "Esto se pone serio", "Subiste de nivel.", (t) => t.niveles >= 1],
  ["botin", "💰", "Manos rápidas", "Tomaste algo del botín del grupo.", (t, s, e) => e === "botin"],
  ["invitado", "🎟", "Recién llegado", "Entraste a la mesa con un código del máster.", (t, s, e) => e === "invitado"],
];
const H = () => window.__hojas;
let avisar = () => {}, totalesDe = () => ({}), sesionDe = () => ({});

export function revisar(e) {
  if (document.body.dataset.sys !== "d20" || !H()) return;
  const D = H().getD(), ya = D.logros || {}, t = totalesDe() || {}, s = sesionDe() || {};
  const nuevos = LOGROS.filter(([k, , , , f]) => !ya[k] && (!EXTRA.has(k) || puedeExtra()) && (() => { try { return f(t, s, e); } catch { return false; } })());
  if (!nuevos.length) return;
  const l = { ...ya }; for (const [k] of nuevos) l[k] = Date.now();
  H().setD({ ...D, logros: l });
  for (const [, i, n, d] of nuevos) avisar(`🏅 Logro: ${i} ${n}. ${d}`);
}

function capa() {
  let c = document.getElementById("mr-logros-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-logros-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
function pintar() {
  const D = H()?.getD() || {}, ya = D.logros || {}, n = LOGROS.filter(([k]) => ya[k]).length;
  capa().innerHTML = `<div class="mr-ventana mr-logros" role="dialog" aria-label="Logros"><div class="mr-pj-cab"><h2>🏅 Logros de ${esc(D.nombre || "tu personaje")}</h2><button type="button" data-mr-logros-cerrar aria-label="Cerrar">✕</button></div>
    <p class="mr-nota">${n} de ${LOGROS.length} medallas. Viajan con el .json del personaje.</p>
    <div class="mr-logros-g">${LOGROS.map(([k, i, nom, d]) => ya[k]
      ? `<div class="mr-logro on"><span>${i}</span><b>${esc(nom)}</b><small>${esc(d)}</small><i>${new Date(ya[k]).toLocaleDateString("es")}</i></div>`
      : `<div class="mr-logro"><span>${EXTRA.has(k) && !puedeExtra() ? "⭐" : "🔒"}</span><b>${EXTRA.has(k) && !puedeExtra() ? "Logro extra" : "???"}</b><small>${EXTRA.has(k) && !puedeExtra() ? "Solo para Héroe o Leyenda." : esc(d)}</small></div>`).join("")}</div>${LOGROS.some(([k]) => EXTRA.has(k)) && !puedeExtra() ? bloqueoPremium("Los logros extra") : ""}</div>`;
}
export function iniciarLogros(o = {}) {
  avisar = o.avisar || avisar; totalesDe = o.totales || totalesDe; sesionDe = o.sesion || sesionDe;
  window.__logros = { evento: (e) => revisar(e), revisar };
  document.addEventListener("click", (ev) => {
    const t = ev.target;
    if (t.closest("[data-mr-logros]")) { const m = document.getElementById("mr-menu"); if (m) m.hidden = true; pintar(); capa().hidden = false; return; }
    if (t.id === "mr-logros-capa" || t.closest("[data-mr-logros-cerrar]")) capa().hidden = true;
  });
}
