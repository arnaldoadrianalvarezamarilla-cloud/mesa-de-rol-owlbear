// Inspiración heroica, experiencia (XP) e hitos.
// El máster da inspiración (las veces que quiera), XP o un hito desde «Recompensas»; llega por
// mensaje a la hoja abierta del jugador, que la guarda en su personaje y confirma la entrega.
// La mesa elige el avance en Reglas de la mesa: XP o hitos.
const PREMIO = "rodeo.mesaderol.hojas/premio", OK = "rodeo.mesaderol.hojas/premio-ok";
const XP_NIVEL = [0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000]; // SRD: XP para llegar al nivel 2 … 20
import { CASA } from "./reglas-mesa.js?v=0.39.0";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let OBR = null, rol = "PLAYER", yo = { id: "", nombre: "" }, jugadores = [], pendientes = {}, avisar = () => {};
const H = () => window.__hojas;
export const modoAvance = () => ((window.__mesa || {}).avance === "hitos" ? "hitos" : "xp");

export function avanceHtml(D) {
  const n = Math.max(0, +D.insp || 0), xp = Math.max(0, +D.xp || 0), niv = D.nivel || 1;
  const usar = D.edicion === "2014" ? "Usar (ventaja en la próxima tirada)" : "Usar (repite una tirada)";
  let av;
  if (modoAvance() === "hitos") {
    av = D.hitoPend && (D.nivel || 1) <= D.hitoPend ? `<div class="mr-hito">🏁 ¡Hito alcanzado! <button type="button" data-mr-subir>⬆ Subir de nivel</button> <button type="button" data-mr-hito-listo>Ya subí</button></div>`
      : `<small>La mesa usa hitos: el máster te avisa cuándo subir de nivel.</small>`;
  } else {
    const sig = XP_NIVEL[niv] ?? null, ant = XP_NIVEL[niv - 1] || 0, pct = sig ? Math.min(100, ((xp - ant) / (sig - ant)) * 100) : 100;
    av = `<div class="mr-xp"><span><b>${xp}</b> XP${sig ? ` · nivel ${niv + 1} a los ${sig}` : ""}</span><span class="mr-xp-b"><i style="width:${Math.max(0, pct).toFixed(0)}%"></i></span>
      <form class="mr-xp-f" data-mr-xp-f><input type="number" inputmode="numeric" placeholder="+XP" aria-label="Sumar XP"><button>Sumar</button></form></div>
      ${sig && xp >= sig ? `<div class="mr-hito">⭐ Tienes XP para el nivel ${niv + 1}. <button type="button" data-mr-subir>⬆ Subir de nivel</button></div>` : ""}`;
  }
  return `<div class="card mr-avance"><h3>Inspiración y avance</h3>
    <div class="mr-rec"><div class="mr-rec-n"><b>✨ Inspiración heroica</b><small>${n ? `Tienes ${n}.` : "No tienes."} Te la da el máster.</small></div>
      <div class="mr-rec-v"><span class="mr-insp">${"✨".repeat(Math.min(n, 5))}${n > 5 ? ` ×${n}` : ""}</span><button type="button" data-mr-insp-usar ${n ? "" : "disabled"}>${usar}</button><button type="button" data-mr-insp-mas title="Sumar una a mano">+1</button></div></div>
    ${(() => { const c = (window.__mesa || {}).casa || {}, on = CASA.filter(([k]) => c[k]); return on.length ? `<div class="mr-casa"><b>Reglas de la casa:</b> ${on.map(([, n]) => esc(n)).join(" · ")}</div>` : ""; })()}
    <div class="mr-rec mr-avance-f"><div class="mr-rec-n"><b>${modoAvance() === "hitos" ? "Avance por hitos" : "Experiencia"}</b>${av}</div></div></div>`;
}

function cambiar(f) { const D = H().getD(); H().setD(f(D) || D); window.__sesion?.anotar?.({}); }

function recibir(p) {
  if (!p || (p.para !== yo.id && p.para !== "todos") || document.body.dataset.sys !== "d20" || !H()) return;
  const D = H().getD(), pj = D.nombre || "tu personaje";
  if (p.tipo === "insp") { cambiar((d) => ({ ...d, insp: (+d.insp || 0) + (+p.n || 1) })); avisar(`✨ El máster te dio inspiración heroica (${pj}).`); window.__sesion?.anotar?.({ insp: +p.n || 1 }); }
  if (p.tipo === "xp") { const n = Math.round(+p.n || 0); cambiar((d) => ({ ...d, xp: Math.max(0, (+d.xp || 0) + n) })); avisar(`⭐ ${pj} recibe ${n} XP.`); window.__sesion?.anotar?.({ xp: n }); }
  if (p.tipo === "hito") { cambiar((d) => ({ ...d, hitoPend: d.nivel || 1 })); avisar(`🏁 ¡Hito alcanzado! ${pj} puede subir de nivel.`); }
  OBR.broadcast.sendMessage(OK, { id: p.id, de: yo.nombre, pj }, { destination: "REMOTE" }).catch(() => {});
}

