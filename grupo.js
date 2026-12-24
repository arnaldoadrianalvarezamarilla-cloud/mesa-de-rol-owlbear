// Grupo (0.39): diario de misiones, contactos (PNJ conocidos), cofre común y herramientas de seguridad.
// Todo vive en una sola clave de la sala (room metadata), pequeña: la sala tiene 16 kB para TODAS
// las extensiones. La carta X va por mensaje (broadcast) y es anónima.
import { estrenado } from "./estrenos.js?v=0.48.1";
const CLAVE = "rodeo.mesaderol.hojas/grupo", CARTA_X = "rodeo.mesaderol.hojas/carta-x";
const LIMITE = 5000;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Math.random().toString(36).slice(2, 8);
const MONEDAS = [["pc", "Cobre"], ["pp", "Plata"], ["pe", "Electro"], ["po", "Oro"], ["ppt", "Platino"]];
const ESTADO = { activa: "🟡 En curso", hecha: "✅ Cumplida", fallida: "❌ Fallida" };
const RELACION = { aliado: "💚 Aliado", neutral: "⚪ Neutral", enemigo: "🔴 Enemigo", desconocido: "❔ No se sabe" };
const SUGERENCIAS = ["Arañas", "Daño a niños", "Tortura detallada", "Violencia sexual", "Suicidio", "Racismo real", "Fobias (agujas, ahogo…)", "Romance entre personajes", "Gore detallado", "Maltrato animal"];
const vacio = () => ({ m: [], c: [], co: { mo: {}, o: [], h: [] }, s: { l: [], v: [] } });

let OBR = null, avisar = () => {}, yo = "", miNombre = "", datos = vacio(), pestana = "Misiones";
export const datosGrupo = () => datos;

