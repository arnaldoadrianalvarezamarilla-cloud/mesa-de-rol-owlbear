// Buscar grupo (0.38, idea del LFG de Roll20): cartelera pública de partidas. Los másters publican
// (con su cuenta de Patreon, también la gratis) y los jugadores se apuntan dejando su contacto.
// La misma cartelera se ve en la página pública (index.html) como vitrina del proyecto.
import { SERVIDOR } from "./config-servidor.js?v=0.48.1";
import { estrenado } from "./estrenos.js?v=0.48.1";
import { sesion, api } from "./cuenta.js?v=0.48.1";
// Sin internet o servidor caído, fetch da un error en inglés («Failed to fetch»): se muestra en español.
const txtError = (e) => (e?.status ? e.message : "No se pudo conectar con el servidor. Revisa tu conexión y vuelve a intentar.");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let avisar = () => {}, lista = [], mias = [], vista = "cartelera", msg = "", apuntando = null, cargando = false;

function capa() {
  let c = document.getElementById("mr-lfg-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-lfg-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
const enlace = (t) => (/^https:\/\/\S+$/.test(t) ? `<a href="${esc(t)}" target="_blank" rel="noopener">${esc(t.replace(/^https:\/\//, "").slice(0, 40))}</a>` : esc(t));
export function partidaHtml(p, { botones = true } = {}) {
  const llena = p.apuntados >= p.plazas;
  return `<article class="mr-lfg-p"><header><b>${esc(p.titulo)}</b><span class="mr-lfg-sis">${esc(p.sistema)}</span></header>
    <p class="mr-lfg-meta">${[p.cuando && "🗓 " + esc(p.cuando), p.nivel && "⚔ " + esc(p.nivel), "👥 " + esc(p.plazas) + " plazas", p.idioma && "🗣 " + esc(p.idioma)].filter(Boolean).join(" · ")}</p>
    ${p.descripcion ? `<p>${esc(p.descripcion).replace(/\n/g, "<br>")}</p>` : ""}
    <footer><small>${p.apuntados ? `${p.apuntados} interesado${p.apuntados > 1 ? "s" : ""}${llena ? " (puede haber lista de espera)" : ""}` : "Sé el primero en apuntarte"}${p.contacto ? ` · ${enlace(p.contacto)}` : ""}</small>
    ${botones ? (p.mia ? `<em>Tu partida</em>` : `<button type="button" data-mr-lfg-apuntar="${esc(p.id)}">Apuntarme</button>`) : ""}</footer></article>`;
}
export async function cargarCartelera() {
  if (!SERVIDOR) throw new Error("La cartelera estará disponible pronto.");
  const r = await fetch(`${SERVIDOR}/partidas`);
  if (!r.ok) throw new Error(r.status === 404 ? "La cartelera estará disponible pronto." : `El servidor respondió ${r.status}.`);
  return r.json();
}
async function cargar(guardarMsg = false) {
  cargando = true; pintar();
  try { lista = sesion() ? await api("partidas") : await cargarCartelera(); if (!guardarMsg) msg = ""; }
  catch (e) { lista = []; msg = e.status === 404 ? "La cartelera estará disponible pronto (falta activarla en el servidor)." : txtError(e); }
  cargando = false; pintar();
}
async function cargarMias() {
  try { mias = await api("partidas/mias"); msg = ""; } catch (e) { mias = []; msg = e.status === 401 ? "Inicia sesión en ☰ → Cuenta para publicar." : txtError(e); }
  pintar();
}
function formPublicar() {
  if (!sesion()) return `<p class="mr-nota">Para publicar una partida inicia sesión con Patreon (gratis) en ☰ → ☁ Cuenta. Así evitamos el spam.</p><div class="mr-fila"><button type="button" data-mr-cuenta>Iniciar sesión</button></div>`;
  return `<form data-mr-lfg-form class="mr-lfg-form">
    <label class="mr-campo"><span>Título</span><input name="titulo" maxlength="80" required placeholder="Oneshot: La cripta del pantano"></label>
    <div class="mr-fila"><label class="mr-campo"><span>Sistema</span><input name="sistema" maxlength="40" value="D&D 5e (2024)"></label><label class="mr-campo"><span>Plazas</span><input name="plazas" type="number" min="1" max="10" value="4"></label></div>
    <div class="mr-fila"><label class="mr-campo"><span>Cuándo</span><input name="cuando" maxlength="80" placeholder="Sábado 21 h (Argentina)" value="${esc((() => { try { return localStorage.getItem("mr-agenda-cuando") || ""; } catch { return ""; } })())}"></label><label class="mr-campo"><span>Nivel</span><input name="nivel" maxlength="40" placeholder="Nivel 3, novatos bienvenidos"></label></div>
    <div class="mr-fila"><label class="mr-campo"><span>Idioma</span><input name="idioma" maxlength="30" value="Español"></label><label class="mr-campo"><span>Contacto público</span><input name="contacto" maxlength="120" placeholder="Invitación de Discord o usuario"></label></div>
    <label class="mr-campo"><span>Descripción</span><textarea name="descripcion" rows="4" maxlength="1200" placeholder="Tono, duración, qué se espera de los jugadores, herramientas (Owlbear + Rolario)…"></textarea></label>
    <div class="mr-fila"><button class="mr-dc-ok">Publicar (30 días)</button></div></form>`;
}
function pintarMias() {
  return mias.length ? mias.map((p) => `<div class="mr-lfg-mia">${partidaHtml({ ...p, apuntados: p.apuntados?.length || 0, mia: true }, { botones: false })}
    ${p.activa ? `<div class="mr-fila"><button type="button" class="ghost" data-mr-lfg-cerrar-p="${esc(p.id)}">Cerrar la partida</button></div>` : `<small>Cerrada</small>`}
    ${(p.apuntados || []).length ? `<h4>Interesados</h4><ul class="mr-lfg-ap">${p.apuntados.map((a) => `<li><b>${esc(a.nombre)}</b> · ${enlace(a.contacto)}${a.mensaje ? `<br><small>${esc(a.mensaje)}</small>` : ""}</li>`).join("")}</ul>` : `<small>Aún no se apuntó nadie.</small>`}</div>`).join("")
    : `<p class="mr-vacio">No publicaste partidas todavía.</p>`;
}
function pintar() {
  const cuerpo = vista === "publicar" ? formPublicar() + (sesion() ? `<h3>Mis partidas</h3>${pintarMias()}` : "")
    : cargando ? `<p class="mr-vacio">Cargando la cartelera…</p>`
    : lista.length ? lista.map((p) => partidaHtml(p)).join("") : `<p class="mr-vacio">${msg ? "" : "No hay partidas publicadas ahora. ¡Publica la tuya!"}</p>`;
  const ap = apuntando && lista.find((p) => p.id === apuntando);
  capa().innerHTML = `<div class="mr-ventana mr-lfg" role="dialog" aria-label="Buscar grupo"><div class="mr-pj-cab"><h2>Buscar grupo</h2><button type="button" data-mr-lfg-x aria-label="Cerrar">✕</button></div>
    <div class="mr-tabs" role="tablist"><button role="tab" aria-selected="${vista === "cartelera"}" data-mr-lfg-vista="cartelera">Partidas abiertas</button><button role="tab" aria-selected="${vista === "publicar"}" data-mr-lfg-vista="publicar">Publicar la mía</button></div>
    ${msg ? `<p class="mr-cta-msg">${esc(msg)}</p>` : ""}
    ${ap ? `<form data-mr-lfg-ap class="mr-lfg-form"><h3>Apuntarme a «${esc(ap.titulo)}»</h3>
      <div class="mr-fila"><label class="mr-campo"><span>Tu nombre</span><input name="nombre" maxlength="40" required></label><label class="mr-campo"><span>Contacto (Discord, correo)</span><input name="contacto" maxlength="120" required></label></div>
      <label class="mr-campo"><span>Mensaje al máster (opcional)</span><textarea name="mensaje" rows="2" maxlength="400" placeholder="Experiencia, horarios, personaje que te gustaría…"></textarea></label>
      <p class="mr-nota">Tu nombre y contacto los ve solo el máster de esta partida.</p>
      <div class="mr-fila"><button class="mr-dc-ok">Enviar</button><button type="button" data-mr-lfg-ap-no>Cancelar</button></div></form>` : ""}
    <div class="mr-lfg-l">${cuerpo}</div></div>`;
  capa().hidden = false;
}

export function iniciarPartidas(o = {}) {
  avisar = o.avisar || avisar;
  window.__menuExtra = window.__menuExtra || [];
  window.__menuExtra.push(() => (estrenado("comunidad") ? `<button data-mr-partidas>Buscar grupo (cartelera)</button>` : ""));
  document.addEventListener("click", async (ev) => {
    const t = ev.target;
    if (t.closest("[data-mr-partidas]")) { document.getElementById("mr-menu")?.setAttribute("hidden", ""); vista = "cartelera"; apuntando = null; msg = ""; return cargar(); }
    if (!capa().contains(t)) return;
    if (t === capa() || t.closest("[data-mr-lfg-x]")) { capa().hidden = true; return; }
    if (t.closest("[data-mr-cuenta]")) { capa().hidden = true; return; }
    const v = t.closest("[data-mr-lfg-vista]"); if (v) { vista = v.dataset.mrLfgVista; msg = ""; apuntando = null; if (vista === "publicar" && sesion()) return cargarMias(); return vista === "cartelera" ? cargar() : pintar(); }
    const a = t.closest("[data-mr-lfg-apuntar]"); if (a) { apuntando = a.dataset.mrLfgApuntar; return pintar(); }
    if (t.closest("[data-mr-lfg-ap-no]")) { apuntando = null; return pintar(); }
    const c = t.closest("[data-mr-lfg-cerrar-p]");
    if (c) { if (!c.dataset.armado) { c.dataset.armado = 1; c.textContent = "¿Cerrar? Pulsa otra vez"; return; } try { await api(`partidas/${c.dataset.mrLfgCerrarP}`, { metodo: "DELETE" }); } catch (e) { msg = txtError(e); } return cargarMias(); }
  });
  document.addEventListener("submit", async (ev) => {
    const f = ev.target;
    if (f.matches("[data-mr-lfg-form]")) {
      ev.preventDefault(); const d = Object.fromEntries(new FormData(f));
      try { await api("partidas", { metodo: "POST", cuerpo: d }); msg = "¡Publicada! Ya aparece en la cartelera y en la página del proyecto."; avisar("Partida publicada en «Buscar grupo»."); }
      catch (e) { msg = e.status === 404 ? "La cartelera estará disponible pronto (falta activarla en el servidor)." : txtError(e); }
      return cargarMias();
    }
    if (f.matches("[data-mr-lfg-ap]")) {
      ev.preventDefault(); const d = Object.fromEntries(new FormData(f));
      try {
        const r = await fetch(`${SERVIDOR}/partidas/${apuntando}/apuntar`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(d) });
        const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || `Error ${r.status}`);
        msg = "¡Listo! El máster verá tu contacto y te escribirá."; apuntando = null; avisar("Te apuntaste a la partida.");
      } catch (e) { msg = txtError(e); }
      return cargar(true);
    }
  });
}
