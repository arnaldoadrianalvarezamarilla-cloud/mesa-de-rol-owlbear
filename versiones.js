// Historial de versiones del personaje (0.36, de pago): copias automáticas de la hoja al subir
// de nivel y cada 15 minutos con cambios, para volver atrás si algo sale mal.
// Se guardan en este navegador (15 por personaje). La copia en la nube la lleva la cuenta (☁).
import { esPremium, etiquetaPremium, bloqueoPremium } from "./premium.js?v=0.37.0";
const CLAVE = "mr-versiones", MAX = 15, CADA = 15 * 60 * 1000;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let avisar = () => {}, ultimaFirma = "", ultimaVez = 0, ultimoNivel = null, ultimoPid = null;

const pid = () => window.__almacen?.getItem?.("mr-activo") || "sin-id";
const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { return {}; } };
function escribir(o) {
  for (let i = 0; i < 20; i++) { try { localStorage.setItem(CLAVE, JSON.stringify(o)); return; } catch { const k = Object.keys(o).sort((a, b) => o[a].length - o[b].length).pop(); if (!k || !o[k].length) return; o[k].shift(); } }
}
function copiar(motivo) {
  const D = window.__hojas?.getD?.(); if (!D || document.body.dataset.sys !== "d20") return;
  const todo = leer(), l = todo[pid()] || [];
  const firma = JSON.stringify(D);
  if (l.length && JSON.stringify(l[l.length - 1].D) === firma) return;
  l.push({ t: Date.now(), motivo, nombre: D.nombre, nivel: D.nivel, D });
  todo[pid()] = l.slice(-MAX); escribir(todo);
}
function vigilar() {
  const D = window.__hojas?.getD?.(); if (!D || document.body.dataset.sys !== "d20") return;
  if (pid() !== ultimoPid) { ultimoPid = pid(); ultimoNivel = D.nivel; ultimaFirma = JSON.stringify(D); ultimaVez = Date.now(); copiar("Al abrir"); return; }
  const f = JSON.stringify(D);
  if (D.nivel !== ultimoNivel) { copiar(D.nivel > ultimoNivel ? `Subió a nivel ${D.nivel}` : `Bajó a nivel ${D.nivel}`); ultimoNivel = D.nivel; ultimaFirma = f; ultimaVez = Date.now(); return; }
  if (f !== ultimaFirma && Date.now() - ultimaVez > CADA) { copiar("Copia automática"); ultimaFirma = f; ultimaVez = Date.now(); }
}
function capa() {
  let c = document.getElementById("mr-ver-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-ver-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
function pintar() {
  const l = (leer()[pid()] || []).slice().reverse();
  const fecha = (t) => new Date(t).toLocaleString("es", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  capa().innerHTML = `<div class="mr-ventana" role="dialog" aria-label="Historial de versiones"><div class="mr-pj-cab"><h2>🕘 Historial de versiones ${etiquetaPremium()}</h2><button type="button" data-mr-ver-x aria-label="Cerrar">✕</button></div>
    ${!esPremium() ? bloqueoPremium("El historial de versiones") + `<p class="mr-nota">Las copias se van guardando igual: al apoyar el proyecto podrás volver a cualquiera de ellas.</p>`
      : l.length ? `<ul class="mr-ver-l">${l.map((v, i) => `<li><span><b>${esc(v.nombre || "Personaje")}</b> · nivel ${esc(v.nivel)} <small>${fecha(v.t)} · ${esc(v.motivo)}</small></span><button type="button" class="ghost" data-mr-ver-volver="${v.t}">Volver a esta</button></li>`).join("")}</ul>`
      : `<p class="mr-vacio">Todavía no hay copias de este personaje.</p>`}
    <div class="mr-fila"><button type="button" data-mr-ver-ahora>📸 Guardar una copia ahora</button></div>
    <p class="mr-nota">Se guardan en este navegador: hasta ${MAX} por personaje (al subir de nivel y cada 15 minutos si hubo cambios). Antes de volver atrás se guarda una copia de cómo está ahora.</p></div>`;
}
export function iniciarVersiones(o = {}) {
  avisar = o.avisar || avisar;
  (window.__menuExtra ||= []).push(() => (document.body.dataset.sys === "d20" ? `<button data-mr-versiones>🕘 Historial de versiones ★</button>` : ""));
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-mr-versiones],[data-mr-ver-x],[data-mr-ver-volver],[data-mr-ver-ahora]");
    if (!b) { if (ev.target.id === "mr-ver-capa") capa().hidden = true; return; }
    const ds = b.dataset;
    if (ds.mrVersiones !== undefined) { const mn = document.getElementById("mr-menu"); if (mn) mn.hidden = true; capa().hidden = false; pintar(); }
    else if (ds.mrVerX !== undefined) capa().hidden = true;
    else if (ds.mrVerAhora !== undefined) { copiar("Copia a mano"); pintar(); avisar("Copia guardada."); }
    else if (ds.mrVerVolver && esPremium()) {
      if (!b.dataset.armado) { b.dataset.armado = 1; b.textContent = "¿Seguro? Pulsa otra vez"; return; }
      const v = (leer()[pid()] || []).find((x) => String(x.t) === ds.mrVerVolver); if (!v) return;
      copiar("Antes de volver atrás");
      window.__hojas.setD(v.D); ultimoNivel = v.D.nivel; ultimaFirma = JSON.stringify(v.D);
      avisar(`Vuelves a la versión del ${new Date(v.t).toLocaleString("es")}.`); capa().hidden = true;
    }
  });
  setInterval(vigilar, 5000);
}
