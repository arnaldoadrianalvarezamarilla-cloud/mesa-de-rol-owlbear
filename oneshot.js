// Paquete de oneshot del máster (premium): un solo .json con la aventura lista para jugar.
// Lleva sinopsis, notas del máster, personajes pregenerados y PNJ, reglas de la mesa y botín inicial.
// Al cargarlo se crean los personajes y, si quieres, un código de invitación para cada pregenerado.
import { esPremium, etiquetaPremium, bloqueoPremium } from "./premium.js?v=0.38.1";
const FORMATO = "mesa-de-rol.oneshot", CFG = "rodeo.mesaderol.hojas/config", BOTIN = "rodeo.mesaderol.hojas/botin", LOCAL = "mr-oneshot";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let OBR = null, avisar = () => {}, modo = "armar", msg = "", cargado = null, codigos = [];
const almacen = () => { try { localStorage.setItem("mr-t", "1"); localStorage.removeItem("mr-t"); return localStorage; } catch { return window.__almacen; } };
const P = () => window.__personajes;

function capa() {
  let c = document.getElementById("mr-one-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-one-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
function pintar() {
  const c = capa(); if (c.hidden) return;
  if (!cargado) { try { cargado = JSON.parse(almacen().getItem(LOCAL)); } catch {} }
  const ls = P()?.lista() || [];
  const armar = `<div class="mr-campo"><span>Título</span><input data-mr-one-t maxlength="80" placeholder="La cripta del barón"></div>
    <div class="mr-campo"><span>Sinopsis para los jugadores</span><textarea data-mr-one-s rows="3" maxlength="1500" placeholder="Lo que se lee al empezar."></textarea></div>
    <div class="mr-campo"><span>Notas del máster (secretas)</span><textarea data-mr-one-n rows="5" maxlength="8000" placeholder="Escenas, PNJ, giros, encuentros, CD…"></textarea></div>
    <h3>Personajes que incluye</h3>
    ${ls.length ? `<ul class="mr-one-l">${ls.map((p) => `<li><label class="mr-check-l"><input type="checkbox" data-mr-one-pj="${p.id}" ${p.tipo === "pnj" ? "" : "checked"}> <b>${esc(p.nombre)}</b> <small>${p.tipo === "pnj" ? "PNJ" : "pregenerado"} · ${esc(p.resumen || "")}</small></label></li>`).join("")}</ul>` : `<p class="mr-vacio">Crea primero los pregenerados y PNJ en «Mis personajes».</p>`}
    <label class="mr-check-l"><input type="checkbox" data-mr-one-mesa checked> Incluir las reglas de la mesa (crítico, avance, reglas de la casa)</label>
    <label class="mr-check-l"><input type="checkbox" data-mr-one-botin> Incluir el botín actual del grupo</label>
    <div class="mr-fila"><span></span><button class="mr-dc-ok" data-mr-one-exportar>⬇ Descargar paquete</button></div>`;
  const cargar = `<div class="mr-fila"><label class="mr-pj-imp">⬆ Elegir paquete (.json)<input type="file" accept=".json,application/json" data-mr-one-archivo hidden></label></div>
    <details><summary>Pegar el texto del paquete</summary><textarea data-mr-one-pegar rows="4"></textarea><button data-mr-one-pegar-ok>Cargar texto</button></details>
    ${cargado ? `<div class="mr-one-res"><h3>${esc(cargado.titulo || "Oneshot")}</h3>${cargado.sinopsis ? `<p><b>Sinopsis:</b> ${esc(cargado.sinopsis)}</p>` : ""}${cargado.notas ? `<details open><summary>Notas del máster</summary><pre class="mr-sesion-t">${esc(cargado.notas)}</pre></details>` : ""}
      ${cargado.pregen?.length ? `<p>Pregenerados: ${cargado.pregen.map((n) => esc(n)).join(", ")}</p><button data-mr-one-codigos>🎟 Crear códigos para los pregenerados</button>` : ""}
      ${codigos.length ? `<ul class="mr-one-l">${codigos.map(([n, k]) => `<li><b>${esc(k)}</b> → ${esc(n)}</li>`).join("")}</ul><p class="mr-nota">Pasa cada código a un jugador: en «Mis personajes» lo escribe y entra con ese personaje. Sirven una vez y en esta sala.</p>` : ""}</div>` : ""}`;
  c.innerHTML = `<div class="mr-ventana mr-one" role="dialog" aria-label="Paquete de oneshot"><div class="mr-pj-cab"><h2>📦 Paquete de oneshot</h2><button type="button" data-mr-one-cerrar aria-label="Cerrar">✕</button></div>${etiquetaPremium()}
    ${!esPremium() ? bloqueoPremium("Los paquetes de oneshot") : `<div class="mr-tabs mr-mae-tabs"><button data-mr-one-modo="armar" aria-selected="${modo === "armar"}">Armar paquete</button><button data-mr-one-modo="cargar" aria-selected="${modo === "cargar"}">Cargar paquete</button></div>
    ${msg ? `<p class="mr-cta-msg">${esc(msg)}</p>` : ""}${modo === "armar" ? armar : cargar}`}</div>`;
}

async function exportar() {
  const c = capa(), t = c.querySelector("[data-mr-one-t]").value.trim() || "Oneshot";
  const ids = [...c.querySelectorAll("[data-mr-one-pj]:checked")].map((x) => x.dataset.mrOnePj);
  const personajes = ids.map((id) => P().exportar(id)).filter(Boolean);
  let mesa = null, botin = null;
  try { const m = await OBR.room.getMetadata(); if (c.querySelector("[data-mr-one-mesa]").checked) mesa = m[CFG] || null; if (c.querySelector("[data-mr-one-botin]").checked) botin = m[BOTIN] || null; } catch {}
  const o = { formato: FORMATO, version: 1, titulo: t, sinopsis: c.querySelector("[data-mr-one-s]").value.trim(), notas: c.querySelector("[data-mr-one-n]").value.trim(), personajes, mesa, botin, creado: new Date().toISOString() };
  const txt = JSON.stringify(o, null, 1);
  try { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type: "application/json" })); a.download = `oneshot-${t.normalize("NFD").replace(/[^\w -]/g, "").trim().replace(/\s+/g, "-").toLowerCase() || "aventura"}.json`; document.body.append(a); a.click(); a.remove(); } catch {}
  msg = `Paquete «${t}» descargado con ${personajes.length} personaje${personajes.length === 1 ? "" : "s"}.`; pintar();
}
async function cargarTexto(txt) {
  let o; try { o = JSON.parse(txt); } catch { throw new Error("El archivo no es un .json válido."); }
  if (o.formato !== FORMATO) throw new Error("Ese .json no es un paquete de oneshot.");
  const r = P().importarVarios(Array.isArray(o.personajes) ? o.personajes : []);
  const pregen = [], ids = [];
  (o.personajes || []).forEach((p, i) => { if (p?.tipo !== "pnj" && r.ids[i]) { pregen.push(r.nombres[i]); ids.push(r.ids[i]); } });
  if (window.__rol === "GM") {
    const cambio = {}; if (o.mesa && typeof o.mesa === "object") cambio[CFG] = o.mesa; if (o.botin && typeof o.botin === "object") cambio[BOTIN] = o.botin;
    if (Object.keys(cambio).length) try { await OBR.room.setMetadata(cambio); } catch {}
  }
  cargado = { titulo: String(o.titulo || "Oneshot").slice(0, 80), sinopsis: String(o.sinopsis || "").slice(0, 1500), notas: String(o.notas || "").slice(0, 8000), pregen, ids };
  try { almacen().setItem(LOCAL, JSON.stringify(cargado)); } catch {}
  codigos = []; msg = `Cargado «${cargado.titulo}»: ${r.nombres.length} personajes en tu lista${o.mesa ? ", reglas de la mesa aplicadas" : ""}${o.botin ? ", botín en la mesa" : ""}.`; pintar();
}