function capa() {
  let c = document.getElementById("mr-grupo-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-grupo-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
const gm = () => window.__rol === "GM";
const quien = () => { const pj = window.__hojas?.getD?.().nombre; return pj && !gm() ? pj : miNombre || "Alguien"; };

function misiones() {
  const ms = datos.m, grupos = ["activa", "hecha", "fallida"];
  return `${gm() ? `<form class="mr-grupo-form" data-mr-g-mision><input name="t" maxlength="80" placeholder="Nueva misión: «Rescatar al herrero de la mina»" required><textarea name="d" rows="2" maxlength="240" placeholder="Detalles, quién la encargó, recompensa…"></textarea><button class="mr-prim">Añadir misión</button></form>` : `<p class="mr-nota">El máster añade las misiones y las marca como cumplidas o fallidas.</p>`}
    ${ms.length ? grupos.map((e) => { const xs = ms.filter((m) => m.e === e); return xs.length ? `<h3>${ESTADO[e]} (${xs.length})</h3><ul class="mr-grupo-l">${xs.map((m) => `<li class="mr-g-${e}"><div><b>${esc(m.t)}</b>${m.d ? `<p>${esc(m.d)}</p>` : ""}</div>
      ${gm() ? `<div class="mr-fila">${e !== "hecha" ? `<button data-mr-g-mest="${m.id}" data-e="hecha" title="Cumplida">✅</button>` : ""}${e !== "fallida" ? `<button data-mr-g-mest="${m.id}" data-e="fallida" title="Fallida">❌</button>` : ""}${e !== "activa" ? `<button data-mr-g-mest="${m.id}" data-e="activa" title="Volver a en curso">↺</button>` : ""}<button class="ghost" data-mr-g-mborrar="${m.id}" aria-label="Borrar">🗑</button></div>` : ""}</li>`).join("")}</ul>` : ""; }).join("") : `<p class="mr-vacio">Todavía no hay misiones.</p>`}`;
}
function contactos() {
  return `<form class="mr-grupo-form" data-mr-g-contacto><div class="mr-fila"><input name="n" maxlength="40" placeholder="Nombre del PNJ" required style="flex:1"><select name="r">${Object.entries(RELACION).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></div>
      <input name="d" maxlength="160" placeholder="Quién es y qué sabemos (tabernera de El Pozo, nos debe un favor…)"><input name="img" maxlength="300" placeholder="Enlace a un retrato (opcional, https://…)" type="url"><button>Añadir contacto</button></form>
    ${datos.c.length ? `<ul class="mr-grupo-l mr-contactos">${datos.c.map((c) => `<li><span class="mr-c-img">${/^https:\/\//.test(c.img || "") ? `<img src="${esc(c.img)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : "👤"}</span><div><b>${esc(c.n)}</b> <small>${RELACION[c.r] || ""}</small>${c.d ? `<p>${esc(c.d)}</p>` : ""}<small>Anotado por ${esc(c.por || "?")}</small></div>
      <div class="mr-fila"><select data-mr-g-crel="${c.id}" aria-label="Relación">${Object.entries(RELACION).map(([k, v]) => `<option value="${k}" ${k === c.r ? "selected" : ""}>${v}</option>`).join("")}</select><button class="ghost" data-mr-g-cborrar="${c.id}" aria-label="Borrar">🗑</button></div></li>`).join("")}</ul>` : `<p class="mr-vacio">Nadie anotado. Los PNJ que conozca el grupo los ven todos.</p>`}`;
}
function cofre() {
  const co = datos.co, total = MONEDAS.reduce((s, [k], i) => s + (+co.mo[k] || 0) * [0.01, 0.1, 0.5, 1, 10][i], 0);
  return `<div class="mr-cofre-mo">${MONEDAS.map(([k, n]) => `<label><span>${n}</span><b>${+co.mo[k] || 0}</b></label>`).join("")}<small>≈ ${Math.round(total * 100) / 100} po</small></div>
    <form class="mr-fila" data-mr-g-mon><select name="k">${MONEDAS.map(([k, n]) => `<option value="${k}" ${k === "po" ? "selected" : ""}>${n}</option>`).join("")}</select><input name="n" type="number" min="1" placeholder="Cantidad" required style="width:90px"><button name="op" value="1">Poner</button><button name="op" value="-1">Sacar</button></form>
    <h3>Objetos</h3><form class="mr-fila" data-mr-g-obj><input name="n" maxlength="50" placeholder="Raciones, cuerda, poción…" required style="flex:1"><input name="c" type="number" min="1" value="1" style="width:60px" aria-label="Cantidad"><button>Guardar en el cofre</button></form>
    ${co.o.length ? `<ul class="mr-grupo-l">${co.o.map((o) => `<li><div><b>${esc(o.c)} × ${esc(o.n)}</b><small>dejó ${esc(o.de || "?")}</small></div><div class="mr-fila"><button data-mr-g-osacar="${o.id}" title="Sacar uno">−1</button><button data-mr-g-omas="${o.id}" title="Uno más">+1</button><button class="ghost" data-mr-g-otodo="${o.id}">Sacar todo</button></div></li>`).join("")}</ul>` : `<p class="mr-vacio">El cofre está vacío.</p>`}
    ${co.h.length ? `<details><summary>Movimientos (${co.h.length})</summary><ul class="mr-g-hist">${co.h.slice().reverse().map((h) => `<li>${esc(h)}</li>`).join("")}</ul></details>` : ""}
    <p class="mr-nota">El cofre es de todos: cualquiera pone o saca y queda anotado.${estrenado("mundo") ? " Las raciones del cofre se gastan solas al viajar (pantalla del máster → Mundo)." : ""}</p>`;
}
function seguridad() {
  const fila = (k, xs, t) => `<h3>${t}</h3>${xs.length ? `<ul class="mr-chips">${xs.map((x, i) => `<li>${esc(x)}${gm() ? ` <button class="ghost" data-mr-g-squitar="${k}" data-v="${esc(x)}" aria-label="Quitar">✕</button>` : ""}</li>`).join("")}</ul>` : `<p class="mr-vacio">Nada anotado.</p>`}`;
  return `<p>Herramientas para que todos la pasen bien. Lo que anotes es <b>anónimo</b>.</p>
    <button class="mr-carta-x-grande" data-mr-carta-x>Tocar la carta X</button>
    <p class="mr-nota">Si algo te incomoda durante la partida, toca la X (también está en la barra de arriba). Se avisa a toda la mesa sin decir quién fue, y la escena se cambia o se salta, sin preguntas ni explicaciones.</p>
    ${fila("l", datos.s.l, "Líneas: no aparecen nunca")}${fila("v", datos.s.v, "Velos: pueden pasar, pero fuera de escena (fundido a negro)")}
    <form class="mr-grupo-form" data-mr-g-seg><div class="mr-fila"><input name="t" maxlength="60" placeholder="Tema…" required style="flex:1" list="mr-seg-sug"><select name="k"><option value="l">Línea</option><option value="v">Velo</option></select><button>Anotar (anónimo)</button></div>
      <datalist id="mr-seg-sug">${SUGERENCIAS.map((s) => `<option value="${esc(s)}">`).join("")}</datalist></form>
    <p class="mr-nota">Conviene armarlas en la sesión cero. ${gm() ? "Como máster, puedes quitar entradas." : "Solo el máster puede quitar entradas."}</p>`;
}
const TABS = { Misiones: ["Misiones", misiones], Contactos: ["Contactos", contactos], Cofre: ["Cofre", cofre], Seguridad: ["Seguridad", seguridad] };
function pintar() {
  const c = capa(); if (c.hidden) return;
  const foco = document.activeElement?.closest?.("#mr-grupo-capa") ? document.activeElement.name : null;
  c.innerHTML = `<div class="mr-ventana mr-grupo" role="dialog" aria-label="Grupo"><div class="mr-pj-cab"><h2>Grupo</h2><button type="button" data-mr-g-x aria-label="Cerrar">✕</button></div>
    <div class="mr-tabs" role="tablist">${Object.entries(TABS).map(([k, [n]]) => `<button role="tab" data-mr-g-tab="${k}" aria-selected="${k === pestana}">${n}</button>`).join("")}</div>
    <div class="mr-grupo-cuerpo">${TABS[pestana][1]()}</div><p class="mr-nota">Se guarda en la sala y lo ve toda la mesa.</p></div>`;
  if (foco) c.querySelector(`[name="${foco}"]`)?.focus();
}
export async function guardarGrupo(cambio) {
  const m = await OBR.room.getMetadata(), d = { ...vacio(), ...(m[CLAVE] || {}) };
  d.co = { mo: {}, o: [], h: [], ...(d.co || {}) }; d.s = { l: [], v: [], ...(d.s || {}) };
  cambio(d);
  d.co.h = d.co.h.slice(-30);
  while (JSON.stringify(d).length > LIMITE && d.co.h.length) d.co.h.shift();
  let quitadas = 0;
  while (JSON.stringify(d).length > LIMITE && d.m.some((x) => x.e !== "activa")) { d.m.splice(d.m.findIndex((x) => x.e !== "activa"), 1); quitadas++; }
  if (quitadas) avisar(`La sala se llenó: se quitaron ${quitadas} misiones terminadas.`, "WARNING");
  if (JSON.stringify(d).length > LIMITE) throw new Error("No queda espacio en la sala para el grupo: borra misiones o contactos viejos.");
  await OBR.room.setMetadata({ [CLAVE]: d });
  datos = d; pintar();
}
const hora = () => new Date().toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" });
const nombreMon = (k) => MONEDAS.find((x) => x[0] === k)?.[1] || k;

function mostrarX() {
  let x = document.getElementById("mr-x-aviso");
  if (!x) { x = document.createElement("div"); x.id = "mr-x-aviso"; x.setAttribute("role", "alertdialog"); x.setAttribute("aria-label", "Carta X"); document.body.appendChild(x); }
  x.innerHTML = `<div><b>✋</b><p>Alguien tocó la <b>carta X</b>.</p><p>Se cambia o se salta lo que está pasando, sin preguntas ni explicaciones.</p><button data-mr-x-ok>Entendido</button></div>`;
  x.hidden = false;
}
function botonBarra() {
  if (document.getElementById("mr-x-btn")) return;
  const b = document.createElement("button"); b.id = "mr-x-btn"; b.type = "button"; b.title = "Carta X: algo me incomoda (anónimo)"; b.setAttribute("aria-label", "Carta X"); b.textContent = "X"; b.dataset.mrCartaX = "";
  const barra = document.getElementById("mr-barra"); if (barra) barra.insertBefore(b, document.getElementById("mr-estado"));
}
export function abrirGrupo(tab) { const m = document.getElementById("mr-menu"); if (m) m.hidden = true; if (tab) pestana = tab; capa().hidden = false; pintar(); }

export function iniciarGrupo(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar; window.__abrirGrupo = abrirGrupo;
  window.__grupoContacto = (c) => guardarGrupo((x) => x.c.push({ id: uid(), n: String(c.n).slice(0, 40), r: c.r || "neutral", d: String(c.d || "").slice(0, 160), img: "", por: "Máster" }));
  (window.__menuExtra ||= []).push(() => `<button data-mr-grupo>Grupo: misiones, contactos y cofre</button><button data-mr-seguridad>Seguridad de la mesa (carta X)</button>`);
  botonBarra();
  OBR.onReady(async () => {
    try { yo = await OBR.player.getId(); miNombre = await OBR.player.getName(); } catch {}
    const leer = (m) => { const n = m?.[CLAVE]; if (n && JSON.stringify(n) !== JSON.stringify(datos)) { datos = { ...vacio(), ...n, co: { mo: {}, o: [], h: [], ...(n.co || {}) }, s: { l: [], v: [], ...(n.s || {}) } }; pintar(); } };
    try { leer(await OBR.room.getMetadata()); OBR.room.onMetadataChange(leer); } catch {}
    OBR.broadcast.onMessage(CARTA_X, () => mostrarX());
  });
  const guardar = (f) => guardarGrupo(f).catch((e) => avisar(e.message || String(e), "ERROR"));
  document.addEventListener("submit", (ev) => {
    const f = ev.target; if (!f.closest?.("#mr-grupo-capa")) return;
    ev.preventDefault();
    if (f.matches("[data-mr-g-mision]")) { const t = f.t.value.trim(), d = f.d.value.trim(); if (t) guardar((x) => x.m.push({ id: uid(), t: t.slice(0, 80), d: d.slice(0, 240), e: "activa" })); }
    else if (f.matches("[data-mr-g-contacto]")) { const n = f.n.value.trim(); if (n) guardar((x) => x.c.push({ id: uid(), n: n.slice(0, 40), r: f.r.value, d: f.d.value.trim().slice(0, 160), img: /^https:\/\//.test(f.img.value) ? f.img.value.slice(0, 300) : "", por: quien() })); }
    else if (f.matches("[data-mr-g-mon]")) {
      const k = f.k.value, n = Math.max(0, Math.floor(+f.n.value || 0)), op = +(ev.submitter?.value || 1); if (!n) return;
      guardar((x) => { const antes = +x.co.mo[k] || 0, real = op > 0 ? n : Math.min(n, antes); x.co.mo[k] = antes + op * real; x.co.h.push(`${hora()} · ${quien()} ${op > 0 ? "puso" : "sacó"} ${real} de ${nombreMon(k).toLowerCase()}`); });
    } else if (f.matches("[data-mr-g-obj]")) {
      const n = f.n.value.trim().slice(0, 50), c = Math.max(1, Math.floor(+f.c.value || 1)); if (!n) return;
      guardar((x) => { const ya = x.co.o.find((o) => o.n.toLowerCase() === n.toLowerCase()); if (ya) ya.c += c; else x.co.o.push({ id: uid(), n, c, de: quien() }); x.co.h.push(`${hora()} · ${quien()} guardó ${c} × ${n}`); });
    } else if (f.matches("[data-mr-g-seg]")) { const t = f.t.value.trim().slice(0, 60), k = f.k.value === "v" ? "v" : "l"; if (t) guardar((x) => { if (!x.s[k].includes(t)) x.s[k].push(t); }); }
  });
  document.addEventListener("change", (ev) => {
    const el = ev.target.closest?.("[data-mr-g-crel]"); if (!el) return;
    guardar((x) => { const c = x.c.find((y) => y.id === el.dataset.mrGCrel); if (c) c.r = el.value; });
  });
  document.addEventListener("click", (ev) => {
    const t = ev.target;
    const ab = t.closest("[data-mr-grupo]"); if (ab) return abrirGrupo(ab.dataset.mrGrupo || null);
    if (t.closest("[data-mr-seguridad]")) return abrirGrupo("Seguridad");
    if (t.closest("[data-mr-carta-x]")) { mostrarX(); OBR.broadcast.sendMessage(CARTA_X, { t: Date.now() }, { destination: "REMOTE" }).catch(() => {}); return; }
    if (t.closest("[data-mr-x-ok]")) { document.getElementById("mr-x-aviso").hidden = true; return; }
    if (!t.closest("#mr-grupo-capa")) return;
    if (t.id === "mr-grupo-capa" || t.closest("[data-mr-g-x]")) { capa().hidden = true; return; }
    const tb = t.closest("[data-mr-g-tab]"); if (tb) { pestana = tb.dataset.mrGTab; return pintar(); }
    const me = t.closest("[data-mr-g-mest]"); if (me) return guardar((x) => { const m = x.m.find((y) => y.id === me.dataset.mrGMest); if (m) m.e = me.dataset.e; });
    const borrar = (b, k, f) => { if (!b.dataset.armado) { b.dataset.armado = 1; b.textContent = "¿Borrar?"; return; } guardar(f); };
    const mb = t.closest("[data-mr-g-mborrar]"); if (mb) return borrar(mb, "m", (x) => { x.m = x.m.filter((y) => y.id !== mb.dataset.mrGMborrar); });
    const cb = t.closest("[data-mr-g-cborrar]"); if (cb) return borrar(cb, "c", (x) => { x.c = x.c.filter((y) => y.id !== cb.dataset.mrGCborrar); });
    const os = t.closest("[data-mr-g-osacar],[data-mr-g-omas],[data-mr-g-otodo]");
    if (os) { const id = os.dataset.mrGOsacar || os.dataset.mrGOmas || os.dataset.mrGOtodo;
      return guardar((x) => { const o = x.co.o.find((y) => y.id === id); if (!o) return; const d = os.dataset.mrGOmas ? 1 : os.dataset.mrGOtodo ? -o.c : -1; o.c += d; x.co.h.push(`${hora()} · ${quien()} ${d > 0 ? "guardó" : "sacó"} ${Math.abs(d)} × ${o.n}`); x.co.o = x.co.o.filter((y) => y.c > 0); }); }
    const sq = t.closest("[data-mr-g-squitar]"); if (sq && gm()) return guardar((x) => { const k = sq.dataset.mrGSquitar; x.s[k] = x.s[k].filter((v) => v !== sq.dataset.v); });
  });
}