// ---------- ventana del máster ----------
function capa() {
  let c = document.getElementById("mr-premios-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-premios-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
async function pintar() {
  try { jugadores = (await OBR.party.getPlayers()).filter((p) => p.role !== "GM"); } catch { jugadores = []; }
  const xp = modoAvance() === "xp";
  capa().innerHTML = `<div class="mr-ventana mr-premios" role="dialog" aria-label="Recompensas"><div class="mr-pj-cab"><h2>🏆 Recompensas</h2><button type="button" data-mr-premios-cerrar aria-label="Cerrar">✕</button></div>
    <p class="mr-nota">Llegan a la hoja del jugador si la tiene abierta; te aviso cuando la recibe. Avance de la mesa: <b>${xp ? "XP" : "hitos"}</b> (se cambia en Reglas de la mesa).</p>
    ${jugadores.length ? jugadores.map((j) => `<div class="mr-fila mr-premio-j"><b>${esc(j.name)}</b><span>
      <button data-mr-dar="insp" data-para="${esc(j.id)}">✨ +1 inspiración</button>
      ${xp ? `<input type="number" min="0" step="25" value="100" data-mr-xp-de="${esc(j.id)}" aria-label="XP para ${esc(j.name)}"><button data-mr-dar="xp" data-para="${esc(j.id)}">⭐ Dar XP</button>` : ""}</span></div>`).join("")
      : `<p class="mr-vacio">No hay jugadores conectados en la sala.</p>`}
    <hr><div class="mr-fila"><b>A todos</b><span><button data-mr-dar="insp" data-para="todos">✨ +1 a todos</button>
      ${xp ? `<input type="number" min="0" step="25" value="300" data-mr-xp-de="todos" aria-label="XP para todos"><button data-mr-dar="xp" data-para="todos">⭐ XP a cada uno</button>` : `<button data-mr-dar="hito" data-para="todos">🏁 Hito: todos suben de nivel</button>`}</span></div></div>`;
}
function dar(tipo, para, n) {
  const id = Math.random().toString(36).slice(2);
  const nombre = para === "todos" ? "todos" : jugadores.find((j) => j.id === para)?.name || "el jugador";
  pendientes[id] = { nombre, recibido: 0 };
  OBR.broadcast.sendMessage(PREMIO, { id, tipo, para, n }, { destination: "REMOTE" }).catch(() => {});
  const que = tipo === "insp" ? "inspiración" : tipo === "xp" ? `${n} XP` : "el hito";
  setTimeout(() => { const p = pendientes[id]; if (p && !p.recibido) avisar(`Nadie recibió ${que}: ${nombre === "todos" ? "los jugadores" : nombre} debe tener la hoja abierta.`, "WARNING"); delete pendientes[id]; }, 5000);
}

export function iniciarAvance(obr, o = {}) {
  OBR = obr; rol = o.rol || "PLAYER"; avisar = o.avisar || avisar;
  window.__avanceHtml = avanceHtml;
  OBR.player.getId().then((id) => { yo.id = id; }).catch(() => {});
  OBR.player.getName().then((n) => { yo.nombre = n; }).catch(() => {});
  OBR.broadcast.onMessage(PREMIO, ({ data }) => recibir(data));
  OBR.broadcast.onMessage(OK, ({ data }) => { const p = pendientes[data?.id]; if (!p || rol !== "GM") return; p.recibido++; avisar(`${data.de} lo recibió en ${data.pj}.`); });
  document.addEventListener("submit", (ev) => {
    if (!ev.target.matches("[data-mr-xp-f]")) return; ev.preventDefault();
    const n = Math.round(+ev.target.querySelector("input").value || 0); if (!n) return;
    cambiar((d) => ({ ...d, xp: Math.max(0, (+d.xp || 0) + n) })); window.__sesion?.anotar?.({ xp: n });
  });
  document.addEventListener("click", (ev) => {
    const t = ev.target;
    if (t.closest("[data-mr-premios]")) { if (rol !== "GM") return; const m = document.getElementById("mr-menu"); if (m) m.hidden = true; capa().hidden = false; pintar(); return; }
    if (t.id === "mr-premios-capa" || t.closest("[data-mr-premios-cerrar]")) { capa().hidden = true; return; }
    const b = t.closest("[data-mr-dar]");
    if (b && rol === "GM") { const n = b.dataset.mrDar === "xp" ? Math.round(+capa().querySelector(`[data-mr-xp-de="${CSS.escape(b.dataset.para)}"]`)?.value || 0) : 1; if (b.dataset.mrDar === "xp" && !n) return; dar(b.dataset.mrDar, b.dataset.para, n); return; }
    if (t.closest("[data-mr-insp-mas]")) { cambiar((d) => ({ ...d, insp: (+d.insp || 0) + 1 })); return; }
    if (t.closest("[data-mr-hito-listo]")) { cambiar((d) => ({ ...d, hitoPend: false })); return; }
    if (t.closest("[data-mr-insp-usar]")) {
      const D = H().getD(); if (!(+D.insp > 0)) return;
      cambiar((d) => ({ ...d, insp: +d.insp - 1 }));
      if (D.edicion === "2014") { const v = document.getElementById("mr-ventaja"); if (v) { v.value = "1"; v.dispatchEvent(new Event("change")); } avisar("✨ Usas inspiración: tu próxima tirada de d20 va con ventaja."); }
      else avisar("✨ Usas inspiración heroica: vuelve a tirar el dado y quédate con el nuevo resultado.");
    }
  });
  // si cambia el avance de la mesa (XP ↔ hitos), repinta la hoja
  const firma = () => modoAvance() + JSON.stringify((window.__mesa || {}).casa || {}) + ((window.__mesa || {}).critico || "");
  let ultimo = firma(); OBR.room.onMetadataChange?.(() => { if (firma() !== ultimo) { ultimo = firma(); const D = H()?.getD(); if (D) H().setD(D); } });
}
