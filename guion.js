// Guion de la sesión (0.45, de pago): el máster prepara sus escenas en orden, con el texto para leer,
// notas secretas y un encuentro guardado, y durante la partida las va marcando. «Mandar a la mesa» usa
// los handouts y «Poner el encuentro» las campañas del bestiario. Se guarda en este navegador
// y, con Leyenda, también en la cuenta (nube-maestro.js).
import { estrenado } from "./estrenos.js?v=0.48.2";
import { etiquetaPremium, bloqueoPremium, maestroLibre } from "./premium.js?v=0.48.2";
import { encuentrosGuardados, ponerGuardado } from "./bestiario.js?v=0.48.2";
import { estadoNube } from "./nube-maestro.js?v=0.48.2";
import { mandarHandout } from "./handouts.js?v=0.48.2";
const CLAVE = "mr-guion", MAX = 40;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nuevoId = () => Math.random().toString(36).slice(2, 9);
let abierta = "", editando = false, msg = "";

const leer = () => { try { const g = JSON.parse(localStorage.getItem(CLAVE)); return g && Array.isArray(g.lista) ? g : { activa: "", lista: [] }; } catch { return { activa: "", lista: [] }; } };
function escribir(g) { try { localStorage.setItem(CLAVE, JSON.stringify(g)); dispatchEvent(new Event("mr-prep-cambio")); return true; } catch { msg = "No queda espacio en este navegador para guardar el guion."; return false; } }
// Cambia el guion activo y lo guarda.
function cambiar(f) { const g = leer(), a = g.lista.find((x) => x.id === g.activa); f(a, g); return escribir(g); }

