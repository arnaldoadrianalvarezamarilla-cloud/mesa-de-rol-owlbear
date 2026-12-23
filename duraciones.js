// Duraciones y luz (0.39): antorchas, linternas y conjuros de «1 minuto» u «1 hora» que se descuentan solos.
// Se guardan en rondas (1 ronda = 6 segundos) en una clave pequeña de la sala.
// En combate, la cuenta avanza una ronda cada vez que el orden de turnos del Initiative Tracker
// vuelve al primero; fuera de combate, el máster adelanta el tiempo (+1 min, +10 min, +1 h, +8 h).
// Esa cuenta sola es de pago desde la 0.47 (premium.js); anotar, quitar y pasar el tiempo a mano es gratis.
// Solo el cliente del máster descuenta, para que no se reste dos veces.
import { maestroLibre } from "./premium.js?v=0.48.0";
const CLAVE = "rodeo.mesaderol.hojas/duraciones", FIN = "rodeo.mesaderol.hojas/duracion-fin";
const INI = "rodeo.owlbear.initiative-tracker/metadata";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Math.random().toString(36).slice(2, 8);
export const PRESETS = [
  ["🔥 Antorcha", 600, "luz"], ["🏮 Linterna (frasco de aceite)", 3600, "luz"], ["🕯 Vela", 600, "luz"], ["✨ Conjuro Luz", 600, "luz"],
  ["🔮 Conjuro de 1 minuto", 10, "conj"], ["🔮 Conjuro de 10 minutos", 100, "conj"], ["🔮 Conjuro de 1 hora", 600, "conj"], ["🔮 Conjuro de 8 horas", 4800, "conj"],
  ["⏱ 1 ronda", 1, "otro"], ["⏱ 3 rondas", 3, "otro"],
];
let OBR = null, avisar = () => {}, miNombre = "", lista = [], activoPrevio = null;

