// «Mis personajes»: varios personajes (y PNJ del máster) guardados en este navegador o en la sala,
// con cambio rápido entre ellos y exportación/importación en .json.
// Un personaje = la hoja del prototipo (D) + los datos de la extensión para d20 (rasgos, armas, conjuros…).

import { PREARMADOS, crearPrearmado } from "./creador.js?v=0.43.4";
import { puedeDescargarJson, limitePersonajes, personal, REGLAS } from "./premium.js?v=0.43.4";
import { retratoDe, ponerRetrato } from "./retrato.js?v=0.43.4";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Math.random().toString(36).slice(2, 10);
const LISTA = "mr-personajes", ACTIVO = "mr-activo";
const FORMATO = "mesa-de-rol.personaje";
const NOMBRE_CLASE = { barbaro: "Bárbaro", bardo: "Bardo", clerigo: "Clérigo", druida: "Druida", guerrero: "Guerrero", monje: "Monje", paladin: "Paladín", explorador: "Explorador", picaro: "Pícaro", hechicero: "Hechicero", brujo: "Brujo", mago: "Mago" };
const AB = { fue: "fuerza", des: "destreza", con: "constitucion", int: "inteligencia", sab: "sabiduria", car: "carisma" };

let opts = { avisar: () => {}, rol: "PLAYER" };
let pendiente = null; // tipo ("pj"/"pnj") del próximo personaje creado
let msg = "", jsonVisible = null;

const leer = (k, def) => { try { return JSON.parse(window.__almacen.getItem(k)) ?? def; } catch { return def; } };
const escribir = (k, v) => window.__almacen.setItem(k, JSON.stringify(v));
const lista = () => leer(LISTA, []);

function extraD20() { try { return (JSON.parse(window.__almacen.getItem("mr-extra")) || {}).d20 || {}; } catch { return {}; } }

function fotoActual() {
  const H = window.__hojas; if (!H) return null;
  const D = H.getD();
  return { hoja: D, extra: extraD20() };
}
function etiqueta(D) {
  const n = {}; for (const k of (Array.isArray(D.mcNiv) && D.mcNiv.length ? D.mcNiv : Array(D.nivel || 1).fill(D.clase))) n[k] = (n[k] || 0) + 1;
  return Object.entries(n).map(([k, v]) => `${NOMBRE_CLASE[k] || k} ${v}`).join(" / ");
}

// Guarda la hoja en pantalla en su ficha de la lista (crea la ficha si aún no tiene).
export function guardarActual() {
  const f = fotoActual(); if (!f) return;
  const ls = lista(); let id = window.__almacen.getItem(ACTIVO);
  let p = id && ls.find((x) => x.id === id);
  const txt = JSON.stringify(f);
  if (p && p.txt === txt) return;
  if (!p) { id = uid(); p = { id, tipo: pendiente || "pj" }; ls.push(p); window.__almacen.setItem(ACTIVO, id); pendiente = null; }
  Object.assign(p, { nombre: f.hoja.nombre || "Sin nombre", resumen: `${etiqueta(f.hoja)} · ${f.hoja.especie || ""}`, actualizado: Date.now(), txt });
  escribir(LISTA, ls);
  window.__pintarLinea?.();
}

