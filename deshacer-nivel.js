// Quitar el último nivel subido (como «borrar nivel» en Nivel20), con aprobación del máster.
// - Jugador: pide quitar el nivel → la solicitud queda en los datos de la sala.
// - Máster (rol GM de Owlbear): ve las solicitudes pendientes y las aprueba o rechaza.
// - Al aprobarse, la hoja del jugador aplica el cambio (ahora, o la próxima vez que la abra).
// El máster puede quitar niveles de su propia hoja sin pedir permiso.

import { infoQuitarNivel, quitarUltimoNivel } from "./creador.js?v=0.14.0";

export const CLAVE_SOL = "rodeo.mesaderol.hojas/solicitudes";
const $ = (q) => document.querySelector(q);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const corta = (s, n) => String(s ?? "").slice(0, n);

let OBR = null, avisar = () => {}, yo = { id: "", nombre: "", rol: "PLAYER" }, sol = {};
const vistas = new Set(); // solicitudes ya avisadas al máster
const hechas = new Set(); // respuestas ya aplicadas (evita quitar dos niveles si la sala avisa dos veces)
const esGM = () => yo.rol === "GM";
const textoInfo = (i) => `${i.nombre}: nivel ${i.nivel} → ${i.nivel - 1} (quita ${i.claseN} ${i.nc}; queda ${i.despues || "—"})`;

async function escribir(cambiar) {
  const m = await OBR.room.getMetadata();
  const todo = { ...(m[CLAVE_SOL] || {}) };
  cambiar(todo);
  sol = todo;
  await OBR.room.setMetadata({ [CLAVE_SOL]: todo });
}

// ---------- Ventana de confirmación ----------
function capa(html) {
  let el = $("#mr-qn-capa");
  if (!html) { el?.remove(); return; }
  if (!el) { el = document.createElement("div"); el.id = "mr-qn-capa"; el.className = "mr-capa"; document.body.appendChild(el); }
  el.innerHTML = `<div class="mr-qn" role="dialog" aria-modal="true" aria-labelledby="mr-qn-tit">${html}</div>`;
}

function abrir() {
  $("#mr-menu")?.setAttribute("hidden", "");
  if (location.hash !== "#d20") location.hash = "d20";
  const info = infoQuitarNivel();
  if (!info) return capa(`<h2 id="mr-qn-tit">Quitar nivel</h2><p>Esta hoja está en nivel 1: no hay niveles subidos para quitar. Para empezar de cero usa «Nuevo personaje».</p><div class="mr-wpie"><button class="mr-pri" data-mr-qn-cerrar>Entendido</button></div>`);
  const mia = sol[yo.id];
  if (!esGM() && mia && mia.estado === "pendiente") {
    return capa(`<h2 id="mr-qn-tit">Esperando al máster</h2><p>Ya pediste quitar un nivel:</p><p class="mr-qn-res">${esc(mia.texto)}</p><p class="mr-ayuda">Cuando el máster lo apruebe, el cambio se aplica solo en tu hoja.</p>
      <div class="mr-wpie"><button data-mr-qn-cancelar>Retirar solicitud</button><button class="mr-pri" data-mr-qn-cerrar>Cerrar</button></div>`);
  }
  capa(`<h2 id="mr-qn-tit">Quitar el último nivel</h2>
    <p class="mr-qn-res">${esc(info.nombre)} · nivel <b>${info.nivel} → ${info.nivel - 1}</b></p>
    <p>Se quita <b>${esc(info.claseN)} ${info.nc}</b>${info.nc === 1 ? " (la clase de multiclase se va de la hoja)" : ""}. Clases: ${esc(info.antes)} → <b>${esc(info.despues)}</b>.</p>
    <p class="mr-ayuda">Se deshacen los puntos de golpe, rasgos, subclase y mejora de característica de ese nivel.</p>
    ${esGM() ? `<p class="mr-ayuda">Eres el máster: se aplica sin pedir permiso.</p>` : `<p class="mr-aviso">Necesita la aprobación del máster. Se le envía una solicitud.</p>`}
    <div class="mr-wpie"><button data-mr-qn-cerrar>Cancelar</button><button class="mr-pri" data-mr-qn-ok>${esGM() ? "Quitar nivel" : "Pedir al máster"}</button></div>`);
}

async function confirmar() {
  const info = infoQuitarNivel(); if (!info) return capa(null);
  if (esGM()) { quitarUltimoNivel(); capa(null); avisar(`Nivel quitado: ${info.nombre} vuelve a nivel ${info.nivel - 1}.`); return; }
  const s = { id: Math.random().toString(36).slice(2, 9), jugador: corta(yo.nombre || "Jugador", 30), pj: corta(info.nombre, 40), nivel: info.nivel, texto: corta(textoInfo(info), 160), estado: "pendiente", h: Date.now() };
  try { await escribir((t) => { t[yo.id] = s; }); }
  catch (e) { capa(null); avisar("No se pudo enviar la solicitud al máster.", "ERROR"); return; }
  try { OBR.broadcast.sendMessage(CLAVE_SOL, { tipo: "nueva", de: yo.id }, { destination: "REMOTE" }); } catch {}
  capa(null); avisar("Solicitud enviada. El nivel se quitará cuando el máster la apruebe.", "INFO");
  pintar();
}

