// Reglas de la mesa que decide el máster (se guardan en la sala, ocupan muy poco):
// por ahora, qué métodos de características se pueden usar al crear personaje.
import { REGLAS_CRITICO } from "./combate.js?v=0.27.0";
const CLAVE = "rodeo.mesaderol.hojas/config";
const METODOS = [["matriz", "Matriz estándar (15, 14, 13, 12, 10, 8)"], ["compra", "Compra de puntos (27)"], ["tirar", "Tirar 4d6 (quita el más bajo)"], ["manual", "Manual (escribir los valores)"]];
let OBR = null, rol = "PLAYER";
window.__mesa = {};

function capa() {
  let c = document.getElementById("mr-reglas-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-reglas-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
function pintar() {
  const c = capa(); if (c.hidden) return;
  const m = window.__mesa.metodos, restringe = Array.isArray(m);
  c.innerHTML = `<div class="mr-ventana" role="dialog" aria-label="Reglas de la mesa"><div class="mr-pj-cab"><h2>⚙ Reglas de la mesa</h2><button type="button" data-mr-reglas-cerrar aria-label="Cerrar">✕</button></div>
    <p class="mr-nota">Solo el máster ve esta ventana. Lo que elijas vale para todos los jugadores de esta sala.</p>
    <h3>Características al crear personaje</h3>
    <label class="mr-check-l"><input type="checkbox" data-mr-reglas-on ${restringe ? "checked" : ""}> Limitar los métodos que pueden usar los jugadores</label>
    ${restringe ? METODOS.map(([k, n]) => `<label class="mr-check-l"><input type="checkbox" data-mr-reglas-m="${k}" ${m.includes(k) ? "checked" : ""}> ${n}</label>`).join("") : `<p class="mr-nota">Desactivado: cada jugador elige el método que quiera.</p>`}
    <h3>Golpe crítico (20 natural)</h3>
    ${REGLAS_CRITICO.map(([k, n]) => `<label class="mr-check-l"><input type="radio" name="mr-crit" data-mr-reglas-crit="${k}" ${(window.__mesa.critico || "srd") === k ? "checked" : ""}> ${n}</label>`).join("")}
    <p class="mr-nota">Se aplica solo al usar «⚔ Atacar» y las acciones de ataque de la hoja.</p>
    <h3>Avance de nivel</h3>
    <label class="mr-check-l"><input type="radio" name="mr-avance" data-mr-reglas-av="xp" ${window.__mesa.avance !== "hitos" ? "checked" : ""}> Por experiencia (XP)</label>
    <label class="mr-check-l"><input type="radio" name="mr-avance" data-mr-reglas-av="hitos" ${window.__mesa.avance === "hitos" ? "checked" : ""}> Por hitos (tú avisas cuándo suben)</label>
    <p class="mr-nota">La inspiración, la XP y los hitos se dan desde ☰ → 🏆 Recompensas.</p></div>`;
}
async function guardar(metodos) { return guardarCfg({ metodos }); }
async function guardarCfg(cambio) {
  window.__mesa = { ...window.__mesa, ...cambio };
  try { await OBR.room.setMetadata({ [CLAVE]: { ...window.__mesa } }); } catch (e) { console.warn(e); }
  pintar();
}

export async function iniciarReglasMesa(obr, r) {
  OBR = obr; rol = r; window.__rol = r;
  const leer = (meta) => { const c = meta?.[CLAVE]; window.__mesa = c && typeof c === "object" ? c : {}; pintar(); };
  try { leer(await OBR.room.getMetadata()); } catch {}
  OBR.room.onMetadataChange?.(leer);
  document.addEventListener("click", (ev) => {
    const t = ev.target;
    if (t.closest("[data-mr-reglas]")) { if (rol !== "GM") return; const mn = document.getElementById("mr-menu"); if (mn) mn.hidden = true; capa().hidden = false; pintar(); return; }
    if (t.id === "mr-reglas-capa" || t.closest("[data-mr-reglas-cerrar]")) capa().hidden = true;
  });
  document.addEventListener("change", (ev) => {
    const el = ev.target; if (rol !== "GM" || !el.closest?.("#mr-reglas-capa")) return;
    if (el.matches("[data-mr-reglas-crit]")) return guardarCfg({ critico: el.dataset.mrReglasCrit });
    if (el.matches("[data-mr-reglas-av]")) return guardarCfg({ avance: el.dataset.mrReglasAv });
    if (el.matches("[data-mr-reglas-on]")) return guardar(el.checked ? METODOS.map(([k]) => k) : null);
    if (el.matches("[data-mr-reglas-m]")) {
      const sel = [...document.querySelectorAll("[data-mr-reglas-m]:checked")].map((x) => x.dataset.mrReglasM);
      if (!sel.length) { el.checked = true; return; } // al menos uno
      guardar(sel);
    }
  });
}
