// Diario y calendario de la campaña (0.36), compartido por toda la mesa.
// Se guarda en la sala (room metadata, límite de 16 kB para TODAS las extensiones), así que
// el diario guarda las entradas más recientes hasta ~6 kB; el máster puede copiarlo entero.
const CLAVE = "rodeo.mesaderol.hojas/diario";
const LIMITE = 6000;
const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Math.random().toString(36).slice(2, 8);
let OBR = null, avisar = () => {}, rol = "PLAYER", yo = "", miNombre = "";
let datos = { dia: 1, mes: 0, anio: 1, meses: null, e: [] };

const fecha = (d = datos) => `${d.dia} de ${(d.meses || MESES)[d.mes] || "?"}, año ${d.anio}`;
function capa() {
  let c = document.getElementById("mr-diario-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-diario-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
function pintar() {
  const c = capa(); if (c.hidden) return;
  const texto = c.querySelector("[data-mr-dia-texto]")?.value || "";
  const gm = rol === "GM";
  c.innerHTML = `<div class="mr-ventana mr-diario" role="dialog" aria-label="Diario de campaña">
    <div class="mr-pj-cab"><h2>📖 Diario de la campaña</h2><button type="button" data-mr-dia-x aria-label="Cerrar">✕</button></div>
    <div class="mr-dia-cal"><span>📅 <b>${esc(fecha())}</b></span>${gm ? `<span class="mr-fila"><button type="button" class="ghost" data-mr-dia-avanzar="-1">− 1 día</button><button type="button" data-mr-dia-avanzar="1">+ 1 día</button><button type="button" class="ghost" data-mr-dia-avanzar="7">+ 1 semana</button><button type="button" class="ghost" data-mr-dia-fijar>Cambiar fecha</button></span>` : `<small>La fecha la lleva el máster.</small>`}</div>
    <div class="mr-dia-nueva"><textarea rows="3" maxlength="400" data-mr-dia-texto placeholder="¿Qué pasó? Una pista, un PNJ, una promesa… (se comparte con toda la mesa)">${esc(texto)}</textarea>
      <div class="mr-fila"><button type="button" data-mr-dia-add>Anotar en el diario</button><small>${400 - texto.length} caracteres</small></div></div>
    <div class="mr-dia-l">${datos.e.length ? datos.e.slice().reverse().map((x) => `<div class="mr-dia-e"><div><small>${esc(x.f)} · ${esc(x.a)}</small>${gm || x.id_a === yo ? `<button type="button" class="ghost" data-mr-dia-borrar="${esc(x.id)}" aria-label="Borrar">✕</button>` : ""}</div><p>${esc(x.t)}</p></div>`).join("") : `<p class="mr-vacio">Todavía no hay nada anotado. Lo que escribas aquí lo ve toda la mesa.</p>`}</div>
    <div class="mr-fila"><button type="button" class="ghost" data-mr-dia-copiar>📋 Copiar el diario (para Discord o un documento)</button></div>
    <p class="mr-nota">Se guarda en la sala, que tiene poco espacio: si se llena, se van quitando las entradas más antiguas. Cópialo de vez en cuando si quieres conservarlo entero.</p></div>`;
}
async function guardar(cambio) {
  const m = await OBR.room.getMetadata(), d = { dia: 1, mes: 0, anio: 1, e: [], ...(m[CLAVE] || {}) };
  cambio(d);
  while (JSON.stringify(d).length > LIMITE && d.e.length) d.e.shift();
  await OBR.room.setMetadata({ [CLAVE]: d });
  datos = d; pintar();
}
function avanzar(d, n) {
  const dm = 30, nm = (d.meses || MESES).length;
  let total = (d.anio * nm + d.mes) * dm + (d.dia - 1) + n;
  if (total < 0) total = 0;
  d.dia = (total % dm) + 1; total = Math.floor(total / dm); d.mes = total % nm; d.anio = Math.floor(total / nm);
}
export function iniciarDiario(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar;
  (window.__menuExtra ||= []).push(() => `<button data-mr-diario>📖 Diario y calendario</button>`);
  document.addEventListener("input", (ev) => { const t = ev.target.closest("[data-mr-dia-texto]"); if (t) { const s = t.parentElement.querySelector("small"); if (s) s.textContent = `${400 - t.value.length} caracteres`; } });
  document.addEventListener("click", async (ev) => {
    const b = ev.target.closest("[data-mr-diario],[data-mr-dia-x],[data-mr-dia-add],[data-mr-dia-borrar],[data-mr-dia-avanzar],[data-mr-dia-fijar],[data-mr-dia-copiar]");
    if (!b) { if (ev.target.id === "mr-diario-capa") capa().hidden = true; return; }
    const d = b.dataset;
    try {
      if (d.mrDiario !== undefined) { const mn = document.getElementById("mr-menu"); if (mn) mn.hidden = true; capa().hidden = false; pintar(); }
      else if (d.mrDiaX !== undefined) capa().hidden = true;
      else if (d.mrDiaAdd !== undefined) {
        const ta = capa().querySelector("[data-mr-dia-texto]"), t = (ta.value || "").trim().slice(0, 400); if (!t) return;
        const pj = window.__hojas?.getD?.().nombre;
        ta.value = "";
        await guardar((x) => x.e.push({ id: uid(), t, a: pj && rol !== "GM" ? `${pj} (${miNombre})` : miNombre, id_a: yo, f: fecha(x) }));
      } else if (d.mrDiaBorrar) await guardar((x) => { x.e = x.e.filter((e) => e.id !== d.mrDiaBorrar || (rol !== "GM" && e.id_a !== yo)); });
      else if (d.mrDiaAvanzar) { await guardar((x) => avanzar(x, +d.mrDiaAvanzar)); }
      else if (d.mrDiaFijar !== undefined) {
        const c = capa().querySelector(".mr-dia-cal");
        c.innerHTML = `<label class="mr-campo"><span>Día</span><input type="number" min="1" max="30" value="${datos.dia}" data-f="dia"></label>
          <label class="mr-campo"><span>Mes</span><select data-f="mes">${(datos.meses || MESES).map((n, i) => `<option value="${i}" ${i === datos.mes ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></label>
          <label class="mr-campo"><span>Año</span><input type="number" value="${datos.anio}" data-f="anio"></label>
          <label class="mr-campo"><span>Nombres de los meses (opcional, separados por comas)</span><input data-f="meses" value="${esc((datos.meses || []).join(", "))}" placeholder="Deja vacío para enero…diciembre"></label>
          <button type="button" data-mr-dia-ok>Guardar fecha</button>`;
        c.querySelector("[data-mr-dia-ok]").onclick = () => {
          const v = (k) => c.querySelector(`[data-f="${k}"]`).value, ms = v("meses").split(",").map((x) => x.trim()).filter(Boolean).slice(0, 20);
          guardar((x) => { x.meses = ms.length ? ms : null; x.mes = Math.min(+v("mes") || 0, (x.meses || MESES).length - 1); x.dia = Math.max(1, Math.min(30, +v("dia") || 1)); x.anio = +v("anio") || 1; });
        };
      } else if (d.mrDiaCopiar !== undefined) {
        const txt = `📖 Diario de la campaña — hoy: ${fecha()}\n\n` + datos.e.map((e) => `• [${e.f}] ${e.a}: ${e.t}`).join("\n");
        try { await navigator.clipboard.writeText(txt); avisar("Diario copiado."); } catch { avisar("No se pudo copiar; selecciona el texto a mano."); }
      }
    } catch (e) { avisar(`No se pudo guardar el diario: ${e.message || e}`); }
  });
  OBR.onReady(async () => {
    try { rol = await OBR.player.getRole(); yo = await OBR.player.getId(); miNombre = await OBR.player.getName(); } catch {}
    const leer = (m) => { const n = m?.[CLAVE]; if (n && JSON.stringify(n) !== JSON.stringify(datos)) { datos = { dia: 1, mes: 0, anio: 1, e: [], ...n }; pintar(); } };
    try { leer(await OBR.room.getMetadata()); OBR.room.onMetadataChange(leer); } catch {}
  });
}
