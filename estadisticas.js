// Estadísticas de dados (0.39): cuenta cada d20 que tiras (con Dice+ o el dado interno).
// Gratis: tus números (esta sesión y desde siempre), media, veintes y unos, con un gráfico de 1 a 20.
// ★ Premium: la comparación con el resto de la mesa y el «dado maldito» (y el bendito) de la sesión.
// Lo tuyo queda en este navegador; a la sala solo va el resumen de la sesión (unos pocos números).
import { esPremium } from "./premium.js?v=0.39.0";
const LOCAL = "mr-stats", SALA = "rodeo.mesaderol.hojas/dados", SESION_MS = 6 * 3600 * 1000;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const vacio = () => Array(21).fill(0);
let OBR = null, avisar = () => {}, yo = "", miNombre = "", sala = {}, pend = null;

const leer = () => { try { const s = JSON.parse(localStorage.getItem(LOCAL) || "null"); if (s?.total?.length === 21) return s; } catch {} return { total: vacio(), ses: { desde: Date.now(), ult: 0, c: vacio() } }; };
const escribir = (s) => { try { localStorage.setItem(LOCAL, JSON.stringify(s)); } catch {} };
export const resumenDe = (c) => {
  const n = c.reduce((a, b) => a + b, 0), suma = c.reduce((a, b, i) => a + b * i, 0);
  return { n, media: n ? suma / n : 0, c20: c[20] || 0, c1: c[1] || 0 };
};
const num = (x) => x.toFixed(1).replace(".", ",");

export function anotarD20(v) {
  v = Math.round(+v); if (!(v >= 1 && v <= 20)) return;
  const s = leer(), ahora = Date.now();
  if (ahora - (s.ses.ult || s.ses.desde) > SESION_MS) s.ses = { desde: ahora, ult: ahora, c: vacio() };
  s.total[v]++; s.ses.c[v]++; s.ses.ult = ahora;
  escribir(s);
  if (!pend) pend = setTimeout(publicar, 15000); // a la sala, como mucho cada 15 s
}
async function publicar() {
  pend = null; if (!OBR || !yo) return;
  const r = resumenDe(leer().ses.c);
  try {
    const m = await OBR.room.getMetadata(), t = { ...(m[SALA] || {}) };
    for (const [k, x] of Object.entries(t)) if (Date.now() - (x.h || 0) > SESION_MS) delete t[k]; // limpia sesiones viejas
    t[yo] = { q: (miNombre || "Jugador").slice(0, 24), n: r.n, m: Math.round(r.media * 10) / 10, c20: r.c20, c1: r.c1, h: Date.now() };
    await OBR.room.setMetadata({ [SALA]: t });
  } catch {}
}

function grafico(c) {
  const max = Math.max(1, ...c.slice(1));
  return `<div class="mr-st-g" role="img" aria-label="Veces que salió cada número del 1 al 20">${c.slice(1).map((x, i) => `<div class="mr-st-b ${i === 0 ? "uno" : i === 19 ? "veinte" : ""}" title="${i + 1}: ${x} ${x === 1 ? "vez" : "veces"}"><span style="height:${Math.round((x / max) * 100)}%"></span><small>${i + 1}</small></div>`).join("")}</div>`;
}
function bloque(titulo, c) {
  const r = resumenDe(c);
  return `<h3>${titulo}</h3>${r.n ? `<p class="mr-st-res"><b>${r.n}</b> d20 · media <b>${num(r.media)}</b> <small>(lo esperado: 10,5)</small> · 💥 ${r.c20} veintes · 💀 ${r.c1} unos</p>${grafico(c)}` : `<p class="mr-vacio">Todavía no tiraste d20${titulo.includes("sesión") ? " en esta sesión" : ""}.</p>`}`;
}
function mesa() {
  const l = Object.entries(sala).map(([id, x]) => ({ id, ...x })).filter((x) => x.n > 0).sort((a, b) => b.m - a.m);
  if (!esPremium()) return `<div class="mr-st-mesa bloqueado"><h3>La mesa ★</h3><p>Compara tus dados con los del resto y descubre quién tiene el <b>dado maldito</b> de la sesión. Disponible con premium (o si el máster tiene la mesa premium).</p></div>`;
  if (!l.length) return `<h3>La mesa ★</h3><p class="mr-vacio">Nadie más tiró d20 en esta sesión (o no tienen la extensión abierta).</p>`;
  const conDatos = l.filter((x) => x.n >= 10), maldito = conDatos[conDatos.length - 1], bendito = conDatos[0];
  return `<h3>La mesa ★</h3><table class="mr-tabla"><thead><tr><th>Jugador</th><th>d20</th><th>Media</th><th>💥</th><th>💀</th></tr></thead><tbody>
    ${l.map((x) => `<tr class="${x.id === yo ? "yo" : ""}"><td>${esc(x.q)}</td><td>${x.n}</td><td>${num(x.m)}</td><td>${x.c20}</td><td>${x.c1}</td></tr>`).join("")}</tbody></table>
    ${conDatos.length >= 2 ? `<p class="mr-st-premio">😈 <b>Dado maldito</b>: ${esc(maldito.q)} (media ${num(maldito.m)}) · 😇 <b>Dado bendito</b>: ${esc(bendito.q)} (media ${num(bendito.m)})</p>` : `<p class="mr-nota">El dado maldito aparece cuando al menos dos jugadores tiraron 10 d20 o más.</p>`}`;
}
function capa() {
  let c = document.getElementById("mr-st-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-st-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
function pintar() {
  const s = leer();
  capa().innerHTML = `<div class="mr-ventana mr-st-v" role="dialog" aria-label="Estadísticas de dados"><div class="mr-pj-cab"><h2>📊 Tus dados</h2><button type="button" data-mr-st-cerrar aria-label="Cerrar">✕</button></div>
    ${bloque("Esta sesión", s.ses.c)}${bloque("Desde siempre", s.total)}${mesa()}
    <div class="mr-fila"><button type="button" class="ghost" data-mr-st-borrar>Borrar mis estadísticas</button></div>
    <p class="mr-nota">Cuenta el d20 que queda (con ventaja, el mayor). Una sesión nueva empieza tras 6 horas sin tirar.</p></div>`;
  capa().hidden = false;
}

export function iniciarEstadisticas(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar;
  window.__d20 = anotarD20;
  window.__menuExtra = window.__menuExtra || [];
  window.__menuExtra.push(() => `<button data-mr-stats>📊 Estadísticas de dados</button>`);
  document.addEventListener("click", (ev) => {
    if (ev.target.closest("[data-mr-stats]")) { document.getElementById("mr-menu")?.setAttribute("hidden", ""); pintar(); return; }
    if (ev.target.closest("[data-mr-st-cerrar]")) { capa().hidden = true; return; }
    const b = ev.target.closest("[data-mr-st-borrar]");
    if (b) { if (!b.dataset.armado) { b.dataset.armado = 1; b.textContent = "¿Seguro? Pulsa otra vez"; return; } escribir({ total: vacio(), ses: { desde: Date.now(), ult: 0, c: vacio() } }); publicar(); pintar(); }
  });
  OBR.onReady(async () => {
    try { yo = await OBR.player.getId(); miNombre = await OBR.player.getName(); } catch {}
    try { sala = (await OBR.room.getMetadata())[SALA] || {}; } catch {}
    OBR.room.onMetadataChange?.((m) => { sala = m[SALA] || {}; if (!capa().hidden) pintar(); });
  });
}
