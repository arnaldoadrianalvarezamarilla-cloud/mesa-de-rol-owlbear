// Puente entre las hojas por sistema (hojas.html, copia del prototipo) y Owlbear Rodeo.
// - Guardado: localStorage si el navegador lo permite; si no, datos de la sala (comprimidos, por jugador).
// - Dados: las hojas tiran con window.__dado(n). Al pulsar un botón se ensaya la acción para saber
//   qué dados necesita, se piden a Dice+ y se repite la acción con esos valores.

import OBRreal from "https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm";
import { OBRdemo } from "./obr-demo.js?v=0.48.2";
// ?demo abre la hoja fuera de Owlbear (para revisarla en un navegador normal).
const OBR = new URLSearchParams(location.search).has("demo") ? OBRdemo : OBRreal;
import { createDicePlusClient } from "./dice.js?v=0.48.2";
import { iniciarPestanas } from "./pestanas.js?v=0.48.2";
import { iniciarCreador } from "./creador.js?v=0.48.2";
import { CL_EXTRA } from "./srd.js?v=0.48.2";
import { iniciarBiblioteca, clasesParaHoja } from "./biblioteca.js?v=0.48.2";
import { iniciarRegistro, anotarTirada } from "./registro.js?v=0.48.2";
import { iniciarDeshacerNivel } from "./deshacer-nivel.js?v=0.48.2";
import { iniciarDadosSistema, dadoActual, conDado } from "./dados-sistema.js?v=0.48.2";
import { iniciarCuenta, sesion, api as apiCuenta } from "./cuenta.js?v=0.48.2";
import { iniciarSala } from "./sala.js?v=0.48.2";
import { iniciarRecursos } from "./recursos.js?v=0.48.2";
import { iniciarPersonajes } from "./personajes.js?v=0.48.2";
import { ponerIniciativa } from "./iniciativa.js?v=0.48.2";
import { iniciarNovato } from "./novato.js?v=0.48.2";
import { iniciarCompartir } from "./compartir.js?v=0.48.2";
import { iniciarReglasMesa } from "./reglas-mesa.js?v=0.48.2";
import { iniciarRetrato, retratoDe } from "./retrato.js?v=0.48.2";
import { esPremium as premiumActivo } from "./premium.js?v=0.48.2";
import { iniciarEstiloImpresion } from "./imprimir-estilo.js?v=0.48.2";
import { iniciarTema } from "./tema.js?v=0.48.2";
import { iniciarAvance } from "./avance.js?v=0.48.2";
import { iniciarSesion, totales, sesionActual } from "./sesion.js?v=0.48.2";
import { iniciarLogros } from "./logros.js?v=0.48.2";
import { iniciarEditar } from "./editar.js?v=0.48.2";
import { iniciarMaestro } from "./maestro.js?v=0.48.2";
import { iniciarPlantillas } from "./plantillas.js?v=0.48.2";
import { iniciarOneshot } from "./oneshot.js?v=0.48.2";
import { iniciarSugerencias } from "./sugerencias.js?v=0.48.2";
import { iniciarBotin } from "./botin.js?v=0.48.2";
import { iniciarCompaneros } from "./companeros.js?v=0.48.2";
import { iniciarTurno } from "./turno.js?v=0.48.2";
import { iniciarToken } from "./token.js?v=0.48.2";
import { iniciarAcciones } from "./acciones.js?v=0.48.2";
import { iniciarApoyo } from "./apoyo.js?v=0.48.2";
import { iniciarDiario } from "./diario.js?v=0.48.2";
import { iniciarGeneradores } from "./generadores.js?v=0.48.2";
import { iniciarVersiones } from "./versiones.js?v=0.48.2";
import { iniciarAmbiente } from "./ambiente.js?v=0.48.2";
import { iniciarEfectos } from "./efectos.js?v=0.48.2";
import { iniciarDescansoGrupo } from "./descanso-grupo.js?v=0.48.2";
import { iniciarHandouts } from "./handouts.js?v=0.48.2";
import { iniciarImportar } from "./importar.js?v=0.48.2";
import { iniciarPartidas } from "./partidas.js?v=0.48.2";
import { iniciarMovil } from "./movil.js?v=0.48.2";
import { iniciarArea } from "./area.js?v=0.48.2";
import { iniciarTactica } from "./tactica.js?v=0.48.2";
import { iniciarFavoritos } from "./favoritos.js?v=0.48.2";
import { iniciarDiscord } from "./discord.js?v=0.48.2";
import { iniciarAgenda } from "./agenda.js?v=0.48.2";
import { iniciarEstadisticas } from "./estadisticas.js?v=0.48.2";
import { iniciarInvocaciones } from "./invocaciones.js?v=0.48.2";
import { iniciarMesa } from "./mesa.js?v=0.48.2";
import { iniciarGrupo } from "./grupo.js?v=0.48.2";
import { iniciarAusente } from "./ausente.js?v=0.48.2";
import { iniciarMundo } from "./mundo.js?v=0.48.2";
import { iniciarDuraciones } from "./duraciones.js?v=0.48.2";
import { iniciarTarjeta } from "./tarjeta.js?v=0.48.2";
import { iniciarAccesible } from "./accesible.js?v=0.48.2";
import { iniciarGuia } from "./guia.js?v=0.48.2";
import { iniciarPrueba } from "./prueba.js?v=0.48.2";
import { iniciarResumenMesa } from "./resumen-mesa.js?v=0.48.2";
import { iniciarSinConexion } from "./sinconexion.js?v=0.48.2";
import { iniciarGuion } from "./guion.js?v=0.48.2";
import { iniciarNubeMaestro } from "./nube-maestro.js?v=0.48.2";
import { iniciarEstrenos } from "./estrenos.js?v=0.48.2";
import { sistemasActivos } from "./sistemas.js?v=0.48.2";
import { iniciarCartas } from "./cartas.js?v=0.48.2";
import { iniciarIdioma, traducirAvisos, IDIOMA, UNIDAD } from "./idioma.js?v=0.48.2";