function capa() {
  let c = document.getElementById("mr-guion-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-guion-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
function escena(e, i, total, solo) {
  const ver = abierta === e.id, enc = e.enc ? encuentrosGuardados().find((x) => x.camp === e.enc.camp && x.n === e.enc.n) : null;
  const cab = `<div class="mr-gui-cab"><input type="checkbox" data-mr-gui-hecha="${e.id}" ${e.hecha ? "checked" : ""} ${solo ? "disabled" : ""} aria-label="Escena jugada"><button type="button" class="mr-gui-tit" data-mr-gui-abrir="${e.id}" aria-expanded="${ver}"><b>${i + 1}. <span>${esc(e.t || "Escena sin título")}</span></b></button></div>`;
  if (!ver) return `<li class="${e.hecha ? "hecha" : ""}">${cab}</li>`;
  if (editando && !solo) return `<li class="on">${cab}<form data-mr-gui-form="${e.id}">
      <label class="mr-campo"><span>Título</span><input name="t" maxlength="80" value="${esc(e.t)}" placeholder="La posada en llamas"></label>
      <label class="mr-campo"><span>Para leer a los jugadores</span><textarea name="leer" rows="4" maxlength="1500" placeholder="El humo se ve desde el camino…">${esc(e.leer)}</textarea></label>
      <label class="mr-campo"><span>Notas del máster (secretas)</span><textarea name="notas" rows="4" maxlength="4000" placeholder="PNJ, pistas, CD, qué pasa si…">${esc(e.notas)}</textarea></label>
      <label class="mr-campo"><span>Encuentro</span><select name="enc"><option value="">Ninguno</option>${encuentrosGuardados().map((x) => { const v = JSON.stringify([x.camp, x.n]); return `<option value="${esc(v)}" ${e.enc?.camp === x.camp && e.enc?.n === x.n ? "selected" : ""}>${esc(x.campana)} › ${esc(x.n)}</option>`; }).join("")}</select></label>
      ${encuentrosGuardados().length ? "" : `<small>Guarda encuentros en Máster → Encuentro → Campañas y podrás elegirlos aquí.</small>`}
      <div class="mr-fila"><button class="mr-dc-ok">Guardar escena</button><button type="button" data-mr-gui-borrar="${e.id}">Borrar</button></div></form></li>`;
  return `<li class="on ${e.hecha ? "hecha" : ""}">${cab}
    ${e.leer ? `<blockquote>${esc(e.leer).replace(/\n/g, "<br>")}</blockquote>` : ""}${e.notas ? `<p class="mr-gui-notas">${esc(e.notas).replace(/\n/g, "<br>")}</p>` : ""}
    ${!e.leer && !e.notas ? `<p class="mr-vacio">Esta escena está vacía.</p>` : ""}
    ${e.enc ? `<p><small>Encuentro: <b>${esc(e.enc.n)}</b>${enc ? "" : " (ya no está en la campaña)"}</small></p>` : ""}
    ${solo ? "" : `<div class="mr-gui-bot">${e.leer ? `<button type="button" data-mr-gui-leer="${e.id}">Mandar a la mesa</button>` : ""}${enc ? `<button type="button" data-mr-gui-poner="${e.id}">Poner el encuentro</button>` : ""}<button type="button" data-mr-gui-editar="${e.id}">Editar</button>
      <button type="button" data-mr-gui-mover="${e.id}" data-d="-1" ${i ? "" : "disabled"} aria-label="Subir escena">↑</button><button type="button" data-mr-gui-mover="${e.id}" data-d="1" ${i < total - 1 ? "" : "disabled"} aria-label="Bajar escena">↓</button></div>`}</li>`;
}
function pintar() {
  const c = capa(); if (c.hidden) return;
  const g = leer(), a = g.lista.find((x) => x.id === g.activa), solo = !maestroLibre("guion"), hechas = a?.esc.filter((e) => e.hecha).length || 0;
  const y = c.querySelector(".mr-ventana")?.scrollTop || 0;
  c.innerHTML = `<div class="mr-ventana mr-gui" role="dialog" aria-label="Guion de la sesión"><div class="mr-pj-cab"><h2>Guion de la sesión</h2><button type="button" data-mr-gui-x aria-label="Cerrar">✕</button></div>${etiquetaPremium()}
    ${solo ? bloqueoPremium("El guion de la sesión") + (g.lista.length ? `<p class="mr-nota">Lo que ya escribiste sigue aquí para leerlo.</p>` : `<p class="mr-nota">Prepara las escenas con su texto para leer, tus notas secretas y el encuentro de cada una, y ve marcándolas mientras juegas.</p>`) : ""}
    ${g.lista.length ? `<div class="mr-fila"><select data-mr-gui-sel aria-label="Guion"><option value="">Elige un guion…</option>${g.lista.map((x) => `<option value="${x.id}" ${x.id === g.activa ? "selected" : ""}>${esc(x.n)}</option>`).join("")}</select>${a && !solo ? `<button type="button" data-mr-gui-quitar>Borrar guion</button>` : ""}</div>` : ""}
    ${solo ? "" : `<form class="mr-fila" data-mr-gui-nuevo><input name="n" maxlength="60" required placeholder="Sesión 1: La posada" aria-label="Nombre del guion nuevo"><button>Crear guion</button></form>`}
    ${msg ? `<p class="mr-cta-msg" role="status">${esc(msg)}</p>` : ""}
    ${a ? `${a.esc.length ? `<p class="mr-gui-av">${hechas} de ${a.esc.length} escenas jugadas</p><ol class="mr-gui-l">${a.esc.map((e, i) => escena(e, i, a.esc.length, solo)).join("")}</ol>` : `<p class="mr-vacio">Este guion aún no tiene escenas.</p>`}
      ${solo || a.esc.length >= MAX ? "" : `<button type="button" class="mr-dc-ok" data-mr-gui-mas>Añadir escena</button>`}` : ""}
    <p class="mr-nota">Solo lo ves tú. <span data-mr-prep-estado>${esc(estadoNube())}</span></p></div>`;
  c.querySelector(".mr-ventana").scrollTop = y;
}
const CSS = `.mr-ventana.mr-gui{max-width:600px;max-height:88vh;overflow:auto}
.mr-gui form.mr-fila input,.mr-gui .mr-fila>select{flex:1;min-width:0;font:inherit;color:inherit;padding:5px 8px;border:1px solid var(--line,#bbb);border-radius:8px;background:color-mix(in srgb,currentColor 5%,transparent)}
.mr-gui-av{font-size:13px;opacity:.8;margin:8px 0 4px}
.mr-gui-l{list-style:none;margin:0 0 10px;padding:0;display:grid;gap:6px}.mr-gui-l>li{border:1px solid var(--line,#ccc);border-radius:8px;padding:4px 10px}
.mr-gui-l>li.on{padding-bottom:10px;border-color:currentColor}.mr-gui-l>li.hecha:not(.on){opacity:.6}.mr-gui-l>li.hecha .mr-gui-tit span{text-decoration:line-through}
.mr-gui-cab{display:flex;gap:8px;align-items:center}.mr-ventana .mr-gui-cab .mr-gui-tit{flex:1;text-align:left;border:0;background:transparent;color:inherit;box-shadow:none;padding:4px 0}
.mr-gui blockquote{margin:6px 0;padding:8px 12px;border-left:3px solid #c8282f;background:color-mix(in srgb,currentColor 6%,transparent);font-size:15px;line-height:1.5}
.mr-gui-notas{font-size:13.5px;line-height:1.45;margin:8px 0}.mr-gui-bot{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}`;

export function iniciarGuion() {
  window.__guionEditando = () => editando && !capa().hidden;
  addEventListener("mr-prep-llego", pintar);
  const s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s);
  (window.__menuExtra ||= []).push(() => (window.__rol === "GM" && estrenado("guion") ? `<button data-mr-guion>Guion de la sesión ★</button>` : ""));
  const deId = (id) => { const g = leer(); return g.lista.find((x) => x.id === g.activa)?.esc.find((e) => e.id === id); };
  document.addEventListener("click", async (ev) => {
    const t = ev.target;
    if (t.closest("[data-mr-guion]")) { const m = document.getElementById("mr-menu"); if (m) m.hidden = true; msg = ""; editando = false; capa().hidden = false; return pintar(); }
    const c = capa(); if (!c.contains(t)) return;
    if (t === c && !editando || t.closest("[data-mr-gui-x]")) { c.hidden = true; editando = false; return; } // tocar fuera no cierra a medio escribir
    const ab = t.closest("[data-mr-gui-abrir]"); if (ab) { abierta = abierta === ab.dataset.mrGuiAbrir ? "" : ab.dataset.mrGuiAbrir; editando = false; msg = ""; return pintar(); }
    if (!maestroLibre("guion")) return;
    if (t.closest("[data-mr-gui-mas]")) { const id = nuevoId(); if (cambiar((a) => a?.esc.push({ id, t: "", leer: "", notas: "", enc: null, hecha: false }))) { abierta = id; editando = true; msg = ""; } pintar(); return capa().querySelector("[data-mr-gui-form] input")?.focus(); }
    const ed = t.closest("[data-mr-gui-editar]"); if (ed) { editando = true; return pintar(); }
    const mv = t.closest("[data-mr-gui-mover]"); if (mv) { cambiar((a) => { const i = a.esc.findIndex((e) => e.id === mv.dataset.mrGuiMover), j = i + +mv.dataset.d; if (i >= 0 && a.esc[j]) [a.esc[i], a.esc[j]] = [a.esc[j], a.esc[i]]; }); return pintar(); }
    const bo = t.closest("[data-mr-gui-borrar],[data-mr-gui-quitar]");
    if (bo) {
      if (!bo.dataset.armado) { bo.dataset.armado = 1; bo.textContent = "¿Borrar? Pulsa otra vez"; return; }
      cambiar((a, g) => { if (bo.dataset.mrGuiBorrar) a.esc = a.esc.filter((e) => e.id !== bo.dataset.mrGuiBorrar); else { g.lista = g.lista.filter((x) => x !== a); g.activa = g.lista[0]?.id || ""; } });
      editando = false; abierta = ""; return pintar();
    }
    const le = t.closest("[data-mr-gui-leer]"), po = t.closest("[data-mr-gui-poner]"); if (!le && !po) return;
    (le || po).disabled = true;
    try {
      if (le) { const e = deId(le.dataset.mrGuiLeer); await mandarHandout({ t: e.t || "Escena", x: e.leer }); msg = "Enviado a la mesa. También queda en sus handouts."; }
      else { const e = deId(po.dataset.mrGuiPoner); await ponerGuardado(e.enc.camp, e.enc.n); msg = "Encuentro puesto en el mapa."; }
    } catch (e) { msg = e.message || String(e); }
    pintar();
  });
  document.addEventListener("change", (ev) => {
    const el = ev.target; if (!capa().contains(el)) return;
    if (el.matches("[data-mr-gui-sel]")) { const g = leer(); g.activa = el.value; escribir(g); abierta = ""; editando = false; msg = ""; return pintar(); }
    if (el.matches("[data-mr-gui-hecha]") && maestroLibre("guion")) { guardarForm(); cambiar((a) => { const e = a.esc.find((x) => x.id === el.dataset.mrGuiHecha); if (e) e.hecha = el.checked; }); return pintar(); }
    if (el.closest("[data-mr-gui-form]")) guardarForm(); // lo escrito no se pierde si se cierra la ventana
  });
  function guardarForm() {
    const f = capa().querySelector("[data-mr-gui-form]"); if (!f || !maestroLibre("guion")) return true;
    const d = new FormData(f); let enc = null; try { const [camp, n] = JSON.parse(d.get("enc")); enc = { camp, n }; } catch {}
    return cambiar((a) => { const e = a.esc.find((x) => x.id === f.dataset.mrGuiForm); if (e) Object.assign(e, { t: String(d.get("t")).trim(), leer: String(d.get("leer")).trim(), notas: String(d.get("notas")).trim(), enc }); });
  }
  document.addEventListener("submit", (ev) => {
    const f = ev.target;
    if (f.matches("[data-mr-gui-nuevo]")) { ev.preventDefault(); if (!maestroLibre("guion")) return;
      const g = leer(), id = nuevoId(); g.lista.unshift({ id, n: f.n.value.trim().slice(0, 60) || "Sesión", esc: [] }); g.activa = id; abierta = ""; editando = false; msg = ""; escribir(g); return pintar(); }
    if (f.matches("[data-mr-gui-form]")) { ev.preventDefault(); if (guardarForm()) { editando = false; msg = ""; } pintar(); }
  });
}