// ---------- Panel del máster y estado del jugador ----------
function pintar() {
  let el = $("#mr-qn-panel");
  const pend = Object.entries(sol).filter(([, s]) => s && s.estado === "pendiente");
  const mia = sol[yo.id];
  let html = "";
  if (esGM() && pend.length) {
    html = `<b>Solicitudes para quitar nivel</b>${pend.map(([pid, s]) => `<div class="mr-qn-item"><span><b>${esc(s.jugador)}</b> · ${esc(s.texto)}</span>
      <span class="mr-qn-bot"><button data-mr-qn-rechazar="${esc(pid)}">Rechazar</button><button class="mr-pri" data-mr-qn-aprobar="${esc(pid)}">Aprobar</button></span></div>`).join("")}`;
  } else if (!esGM() && mia && mia.estado === "pendiente") {
    html = `<div class="mr-qn-item"><span>⏳ Esperando al máster para quitar un nivel a ${esc(mia.pj)}.</span><span class="mr-qn-bot"><button data-mr-qn-cancelar>Retirar</button></span></div>`;
  }
  if (!html) { el?.remove(); return; }
  if (!el) { el = document.createElement("div"); el.id = "mr-qn-panel"; el.setAttribute("aria-live", "polite"); const barra = $("#mr-barra"); if (barra) barra.after(el); else document.body.prepend(el); }
  if (el.dataset.html !== html) { el.innerHTML = html; el.dataset.html = html; }
}

// Respuesta del máster a mi solicitud: se aplica aquí, en la hoja del jugador.
async function revisarMia() {
  const mia = sol[yo.id];
  if (!mia || mia.estado === "pendiente" || hechas.has(mia.id)) return;
  hechas.add(mia.id);
  if (mia.estado === "aprobada") {
    const info = infoQuitarNivel();
    if (info && info.nivel === mia.nivel && corta(info.nombre, 40) === mia.pj) {
      quitarUltimoNivel();
      avisar(`El máster aprobó: ${mia.pj} vuelve a nivel ${mia.nivel - 1}.`);
    } else avisar("El máster aprobó quitar el nivel, pero la hoja cambió desde la solicitud. Pídelo otra vez.", "WARNING");
  } else if (mia.estado === "rechazada") avisar(`El máster rechazó quitar el nivel a ${mia.pj}.`, "WARNING");
  try { await escribir((t) => { if (t[yo.id] && t[yo.id].id === mia.id) delete t[yo.id]; }); } catch {}
}

function leer(m) {
  sol = { ...(m?.[CLAVE_SOL] || {}) };
  if (esGM()) {
    const nuevas = Object.values(sol).filter((s) => s && s.estado === "pendiente" && !vistas.has(s.id));
    nuevas.forEach((s) => vistas.add(s.id));
    if (nuevas.length) avisar(`${nuevas.map((s) => s.jugador).join(", ")} pide${nuevas.length > 1 ? "n" : ""} quitar un nivel. Revisa la solicitud arriba.`, "INFO");
  }
  revisarMia();
  pintar();
}

async function responder(pid, estado) {
  try {
    await escribir((t) => { if (t[pid] && t[pid].estado === "pendiente") t[pid] = { ...t[pid], estado, r: Date.now() }; });
    try { OBR.broadcast.sendMessage(CLAVE_SOL, { tipo: "respuesta", para: pid }, { destination: "REMOTE" }); } catch {}
    // Si es la propia hoja del máster (en otra pestaña o como jugador), revisarMia la aplica.
    if (pid === yo.id) revisarMia();
  } catch { avisar("No se pudo guardar la respuesta en la sala.", "ERROR"); }
  pintar();
}

export async function iniciarDeshacerNivel(obr, opciones) {
  OBR = obr; avisar = opciones.avisar;
  try { yo.id = await OBR.player.getId(); yo.nombre = await OBR.player.getName(); } catch {}
  try { yo.rol = (await OBR.player.getRole()) || "PLAYER"; } catch {}
  OBR.player.onChange?.((p) => { if (p?.role) yo.rol = p.role; if (p?.name) yo.nombre = p.name; pintar(); });
  // Las que ya estaban al abrir también se avisan, una vez.
  try { leer(await OBR.room.getMetadata()); } catch {}
  OBR.room.onMetadataChange?.(leer);

  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-mr-quitar-nivel],[data-mr-qn-cerrar],[data-mr-qn-ok],[data-mr-qn-cancelar],[data-mr-qn-aprobar],[data-mr-qn-rechazar]");
    if (!b) { if (ev.target.id === "mr-qn-capa") capa(null); return; }
    const d = b.dataset;
    if (d.mrQuitarNivel !== undefined) return abrir();
    if (d.mrQnCerrar !== undefined) return capa(null);
    if (d.mrQnOk !== undefined) { b.disabled = true; return confirmar(); }
    if (d.mrQnCancelar !== undefined) { capa(null); escribir((t) => { if (t[yo.id]?.estado === "pendiente") delete t[yo.id]; }).then(pintar, () => {}); return; }
    if (d.mrQnAprobar) return responder(d.mrQnAprobar, "aprobada");
    if (d.mrQnRechazar) return responder(d.mrQnRechazar, "rechazada");
  });
}