// Idioma (español o inglés) antes de dibujar nada, para que la hoja salga ya traducida.
await iniciarIdioma();

const ROOM_KEY = "rodeo.mesaderol.hojas/sistemas";
const $ = (q) => document.querySelector(q);
const aviso = (t, err = false) => { const el = $("#mr-guardado"); el.textContent = t; el.classList.toggle("err", err); };

// ---------- Dados ----------
let modo = null, pedidos = [], cola = [];
// Ventaja/desventaja (selector de la barra): afecta al primer d20 de la próxima tirada y vuelve a normal.
const ventaja = () => +(document.getElementById("mr-ventaja")?.value || 0);
let v20 = false, notaV = "", usoVentaja = false;
const nombreV = (v) => (v > 0 ? "ventaja" : "desventaja");
function gastarVentaja() {
  const s = document.getElementById("mr-ventaja");
  if (s && usoVentaja) { s.value = "0"; s.dataset.v = "0"; }
  usoVentaja = false;
}
window.__notaV = () => { const t = notaV; notaV = ""; return t; };
window.__dado = (n) => {
  if (modo === "ensayo") pedidos.push(n);
  const v = n === 20 && !v20 ? ventaja() : 0;
  if (v) { v20 = true; usoVentaja = true; }
  if (modo === "repetir" && cola.length) { const x = cola.shift(); if (v) notaV = ` (con ${nombreV(v)})`; return x; }
  const a = 1 + Math.floor(Math.random() * n);
  if (!v) return a;
  const b = 1 + Math.floor(Math.random() * n), k = v > 0 ? Math.max(a, b) : Math.min(a, b);
  notaV = ` (${nombreV(v)}: ${a} y ${b})`;
  return k;
};
// Estadísticas de dados (estadisticas.js): cada d20 que de verdad cuenta (no el ensayo).
{ const base = window.__dado; window.__dado = (n) => { const r = base(n); if (n === 20 && modo !== "ensayo") window.__d20?.(r); return r; }; }

