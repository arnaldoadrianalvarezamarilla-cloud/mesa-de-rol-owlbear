// Mesa (0.39): el máster pide tiradas a todos, ve las pasivas en secreto y recibe notas privadas.
// - Pedir tiradas: el máster elige habilidad o salvación (y una CD opcional). A cada jugador con la
//   hoja abierta le aparece un aviso con un botón que tira desde su hoja; el resultado vuelve al máster.
//   Prueba de grupo: si al menos la mitad iguala o supera la CD, el grupo la pasa.
// - Pasivas: Percepción, Investigación y Perspicacia de cada hoja abierta, sin avisar a nadie.
// - Notas secretas: el jugador escribe al máster (☰ → Nota secreta al máster) y el máster puede contestar.
// Todo va por mensajes (broadcast): no se guarda nada en la sala.
const PEDIR = "rodeo.mesaderol.hojas/pedir-tirada", RESP = "rodeo.mesaderol.hojas/resp-tirada";
const NOTA = "rodeo.mesaderol.hojas/nota-gm", NOTA_R = "rodeo.mesaderol.hojas/nota-resp";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Math.random().toString(36).slice(2, 9);
const md = (v) => Math.floor(((+v || 10) - 10) / 2);
export const HABILIDADES = [["Acrobacias", 1], ["Arcanos", 3], ["Atletismo", 0], ["Engaño", 5], ["Historia", 3], ["Intimidación", 5], ["Investigación", 3], ["Juego de manos", 1], ["Medicina", 4], ["Naturaleza", 3], ["Percepción", 4], ["Perspicacia", 4], ["Persuasión", 5], ["Religión", 3], ["Sigilo", 1], ["Supervivencia", 4]];
export const SALVACIONES = ["Fuerza", "Destreza", "Constitución", "Inteligencia", "Sabiduría", "Carisma"];
const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

let OBR = null, avisar = () => {}, yo = "", miNombre = "";
// Lado del máster
let pedido = null;          // { id, l, cd, grupo, secreta, r: { [jugadorId]: { pj, jug, n, x } } }
let notasGm = lsGet("mr-notas-gm", []);
// Lado del jugador
let pendientes = [];        // pedidos recibidos sin responder
let misNotas = lsGet("mr-notas-mias", []);

const repintar = () => window.__repintarMaestro?.("Mesa");