export function iniciarOneshot(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar;
  const intentar = (p) => p.catch((e) => { msg = e.message; pintar(); });
  document.addEventListener("click", (ev) => {
    const t = ev.target;
    if (t.closest("[data-mr-oneshot]")) { const m = document.getElementById("mr-menu"); if (m) m.hidden = true; msg = ""; capa().hidden = false; pintar(); return; }
    if (!t.closest("#mr-one-capa")) return;
    if (t.id === "mr-one-capa" || t.closest("[data-mr-one-cerrar]")) { capa().hidden = true; return; }
    const md = t.closest("[data-mr-one-modo]"); if (md) { modo = md.dataset.mrOneModo; msg = ""; pintar(); return; }
    if (t.closest("[data-mr-one-exportar]")) return intentar(exportar());
    if (t.closest("[data-mr-one-pegar-ok]")) return intentar(cargarTexto(capa().querySelector("[data-mr-one-pegar]").value));
    if (t.closest("[data-mr-one-codigos]") && cargado?.ids) return intentar((async () => { codigos = []; for (let i = 0; i < cargado.ids.length; i++) { const k = await P().invitar(cargado.ids[i]); if (k) codigos.push([cargado.pregen[i], k]); } msg = ""; pintar(); })());
  });
  document.addEventListener("change", (ev) => {
    if (!ev.target.matches?.("[data-mr-one-archivo]")) return;
    const f = ev.target.files?.[0]; if (f) f.text().then((x) => intentar(cargarTexto(x)));
  });
}