// "1d20, 2d6": agrupa dados seguidos del mismo tipo para conservar el orden.
export function notacionDe(lados) {
  const grupos = [];
  for (const n of lados) {
    const g = grupos[grupos.length - 1];
    if (g && g.n === n) g.c++; else grupos.push({ n, c: 1 });
  }
  // Suma en vez de comas: Dice+ devuelve un grupo por término y así no se pierde ningún dado.
  return grupos.map((g) => `${g.c}d${g.n}`).join("+");
}

// ---------- Guardado ----------
function localOk() {
  try { localStorage.setItem("mr-test", "1"); localStorage.removeItem("mr-test"); return true; } catch { return false; }
}
async function gz(txt) {
  const s = new Blob([txt]).stream().pipeThrough(new CompressionStream("gzip"));
  const buf = new Uint8Array(await new Response(s).arrayBuffer());
  let b = ""; for (const x of buf) b += String.fromCharCode(x);
  return btoa(b);
}
async function gunz(b64) {
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const s = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
  return await new Response(s).text();
}

let enSala = false;
// Hoja imprimible abierta en otra pestaña: llega con la hoja en la URL (?p=) y no guarda nada.
iniciarTema();
iniciarSinConexion({ avisar: (m, t = "INFO") => window.__avisar?.(m, t) });
const PARA_IMPRIMIR = new URLSearchParams(location.search).get("p");
async function prepararAlmacen(playerKey) {
  if (PARA_IMPRIMIR) {
    const mem = {};
    try { const o = JSON.parse(await gunz(PARA_IMPRIMIR)); for (const [k, v] of Object.entries(o)) if (typeof v === "string") mem[k] = v; } catch (e) { console.warn("Hoja para imprimir ilegible", e); }
    window.__almacen = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
    // ?ver: hoja por enlace (tarjeta.js), copia de solo lectura que no guarda nada.
    if (new URLSearchParams(location.search).has("ver")) { aviso("Copia de solo lectura: los cambios no se guardan"); document.body.classList.add("mr-solo-lectura"); }
    else aviso("Vista para imprimir");
    return;
  }
  if (localOk()) { window.__almacen = localStorage; aviso("Se guarda en este navegador"); return; }
  enSala = true;
  const mem = {};
  try {
    const meta = await OBR.room.getMetadata();
    const mio = (meta[ROOM_KEY] || {})[playerKey];
    if (mio) Object.assign(mem, JSON.parse(await gunz(mio)));
  } catch (e) { console.warn("No se pudieron leer las hojas de la sala", e); }
  let t;
  window.__almacen = {
    getItem: (k) => (k in mem ? mem[k] : null),
    setItem: (k, v) => {
      if (mem[k] === v) return;
      mem[k] = String(v);
      clearTimeout(t);
      t = setTimeout(async () => {
        try {
          const comp = await gz(JSON.stringify(mem));
          const meta = await OBR.room.getMetadata();
          const todo = { ...(meta[ROOM_KEY] || {}), [playerKey]: comp };
          if (new Blob([JSON.stringify(todo)]).size > 14000) return aviso("Sin espacio en la sala: copia tus hojas", true);
          await OBR.room.setMetadata({ [ROOM_KEY]: todo });
          aviso("Guardado en la sala");
        } catch (e) { aviso("No se pudo guardar: " + e.message, true); }
      }, 500);
    },
    removeItem: (k) => { delete mem[k]; },
  };
  aviso("Se guarda en la sala");
}

function arrancarHojas() {
  const s = document.createElement("script");
  s.textContent = $("#proto").textContent;
  document.body.appendChild(s);
}