// ---------- Máster: pantalla «Mesa» ----------
function pasivas() {
  const hs = window.__grupoMaestro?.() || [];
  if (!hs.length) return `<p class="mr-vacio">Las pasivas aparecen cuando los jugadores tienen la hoja abierta (pestaña Jugadores → ↻).</p>`;
  const pas = (r, nombre, i) => 10 + md(r.ab?.[i]) + ((r.sk || []).some((s) => s === nombre) ? r.pb || 2 : 0);
  return `<div class="mr-mae-tabla-w"><table class="mr-tabla"><thead><tr><th>Personaje</th><th title="Percepción pasiva">👁 Percepción</th><th title="Investigación pasiva">🔎 Investigación</th><th title="Perspicacia pasiva">💭 Perspicacia</th></tr></thead><tbody>
    ${hs.map((r) => `<tr><td><b>${esc(r.pj || "Sin nombre")}</b><small>${esc(r.jugador)}</small></td><td><b>${r.pas ?? pas(r, "Percepción", 4)}</b></td><td>${pas(r, "Investigación", 3)}</td><td>${pas(r, "Perspicacia", 4)}</td></tr>`).join("")}</tbody></table></div>
    <p class="mr-nota">Nadie se entera de que miraste. Útil para trampas, emboscadas y mentiras de PNJ.</p>`;
}
function resultado() {
  if (!pedido) return "";
  const rs = Object.values(pedido.r), cd = +pedido.cd || 0;
  const pasan = cd ? rs.filter((x) => x.n >= cd).length : 0;
  const resumen = !rs.length ? `<small>Esperando respuestas…</small>` : cd
    ? pedido.grupo ? `<b class="${pasan * 2 >= rs.length ? "mr-ok" : "mr-mal"}">${pasan * 2 >= rs.length ? "✔ El grupo pasa la prueba" : "✘ El grupo falla la prueba"}</b> <small>(${pasan} de ${rs.length} superan CD ${cd}; hace falta la mitad)</small>` : `<small>${pasan} de ${rs.length} superan CD ${cd}.</small>`
    : `<small>${rs.length} respuesta${rs.length > 1 ? "s" : ""}.</small>`;
  const orden = rs.slice().sort((a, b) => b.n - a.n);
  return `<div class="mr-enc-bloque"><h4>🎲 ${esc(pedido.l)}${cd ? ` · CD ${cd}` : ""}${pedido.secreta ? " · 🙈 secreta" : ""}</h4>${resumen}
    ${orden.length ? `<ul class="mr-camp-l">${orden.map((x) => `<li><span><b>${esc(x.pj || x.jug)}</b><small>${esc(x.jug)} · ${esc(x.x || "")}</small></span><b class="${cd ? (x.n >= cd ? "mr-ok" : "mr-mal") : ""}">${esc(x.n)}</b></li>`).join("")}</ul>` : ""}
    <div class="mr-fila"><button data-mr-mesa-otra>↻ Pedirla otra vez</button><button class="ghost" data-mr-mesa-limpiar>Limpiar</button></div></div>`;
}
function notasHtml() {
  if (!notasGm.length) return `<p class="mr-vacio">Sin notas. Los jugadores te escriben desde ☰ → 🤫 Nota secreta al máster.</p>`;
  return `<ul class="mr-notas-gm">${notasGm.slice().reverse().map((n) => `<li class="${n.leida ? "" : "nueva"}"><div><b>${esc(n.pj || n.jug)}</b> <small>${esc(n.jug)} · ${esc(n.h)}</small></div><p>${esc(n.t)}</p>
    ${n.resp ? `<small>Tu respuesta: ${esc(n.resp)}</small>` : `<form class="mr-fila" data-mr-nota-resp="${esc(n.id)}"><input name="t" maxlength="300" placeholder="Responder en privado…" autocomplete="off" style="flex:1"><button>Enviar</button></form>`}</li>`).join("")}</ul>
    <button class="ghost" data-mr-notas-borrar>Borrar todas</button>`;
}
export function mesaHtml() {
  for (const n of notasGm) n.leida = true; lsSet("mr-notas-gm", notasGm);
  const u = pedido || {}, sel = (v) => (u.l === v ? "selected" : "");
  const ops = `<optgroup label="Habilidades">${HABILIDADES.map(([n]) => `<option ${sel(n)}>${n}</option>`).join("")}</optgroup><optgroup label="Salvaciones">${SALVACIONES.map((n) => `<option value="Salvación de ${n}" ${sel("Salvación de " + n)}>Salvación de ${n}</option>`).join("")}</optgroup><option ${sel("Iniciativa")}>Iniciativa</option>`;
  return `<h3>🎲 Pedir una tirada a todos</h3>
    <form class="mr-mesa-pedir" data-mr-mesa-pedir><select name="l" aria-label="Qué tirar">${ops}</select>
      <label>CD <input name="cd" type="number" min="1" max="40" placeholder="—" style="width:56px" value="${u.cd || ""}"></label>
      <label><input type="checkbox" name="grupo" ${u.grupo ? "checked" : ""}> Prueba de grupo</label><label><input type="checkbox" name="secreta" ${u.secreta ? "checked" : ""}> Que no vean el resultado</label>
      <button class="mr-prim">Pedir a la mesa</button></form>
    <p class="mr-nota">A cada jugador con la hoja abierta le aparece un botón para tirar desde su hoja. Prueba de grupo: pasa si al menos la mitad supera la CD.</p>
    ${resultado()}
    <h3>🙈 Pasivas en secreto</h3>${pasivas()}
    <h3>🤫 Notas de los jugadores</h3>${notasHtml()}`;
}
export const notasSinLeer = () => notasGm.filter((n) => !n.leida).length;

async function pedirTirada(f) {
  return pedirTiradaDirecta(f.l.value, +f.cd.value || 0, { grupo: f.grupo.checked, secreta: f.secreta.checked });
}
// También la usan las trampas y los viajes (mundo.js): pide una tirada a toda la mesa.
export async function pedirTiradaDirecta(l, cdIn = 0, { grupo = false, secreta = false } = {}) {
  const cd = Math.max(0, Math.min(40, +cdIn || 0));
  pedido = { id: uid(), l, cd, grupo: grupo && !!cd, secreta, r: {} };
  await OBR.broadcast.sendMessage(PEDIR, { id: pedido.id, l, cd: pedido.secreta ? 0 : cd, secreta: pedido.secreta, de: yo }, { destination: "REMOTE" }).catch(() => {});
  window.__pedirHojasMaestro?.(); // de paso, refresca las pasivas
  avisar(`Pedido a la mesa: ${l}${cd ? ` (CD ${cd})` : ""}.`); repintar();
}

