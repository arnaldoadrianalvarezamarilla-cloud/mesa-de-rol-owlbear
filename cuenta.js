// Cuenta y personajes en la nube (servidor propio en Supabase + inicio de sesión con Patreon).
// Sin cookies: la extensión inventa un secreto, abre Patreon con su huella (sha256) y espera
// a que el servidor active la sesión. El secreto se guarda solo en este navegador.

import { SERVIDOR, PATREON, EN_APP } from "./config-servidor.js?v=0.44.1";

const CLAVE = "mr-sesion";
const CLAVE_NUBE = "mr-nube-id";             // id en la nube del personaje cargado
const CLAVES_PERSONAJE = ["hoja-d20", "mr-extra"]; // lo que forma un personaje de 5.ª edición

const $ = (q, el = document) => el.querySelector(q);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let opts = { avisar: () => {} };
let enMemoria = null; // si el navegador no deja guardar, la sesión vive solo mientras esté abierta
let yo = null, lista = [], esperando = null, msg = "", amigos = null;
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

async function api(ruta, { metodo = "GET", cuerpo, tok = token(), keepalive = false } = {}) {
  const r = await fetch(`${SERVIDOR}/${ruta}`, {
    method: metodo, keepalive,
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
    try { yo = await api("yo"); lista = (await api("personajes")).personajes; amigos = await api("amigos").catch(() => null); }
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

// Qué personaje de la nube corresponde al personaje abierto: un mapa por personaje local («Mis personajes»),
// para no pisar en la nube a otro personaje después de cambiar de hoja.
const MAPA_NUBE = "mr-nube-mapa";
const activoLocal = () => window.__almacen.getItem("mr-activo") || "";
const mapaNube = () => { try { return JSON.parse(window.__almacen.getItem(MAPA_NUBE) || "{}") || {}; } catch { return {}; } };
function idNube() {
  const m = mapaNube(), act = activoLocal();
  if (act && m[act]) return m[act];
  const viejo = window.__almacen.getItem(CLAVE_NUBE), nombre = personajeActual().nombre;
  if (viejo && lista.some((x) => x.id === viejo && x.nombre === nombre)) { ponerIdNube(viejo); return viejo; } // personaje recién bajado de la nube
  return null;
}
function ponerIdNube(id) {
  window.__almacen.setItem(CLAVE_NUBE, id || "");
  const act = activoLocal(); if (!act) return;
  const m = mapaNube(); if (id) m[act] = id; else delete m[act];
  window.__almacen.setItem(MAPA_NUBE, JSON.stringify(m));
}

async function guardarEnNube() {
  const p = personajeActual();
  const id = idNube();
  try {
    if (id && lista.some((x) => x.id === id)) await api(`personajes/${id}`, { metodo: "PUT", cuerpo: p });
    else ponerIdNube((await api("personajes", { metodo: "POST", cuerpo: p })).id);
    window.__almacen.setItem(FIRMA, `${idNube()}:${firmaDe(p)}`); window.__almacen.setItem(ULTIMA, String(Date.now()));
    msg = `«${p.nombre}» guardado en la nube.`;
  } catch (e) { msg = e.message; }
  await refrescar(); pintar();
}

// ---------- Copia automática (0.42) ----------
// Con la sesión iniciada, el personaje abierto se copia solo a la nube: al cerrar u ocultar la hoja,
// cada 15 minutos de juego y cuando el máster cierra la sesión (resumen de la mesa). Solo si cambió
// desde la última copia. Si el personaje aún no está en la nube, ocupa un lugar solo si queda espacio.
// Sin conexión, queda pendiente y se hace al volver internet.
const AUTO = "mr-nube-auto", FIRMA = "mr-nube-firma", ULTIMA = "mr-nube-ultima";
const autoActiva = () => { try { return window.__almacen.getItem(AUTO) !== "0"; } catch { return true; } };
let autoEnCurso = false, pendiente = false;
const firmaDe = (p) => { let h = 0; const t = JSON.stringify(p.datos); for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return String(h); };
export async function copiaAutomatica(motivo = "") {
  if (!SERVIDOR || !token() || !autoActiva() || autoEnCurso || document.body.dataset.sys !== "d20") return false;
  if (new URLSearchParams(location.search).has("p")) return false; // copias de solo lectura o para imprimir
  if (!navigator.onLine) { pendiente = true; return false; }
  const p = personajeActual(), id = idNube(), f = `${id}:${firmaDe(p)}`;
  if (window.__almacen.getItem(FIRMA) === f && id) return false;
  autoEnCurso = true;
  try {
    const salir = motivo === "cerrar" && JSON.stringify(p).length < 60000; // keepalive tiene tope de 64 kB
    if (id && (lista.some((x) => x.id === id) || !lista.length)) await api(`personajes/${id}`, { metodo: "PUT", cuerpo: p, keepalive: salir });
    else {
      if (yo && yo.personajes >= yo.limite) return false; // sin lugar: no se reemplaza nada
      ponerIdNube((await api("personajes", { metodo: "POST", cuerpo: p, keepalive: salir })).id);
    }
    window.__almacen.setItem(FIRMA, `${idNube()}:${firmaDe(p)}`); window.__almacen.setItem(ULTIMA, String(Date.now())); pendiente = false;
    if (motivo === "sesion") opts.avisar(`Copia en la nube de «${p.nombre}» hecha.`);
    return true;
  } catch (e) { if (e.status === 404) ponerIdNube(null); pendiente = true; return false; }
  finally { autoEnCurso = false; }
}
function autoHtml() {
  const u = +window.__almacen.getItem(ULTIMA) || 0;
  return `<label class="mr-check-l mr-cta-auto"><input type="checkbox" data-mr-cta-auto ${autoActiva() ? "checked" : ""}> Copia automática del personaje abierto (al cerrar la hoja, cada 15 min y al terminar la sesión)</label>
    <p><small>${u ? `Última copia: ${esc(new Date(u).toLocaleString("es", { dateStyle: "short", timeStyle: "short" }))}` : "Todavía no hay copia automática."}${pendiente ? " · Pendiente: se hará al volver la conexión." : ""}</small></p>`;
}

async function cargarDeNube(id) {
  try {
    const p = await api(`personajes/${id}`);
    window.__personajes?.antesDeCrear?.(); window.__almacen.setItem("mr-activo", ""); // entra como personaje nuevo en «Mis personajes»
    for (const k of CLAVES_PERSONAJE) if (p.datos?.[k] != null) window.__almacen.setItem(k, p.datos[k]);
    window.__almacen.setItem(CLAVE_NUBE, id);
    msg = `Cargando «${p.nombre}»…`; pintar();
    setTimeout(() => location.reload(), 900); // deja tiempo al guardado en la sala
  } catch (e) { msg = e.message; pintar(); }
}

function cajaHtml() {
  if (!SERVIDOR) return `<h3>Cuenta</h3><p>Las cuentas y los personajes en la nube llegan pronto.</p>`;
  const avisoLocal = local() ? "" : `<p class="mr-cta-aviso">Este navegador no deja guardar datos de la extensión: la sesión se cerrará al cerrar Owlbear.</p>`;
  const nota = msg ? `<p class="mr-cta-msg">${esc(msg)}</p>` : "";
  if (!yo) {
    return `<h3>Cuenta</h3><p>Inicia sesión con Patreon para guardar tus personajes en la nube y usarlos en cualquier sala o dispositivo.</p>
      <p>Aventurero (gratis): 3 personajes en la nube. Héroe y Leyenda: más espacio y extras${EN_APP ? "" : ", apoyando en Patreon"}.</p>
      ${esperando ? `<p>Esperando a que termines en Patreon… <button data-mr-cta-cancelar>Cancelar</button></p>` : `<button data-mr-cta-entrar class="mr-cta-prim">Iniciar sesión con Patreon</button>`}
      ${avisoLocal}${nota}`;
  }
  const filas = lista.map((p) => `<li><b>${esc(p.nombre)}</b> <small>${esc(new Date(p.actualizado).toLocaleString("es", { dateStyle: "short", timeStyle: "short" }))}</small>
      <button data-mr-cta-cargar="${esc(p.id)}">Cargar</button> <button data-mr-cta-borrar="${esc(p.id)}">Borrar</button></li>`).join("");
  const mejora = yo.nivel !== "leyenda" && PATREON && !EN_APP ? `<p><a href="${esc(PATREON)}" target="_blank" rel="noopener">Subir de nivel en Patreon</a> (vuelve a iniciar sesión después para actualizarlo).</p>` : "";
  return `<h3>Cuenta</h3><p>Hola, ${esc(yo.nombre || "aventurero")}. Nivel: <b>${esc(yo.nivelNombre)}</b> · ${yo.personajes}/${yo.limite} personajes en la nube.</p>
    <button data-mr-cta-guardar class="mr-cta-prim">Guardar el personaje actual</button>
    ${autoHtml()}
    ${nota}<ul class="mr-cta-lista">${filas || "<li>Aún no tienes personajes en la nube.</li>"}</ul>
    ${mejora}${amigosHtml()}${avisoLocal}<p><button data-mr-cta-entrar>Actualizar nivel (Patreon)</button> <button data-mr-cta-salir>Cerrar sesión</button></p>`;
}

// «Invitá a un amigo» (0.39): tu código; si un amigo entra con él y apoya en Patreon, sumas días de Héroe.
function amigosHtml() {
  if (!amigos || EN_APP) return ""; // en la app de las tiendas no se habla de pagos por fuera
  const hasta = amigos.heroe_hasta && new Date(amigos.heroe_hasta) > new Date() ? new Date(amigos.heroe_hasta).toLocaleDateString("es") : "";
  return `<div class="mr-cta-amigos"><h3>Invitá a un amigo</h3>
    ${amigos.codigo ? `<p>Tu código: <b class="mr-cta-codigo">${esc(amigos.codigo)}</b> <button data-mr-cta-copiar-cod>Copiar invitación</button></p>` : ""}
    <p>Cuando un amigo entra con tu código y apoya en Patreon (Héroe o Leyenda), ganas <b>${esc(amigos.dias || 30)} días de Héroe gratis</b>. Se suma por cada amigo.</p>
    <p><small>Amigos que entraron con tu código: ${amigos.invitados || 0} · ya apoyan: ${amigos.premiados || 0}${hasta ? ` · Héroe de regalo hasta el ${esc(hasta)}` : ""}</small></p>
    ${amigos.tengoPadrino ? "" : `<form class="mr-fila" data-mr-cta-canjear><input name="c" maxlength="8" placeholder="¿Te invitó alguien? Su código" style="width:190px;text-transform:uppercase" autocomplete="off"><button>Usar código</button></form>`}</div>`;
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
  window.__copiaNube = copiaAutomatica;
  if (SERVIDOR) {
    setInterval(() => copiaAutomatica("rato"), 15 * 60_000);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") copiaAutomatica("cerrar"); });
    addEventListener("pagehide", () => copiaAutomatica("cerrar"));
    addEventListener("online", () => { if (pendiente) copiaAutomatica("rato"); });
    addEventListener("mr-fin-sesion", () => copiaAutomatica("sesion"));
  }
  document.addEventListener("change", (ev) => {
    if (!ev.target.matches?.("[data-mr-cta-auto]")) return;
    window.__almacen.setItem(AUTO, ev.target.checked ? "1" : "0");
    if (ev.target.checked) copiaAutomatica("rato").then(pintar);
  });
  document.addEventListener("submit", async (ev) => {
    const f = ev.target; if (!f.matches?.("[data-mr-cta-canjear]")) return; ev.preventDefault();
    try { await api("amigos", { metodo: "POST", cuerpo: { codigo: f.c.value } }); msg = "¡Listo! Entraste con el código de tu amigo."; await refrescar(); }
    catch (e) { msg = e.message; }
    pintar();
  });
  document.addEventListener("click", async (ev) => {
    const t = ev.target;
    if (t.closest("[data-mr-cta-copiar-cod]") && amigos?.codigo) {
      const txt = `Te invito a «Rolario», hojas de personaje para Owlbear Rodeo. Al iniciar sesión (☰ → Cuenta), usa mi código ${amigos.codigo}.`;
      try { await navigator.clipboard.writeText(txt); opts.avisar("Invitación copiada: pégala en Discord."); } catch { msg = txt; pintar(); }
      return;
    }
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
    const br = t.closest("[data-mr-cta-borrar]");
    if (br) {
      if (!br.dataset.armado) { br.dataset.armado = 1; br.textContent = "¿Borrar de la nube? Pulsa otra vez"; return; }
      try { await api(`personajes/${br.dataset.mrCtaBorrar}`, { metodo: "DELETE" }); } catch (e) { msg = e.message; }
      await refrescar(); pintar();
    }
  });
}
