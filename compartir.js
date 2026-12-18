// Compartir la hoja con la mesa en solo lectura.
// No se guarda nada en la sala (su espacio es pequeño): quien quiere ver pide las hojas por
// mensaje (broadcast) y cada jugador que tenga activado «Compartir» responde con un resumen.
import { armaDe, ataqueSRD } from "./equipo.js?v=0.37.2";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const md = (v) => Math.floor(((+v || 10) - 10) / 2);
const sg = (n) => (n < 0 ? "−" : "+") + Math.abs(n);
const PEDIR = "rodeo.mesaderol.hojas/pedir-hojas", HOJA = "rodeo.mesaderol.hojas/hoja", PEDIR_GM = "rodeo.mesaderol.hojas/pedir-hojas-gm";
const AB = [["fue", "FUE"], ["des", "DES"], ["con", "CON"], ["int", "INT"], ["sab", "SAB"], ["car", "CAR"]];
const NOMBRE_CLASE = { barbaro: "Bárbaro", bardo: "Bardo", clerigo: "Clérigo", druida: "Druida", guerrero: "Guerrero", monje: "Monje", paladin: "Paladín", explorador: "Explorador", picaro: "Pícaro", hechicero: "Hechicero", brujo: "Brujo", mago: "Mago" };

let OBR = null, yo = { id: "", nombre: "" }, recibidas = {}, abierta = false;
const local = (() => { try { localStorage.setItem("mr-t", "1"); localStorage.removeItem("mr-t"); return true; } catch { return false; } })();
export const compartiendo = () => { try { return (local ? localStorage : window.__almacen).getItem("mr-compartir") === "1"; } catch { return false; } };
function ponerCompartir(v) { try { (local ? localStorage : window.__almacen).setItem("mr-compartir", v ? "1" : "0"); } catch {} }

function resumen() {
  const H = window.__hojas; if (!H || document.body.dataset.sys !== "d20") return null;
  const D = H.getD(), info = H.info();
  const n = {}; for (const k of info.mcNiv || [D.clase]) n[k] = (n[k] || 0) + 1;
  let extra = {}; try { extra = JSON.parse(window.__almacen.getItem("mr-extra") || "{}").d20 || {}; } catch {}
  const armas = (extra.armas || []).map((a) => { const w = !a.manual && armaDe(a.nombre); if (w) { const r = ataqueSRD(w, D, info); return { n: a.nombre, at: sg(r.bonif), d: r.dano }; } return { n: a.nombre, at: a.ataque, d: a.dano }; }).slice(0, 8);
  return {
    jugador: yo.nombre, pj: D.nombre, especie: D.especie, clases: Object.entries(n).map(([k, v]) => `${NOMBRE_CLASE[k] || k} ${v}`).join(" / "),
    ca: info.ca, pg: [Math.max(0, info.pgMax - (D.dano || 0)), info.pgMax, D.tmp || 0], ini: md(D.ab?.des), pb: info.pb,
    ab: AB.map(([k]) => D.ab?.[k] ?? 10), sv: AB.map(([k]) => info.sv?.[k] ?? md(D.ab?.[k])),
    sk: (D.sk || []).map((k) => info.skN?.[k] || k), pas: 10 + md(D.ab?.sab) + ((D.sk || []).some((k) => /percep/i.test(info.skN?.[k] || k)) ? info.pb || 2 : 0), insp: +D.insp || 0, conc: D.conc || "", muerte: D.muerte || null, armas,
  };
}