// ---------- Jugador: aviso con botón para tirar ----------
function bandeja() {
  let b = document.getElementById("mr-pedidos");
  if (!b) { b = document.createElement("div"); b.id = "mr-pedidos"; b.setAttribute("role", "alert"); document.body.appendChild(b); }
  b.hidden = !pendientes.length;
  b.innerHTML = pendientes.map((p) => `<div class="mr-pedido"><span>🎲 El máster pide: <b>${esc(p.l)}</b>${p.cd ? ` <small>(CD ${p.cd})</small>` : ""}${p.secreta ? ` <small>· solo la verá el máster</small>` : ""}</span>
    <button class="mr-prim" data-mr-pedido-tirar="${esc(p.id)}">Tirar</button><button class="ghost" data-mr-pedido-x="${esc(p.id)}" aria-label="Ignorar">✕</button></div>`).join("");
}
function botonDe(l) {
  if (document.body.dataset.sys !== "d20") return null;
  return [...document.querySelectorAll('#d20 button[data-a="tirar"]')].find((b) => b.dataset.l === l) || null;
}
async function tirarPedido(p) {
  const H = window.__hojas, b = botonDe(p.l);
  pendientes = pendientes.filter((x) => x.id !== p.id); bandeja();
  if (!H || !b) return avisar("Abre tu hoja de 5.ª edición para tirar lo que pide el máster.", "WARNING");
  const antes = JSON.stringify(H.ultimo("d20")), sel = document.getElementById("mr-target"), destino = sel?.value;
  if (p.secreta && sel) sel.value = "dm";
  b.click();
  // La tirada puede esperar a Dice+: se espera a que aparezca en el registro de la hoja.
  let u = null;
  for (let i = 0; i < 80; i++) { await new Promise((r) => setTimeout(r, 250)); const x = H.ultimo("d20"); if (x && JSON.stringify(x) !== antes) { u = x; break; } }
  if (p.secreta && sel) sel.value = destino;
  if (!u) return avisar("No se pudo leer la tirada para el máster.", "WARNING");
  OBR.broadcast.sendMessage(RESP, { id: p.id, para: p.de, de: yo, jug: miNombre, pj: u.pj || "", n: +u.n || 0, x: String(u.x || "").slice(0, 120) }, { destination: "REMOTE" }).catch(() => {});
}

