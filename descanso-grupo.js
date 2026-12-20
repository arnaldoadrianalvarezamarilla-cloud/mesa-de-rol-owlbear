// Descanso de grupo (0.38, idea de D&D Beyond): el máster anuncia un descanso corto o largo y cada
// jugador lo aplica a su hoja con un toque. Largo: PG, espacios, recursos y dados de golpe al instante.
// Corto: se abre la ventana para gastar dados de golpe. Viaja por broadcast (no ocupa la sala).
const CANAL = "rodeo.mesaderol.hojas/descanso";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let OBR = null, avisar = () => {}, rol = "PLAYER";

function capa() {
  let c = document.getElementById("mr-dg-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-dg-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
const cerrar = () => { capa().hidden = true; };
function ventanaMaestro(msg = "") {
  capa().innerHTML = `<div class="mr-ventana mr-dg" role="dialog" aria-label="Descanso del grupo"><div class="mr-pj-cab"><h2>🏕 Descanso del grupo</h2><button type="button" data-mr-dg-cerrar aria-label="Cerrar">✕</button></div>
    <p>Anuncia un descanso a toda la mesa. Cada jugador lo aplica a su hoja con un toque.</p>
    <div class="mr-dg-bt"><button type="button" data-mr-dg-anunciar="corto"><b>☕ Descanso corto</b><small>Gastan dados de golpe y recuperan lo que vuelve con descanso corto.</small></button>
      <button type="button" data-mr-dg-anunciar="largo"><b>🌙 Descanso largo</b><small>PG al máximo, espacios de conjuro, recursos y dados de golpe.</small></button></div>
    ${msg ? `<p class="mr-cta-msg">${esc(msg)}</p>` : ""}</div>`;
  capa().hidden = false;
}
function ventanaJugador(tipo, de) {
  const D = window.__hojas?.getD?.() || {}, largo = tipo === "largo";
  capa().innerHTML = `<div class="mr-ventana mr-dg" role="dialog" aria-label="Descanso"><div class="mr-pj-cab"><h2>${largo ? "🌙 Descanso largo" : "☕ Descanso corto"}</h2><button type="button" data-mr-dg-cerrar aria-label="Cerrar">✕</button></div>
    <p><b>${esc(de || "El máster")}</b> anuncia un descanso ${largo ? "largo" : "corto"}.</p>
    <p class="mr-nota">${largo ? "Se recuperan los PG, los espacios de conjuro, los recursos de clase y los dados de golpe." : "Podrás gastar dados de golpe y recuperarás lo que vuelve con descanso corto."}</p>
    <div class="mr-fila"><button type="button" class="mr-dc-ok" data-mr-dg-aplicar="${tipo}">${largo ? "Descansar" : "Empezar el descanso"}${D.nombre ? ` con ${esc(D.nombre)}` : ""}</button><button type="button" data-mr-dg-cerrar>Ahora no</button></div></div>`;
  capa().hidden = false;
}

export function iniciarDescansoGrupo(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar;
  OBR.onReady(async () => {
    try { rol = await OBR.player.getRole(); } catch {}
    try {
      OBR.broadcast.onMessage(CANAL, (ev) => {
        const d = ev.data || {}; if (!["corto", "largo"].includes(d.tipo) || rol === "GM") return;
        if (document.body.dataset.sys !== "d20") return avisar(`${d.de || "El máster"} anuncia un descanso ${d.tipo}.`);
        ventanaJugador(d.tipo, d.de);
      });
    } catch {}
  });
  window.__menuExtra = window.__menuExtra || [];
  document.addEventListener("click", async (ev) => {
    const t = ev.target;
    if (t.closest("[data-mr-desc-grupo]")) { const m = document.getElementById("mr-menu"); if (m) m.hidden = true; document.getElementById("mr-maestro-capa")?.setAttribute("hidden", ""); ventanaMaestro(); return; }
    if (!capa().contains(t)) return;
    if (t === capa() || t.closest("[data-mr-dg-cerrar]")) return cerrar();
    const a = t.closest("[data-mr-dg-anunciar]");
    if (a) {
      const tipo = a.dataset.mrDgAnunciar; let de = "El máster"; try { de = await OBR.player.getName(); } catch {}
      try { await OBR.broadcast.sendMessage(CANAL, { tipo, de }, { destination: "REMOTE" }); ventanaMaestro(`Descanso ${tipo} anunciado. Los jugadores con la hoja abierta ya lo ven.`); }
      catch (e) { ventanaMaestro(`No se pudo anunciar: ${e.message || e}`); }
      return;
    }
    const ap = t.closest("[data-mr-dg-aplicar]");
    if (ap) { cerrar(); if (ap.dataset.mrDgAplicar === "largo") window.__descanso?.largo(); else window.__descanso?.corto(); }
  });
}