OBR.onReady(async () => {
  traducirAvisos(OBR);
  const playerKey = await OBR.player.getId();
  await prepararAlmacen(playerKey);
  window.__clasesExtra = { ...CL_EXTRA, ...clasesParaHoja() }; // clases SRD + clases de los compendios activos
  window.__sistemas = sistemasActivos(); // Fate y los que sigan (sistemas.js)
  arrancarHojas();
  await iniciarRegistro(OBR);
  const destino = () => $("#mr-target")?.value || "everyone";
  const anotar = () => anotarTirada(window.__hojas.ultimo(document.body.dataset.sys), destino());
  window.__avisar = (m, tipo = "INFO") => OBR.notification.show(String(m).slice(0, 200), tipo);
  let rol = "PLAYER"; try { rol = await OBR.player.getRole(); } catch {}
  await iniciarReglasMesa(OBR, rol);
  iniciarPersonajes({ rol, obr: OBR, avisar: (m, t = "SUCCESS") => OBR.notification.show(m.slice(0, 200), t) });
  iniciarRecursos({ avisar: (m, t = "SUCCESS") => OBR.notification.show(m.slice(0, 200), t) });
  const selV = $("#mr-ventaja");
  if (selV) selV.addEventListener("change", () => { selV.dataset.v = selV.value; delete selV.dataset.auto; });
  iniciarPestanas();
  iniciarNovato();
  iniciarAvance(OBR, { rol, avisar: (m, t = "SUCCESS") => OBR.notification.show(String(m).slice(0, 200), t) });
  iniciarSesion({ avisar: (m, t = "SUCCESS") => OBR.notification.show(String(m).slice(0, 200), t) });
  iniciarBotin(OBR, { rol, avisar: (m, t = "SUCCESS") => OBR.notification.show(String(m).slice(0, 200), t) });
  iniciarCompaneros();
  iniciarLogros({ totales, sesion: sesionActual, avisar: (m) => OBR.notification.show(String(m).slice(0, 200), "SUCCESS") });
  iniciarMaestro(OBR);
  iniciarEditar();
  iniciarPlantillas(OBR, { avisar: (m) => OBR.notification.show(String(m).slice(0, 200), "INFO") });
  iniciarOneshot(OBR, { avisar: (m) => OBR.notification.show(String(m).slice(0, 200), "SUCCESS") });
  iniciarSugerencias({ avisar: (m) => OBR.notification.show(String(m).slice(0, 200), "SUCCESS") });
  iniciarTurno(OBR, { avisar: (m, t = "INFO") => OBR.notification.show(String(m).slice(0, 200), t) });
  iniciarToken(OBR, { avisar: (m, t = "INFO") => OBR.notification.show(String(m).slice(0, 200), t) });
  iniciarAcciones();
  iniciarEfectos(OBR, { avisar: (m, t = "INFO") => OBR.notification.show(String(m).slice(0, 200), t) });
  iniciarAmbiente(OBR, { avisar: (m, t = "INFO") => OBR.notification.show(String(m).slice(0, 200), t) });
  iniciarApoyo(OBR, { avisar: (m, t = "INFO") => OBR.notification.show(String(m).slice(0, 200), t) });
  iniciarDiario(OBR, { avisar: (m, t = "INFO") => OBR.notification.show(String(m).slice(0, 200), t) });
  iniciarGeneradores(OBR, { avisar: (m, t = "INFO") => OBR.notification.show(String(m).slice(0, 200), t) });
  iniciarVersiones({ avisar: (m, t = "INFO") => OBR.notification.show(String(m).slice(0, 200), t) });
  iniciarDiscord(OBR, { avisar: (m, t = "INFO") => OBR.notification.show(String(m).slice(0, 200), t) });
  iniciarAgenda(OBR, { avisar: (m, t = "INFO") => OBR.notification.show(String(m).slice(0, 200), t) });
  iniciarEstadisticas(OBR, { avisar: (m, t = "INFO") => OBR.notification.show(String(m).slice(0, 200), t) });
  iniciarInvocaciones(OBR, { avisar: (m, t = "INFO") => OBR.notification.show(String(m).slice(0, 200), t) });
  iniciarFavoritos({ avisar: (m, t = "INFO") => OBR.notification.show(String(m).slice(0, 200), t) });
  iniciarTactica(OBR, { avisar: (m, t = "INFO") => OBR.notification.show(String(m).slice(0, 200), t) });
  iniciarArea(OBR, { avisar: (m, t = "INFO") => OBR.notification.show(String(m).slice(0, 200), t) });
  iniciarMovil({ avisar: (m, t = "INFO") => OBR.notification.show(String(m).slice(0, 200), t) });
  iniciarDescansoGrupo(OBR, { avisar: (m, t = "INFO") => OBR.notification.show(String(m).slice(0, 200), t) });
  iniciarGuion();
  iniciarEstrenos();
  iniciarCartas({ avisar: (m, t = "INFO") => OBR.notification.show(String(m).slice(0, 200), t) });
  iniciarHandouts(OBR, { avisar: (m, t = "INFO") => OBR.notification.show(String(m).slice(0, 200), t) });
  iniciarImportar({ avisar: (m, t = "SUCCESS") => OBR.notification.show(String(m).slice(0, 200), t) });
  iniciarPartidas({ avisar: (m, t = "SUCCESS") => OBR.notification.show(String(m).slice(0, 200), t) });
  const av = (m, t = "INFO") => OBR.notification.show(String(m).slice(0, 200), t);
  iniciarMesa(OBR, { avisar: av });
  iniciarGrupo(OBR, { avisar: av });
  iniciarAusente(OBR, { avisar: av });
  iniciarMundo(OBR, { avisar: av });
  iniciarDuraciones(OBR, { avisar: av });
  iniciarTarjeta({ avisar: (m) => av(m, "SUCCESS") });
  iniciarAccesible();
  iniciarPrueba(OBR, { avisar: av });
  iniciarResumenMesa(OBR, { avisar: av });
  iniciarGuia();
  iniciarCompartir(OBR);
  iniciarRetrato(OBR, { avisar: (m) => OBR.notification.show(m.slice(0, 200), "SUCCESS") });
  iniciarEstiloImpresion({ premium: () => (PARA_IMPRIMIR ? window.__almacen?.getItem("mr-pr-premium") === "1" : premiumActivo()) });
  // Hoja imprimible: se abre en una pestaña nueva del navegador (dentro de Owlbear no siempre se puede imprimir).
  document.addEventListener("click", async (ev) => {
    const bi = ev.target.closest("[data-mr-imprimir]"); if (!bi) return;
    $("#mr-menu").hidden = true;
    const otro = window.__sistemas[bi.dataset.mrImprimir] ? bi.dataset.mrImprimir : "";
    if (otro) {
      const hoja = { [`hoja-${otro}`]: window.__almacen.getItem(`hoja-${otro}`) };
      const u = new URL(`hojas.html?demo&lang=${IDIOMA}&p=${encodeURIComponent(await gz(JSON.stringify(hoja)))}#imprimir-${otro}`, location.href).href;
      if (!window.open(u, "_blank")) location.hash = `imprimir-${otro}`;
      return;
    }
    const datos = { "hoja-d20": JSON.stringify(window.__hojas.getD()) };
    try { const inv = JSON.parse(window.__almacen.getItem("mr-extra") || "{}").d20?.inventario; if (inv) datos["mr-extra"] = JSON.stringify({ d20: { inventario: inv } }); } catch {} // la CA sale del equipo
    // Retrato: el subido en la vista para imprimir si es chico; si no, el retrato a color de la ficha (192 px).
    let imp = null; try { imp = JSON.parse(window.__almacen.getItem("impresion") || "null"); } catch {}
    imp ||= { fmt: "completa", img: {}, tx: {} }; imp.img ||= {};
    if ((imp.img.d20 || "").length > 60000) delete imp.img.d20;
    const rt = retratoDe(); if (!imp.img.d20 && /^data:image\//.test(rt) && rt.length < 60000) imp.img.d20 = rt;
    datos.impresion = JSON.stringify(imp);
    if (premiumActivo()) datos["mr-pr-premium"] = "1";
    const url = new URL(`hojas.html?demo&lang=${IDIOMA}&unidad=${UNIDAD}&p=${encodeURIComponent(await gz(JSON.stringify(datos)))}#imprimir-d20`, location.href).href;
    const w = window.open(url, "_blank");
    if (!w) { location.hash = "imprimir-d20"; OBR.notification.show("El navegador bloqueó la pestaña nueva: abrí la vista para imprimir aquí.", "WARNING"); }
  });
  iniciarCreador({ tirar: (n, l) => window.__tirarNotacion(n, l), avisar: (m) => OBR.notification.show(m, "SUCCESS") });
  iniciarDeshacerNivel(OBR, { avisar: (m, tipo = "SUCCESS") => OBR.notification.show(m.slice(0, 200), tipo) });
  iniciarNubeMaestro({ avisar: (m) => OBR.notification.show(m.slice(0, 200), "INFO") });
  iniciarCuenta({ avisar: (m) => OBR.notification.show(m.slice(0, 200), "SUCCESS") });
  // Mesa premium: el máster que apoya desbloquea la sala (permiso firmado); al cambiar, la hoja se redibuja.
  iniciarSala(OBR, { sesion, api: apiCuenta }, { cambio: () => window.dispatchEvent(new Event("mr-premium")) })
    .then((renovar) => { window.addEventListener("mr-cuenta", renovar); });
  iniciarBiblioteca({ tirar: (n, l) => window.__tirarNotacion(n, l), avisar: (m) => OBR.notification.show(m.slice(0, 200), "INFO"), recargar: () => location.reload() });

  const dp = createDicePlusClient(OBR, { readyTimeout: 2500 });
  let conDicePlus = false, avisado = false;
  const pintar = () => {
    $("#mr-estado").textContent = conDicePlus ? "Dice+ conectado" : "Dado interno";
    $("#mr-estado").classList.toggle("on", conDicePlus);
  };
  // Dice+ puede tardar en cargar: se reintenta al abrir y antes de cada tirada si aún no respondió.
  const comprobar = async () => { conDicePlus = conDicePlus || (await dp.check()); pintar(); return conDicePlus; };
  comprobar().then((ok) => { if (!ok) setTimeout(comprobar, 4000); });

  // Dado de Dice+ por sistema: se añade su nombre a cada tirada ("1d20{Heroico}").
  iniciarDadosSistema({
    probar: async (nombre) => {
      if (!conDicePlus && !(await comprobar())) return OBR.notification.show("Dice+ no respondió: actívalo en esta sala.", "WARNING");
      try { await dp.roll(conDado("1d20+1d6", nombre), "self"); }
      catch (e) { OBR.notification.show(e.message, "WARNING"); }
    },
  });

  // Tirada libre en notación (armas de la pestaña Armas): Dice+ si está, si no dado interno.
  window.__tirarNotacion = async (notacion, etiqueta) => {
    const terminos = notacion.replace(/\s+/g, "").match(/[+-]?[^+-]+/g) || [];
    const dadosPedidos = [];
    for (const t of terminos) { const m = /^[+-]?(\d*)d(\d+)$/i.exec(t); if (m) dadosPedidos.push([+(m[1] || 1), +m[2]]); }
    const lados = dadosPedidos.flatMap(([c, n]) => Array(c).fill(n));
    const limpia = notacion.replace(/\s+/g, ""), v = /^1d20(?![0-9])/i.test(limpia) ? ventaja() : 0;
    if (v) usoVentaja = true;
    let valores = null, via = "dado interno", nv = "";
    if (lados.length && (conDicePlus || (await comprobar()))) {
      const paraDP = v ? limpia.replace(/^1d20/i, v > 0 ? "2d20kh1" : "2d20kl1") : limpia; // Dice+ devuelve solo el dado que queda
      try { valores = await dp.roll(conDado(paraDP, dadoActual()), $("#mr-target").value); via = "Dice+"; if (v) nv = ` (con ${nombreV(v)})`; }
      catch (e) { OBR.notification.show(`${e.message} Tiro con el dado interno.`, "WARNING"); }
    }
    if (!valores || valores.length < lados.length) {
      valores = lados.map((n) => 1 + Math.floor(Math.random() * n));
      if (v) { const a = valores[0], b = 1 + Math.floor(Math.random() * 20); valores[0] = v > 0 ? Math.max(a, b) : Math.min(a, b); nv = ` (${nombreV(v)}: ${a} y ${b})`; }
    }
    gastarVentaja();
    lados.forEach((n, i) => { if (n === 20) window.__d20?.(valores[i]); });
    let total = 0, k = 0; const partes = [];
    for (const t of terminos) {
      const signo = t[0] === "-" ? -1 : 1, m = /^[+-]?(\d*)d(\d+)$/i.exec(t);
      if (m) { const vs = valores.slice(k, k + (+(m[1] || 1))); k += vs.length; total += signo * vs.reduce((a, b) => a + b, 0); partes.push((partes.length || signo < 0 ? (signo < 0 ? "− " : "+ ") : "") + `[${vs.join(", ")}]`); }
      else { const n = +t.replace("+", "") || 0; total += n; partes.push((partes.length || n < 0 ? (n < 0 ? "− " : "+ ") : "") + Math.abs(n)); }
    }
    const nat20 = /^1d20/i.test(notacion.replace(/\s+/g, "")) && valores[0] === 20 ? " · ¡20 natural!" : /^1d20/i.test(notacion) && valores[0] === 1 ? " · 1 natural" : "";
    const texto = `${notacion} → ${partes.join(" ")} = ${total}${nat20}${nv} (${via})`;
    if (via !== "Dice+") OBR.notification.show(`${etiqueta}: ${total}${nat20}`, "SUCCESS");
    const pj = document.body.dataset.sys === "d20" ? window.__hojas.getD().nombre : "";
    anotarTirada({ pj, t: etiqueta, x: texto, n: total }, destino());
    return { total, valores, texto };
  };

  let ocupado = false;
  document.addEventListener("click", async (ev) => {
    const b = ev.target.closest("[data-a]");
    if (!b || modo || ev.__mr) return;
    if (/^pr/.test(b.dataset.a)) return; // botones de impresión
    if (ocupado) { ev.stopImmediatePropagation(); ev.preventDefault(); return; }
    ev.stopImmediatePropagation(); ev.preventDefault();

    // 1) Ensayo: se ejecuta la acción y se anotan los dados que pide.
    const huella = huellaDe(b);
    const antes = window.__hojas.snap();
    const u0 = JSON.stringify(window.__hojas.ultimo(document.body.dataset.sys));
    modo = "ensayo"; pedidos = []; v20 = false; notaV = ""; usoVentaja = false;
    try { reenviar(b); } finally { modo = null; }
    if (!pedidos.length) {
      // No era una tirada. Si la hoja dejó una nota (sin espacios, descanso…), se muestra como aviso.
      const u = window.__hojas.ultimo(document.body.dataset.sys);
      if (u && u.publicar && JSON.stringify(u) !== u0) anotar(); // cambió una tirada ya hecha (p. ej. invocar un aspecto en Fate)
      else if (u && !window.__sistemas[document.body.dataset.sys] && JSON.stringify(u) !== u0) OBR.notification.show(`${u.t}: ${u.x}`.slice(0, 200), "INFO");
      window.__trasAccion?.(); // p. ej. salvación de concentración tras recibir daño
      window.__trasUsar?.(b); // Bendición, Inspiración bárdica: elegir a quién
      return;
    }
    if (!conDicePlus && !(await comprobar())) {
      // Sin Dice+ el ensayo vale como tirada con el dado interno.
      if (!avisado) { avisado = true; OBR.notification.show("Dice+ no respondió: activa Dice+ en esta sala. Mientras, tiro con el dado interno.", "WARNING"); }
      anotar(); gastarVentaja(); iniciativa(b); window.__trasTirada?.(b);
      return;
    }

    // 2) Se deshace el ensayo, se piden los dados a Dice+ y se repite la acción con ellos.
    const lados = pedidos.slice();
    window.__hojas.restore(antes);
    ocupado = true; document.body.classList.add("mr-tirando");
    try {
      // Salvaciones y habilidades traen su modificador (data-m): se suma en Dice+ para que el total se vea allí.
      const m = lados.length === 1 && b.dataset.m != null && b.dataset.m !== "" ? Math.trunc(+b.dataset.m) || 0 : 0;
      const v = lados[0] === 20 && lados[1] !== 20 ? ventaja() : 0; // Dice+ tira 2d20 y se queda con uno
      const nota = notacionDe(lados).replace(/^1d20/, v ? (v > 0 ? "2d20kh1" : "2d20kl1") : "1d20") + (m ? (m > 0 ? `+${m}` : `${m}`) : "");
      cola = await dp.roll(conDado(nota, dadoActual()), $("#mr-target").value);
    } catch (e) {
      cola = [];
      OBR.notification.show(`${e.message} Tiro con el dado interno.`, "WARNING");
    }
    modo = "repetir"; v20 = false; notaV = "";
    const recibidos = cola.length;
    try { const b2 = buscar(huella); if (b2) reenviar(b2); }
    finally {
      if (recibidos && cola.length) console.warn("Dice+ devolvió dados de más", cola);
      if (recibidos && recibidos < lados.length) OBR.notification.show(`Dice+ devolvió ${recibidos} de ${lados.length} dados; el resto salió del dado interno.`, "WARNING");
      modo = null; cola = []; ocupado = false; document.body.classList.remove("mr-tirando");
    }
    anotar(); gastarVentaja(); iniciativa(b); window.__trasTirada?.(b);
  }, true);

  // Botón de iniciativa: el total va a la ficha del mapa (orden de turnos).
  function iniciativa(b) {
    if (!b.dataset.ini) return;
    const u = window.__hojas.ultimo(document.body.dataset.sys);
    ponerIniciativa(OBR, u?.n, (m, t = "INFO") => OBR.notification.show(m.slice(0, 200), t));
  }

  // Tras redibujar, el botón original ya no está en la página: se busca su gemelo
  // por sus atributos data-* y su posición entre botones iguales.
  function huellaDe(b) {
    const sel = Object.entries(b.dataset).map(([k, v]) => `[data-${k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase())}="${CSS.escape(v)}"]`).join("");
    const iguales = [...document.querySelectorAll(sel)];
    return { sel, i: iguales.indexOf(b) };
  }
  function buscar({ sel, i }) {
    const iguales = [...document.querySelectorAll(sel)];
    return iguales[i] || iguales[0];
  }

  function reenviar(b) {
    const e = new MouseEvent("click", { bubbles: true, cancelable: true });
    e.__mr = true;
    b.dispatchEvent(e);
  }

  // Ventana grande: solo si se guarda en el navegador (con guardado en sala, dos ventanas se pisarían).
  const grande = $("#mr-grande");
  if (enSala || new URLSearchParams(location.search).has("grande")) grande.hidden = true;
  grande.addEventListener("click", () => {
    OBR.modal.open({ id: "rodeo.mesaderol.hojas/grande", url: "/mesa-de-rol-owlbear/hojas.html?grande=1" + location.hash, width: 1100, height: 820 });
  });
});
