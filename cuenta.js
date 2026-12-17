// Cuenta y personajes en la nube (servidor propio en Supabase + inicio de sesión con Patreon).
// Sin cookies: la extensión inventa un secreto, abre Patreon con su huella (sha256) y espera
// a que el servidor active la sesión. El secreto se guarda solo en este navegador.

import { SERVIDOR, PATREON } from "./config-servidor.js?v=0.36.1";

const CLAVE = "mr-sesion";
const CLAVE_NUBE = "mr-nube-id";             // id en la nube del personaje cargado
const CLAVES_PERSONAJE = ["hoja-d20", "mr-extra"]; // lo que forma un personaje de 5.ª edición

const $ = (q, el = document) => el.querySelector(q);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let opts = { avisar: () => {} };
let enMemoria = null; // si el navegador no deja guardar, la sesión vive solo mientras esté abierta
let yo = null, lista = [], esperando = null, msg = "", verVersiones = null; // verVersiones: {id, filas}
window.__cuentaNivel = () => yo?.nivel || null;
// Para sala.js (permiso de sala premium).
export const sesion = () => !!token();
export { api };

export const servidorListo = () => !!SERVIDOR;

// La sesión nunca va a los datos de la sala (los verían los demás jugadores).
const local = () => window.__almacen === localStorage;
function token() { try { return local() ? localStorage.getItem(CLAVE) : enMemoria; } catch { return enMemoria; } }
function ponerToken(t) {
  enMemoria = t;
  try { if (local()) t ? localStorage.setItem(CLAVE, t) : localStorage.removeItem(CLAVE); } catch {}
}

async function api(ruta, { metodo = "GET", cuerpo, tok = token() } = {}) {
  const r = await fetch(`${SERVIDOR}/${ruta}`, {
    method: metodo,
    headers: { Authorization: `Bearer ${tok}`, ...(cuerpo ? { "Content-Type": "application/json" } : {}) },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  const datos = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(datos.error || `Error ${r.status}`), { status: r.status });
  return datos;
}

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
async function nuevoInicio() {
  const secreto = hex(crypto.getRandomValues(new Uint8Array(32)));
  const huella = hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secreto)));
  return { secreto, url: `${SERVIDOR}/login?estado=${huella}` };
}

async function refrescar() {
  if (!token()) { yo = null; lista = []; }
  else {
    try { yo = await api("yo"); lista = (await api("personajes")).personajes; }
    catch (e) { if (e.status === 401) { ponerToken(null); yo = null; lista = []; } else msg = "Sin conexión con el servidor: " + e.message; }
  }
  window.dispatchEvent(new Event("mr-cuenta")); // otros módulos (premium, sala) se enteran del nivel
}

// Espera a que la persona termine en Patreon (hasta 5 minutos).
function esperarInicio(secreto) {
  clearInterval(esperando?.t);
  const hasta = Date.now() + 5 * 60_000;
  esperando = { t: setInterval(async () => {
    if (Date.now() > hasta) { clearInterval(esperando.t); esperando = null; msg = "Se acabó el tiempo. Vuelve a intentarlo."; pintar(); return; }
    try { await api("yo", { tok: secreto }); } catch { return; }
    clearInterval(esperando.t); esperando = null;
    ponerToken(secreto); msg = "";
    await refrescar(); pintar();
    opts.avisar(`Sesión iniciada: nivel ${yo?.nivelNombre || ""}`);
  }, 2500) };
}

function personajeActual() {
  const datos = {};
  for (const k of CLAVES_PERSONAJE) datos[k] = window.__almacen.getItem(k);
  // La hoja en pantalla (incluye el personaje de ejemplo aunque aún no se haya guardado).
  const d = window.__hojas?.getD?.();
  if (d) datos["hoja-d20"] = JSON.stringify(d);
  let nombre = "Sin nombre";
  try { nombre = JSON.parse(datos["hoja-d20"] || "{}").nombre || nombre; } catch {}
  return { nombre, sistema: "d20", datos };
}

