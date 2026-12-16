// Botín compartido del grupo: monedas y objetos en la sala (ocupa muy poco; máximo 40 objetos).
// Cualquiera puede añadir; cada jugador toma lo suyo y pasa a su inventario.
const CLAVE = "rodeo.mesaderol.hojas/botin";
const MON = [["pc", "pc", "cobre"], ["pp", "pp", "plata"], ["pe", "pe", "electro"], ["po", "po", "oro"], ["ppt", "ppt", "platino"]];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let OBR = null, B = { mon: {}, obj: [] }, yo = "", nJug = 1, avisar = () => {};

const leer = (meta) => { const b = meta?.[CLAVE]; B = b && typeof b === "object" ? { mon: b.mon || {}, obj: Array.isArray(b.obj) ? b.obj : [] } : { mon: {}, obj: [] }; if (!capa().hidden) pintar(); };
async function guardar() { try { await OBR.room.setMetadata({ [CLAVE]: B }); } catch (e) { avisar("No se pudo guardar el botín en la sala.", "ERROR"); } }
// Lee lo último de la sala antes de cambiar, para no pisar lo que otro tomó.
async function cambiar(f) { try { leer(await OBR.room.getMetadata()); } catch {} if (f(B) === false) return false; await guardar(); pintar(); return true; }

function capa() {
  let c = document.getElementById("mr-botin-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-botin-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
const parte = (k) => Math.floor((+B.mon[k] || 0) / Math.max(1, nJug));
function pintar() {
  const hay = MON.some(([k]) => +B.mon[k] > 0), d20 = document.body.dataset.sys === "d20";
  capa().innerHTML = `<div class="mr-ventana mr-botin" role="dialog" aria-label="Botín del grupo"><div class="mr-pj-cab"><h2>💰 Botín del grupo</h2><button type="button" data-mr-botin-cerrar aria-label="Cerrar">✕</button></div>
    <p class="mr-nota">Lo ve toda la mesa. Al tomar algo pasa a tu inventario.</p>
    <h3>Monedas</h3>
    <div class="mr-botin-mon">${MON.map(([k, a, n]) => `<label><span>${a}</span><b>${+B.mon[k] || 0}</b><input type="number" min="0" data-mr-bm="${k}" placeholder="0" aria-label="Monedas de ${n}"></label>`).join("")}</div>
    <div class="mr-fila"><button data-mr-bm-poner>➕ Poner en el botín</button>${d20 ? `<button data-mr-bm-tomar>Tomar las escritas</button>` : ""}</div>
    ${hay && d20 ? `<div class="mr-fila"><span>Repartido entre ${nJug} jugador${nJug > 1 ? "es" : ""}: ${MON.filter(([k]) => parte(k)).map(([k, a]) => `${parte(k)} ${a}`).join(", ") || "no alcanza"}</span><button data-mr-bm-parte ${MON.some(([k]) => parte(k)) ? "" : "disabled"}>Tomar mi parte</button></div>` : ""}
    <h3>Objetos</h3>
    ${B.obj.length ? `<ul class="mr-botin-obj">${B.obj.map((o) => `<li><span><b>${esc(o.n)}</b>${o.c > 1 ? ` ×${o.c}` : ""}<small>${o.de ? ` puesto por ${esc(o.de)}` : ""}</small></span>${d20 ? `<button data-mr-bo-tomar="${esc(o.id)}">Tomar</button>` : ""}<button data-mr-bo-quitar="${esc(o.id)}" title="Quitar del botín sin tomarlo">✕</button></li>`).join("")}</ul>` : `<p class="mr-vacio">No hay objetos.</p>`}
    <form class="mr-fila" data-mr-bo-f><input data-mr-bo-n placeholder="Objeto (ej.: Poción de curación)" maxlength="60"><input type="number" data-mr-bo-c value="1" min="1" aria-label="Cantidad" style="width:64px"><button>Añadir</button></form></div>`;
}
const leidas = () => Object.fromEntries(MON.map(([k]) => [k, Math.max(0, Math.floor(+capa().querySelector(`[data-mr-bm="${k}"]`)?.value || 0))]));

export function iniciarBotin(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar;
  OBR.player.getName().then((n) => { yo = n; }).catch(() => {});
  OBR.room.getMetadata().then(leer).catch(() => {});
  OBR.room.onMetadataChange?.(leer);
  const contar = async () => { try { nJug = Math.max(1, (await OBR.party.getPlayers()).filter((p) => p.role !== "GM").length + (o.rol === "GM" ? 0 : 1)); } catch { nJug = 1; } };
  document.addEventListener("submit", async (ev) => {
    if (!ev.target.matches("[data-mr-bo-f]")) return; ev.preventDefault();
    const n = ev.target.querySelector("[data-mr-bo-n]").value.trim(), c = Math.max(1, +ev.target.querySelector("[data-mr-bo-c]").value || 1);
    if (!n) return;
    await cambiar((b) => { if (b.obj.length >= 40) { avisar("El botín ya tiene 40 objetos.", "WARNING"); return false; } b.obj.push({ id: Math.random().toString(36).slice(2, 8), n: n.slice(0, 60), c, de: yo.slice(0, 30) }); });
  });
  document.addEventListener("click", async (ev) => {
    const t = ev.target;
    if (t.closest("[data-mr-botin]")) { const m = document.getElementById("mr-menu"); if (m) m.hidden = true; await contar(); capa().hidden = false; pintar(); return; }
    if (t.id === "mr-botin-capa" || t.closest("[data-mr-botin-cerrar]")) { capa().hidden = true; return; }
    if (t.closest("[data-mr-bm-poner]")) { const m = leidas(); if (!Object.values(m).some(Boolean)) return; await cambiar((b) => { for (const [k, v] of Object.entries(m)) b.mon[k] = (+b.mon[k] || 0) + v; }); return; }
    const tomarMon = async (m) => {
      let ok = {};
      await cambiar((b) => { ok = Object.fromEntries(Object.entries(m).map(([k, v]) => [k, Math.min(v, +b.mon[k] || 0)])); if (!Object.values(ok).some(Boolean)) return false; for (const [k, v] of Object.entries(ok)) b.mon[k] = (+b.mon[k] || 0) - v; });
      if (Object.values(ok).some(Boolean)) { window.__extra.sumarMonedas(ok); window.__logros?.evento?.("botin"); avisar(`Tomas ${Object.entries(ok).filter(([, v]) => v).map(([k, v]) => `${v} ${k}`).join(", ")}.`); }
    };
    if (t.closest("[data-mr-bm-tomar]")) return tomarMon(leidas());
    if (t.closest("[data-mr-bm-parte]")) return tomarMon(Object.fromEntries(MON.map(([k]) => [k, parte(k)])));
    const bt = t.closest("[data-mr-bo-tomar]");
    if (bt) { let o2 = null; await cambiar((b) => { const i = b.obj.findIndex((x) => x.id === bt.dataset.mrBoTomar); if (i < 0) return false; [o2] = b.obj.splice(i, 1); }); if (o2) { window.__extra.agregarObjeto(o2.n, o2.c); window.__logros?.evento?.("botin"); avisar(`${o2.n} pasa a tu inventario.`); } return; }
    const bq = t.closest("[data-mr-bo-quitar]");
    if (bq) await cambiar((b) => { b.obj = b.obj.filter((x) => x.id !== bq.dataset.mrBoQuitar); });
  });
}