function capa() {
  let c = document.getElementById("mr-mesa-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-mesa-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
export function tarjeta(r) {
  return `<div class="mr-mesa-h"><div class="mr-mesa-t"><b>${esc(r.pj || "Sin nombre")}</b><small>${esc(r.clases)} · ${esc(r.especie)} · jugador: ${esc(r.jugador)}</small></div>
    <div class="mr-mesa-st"><span>CA <b>${esc(r.ca)}</b></span><span>PG <b>${esc(r.pg[0])}</b>/${esc(r.pg[1])}${r.pg[2] ? ` +${esc(r.pg[2])}` : ""}</span><span>Inic. <b>${sg(r.ini)}</b></span><span>Comp. <b>${sg(r.pb || 2)}</b></span></div>
    <div class="mr-mesa-ab">${AB.map(([, n], i) => `<span>${n}<b>${sg(md(r.ab[i]))}</b><small>${esc(r.ab[i])} · salv ${sg(r.sv[i])}</small></span>`).join("")}</div>
    ${r.sk?.length ? `<p><b>Competente en:</b> ${r.sk.map(esc).join(", ")}</p>` : ""}
    ${r.armas?.length ? `<p><b>Ataques:</b> ${r.armas.map((a) => `${esc(a.n)} ${esc(a.at)} (${esc(a.d)})`).join(" · ")}</p>` : ""}
    ${r.conc ? `<p>🔮 Concentrado en ${esc(r.conc)}</p>` : ""}${r.pg[0] <= 0 && r.muerte ? `<p>💀 A 0 PG · éxitos ${r.muerte.e || 0} · fallos ${r.muerte.f || 0}</p>` : ""}</div>`;
}
function pintar() {
  const c = capa(); if (c.hidden) return;
  const hs = Object.values(recibidas);
  c.innerHTML = `<div class="mr-ventana mr-mesa" role="dialog" aria-label="Hojas de la mesa"><div class="mr-pj-cab"><h2>👁 Hojas de la mesa</h2><button type="button" data-mr-mesa-cerrar aria-label="Cerrar">✕</button></div>
    <label class="mr-check-l"><input type="checkbox" data-mr-compartir ${compartiendo() ? "checked" : ""}> Compartir mi hoja con la mesa (solo lectura)</label><p class="mr-nota">El máster siempre puede ver un resumen de tu hoja en su pantalla.</p>
    <div class="mr-fila"><button type="button" data-mr-mesa-pedir>↻ Actualizar</button><small class="mr-nota">Solo aparecen los jugadores conectados que comparten su hoja. No se guarda nada en la sala.</small></div>
    ${hs.length ? hs.map(tarjeta).join("") : `<p class="mr-vacio">Nadie está compartiendo su hoja ahora mismo.</p>`}</div>`;
}
function pedir() {
  recibidas = {};
  const mia = compartiendo() && resumen(); if (mia) recibidas[yo.id] = mia;
  pintar();
  OBR.broadcast.sendMessage(PEDIR, { de: yo.id }, { destination: "REMOTE" }).catch(() => {});
}

// Pantalla del máster: el máster siempre recibe un resumen de cada hoja abierta (aunque no se comparta con la mesa).
let paraMaestro = null, delMaestro = {};
export function pedirParaMaestro(cb) {
  paraMaestro = cb; delMaestro = {};
  const mia = window.__rol !== "GM" && resumen(); if (mia) delMaestro[yo.id] = mia;
  cb(delMaestro);
  OBR.broadcast.sendMessage(PEDIR_GM, { de: yo.id }, { destination: "REMOTE" }).catch(() => {});
}
export const dejarMaestro = () => { paraMaestro = null; };

export function iniciarCompartir(obr) {
  OBR = obr;
  OBR.player.getId().then((id) => { yo.id = id; }).catch(() => {});
  OBR.player.getName().then((n) => { yo.nombre = n; }).catch(() => {});
  OBR.broadcast.onMessage(PEDIR, ({ data }) => {
    if (!compartiendo()) return;
    const r = resumen(); if (!r) return;
    OBR.broadcast.sendMessage(HOJA, { para: data?.de, de: yo.id, r }, { destination: "REMOTE" }).catch(() => {});
  });
  OBR.broadcast.onMessage(PEDIR_GM, async ({ data }) => {
    // solo responde si quien pide es el máster de la sala
    try { const ps = await OBR.party.getPlayers(); if (ps.find((p) => p.id === data?.de)?.role !== "GM") return; } catch { return; }
    const r = resumen(); if (!r) return;
    OBR.broadcast.sendMessage(HOJA, { para: data.de, de: yo.id, r, gm: 1 }, { destination: "REMOTE" }).catch(() => {});
  });
  OBR.broadcast.onMessage(HOJA, ({ data }) => {
    if (data?.para === yo.id && data.r && paraMaestro) { delMaestro[data.de] = data.r; paraMaestro(delMaestro); }
    if (!abierta || data?.para !== yo.id || !data.r) return;
    recibidas[data.de] = data.r; pintar();
  });
  document.addEventListener("click", (ev) => {
    const t = ev.target;
    if (t.closest("[data-mr-mesa]")) { const m = document.getElementById("mr-menu"); if (m) m.hidden = true; abierta = true; capa().hidden = false; pedir(); return; }
    if (!t.closest("#mr-mesa-capa")) return;
    if (t.id === "mr-mesa-capa" || t.closest("[data-mr-mesa-cerrar]")) { abierta = false; capa().hidden = true; return; }
    if (t.closest("[data-mr-mesa-pedir]")) pedir();
  });
  document.addEventListener("change", (ev) => {
    if (!ev.target.matches?.("[data-mr-compartir]")) return;
    ponerCompartir(ev.target.checked); pedir();
  });
}