export function texto(r) {
  if (r < 10) return `${r} ronda${r === 1 ? "" : "s"}`;
  const s = r * 6, h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
  return h ? `${h} h ${m ? `${m} min` : ""}`.trim() : `${m} min${ss ? ` ${ss} s` : ""}`;
}
async function guardar(cambio) {
  const m = await OBR.room.getMetadata(), l = Array.isArray(m[CLAVE]) ? m[CLAVE].slice() : [];
  const nueva = cambio(l) || l;
  await OBR.room.setMetadata({ [CLAVE]: nueva.slice(-20) });
  lista = nueva.slice(-20); pintarTodo();
}
// Solo el máster resta: avisa a todos de lo que se acabó.
async function pasar(rondas) {
  const fin = [];
  await guardar((l) => l.map((x) => ({ ...x, q: x.q - rondas })).filter((x) => { if (x.q > 0) return true; fin.push(x); return false; }));
  for (const x of fin) { avisar(`⏳ Se acabó: ${x.n}${x.por ? ` (de ${x.por})` : ""}.`, "WARNING"); OBR.broadcast.sendMessage(FIN, { n: x.n, por: x.por }, { destination: "REMOTE" }).catch(() => {}); }
}
export function duracionesHtml() {
  const gm = window.__rol === "GM";
  return `<form class="mr-fila mr-dur-form" data-mr-dur-add><select name="p" aria-label="Qué dura">${PRESETS.map(([n, r], i) => `<option value="${i}">${n} · ${texto(r)}</option>`).join("")}<option value="x">Otra (escribe nombre y minutos)…</option></select>
      <input name="n" maxlength="40" placeholder="Nombre (opcional)" style="width:130px"><input name="min" type="number" min="1" placeholder="min" style="width:58px" aria-label="Minutos"><button>Empezar</button></form>
    ${lista.length ? `<ul class="mr-dur-l">${lista.map((x) => `<li class="mr-dur-${x.t}${x.q <= 10 ? " poco" : ""}"><span><b>${esc(x.n)}</b><small>${x.por ? esc(x.por) + " · " : ""}quedan ${texto(x.q)}</small></span><i style="--p:${Math.max(3, Math.min(100, (x.q / x.max) * 100))}%"></i><button class="ghost" data-mr-dur-quitar="${esc(x.id)}" aria-label="Quitar">✕</button></li>`).join("")}</ul>` : `<p class="mr-vacio">Nada en marcha. Enciende una antorcha o empieza un conjuro con duración.</p>`}
    ${gm ? `<div class="mr-fila mr-dur-tiempo"><b>Pasar el tiempo:</b>${[[1, "+1 ronda"], [10, "+1 min"], [100, "+10 min"], [600, "+1 h"], [4800, "+8 h"]].map(([r, n]) => `<button data-mr-dur-pasar="${r}">${n}</button>`).join("")}</div>
      <p class="mr-nota">${maestroLibre("duracionesAuto") ? "En combate se descuenta una ronda sola cada vez que el orden de turnos (Initiative Tracker) vuelve al primero. Solo cuenta con tu pantalla abierta." : "Al terminar cada ronda, pulsa «+1 ronda». Con Héroe o Leyenda se descuenta sola con el orden de turnos (Initiative Tracker)."}</p>` : `<p class="mr-nota">El tiempo lo lleva el máster.</p>`}`;
}
function capa() {
  let c = document.getElementById("mr-dur-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-dur-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
function pintarTodo() {
  const c = capa();
  if (!c.hidden) c.innerHTML = `<div class="mr-ventana" role="dialog" aria-label="Duraciones y luz"><div class="mr-pj-cab"><h2>Duraciones y luz</h2><button type="button" data-mr-dur-x aria-label="Cerrar">✕</button></div>${duracionesHtml()}</div>`;
  window.__repintarMaestro?.("Mundo");
  // Pastilla en la barra con lo que está por acabarse.
  let p = document.getElementById("mr-dur-pill");
  const prox = lista.slice().sort((a, b) => a.q - b.q)[0];
  if (!prox) { p?.remove(); return; }
  if (!p) { p = document.createElement("button"); p.id = "mr-dur-pill"; p.type = "button"; p.className = "mr-pill"; p.dataset.mrDuraciones = ""; document.getElementById("mr-barra")?.insertBefore(p, document.getElementById("mr-estado")); }
  p.textContent = `⏳ ${prox.n.replace(/^\S+\s/, "")}: ${texto(prox.q)}`; p.title = "Duraciones y luz";
}
// Ronda nueva: el turno activo pasa a la ficha con la iniciativa más alta.
function revisarRonda(items) {
  if (window.__rol !== "GM" || !lista.length) { activoPrevio = items.find((i) => i.metadata?.[INI]?.active)?.id || null; return; }
  const conIni = items.filter((i) => i.metadata?.[INI]); if (!conIni.length) return;
  const act = conIni.find((i) => i.metadata[INI].active); const id = act?.id || null;
  if (id && id !== activoPrevio) {
    const max = Math.max(...conIni.map((i) => parseFloat(i.metadata[INI].count) || 0));
    if (activoPrevio && maestroLibre("duracionesAuto") && (parseFloat(act.metadata[INI].count) || 0) >= max) pasar(1);
  }
  activoPrevio = id;
}
export function iniciarDuraciones(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar;
  window.__duracionesHtml = duracionesHtml;
  (window.__menuExtra ||= []).push(() => `<button data-mr-duraciones>Duraciones y luz${lista.length ? ` (${lista.length})` : ""}</button>`);
  OBR.onReady(async () => {
    try { miNombre = await OBR.player.getName(); } catch {}
    const leer = (m) => { const n = Array.isArray(m?.[CLAVE]) ? m[CLAVE] : []; if (JSON.stringify(n) !== JSON.stringify(lista)) { lista = n; pintarTodo(); } };
    try { leer(await OBR.room.getMetadata()); OBR.room.onMetadataChange(leer); } catch {}
    try { OBR.scene.items.onChange?.(revisarRonda); } catch {}
    OBR.broadcast.onMessage(FIN, ({ data }) => avisar(`⏳ Se acabó: ${data?.n}${data?.por ? ` (de ${data.por})` : ""}.`, "WARNING"));
  });
  document.addEventListener("submit", (ev) => {
    const f = ev.target; if (!f.matches?.("[data-mr-dur-add]")) return; ev.preventDefault();
    const p = PRESETS[+f.p.value], min = Math.max(0, +f.min.value || 0);
    const r = min ? Math.round(min * 10) : p ? p[1] : 0; if (!r) return avisar("Escribe cuántos minutos dura.");
    const n = (f.n.value.trim() || (p ? p[0] : "⏱ Duración")).slice(0, 40), pj = window.__hojas?.getD?.().nombre;
    guardar((l) => [...l, { id: uid(), n: /^\p{Extended_Pictographic}/u.test(n) ? n : `${p ? p[0].split(" ")[0] : "⏱"} ${n}`, q: r, max: r, t: p ? p[2] : "otro", por: window.__rol === "GM" ? "" : pj || miNombre }]).catch((e) => avisar(e.message));
  });
  document.addEventListener("click", (ev) => {
    const t = ev.target;
    if (t.closest("[data-mr-duraciones]")) { const m = document.getElementById("mr-menu"); if (m) m.hidden = true; capa().hidden = false; return pintarTodo(); }
    if (t.closest("[data-mr-dur-x]") || t.id === "mr-dur-capa") { capa().hidden = true; return; }
    const q = t.closest("[data-mr-dur-quitar]"); if (q) return guardar((l) => l.filter((x) => x.id !== q.dataset.mrDurQuitar)).catch(() => {});
    const ps = t.closest("[data-mr-dur-pasar]"); if (ps && window.__rol === "GM") return pasar(+ps.dataset.mrDurPasar).catch(() => {});
  });
}