// ---------- Jugador: nota secreta ----------
function capaNota() {
  let c = document.getElementById("mr-nota-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-nota-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
function pintarNota() {
  const c = capaNota(); if (c.hidden) return;
  c.innerHTML = `<div class="mr-ventana" role="dialog" aria-label="Nota secreta al máster"><div class="mr-pj-cab"><h2>🤫 Nota secreta al máster</h2><button type="button" data-mr-nota-x aria-label="Cerrar">✕</button></div>
    <form data-mr-nota-env><textarea name="t" rows="3" maxlength="400" placeholder="«Le robo la bolsa al mercader mientras los demás hablan»" style="width:100%"></textarea>
    <div class="mr-fila"><button class="mr-prim">Enviar solo al máster</button><small>El resto de la mesa no la ve.</small></div></form>
    ${misNotas.length ? `<h3>Enviadas</h3><ul class="mr-notas-gm">${misNotas.slice().reverse().map((n) => `<li><small>${esc(n.h)}</small><p>${esc(n.t)}</p>${n.resp ? `<p><b>Máster:</b> ${esc(n.resp)}</p>` : ""}</li>`).join("")}</ul>` : ""}</div>`;
}

export function iniciarMesa(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar;
  (window.__menuExtra ||= []).push(() => (window.__rol !== "GM" ? `<button data-mr-nota>🤫 Nota secreta al máster</button>` : ""));
  OBR.onReady(async () => {
    try { yo = await OBR.player.getId(); miNombre = await OBR.player.getName(); } catch {}
    OBR.broadcast.onMessage(PEDIR, async ({ data }) => {
      if (!data?.id || window.__rol === "GM") return;
      try { const ps = await OBR.party.getPlayers(); if (ps.find((p) => p.id === data.de)?.role !== "GM") return; } catch { return; }
      pendientes = [...pendientes.filter((p) => p.l !== data.l), data].slice(-3); bandeja();
      avisar(`🎲 El máster pide: ${data.l}. Pulsa «Tirar» arriba de tu hoja.`);
    });
    OBR.broadcast.onMessage(RESP, ({ data }) => {
      if (!pedido || data?.para !== yo || data.id !== pedido.id) return;
      pedido.r[data.de] = { pj: data.pj, jug: data.jug, n: data.n, x: data.x }; repintar();
    });
    OBR.broadcast.onMessage(NOTA, ({ data }) => {
      if (window.__rol !== "GM" || !data?.t) return;
      notasGm = [...notasGm, { id: data.id, de: data.de, jug: data.jug, pj: data.pj, t: String(data.t).slice(0, 400), h: new Date().toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" }) }].slice(-40);
      lsSet("mr-notas-gm", notasGm);
      avisar(`🤫 Nota de ${data.pj || data.jug}: ${String(data.t).slice(0, 150)}`); repintar();
    });
    OBR.broadcast.onMessage(NOTA_R, ({ data }) => {
      if (data?.para !== yo) return;
      const n = misNotas.find((x) => x.id === data.id); if (n) { n.resp = data.t; lsSet("mr-notas-mias", misNotas); }
      avisar(`🤫 El máster te responde: ${String(data.t).slice(0, 150)}`); pintarNota();
    });
  });
  document.addEventListener("submit", async (ev) => {
    const f = ev.target;
    if (f.matches?.("[data-mr-mesa-pedir]")) { ev.preventDefault(); return pedirTirada(f); }
    if (f.matches?.("[data-mr-nota-env]")) {
      ev.preventDefault(); const t = f.t.value.trim().slice(0, 400); if (!t) return;
      const n = { id: uid(), t, h: new Date().toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" }) };
      misNotas = [...misNotas, n].slice(-20); lsSet("mr-notas-mias", misNotas);
      await OBR.broadcast.sendMessage(NOTA, { ...n, de: yo, jug: miNombre, pj: window.__hojas?.getD?.().nombre || "" }, { destination: "REMOTE" }).catch(() => {});
      avisar("Nota enviada al máster."); pintarNota(); return;
    }
    if (f.matches?.("[data-mr-nota-resp]")) {
      ev.preventDefault(); const t = f.t.value.trim().slice(0, 300), n = notasGm.find((x) => x.id === f.dataset.mrNotaResp); if (!t || !n) return;
      n.resp = t; lsSet("mr-notas-gm", notasGm);
      await OBR.broadcast.sendMessage(NOTA_R, { id: n.id, para: n.de, t }, { destination: "REMOTE" }).catch(() => {});
      repintar();
    }
  });
  document.addEventListener("click", (ev) => {
    const t = ev.target;
    const tp = t.closest("[data-mr-pedido-tirar]"); if (tp) { const p = pendientes.find((x) => x.id === tp.dataset.mrPedidoTirar); if (p) tirarPedido(p); return; }
    const px = t.closest("[data-mr-pedido-x]"); if (px) { pendientes = pendientes.filter((x) => x.id !== px.dataset.mrPedidoX); return bandeja(); }
    if (t.closest("[data-mr-nota]")) { const m = document.getElementById("mr-menu"); if (m) m.hidden = true; capaNota().hidden = false; return pintarNota(); }
    if (t.closest("[data-mr-nota-x]") || t.id === "mr-nota-capa") { capaNota().hidden = true; return; }
    if (t.closest("[data-mr-mesa-otra]") && pedido) {
      const p = pedido; pedido = { ...p, id: uid(), r: {} };
      OBR.broadcast.sendMessage(PEDIR, { id: pedido.id, l: p.l, cd: p.secreta ? 0 : p.cd, secreta: p.secreta, de: yo }, { destination: "REMOTE" }).catch(() => {});
      return repintar();
    }
    if (t.closest("[data-mr-mesa-limpiar]")) { pedido = null; return repintar(); }
    if (t.closest("[data-mr-notas-borrar]")) { notasGm = []; lsSet("mr-notas-gm", notasGm); return repintar(); }
  });
}