async function guardarEnNube() {
  const p = personajeActual();
  const id = window.__almacen.getItem(CLAVE_NUBE);
  try {
    if (id && lista.some((x) => x.id === id)) await api(`personajes/${id}`, { metodo: "PUT", cuerpo: p });
    else window.__almacen.setItem(CLAVE_NUBE, (await api("personajes", { metodo: "POST", cuerpo: p })).id);
    msg = `«${p.nombre}» guardado en la nube.`;
  } catch (e) { msg = e.message; }
  await refrescar(); pintar();
}

async function cargarDeNube(id, vid) {
  try {
    const p = await api(vid ? `personajes/${id}/versiones/${vid}` : `personajes/${id}`);
    window.__personajes?.antesDeCrear?.(); window.__almacen.setItem("mr-activo", ""); // entra como personaje nuevo en «Mis personajes»
    for (const k of CLAVES_PERSONAJE) if (p.datos?.[k] != null) window.__almacen.setItem(k, p.datos[k]);
    window.__almacen.setItem(CLAVE_NUBE, id);
    verVersiones = null;
    msg = `Cargando «${p.nombre}»…`; pintar();
    setTimeout(() => location.reload(), 900); // deja tiempo al guardado en la sala
  } catch (e) { msg = e.message; pintar(); }
}

function versionesHtml() {
  const f = verVersiones.filas;
  if (!f) return `<div class="mr-nota">Buscando copias…</div>`;
  if (!f.length) return `<div class="mr-nota">Aún no hay copias: se guardan solas al sobrescribir este personaje.</div>`;
  return `<ul class="mr-cta-lista">${f.map((v) => `<li><small>${esc(new Date(v.creada).toLocaleString("es", { dateStyle: "short", timeStyle: "short" }))}</small> ${esc(v.nombre)} <button data-mr-cta-restaurar="${esc(v.id)}">Restaurar</button></li>`).join("")}</ul>`;
}

function cajaHtml() {
  if (!SERVIDOR) return `<h3>Cuenta</h3><p>Las cuentas y los personajes en la nube llegan pronto.</p>`;
  const avisoLocal = local() ? "" : `<p class="mr-cta-aviso">Este navegador no deja guardar datos de la extensión: la sesión se cerrará al cerrar Owlbear.</p>`;
  const nota = msg ? `<p class="mr-cta-msg">${esc(msg)}</p>` : "";
  if (!yo) {
    return `<h3>Cuenta</h3><p>Inicia sesión con Patreon para guardar tus personajes en la nube y usarlos en cualquier sala o dispositivo.</p>
      <p>Aventurero (gratis): 3 personajes en la nube. Héroe y Leyenda: más espacio y extras, apoyando en Patreon.</p>
      ${esperando ? `<p>Esperando a que termines en Patreon… <button data-mr-cta-cancelar>Cancelar</button></p>` : `<button data-mr-cta-entrar class="mr-cta-prim">Iniciar sesión con Patreon</button>`}
      ${avisoLocal}${nota}`;
  }
  const filas = lista.map((p) => `<li><b>${esc(p.nombre)}</b> <small>${esc(new Date(p.actualizado).toLocaleString("es", { dateStyle: "short", timeStyle: "short" }))}</small>
      <button data-mr-cta-cargar="${esc(p.id)}">Cargar</button> ${yo.nivel !== "aventurero" ? `<button data-mr-cta-vers="${esc(p.id)}">🕘 Versiones</button> ` : ""}<button data-mr-cta-borrar="${esc(p.id)}">Borrar</button>${verVersiones?.id === p.id ? versionesHtml() : ""}</li>`).join("");
  const mejora = yo.nivel !== "leyenda" && PATREON ? `<p><a href="${esc(PATREON)}" target="_blank" rel="noopener">Subir de nivel en Patreon</a> (vuelve a iniciar sesión después para actualizarlo).</p>` : "";
  return `<h3>Cuenta</h3><p>Hola, ${esc(yo.nombre || "aventurero")}. Nivel: <b>${esc(yo.nivelNombre)}</b> · ${yo.personajes}/${yo.limite} personajes en la nube.</p>
    <button data-mr-cta-guardar class="mr-cta-prim">☁ Guardar el personaje actual</button>
    ${nota}<ul class="mr-cta-lista">${filas || "<li>Aún no tienes personajes en la nube.</li>"}</ul>
    ${mejora}${avisoLocal}<p><button data-mr-cta-entrar>Actualizar nivel (Patreon)</button> <button data-mr-cta-salir>Cerrar sesión</button></p>`;
}