// Línea bajo la cabecera: hora del último guardado y si hay copia fuera de este navegador.
const horaDe = (t) => new Date(t).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" });
const fechaDe = (t) => new Date(t).toLocaleDateString("es", { day: "2-digit", month: "2-digit" });
export function lineaHtml() {
  const id = window.__almacen?.getItem(ACTIVO), p = id && lista().find((x) => x.id === id);
  const enApp = !!globalThis.Capacitor?.isNativePlatform?.() || new URLSearchParams(location.search).has("app");
  const donde = window.__almacen === localStorage ? (enApp ? "en este teléfono" : "en este navegador") : "en la sala";
  const estado = p ? `Guardado ${donde} a las ${horaDe(p.actualizado)}` : "Guardado automático activado";
  if (!puedeDescargarJson()) return `<span>${estado}</span><span class="mr-copia" title="Tu personaje se guarda en este navegador. Para tenerlo en otro dispositivo, guárdalo en la nube.">Respaldo: Menú → Cuenta</span><button type="button" data-mr-pj-exp-actual title="Descargar .json es para Héroe y Leyenda">Descargar .json <small class="mr-m-plan">Héroe</small></button><label class="mr-cargar-json">Cargar .json<input type="file" accept=".json,application/json" data-mr-pj-archivo hidden></label>`;
  const copia = p?.exportado ? `<span class="mr-copia ok">copia .json del ${fechaDe(p.exportado)}</span>` : `<span class="mr-copia" title="El navegador solo guarda en este dispositivo">sin copia descargada</span>`;
  return `<span>${estado}</span>${copia}<button type="button" data-mr-pj-exp-actual>Descargar .json</button><label class="mr-cargar-json">Cargar .json<input type="file" accept=".json,application/json" data-mr-pj-archivo hidden></label>`;
}
function marcarExportado(id) { const ls = lista(), p = ls.find((x) => x.id === id); if (p) { p.exportado = Date.now(); escribir(LISTA, ls); } window.__pintarLinea?.(); }

function cargar(id) {
  guardarActual();
  const p = lista().find((x) => x.id === id); if (!p) return;
  const f = JSON.parse(p.txt);
  window.__almacen.setItem(ACTIVO, id);
  window.__hojas.setD(f.hoja);
  window.__extra.reemplazar("d20", f.extra || {});
  opts.avisar(`Personaje cargado: ${p.nombre}`);
}

// Antes de crear un personaje nuevo (creador, importación): el actual queda guardado en su ficha.
// Si se cancela el creador no se pierde nada: la ficha activa sigue siendo la misma.
export function antesDeCrear(tipo) {
  guardarActual();
  if (tipo) pendiente = tipo;
}
// Después de crearlo: el personaje en pantalla pasa a tener su propia ficha.
export function trasCrear(tipo) {
  window.__almacen.setItem(ACTIVO, "");
  pendiente = tipo || pendiente || "pj";
  guardarActual();
}

// ---------- .json ----------
function aJson(p) {
  const f = JSON.parse(p.txt), D = f.hoja, info = window.__hojas.info?.() || {};
  const esActual = window.__almacen.getItem(ACTIVO) === p.id;
  const n = {}; for (const k of (Array.isArray(D.mcNiv) && D.mcNiv.length ? D.mcNiv : Array(D.nivel || 1).fill(D.clase))) n[k] = (n[k] || 0) + 1;
  return {
    formato: FORMATO, version: 1, sistema: "5e-srd", edicion: D.edicion || "2024", tipo: p.tipo || "pj",
    exportado: new Date().toISOString(),
    // Resumen legible para otras aplicaciones.
    resumen: {
      nombre: D.nombre, especie: D.especie, nivel: D.nivel,
      clases: Object.entries(n).map(([k, v]) => ({ clase: NOMBRE_CLASE[k] || k, nivel: v })),
      caracteristicas: Object.fromEntries(Object.entries(AB).map(([k, nom]) => [nom, D.ab?.[k] ?? 10])),
      habilidadesConCompetencia: (D.sk || []).map((k) => info.skN?.[k] || k),
      ...(esActual && info.pgMax ? { puntosDeGolpe: { maximo: info.pgMax, actuales: Math.max(0, info.pgMax - (D.dano || 0)), temporales: D.tmp || 0 } } : {}),
      ...(esActual && info.ca != null ? { claseDeArmadura: info.ca } : {}),
      ...(esActual && info.pb ? { bonificadorDeCompetencia: info.pb } : {}),
      armas: (f.extra?.armas || []).map((a) => ({ nombre: a.nombre, ataque: a.ataque, dano: a.dano, tipo: a.tipo })),
      equipo: (f.extra?.inventario?.equipo || []).map((o) => ({ nombre: o.nombre, cantidad: o.cant })),
    },
    // Datos completos para volver a importarlo aquí.
    hoja: D, extra: f.extra || {},
    ...(retratoDe(p.id) ? { retrato: retratoDe(p.id) } : {}),
  };
}
function nombreArchivo(p) { return `${(p.nombre || "personaje").normalize("NFD").replace(/[^\w -]/g, "").trim().replace(/\s+/g, "-").toLowerCase() || "personaje"}.json`; }
function descargar(p) {
  if (!puedeDescargarJson()) { msg = "Descargar el .json es para quienes apoyan el proyecto (Héroe o Leyenda). Tus personajes ya se guardan en este navegador; para tenerlos en otro dispositivo guárdalos en la nube (☰ → Cuenta)."; capa().hidden = false; pintar(); return false; }
  marcarExportado(p.id);
  const txt = JSON.stringify(aJson(p), null, 2);
  try {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([txt], { type: "application/json" }));
    a.download = nombreArchivo(p); document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  } catch {}
  // Owlbear puede bloquear descargas dentro de la extensión: también se muestra el texto para copiarlo.
  jsonVisible = { id: p.id, txt };
  return true;
}
function importar(txt) {
  let o; try { o = JSON.parse(txt); } catch { throw new Error("El archivo no es un .json válido."); }
  if (o.formato !== FORMATO || !o.hoja || typeof o.hoja !== "object") throw new Error("Ese .json no es un personaje de esta extensión.");
  antesDeCrear();
  window.__hojas.setD(o.hoja);
  window.__extra.reemplazar("d20", o.extra && typeof o.extra === "object" ? o.extra : {});
  trasCrear(o.tipo === "pnj" ? "pnj" : "pj");
  if (typeof o.retrato === "string" && /^(data:image\/(jpeg|png|webp);base64,|https:\/\/)/.test(o.retrato) && o.retrato.length < 200000) { ponerRetrato(o.retrato); window.__pintarRetrato?.(); }
  return o.hoja.nombre || "Sin nombre";
}