function pintar() {
  const c = $("#mr-cuenta-capa");
  if (!c || c.hidden) return;
  c.innerHTML = `<div class="mr-capa-caja"><button data-mr-cta-cerrar aria-label="Cerrar">✕</button>${cajaHtml()}</div>`;
}

export async function abrirCuenta() {
  let c = $("#mr-cuenta-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-cuenta-capa"; document.body.append(c); }
  c.hidden = false; msg = ""; pintar();
  if (SERVIDOR && token()) { await refrescar(); pintar(); }
}

export function iniciarCuenta(o = {}) {
  opts = { ...opts, ...o };
  if (SERVIDOR) refrescar(); // conocer el nivel desde el arranque, sin abrir el panel (avisa a premium y sala)
  document.addEventListener("click", async (ev) => {
    const t = ev.target;
    if (t.closest("[data-mr-cuenta]")) { $("#mr-menu") && ($("#mr-menu").hidden = true); abrirCuenta(); return; }
    if (!t.closest("#mr-cuenta-capa")) return;
    if (t.closest("[data-mr-cta-cerrar]") || t.id === "mr-cuenta-capa") { $("#mr-cuenta-capa").hidden = true; return; }
    if (t.closest("[data-mr-cta-entrar]")) {
      const { secreto, url } = await nuevoInicio();
      const w = window.open(url, "_blank");
      if (w) try { w.opener = null; } catch {}
      esperarInicio(secreto); pintar();
      // Si el navegador bloqueó la ventana, se ofrece el enlace para abrirlo a mano.
      if (!w) $(".mr-capa-caja p:last-of-type")?.insertAdjacentHTML("afterend", `<p><a href="${esc(url)}" target="_blank" rel="noopener">Abrir Patreon</a></p>`);
      return;
    }
    if (t.closest("[data-mr-cta-cancelar]")) { clearInterval(esperando?.t); esperando = null; pintar(); return; }
    if (t.closest("[data-mr-cta-salir]")) { try { await api("salir", { metodo: "POST" }); } catch {} ponerToken(null); yo = null; lista = []; pintar(); return; }
    if (t.closest("[data-mr-cta-guardar]")) { msg = "Guardando…"; pintar(); guardarEnNube(); return; }
    const cg = t.closest("[data-mr-cta-cargar]");
    if (cg) {
      if (!cg.dataset.armado) { cg.dataset.armado = 1; cg.textContent = "¿Reemplazar la hoja actual? Pulsa otra vez"; return; }
      cargarDeNube(cg.dataset.mrCtaCargar); return;
    }
    const cv = t.closest("[data-mr-cta-vers]");
    if (cv) {
      const id = cv.dataset.mrCtaVers;
      if (verVersiones?.id === id) { verVersiones = null; pintar(); return; }
      verVersiones = { id, filas: null }; pintar();
      try { verVersiones.filas = (await api(`personajes/${id}/versiones`)).versiones; } catch (e) { verVersiones = null; msg = e.message; }
      pintar(); return;
    }
    const rs = t.closest("[data-mr-cta-restaurar]");
    if (rs && verVersiones) {
      if (!rs.dataset.armado) { rs.dataset.armado = 1; rs.textContent = "¿Reemplazar la hoja actual? Pulsa otra vez"; return; }
      cargarDeNube(verVersiones.id, rs.dataset.mrCtaRestaurar); return;
    }
    const br = t.closest("[data-mr-cta-borrar]");
    if (br) {
      if (!br.dataset.armado) { br.dataset.armado = 1; br.textContent = "¿Borrar de la nube? Pulsa otra vez"; return; }
      try { await api(`personajes/${br.dataset.mrCtaBorrar}`, { metodo: "DELETE" }); } catch (e) { msg = e.message; }
      await refrescar(); pintar();
    }
  });
}