// ---------- Códigos de invitación (0.29) ----------
// El máster elige un personaje y genera un código corto; queda en la sala (comprimido, sin retrato).
// El jugador escribe el código y el personaje se carga en su navegador. Máximo 4 a la vez.
const INV = "rodeo.mesaderol.hojas/invitaciones";
async function gz(txt) { const s = new Blob([txt]).stream().pipeThrough(new CompressionStream("gzip")); const buf = new Uint8Array(await new Response(s).arrayBuffer()); let b = ""; for (const x of buf) b += String.fromCharCode(x); return btoa(b); }
async function gunz(b64) { const s = new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream("gzip")); return await new Response(s).text(); }
const codigoNuevo = () => Array.from({ length: 5 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("");
async function invitaciones() { try { return (await opts.obr.room.getMetadata())[INV] || {}; } catch { return {}; } }
async function crearInvitacion(p) {
  const o = aJson(p); delete o.retrato; o.tipo = "pj";
  const z = await gz(JSON.stringify(o));
  if (z.length > 6000) throw new Error("Este personaje es demasiado grande para un código: usa su .json.");
  const inv = await invitaciones(), ks = Object.keys(inv).sort((a, b) => inv[a].t - inv[b].t);
  while (ks.length >= 4) delete inv[ks.shift()];
  const c = codigoNuevo(); inv[c] = { n: p.nombre.slice(0, 40), z, t: Date.now() };
  await opts.obr.room.setMetadata({ [INV]: inv });
  return c;
}
async function usarInvitacion(c) {
  c = c.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  const inv = await invitaciones(), e = inv[c];
  if (!e) throw new Error("No encuentro ese código en esta sala. Revisa que estés en la misma sala que el máster.");
  const nombre = importar(await gunz(e.z));
  delete inv[c]; try { await opts.obr.room.setMetadata({ [INV]: inv }); } catch {}
  return nombre;
}
let invMsg = "";

// ---------- Ventana ----------
function capa() {
  let c = document.getElementById("mr-pj-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-pj-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
function fila(p, activo) {
  const fecha = p.actualizado ? new Date(p.actualizado).toLocaleString("es", { dateStyle: "short", timeStyle: "short" }) : "";
  return `<li class="${p.id === activo ? "activo" : ""}"><div><b>${esc(p.nombre)}</b>${p.id === activo ? ` <span class="mr-pj-uso">en uso</span>` : ""}<small>${esc(p.resumen || "")} · ${esc(fecha)}</small></div>
    <div class="mr-pj-bot">${p.id === activo ? "" : `<button type="button" data-mr-pj-abrir="${p.id}">Abrir</button>`}<button type="button" data-mr-pj-exp="${p.id}" title="Descargar .json (Héroe y Leyenda)">⬇ .json${puedeDescargarJson() ? "" : " ★"}</button>${opts.rol === "GM" && opts.obr ? `<button type="button" data-mr-pj-invitar="${p.id}" title="Crear un código para que un jugador entre con este personaje">Código</button>` : ""}<button type="button" data-mr-pj-tipo="${p.id}" title="Cambiar entre personaje y PNJ">${p.tipo === "pnj" ? "→ PJ" : "→ PNJ"}</button>${p.id === activo ? "" : `<button type="button" class="mr-pj-borrar" data-mr-pj-borrar="${p.id}">Borrar</button>`}</div>
    ${jsonVisible && jsonVisible.id === p.id ? `<textarea class="mr-pj-json" readonly rows="5">${esc(jsonVisible.txt)}</textarea><small>Si no se descargó, copia este texto y guárdalo como <b>${esc(nombreArchivo(p))}</b>.</small>` : ""}</li>`;
}
function pintar() {
  const c = capa(); if (c.hidden) return;
  const ls = lista(), act = window.__almacen.getItem(ACTIVO);
  const pjs = ls.filter((p) => p.tipo !== "pnj"), pnjs = ls.filter((p) => p.tipo === "pnj");
  const gm = opts.rol === "GM";
  c.innerHTML = `<div class="mr-ventana mr-pj" role="dialog" aria-label="Mis personajes"><div class="mr-pj-cab"><h2>Mis personajes</h2><button type="button" data-mr-pj-cerrar aria-label="Cerrar">✕</button></div>
    <div class="mr-fila mr-pj-acc"><button type="button" class="mr-dc-ok" data-mr-pj-nuevo="pj">Nuevo personaje</button><button type="button" data-mr-pj-nuevo="pnj">Nuevo PNJ</button><label class="mr-pj-imp">Importar .json<input type="file" accept=".json,application/json" data-mr-pj-archivo hidden></label></div>
    ${msg ? `<p class="mr-cta-msg">${esc(msg)}</p>` : ""}
    <h3>Personajes</h3><ul class="mr-pj-lista">${pjs.map((p) => fila(p, act)).join("") || `<li class="mr-vacio">Aún no hay personajes guardados.</li>`}</ul>
    ${pnjs.length || gm ? `<h3>PNJ${gm ? " del máster" : ""}</h3><ul class="mr-pj-lista">${pnjs.map((p) => fila(p, act)).join("") || `<li class="mr-vacio">Crea PNJ con «Nuevo PNJ»: usan la misma hoja y el mismo creador.</li>`}</ul>` : ""}
    <h3>Código de invitación</h3>${invMsg ? `<p class="mr-cta-msg">${esc(invMsg)}</p>` : ""}
    <div class="mr-fila"><input data-mr-inv-cod placeholder="Código (ej.: K7P2Q)" maxlength="8" autocomplete="off" style="flex:1;min-height:32px;text-transform:uppercase"><button type="button" data-mr-inv-usar>Entrar con mi personaje</button></div>
    <p class="mr-nota">${opts.rol === "GM" ? "Pulsa «Código» en un personaje para que un jugador lo cargue en esta sala." : "Si tu máster te preparó un personaje, escribe aquí su código."}</p>
    <h3>Personajes prearmados</h3><div class="mr-fila mr-pre"><select data-mr-pre-id aria-label="Personaje prearmado">${PREARMADOS.map((p) => `<option value="${p.id}">${esc(p.n)} · ${esc(p.r)}</option>`).join("")}</select>
      <select data-mr-pre-nv aria-label="Nivel"><option value="1">Nivel 1</option><option value="2">Nivel 2</option><option value="3" selected>Nivel 3</option></select><button type="button" data-mr-pre-crear>Crear</button></div>
    <p class="mr-nota">Listos para jugar (reglas 2024). Después puedes cambiarlo todo con «Editar hoja», Rasgos y Trasfondo.</p>
    <details><summary>Pegar un .json</summary><textarea data-mr-pj-pegar rows="4" placeholder="Pega aquí el contenido de un personaje exportado"></textarea><button type="button" data-mr-pj-pegar-ok>Importar texto</button></details>
    <p class="mr-nota">Se guardan en este navegador${window.__almacen === localStorage ? "" : " (en la sala: hay poco espacio, exporta tus personajes en .json)"}. Para usarlos en otro dispositivo, expórtalos o guárdalos en la nube desde «Cuenta».</p></div>`;
}
export function abrirPersonajes() { guardarActual(); msg = ""; jsonVisible = null; capa().hidden = false; pintar(); }

export function iniciarPersonajes(o = {}) {
  opts = { ...opts, ...o };
  window.__personajes = { antesDeCrear, trasCrear, guardarActual, abrir: abrirPersonajes, lineaHtml,
    // Para paquetes de oneshot: listar, exportar, importar sin perder el personaje activo, y códigos.
    lista: () => lista().map((p) => ({ id: p.id, nombre: p.nombre, tipo: p.tipo || "pj", resumen: p.resumen })),
    exportar: (id) => { guardarActual(); const p = lista().find((x) => x.id === id); return p ? aJson(p) : null; },
    importarVarios: (objs) => {
      guardarActual(); const antes = window.__almacen.getItem(ACTIVO), nombres = [];
      for (const o of objs) { try { nombres.push(importar(JSON.stringify(o))); } catch (e) { console.warn(e); } }
      const nuevos = lista().slice(-nombres.length).map((p) => p.id);
      if (antes) cargar(antes);
      return { nombres, ids: nuevos };
    },
    // Importar de D&D Beyond o PDF (importar.js): crea un personaje nuevo y lo deja activo.
    importarHoja: (hoja, extra) => importar(JSON.stringify({ formato: FORMATO, version: 1, tipo: "pj", hoja, extra })),
    invitar: async (id) => { const p = lista().find((x) => x.id === id); return p ? crearInvitacion(p) : null; },
  };
  // Autoguardado de la hoja en pantalla en su ficha (solo escribe si cambió).
  setInterval(guardarActual, 3000);
  // Recordatorio: el navegador solo guarda en este dispositivo.
  setTimeout(() => {
    guardarActual();
    const id = window.__almacen.getItem(ACTIVO), p = id && lista().find((x) => x.id === id);
    if (p && puedeDescargarJson() && (!p.exportado || p.actualizado - p.exportado > 3 * 864e5)) opts.avisar(`«${p.nombre}» solo está guardado ${window.__almacen === localStorage ? "en este navegador" : "en esta sala"}. Descarga su .json (o guárdalo en la nube) para retomarlo en otra sesión o dispositivo.`, "WARNING");
  }, 8000);
  addEventListener("pagehide", guardarActual);
  addEventListener("mr-cuenta", () => { window.__pintarLinea?.(); pintar(); }); // el nivel de la cuenta cambia lo que se ofrece
  // Límite de personajes según el nivel (los PNJ del máster no cuentan). Se frena antes de crear.
  document.addEventListener("click", (ev) => {
    const quiere = ev.target.closest?.("[data-mr-crear],[data-mr-pj-nuevo=pj]") || (ev.target.closest?.("[data-mr-pre-crear]") && opts.rol !== "GM" ? 1 : null);
    if (!quiere) return;
    const hay = lista().filter((x) => x.tipo !== "pnj").length, lim = limitePersonajes();
    if (hay < lim) return;
    ev.stopPropagation(); ev.preventDefault();
    const m = document.getElementById("mr-menu"); if (m) m.hidden = true;
    msg = `Ya tienes ${hay} personajes y tu nivel permite ${lim}. Borra uno o apoya el proyecto en Patreon (Héroe: ${REGLAS.personajes.heroe}, Leyenda: ${REGLAS.personajes.leyenda}).`;
    opts.avisar(msg, "ERROR"); capa().hidden = false; pintar();
  }, true);
  document.addEventListener("click", (ev) => {
    const t = ev.target;
    if (t.closest("[data-mr-pj-exp-actual]")) {
      guardarActual(); const id = window.__almacen.getItem(ACTIVO), p = id && lista().find((x) => x.id === id);
      if (p && descargar(p)) { capa().hidden = false; msg = "Descargado. Si no ves el archivo, copia el texto de abajo."; pintar(); }
      return;
    }
    if (t.closest("[data-mr-pj]")) { const m = document.getElementById("mr-menu"); if (m) m.hidden = true; abrirPersonajes(); return; }
    if (!t.closest("#mr-pj-capa")) return;
    if (t.id === "mr-pj-capa" || t.closest("[data-mr-pj-cerrar]")) { capa().hidden = true; return; }
    const b = t.closest("button"); if (!b) return;
    const d = b.dataset, ls = lista();
    if (d.mrPjInvitar) { guardarActual(); const p = lista().find((x) => x.id === d.mrPjInvitar); if (!p) return;
      crearInvitacion(p).then((c) => { invMsg = `Código para «${p.nombre}»: ${c}. Dáselo al jugador; sirve una vez y solo en esta sala.`; pintar(); try { navigator.clipboard.writeText(c); } catch {} }).catch((e) => { invMsg = e.message; pintar(); }); return; }
    if (d.mrInvUsar !== undefined) { const c = capa().querySelector("[data-mr-inv-cod]").value;
      usarInvitacion(c).then((n) => { invMsg = ""; msg = `Entraste con «${n}». Ya está guardado en tu navegador.`; pintar(); window.__logros?.evento?.("invitado"); }).catch((e) => { invMsg = e.message; pintar(); }); return; }
    if (d.mrPjAbrir) { cargar(d.mrPjAbrir); capa().hidden = true; return; }
    if (d.mrPjExp) { guardarActual(); const p = lista().find((x) => x.id === d.mrPjExp); if (p) descargar(p); pintar(); return; }
    if (d.mrPjTipo) { const p = ls.find((x) => x.id === d.mrPjTipo); if (p) { p.tipo = p.tipo === "pnj" ? "pj" : "pnj"; escribir(LISTA, ls); } pintar(); return; }
    if (d.mrPjBorrar) {
      if (!d.armado) { d.armado = 1; b.textContent = "¿Borrar? Pulsa otra vez"; return; }
      escribir(LISTA, ls.filter((x) => x.id !== d.mrPjBorrar)); msg = "Personaje borrado de este navegador."; pintar(); return;
    }
    if (d.mrPjNuevo) {
      antesDeCrear(d.mrPjNuevo); capa().hidden = true;
      document.querySelector("[data-mr-crear]")?.click(); return;
    }
    if (d.mrPreCrear !== undefined) {
      const id = capa().querySelector("[data-mr-pre-id]").value, nv = +capa().querySelector("[data-mr-pre-nv]").value;
      antesDeCrear(opts.rol === "GM" ? null : "pj");
      crearPrearmado(id, nv); guardarActual();
      msg = `Creado: ${PREARMADOS.find((p) => p.id === id)?.n} (nivel ${nv}).`; pintar(); return;
    }
    if (d.mrPjPegarOk !== undefined) {
      const txt = capa().querySelector("[data-mr-pj-pegar]")?.value || "";
      try { msg = `Importado: ${importar(txt)}.`; } catch (e) { msg = e.message; }
      pintar(); return;
    }
  });
  document.addEventListener("change", async (ev) => {
    const el = ev.target; if (!el.matches?.("[data-mr-pj-archivo]") || !el.files?.[0]) return;
    try { msg = `Importado: ${importar(await el.files[0].text())}.`; opts.avisar(msg); } catch (e) { msg = e.message; opts.avisar(msg, "ERROR"); }
    el.value = ""; pintar();
  });
}
