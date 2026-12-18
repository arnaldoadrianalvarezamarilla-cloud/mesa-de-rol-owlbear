// Creador de personaje paso a paso y subida de nivel para la hoja D20 Heroico.
// Flujo inspirado en Nivel20 (detalles → trasfondo → características → habilidades → revisión;
// subir de nivel → rasgos → puntos de golpe → confirmar). Textos propios; especies y trasfondos
// basados en las reglas abiertas (SRD 5.2, CC BY 4.0), resumidos con palabras nuestras.

import * as R24 from "./srd.js?v=0.37.2";
import * as R14 from "./srd2014.js?v=0.37.2";
import { contenidoExtra, SUBCLASES_SRD } from "./biblioteca.js?v=0.37.2";
import { nivelMaximo, avisoNivelMax, REGLAS as REGLAS_PREMIUM } from "./premium.js?v=0.37.2";
import { nombreAlAzar, ideasAlAzar, ideasIA, TEXTO_TRASFONDO } from "./generador.js?v=0.37.2";

// Dos versiones de reglas: 2024 (SRD 5.2.1) y 2014 (SRD 5.1). Se elige al crear el personaje.
const REGLAS = {
  "2024": { ESPECIES: R24.ESPECIES, TRASFONDOS: R24.TRASFONDOS, CLASES: R24.CLASES, raza: "Especie", n: "Reglas 2024", srd: "SRD 5.2.1" },
  "2014": { ESPECIES: R14.RAZAS, TRASFONDOS: R14.TRASFONDOS, CLASES: R14.CLASES, raza: "Raza", n: "Reglas 2014", srd: "SRD 5.1" },
};
let ESPECIES, TRASFONDOS, CLASES, RAZA;
let SUBCLASES = [];
// Reglas base + compendios activos de la Biblioteca para esa versión.
function usarReglas(ed) {
  const g = REGLAS[ed] || REGLAS["2024"], x = contenidoExtra(REGLAS[ed] ? ed : "2024");
  ESPECIES = [...g.ESPECIES, ...x.especies]; TRASFONDOS = [...g.TRASFONDOS, ...x.trasfondos];
  CLASES = { ...g.CLASES, ...x.clases }; SUBCLASES = x.subclases; RAZA = g.raza;
}
// Subclases: la del SRD (un rasgo de la clase) o las de los compendios. Se eligen en el nivel
// donde la clase gana su subclase; desde ahí, los rasgos de la elegida reemplazan a los del SRD.
const subclaseSRD = (c) => { for (const [lv, rs] of Object.entries(c.niveles)) { const r = rs.find(([n]) => SUBCLASES_SRD.has(n)); if (r) return { nivel: +lv, n: r[0], d: r[1] }; } return null; };
const nivelSubclase = (c) => (subclaseSRD(c) || {}).nivel || c.subclaseNivel || 3;
function subclasesDe(k) {
  const c = CLASES[k]; if (!c) return [];
  const base = subclaseSRD(c);
  return [...(base ? [{ n: base.n, d: base.d, srd: 1 }] : []), ...SUBCLASES.filter((s) => s.clase === k)];
}
function rasgosNivel(k, n, sub) {
  const c = CLASES[k] || CLASES.mago, s = sub && SUBCLASES.find((x) => x.clase === k && x.n === sub);
  const propios = c.niveles[n] || [];
  if (!s) return propios;
  return [...propios.filter(([nom, , t]) => !SUBCLASES_SRD.has(nom) && t !== "sub"), ...(s.niveles[n] || [])];
}
const eligeSubclase = (k, n) => subclasesDe(k).length > 1 && nivelSubclase(CLASES[k]) === n;
const tarjetasSub = (k, actual) => `<h3 class="mr-sub">Subclase</h3>${tarjetas(subclasesDe(k).map((s) => [s.n, s.n, s.d, s.srd ? "Reglas base" : s.paquete]), actual, "subclase")}`;
usarReglas("2024");
const es14 = (b) => b.edicion === "2014";
const especieDe = (b) => ESPECIES.find((e) => e.n === b.especie);
const trasfondoDe = (b) => TRASFONDOS.find((x) => x.n === b.trasfondo);
// Bonus de característica: en 2014 vienen de la raza; en 2024, del trasfondo (+2/+1).
function bonus(b, k) {
  if (!es14(b)) return (b.masDos === k ? 2 : 0) + (b.masUno === k ? 1 : 0);
  const e = especieDe(b);
  return e ? (e.bon[k] || 0) + (b.e1 === k || b.e2 === k ? 1 : 0) : 0;
}
// Habilidades que ya vienen dadas (trasfondo y raza) y cuántas elige el jugador.
function skFijas(b) {
  const t = trasfondoDe(b), e = especieDe(b);
  return [...new Set([...(t ? (t.libre ? [b.tsk1, b.tsk2].filter(Boolean) : t.sk) : []), ...((e && e.sk) || [])])];
}
const skElige = (b) => CLASES[b.clase].elige + ((especieDe(b) || {}).skExtra || 0);

const $ = (q, el = document) => el.querySelector(q);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Math.random().toString(36).slice(2, 9);
const md = (s) => Math.floor((s - 10) / 2);
const sg = (n) => (n < 0 ? "−" : "+") + Math.abs(n);

const AB = [["fue", "Fuerza"], ["des", "Destreza"], ["con", "Constitución"], ["int", "Inteligencia"], ["sab", "Sabiduría"], ["car", "Carisma"]];
const ABN = Object.fromEntries(AB);
const SK = { acro: ["Acrobacias", "des"], atle: ["Atletismo", "fue"], arca: ["Arcanos", "int"], enga: ["Engaño", "car"], hist: ["Historia", "int"], insi: ["Perspicacia", "sab"], inti: ["Intimidación", "car"], inve: ["Investigación", "int"], medi: ["Medicina", "sab"], natu: ["Naturaleza", "int"], perc: ["Percepción", "sab"], pers: ["Persuasión", "car"], reli: ["Religión", "int"], mano: ["Juego de manos", "des"], sigi: ["Sigilo", "des"], supe: ["Supervivencia", "sab"] };

const MATRIZ = [15, 14, 13, 12, 10, 8];
const COSTE = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };
// Tope de nivel: lo que hay cargado (REGLAS_PREMIUM.nivelContenido) y, pasado el nivel gratis, lo que desbloquea el máster de la mesa.
const nivelTope = () => nivelMaximo();

// ---------- Estado del asistente ----------
let W = null; // asistente abierto
const nuevoBorrador = () => ({
  tipo: "crear", paso: 0, edicion: "2024", e1: "", e2: "", tsk1: "", tsk2: "", nombre: "", especie: "", legado: "", clase: "", subclase: "", trasfondo: "", masDos: "", masUno: "",
  metodo: "matriz", base: { fue: 8, des: 8, con: 8, int: 8, sab: 8, car: 8 }, asign: {}, tiradas: null, sk: [], apariencia: "", historia: "", personalidad: "", ideales: "", vinculos: "", defectos: "",
  ...(metodosMesa() ? { metodo: metodosMesa()[0] } : {}),
});
// Métodos de características que permite el máster (null = todos).
const METODOS = [["matriz", "Matriz estándar", "15, 14, 13, 12, 10, 8"], ["compra", "Compra de puntos", "27 puntos, de 8 a 15"], ["tirar", "Tirar 4d6", "Quita el dado más bajo, con Dice+"], ["manual", "Manual", "Escribe tus valores"]];
const metodosMesa = () => { const m = window.__mesa?.metodos; return Array.isArray(m) && m.length ? m.filter((k) => METODOS.some(([x]) => x === k)) : null; };

const PASOS_CREAR = ["Detalles", "Trasfondo", "Características", "Habilidades", "Revisión"];
const PASOS_NIVEL = ["Nuevo nivel", "Rasgos", "Puntos de golpe", "Confirmar"];

function totales(b) {
  const t = {};
  for (const [k] of AB) {
    const base = b.metodo === "matriz" || b.metodo === "tirar" ? (b.asign[k] ?? 8) : b.base[k];
    t[k] = base + bonus(b, k);
  }
  return t;
}
const puntosGastados = (b) => AB.reduce((s, [k]) => s + (COSTE[b.base[k]] ?? 0), 0);

// ---------- Multiclase ----------
// D.mcNiv guarda la clase tomada en cada nivel (["guerrero", "guerrero", "mago"]).
const mcDe = (D) => (Array.isArray(D.mcNiv) && D.mcNiv.length === D.nivel && D.mcNiv[0] === D.clase ? D.mcNiv : Array(D.nivel).fill(D.clase));
// Requisitos de multiclase: puntuación mínima 13 en estas características (con "o", basta una).
const REQ = { barbaro: [["fue"]], bardo: [["car"]], brujo: [["car"]], clerigo: [["sab"]], druida: [["sab"]], explorador: [["des"], ["sab"]], guerrero: [["fue", "des"]], hechicero: [["car"]], mago: [["int"]], monje: [["des"], ["sab"]], paladin: [["fue"], ["car"]], picaro: [["des"]] };
const reqTexto = (k) => (REQ[k] || []).map((o) => o.map((a) => ABN[a]).join(" o ")).join(" y ") + " 13";
const cumple = (ab, k) => (REQ[k] || []).every((o) => o.some((a) => (ab[a] || 0) >= 13));
const resumenClases = (mc) => { const n = {}; for (const k of mc) n[k] = (n[k] || 0) + 1; return Object.entries(n).map(([k, v]) => `${(CLASES[k] || { n: k }).n} ${v}`).join(" / "); };
function ctxNivel(b) {
  const D = window.__hojas.getD(), mc = mcDe(D), k = b.clase || D.clase, c = CLASES[k] || CLASES.mago;
  const nc = mc.filter((x) => x === k).length + 1, nueva = !mc.includes(k);
  const subAct = k === D.clase ? D.subclase : (D.subclases || {})[k];
  const elige = eligeSubclase(k, nc), sub = elige ? b.subclase || subclasesDe(k)[0].n : subAct;
  return { D, mc, k, c, nc, nueva, elige, sub, nuevos: rasgosNivel(k, nc, sub) };
}

function valido(b) {
  if (b.tipo === "nivel") {
    if (b.paso !== 1) return true;
    const pide = ctxNivel(b).nuevos.some(([n]) => n === "Mejora de característica");
    if (!pide) return true;
    return b.mejora === "dos" ? b.m1 && b.m2 && b.m1 !== b.m2 : b.mejora === "uno" && b.m1;
  }
  switch (b.paso) {
    case 0: {
      const e = especieDe(b);
      if (!(b.nombre.trim() && e && b.clase)) return false;
      return !e.libres || (b.e1 && b.e2 && b.e1 !== b.e2 && !e.bon[b.e1] && !e.bon[b.e2]);
    }
    case 1: {
      if (es14(b)) { const t = trasfondoDe(b); return t && (!t.libre || (b.tsk1 && b.tsk2 && b.tsk1 !== b.tsk2)); }
      return b.trasfondo && b.masDos && b.masUno && b.masDos !== b.masUno;
    }
    case 2: {
      if (b.metodo === "compra") return puntosGastados(b) <= 27;
      if (b.metodo === "manual") return true;
      const pool = b.metodo === "matriz" ? MATRIZ : b.tiradas || [];
      const usados = AB.map(([k]) => b.asign[k]).filter((v) => v != null);
      return pool.length === 6 && usados.length === 6 && [...usados].sort((x, y) => x - y).join() === [...pool].sort((x, y) => x - y).join();
    }
    case 3: return b.sk.length === skElige(b);
    default: return true;
  }
}

// ---------- Pantallas ----------
function tarjetas(lista, actual, campo) {
  return `<div class="mr-opciones">${lista.map(([k, n, d, m]) => `<button type="button" class="mr-op ${k === actual ? "on" : ""}" aria-pressed="${k === actual}" data-mr-w="${campo}" data-v="${esc(k)}"><span class="mr-opn">${esc(n)}</span><span class="mr-opd">${esc(d)}</span>${m ? `<span class="mr-opm">${esc(m)}</span>` : ""}</button>`).join("")}</div>`;
}

function pasoDetalles(b) {
  const esp = especieDe(b), cla = CLASES[b.clase];
  const libres = esp && esp.libres ? AB.filter(([k]) => !esp.bon[k]) : [];
  const selLibre = (campo) => `<select data-mr-wi="${campo}"><option value="">—</option>${libres.map(([k, n]) => `<option value="${k}" ${b[campo] === k ? "selected" : ""}>${n}</option>`).join("")}</select>`;
  return `<h3 class="mr-sub">Versión de las reglas</h3>${tarjetas([["2024", "Reglas 2024", "La revisión más reciente (SRD 5.2.1): especies, y los bonus de característica vienen del trasfondo."], ["2014", "Reglas 2014", "La versión clásica (SRD 5.1): razas con sus bonus de característica y subclases desde nivel 1, 2 o 3 según la clase."]], b.edicion, "edicion")}
    <p class="mr-ayuda">Introduce los datos básicos de tu personaje: nombre, ${RAZA.toLowerCase()} y clase en el nivel 1.</p>
    <div class="mr-fila mr-nombre-fila"><label class="mr-campo"><span>* Nombre</span><input data-mr-wi="nombre" value="${esc(b.nombre)}" placeholder="Nombre de tu personaje"></label><button type="button" data-mr-nombre-azar title="Nombre al azar según tu ${RAZA.toLowerCase()}">🎲 Al azar</button></div>
    <h3 class="mr-sub">${RAZA}</h3>${tarjetas(ESPECIES.map((e) => [e.n, e.n, e.d, e.m]), b.especie, "especie")}
    ${esp ? `<div class="mr-detalle">${esp.r.map(([n, d]) => `<p><b>${esc(n)}.</b> ${esc(d)}</p>`).join("")}
      ${esp.libres ? `<div class="mr-fila"><label class="mr-campo"><span>+1 a</span>${selLibre("e1")}</label><label class="mr-campo"><span>+1 a</span>${selLibre("e2")}</label></div>${b.e1 && b.e1 === b.e2 ? `<p class="mr-aviso">Elige dos características distintas.</p>` : ""}` : ""}
      ${es14(b) ? "" : `<label class="mr-campo"><span>Legado o variante (opcional)</span><input data-mr-wi="legado" value="${esc(b.legado)}" placeholder="Ej.: alto elfo, gigante de las nubes, dragón rojo"></label>`}</div>` : ""}
    <h3 class="mr-sub">Clase en el nivel 1</h3>${tarjetas(Object.entries(CLASES).map(([k, c]) => [k, c.n, c.d, `Dado de golpe d${c.dg} · ${c.elige} habilidades`]), b.clase, "clase")}
    ${cla ? `<div class="mr-detalle"><p><b>Dado de golpe:</b> d${cla.dg} · <b>Habilidades:</b> elige ${cla.elige} · <b>Rasgos de nivel 1:</b></p>${rasgosNivel(b.clase, 1, b.subclase).map(([n, d]) => `<p><b>${esc(n)}.</b> ${esc(d)}</p>`).join("")}</div>
      ${eligeSubclase(b.clase, 1) ? tarjetasSub(b.clase, b.subclase || subclasesDe(b.clase)[0].n) : ""}` : ""}`;
}

function pasoTrasfondo(b) {
  const t = trasfondoDe(b);
  if (es14(b)) {
    const opts = (campo) => `<select data-mr-wi="${campo}"><option value="">—</option>${Object.keys(SK).map((k) => `<option value="${k}" ${b[campo] === k ? "selected" : ""}>${SK[k][0]}</option>`).join("")}</select>`;
    return `<p class="mr-ayuda">El trasfondo es lo que hacía tu personaje antes de la aventura. En las reglas de 2014 da habilidades, un rasgo y equipo (los bonus de característica vienen de tu raza).</p>
      ${tarjetas(TRASFONDOS.map((x) => [x.n, x.n, x.d]), b.trasfondo, "trasfondo")}
      ${t ? `<div class="mr-detalle"><p><b>${esc(t.doteTipo)}:</b> ${esc(t.dote)}. ${esc(t.doteD)}</p>
        ${t.libre ? `<div class="mr-fila"><label class="mr-campo"><span>Habilidad</span>${opts("tsk1")}</label><label class="mr-campo"><span>Habilidad</span>${opts("tsk2")}</label></div>${b.tsk1 && b.tsk1 === b.tsk2 ? `<p class="mr-aviso">Elige dos habilidades distintas.</p>` : ""}`
          : `<p><b>Competencia en habilidades:</b> ${t.sk.map((k) => SK[k][0]).join(" y ")}</p>`}
        <p><b>Equipo:</b> ${t.eq.map(esc).join(", ")}</p></div>` : ""}`;
  }
  return `<p class="mr-ayuda">El trasfondo es lo que hacía tu personaje antes de la aventura. Da competencias, una dote y equipo.</p>
    ${tarjetas(TRASFONDOS.map((x) => [x.n, x.n, x.d]), b.trasfondo, "trasfondo")}
    ${t ? `<div class="mr-detalle">
      <p><b>Puntuaciones de característica:</b> ${t.ab.map((k) => ABN[k]).join(", ")}</p>
      <p><b>Dote:</b> ${esc(t.dote)}</p><p><b>Competencia en habilidades:</b> ${t.sk.map((k) => SK[k][0]).join(" y ")}</p>
      <p><b>Equipo:</b> ${t.eq.map(esc).join(", ")}</p>
      <div class="mr-fila"><label class="mr-campo"><span>+2 a</span><select data-mr-wi="masDos"><option value="">—</option>${t.ab.map((k) => `<option value="${k}" ${b.masDos === k ? "selected" : ""}>${ABN[k]}</option>`).join("")}</select></label>
      <label class="mr-campo"><span>+1 a</span><select data-mr-wi="masUno"><option value="">—</option>${t.ab.map((k) => `<option value="${k}" ${b.masUno === k ? "selected" : ""}>${ABN[k]}</option>`).join("")}</select></label></div>
      ${b.masDos && b.masDos === b.masUno ? `<p class="mr-aviso">Elige dos características distintas.</p>` : ""}</div>` : ""}`;
}

function pasoCaracteristicas(b) {
  const t = totales(b);
  const permitidos = metodosMesa(), metodos = permitidos ? METODOS.filter(([k]) => permitidos.includes(k)) : METODOS;
  if (permitidos && !permitidos.includes(b.metodo)) { b.metodo = permitidos[0]; b.asign = {}; }
  const pool = b.metodo === "matriz" ? MATRIZ : b.metodo === "tirar" ? b.tiradas : null;
  const fila = ([k, n]) => {
    let ctrl;
    if (b.metodo === "compra") ctrl = `<span class="mr-step"><button data-mr-pb="${k}" data-d="-1" aria-label="Bajar ${n}">−</button><b>${b.base[k]}</b><button data-mr-pb="${k}" data-d="1" aria-label="Subir ${n}">+</button></span>`;
    else if (b.metodo === "manual") ctrl = `<input class="mr-num" type="number" min="1" max="30" data-mr-base="${k}" value="${b.base[k]}">`;
    else ctrl = `<select data-mr-asign="${k}"><option value="">—</option>${(pool || []).map((v, i) => `<option value="${v}" ${b.asign[k] === v ? "selected" : ""}>${v}</option>`).join("")}</select>`;
    const bon = bonus(b, k);
    return `<tr><td>${n}</td><td>${ctrl}</td><td>${bon ? "+" + bon : "—"}</td><td><b>${t[k]}</b></td><td>${sg(md(t[k]))}</td></tr>`;
  };
  return `<p class="mr-ayuda">Elige cómo generar tus características. Los bonus ${es14(b) ? "de tu raza" : "del trasfondo"} se suman solos.</p>
    ${tarjetas(metodos, b.metodo, "metodo")}${permitidos ? `<p class="mr-ayuda">El máster de esta mesa permite: ${metodos.map(([, n]) => n).join(", ")}.</p>` : ""}
    ${b.metodo === "tirar" ? `<div class="mr-fila"><button class="mr-pri" data-mr-tirar4d6>${b.tiradas ? "Volver a tirar" : "Tirar 6 × 4d6"}</button>${b.tiradas ? `<span>Resultados: <b>${b.tiradas.join(", ")}</b></span>` : ""}</div>` : ""}
    ${b.metodo === "compra" ? `<p class="${puntosGastados(b) > 27 ? "mr-aviso" : "mr-ayuda"}">Puntos gastados: <b>${puntosGastados(b)}</b> de 27</p>` : ""}
    ${pool ? `<p class="mr-ayuda">Asigna cada valor una vez.</p>` : ""}
    <table class="mr-tabla mr-car"><thead><tr><th></th><th>Base</th><th>Bonus</th><th>Total</th><th>Mod.</th></tr></thead><tbody>${AB.map(fila).join("")}</tbody></table>`;
}

function pasoHabilidades(b) {
  const c = CLASES[b.clase], fijas = skFijas(b), extra = (especieDe(b) || {}).skExtra || 0;
  const lista = extra ? Object.keys(SK) : c.sk;
  return `<p class="mr-ayuda">${esc(c.n)}: elige ${skElige(b)} habilidades${extra ? ` (${c.elige} de clase y ${extra} de tu raza; puedes elegir cualquiera)` : ""}. Ya tienes ${fijas.map((k) => SK[k][0]).join(", ") || "ninguna"} por tu trasfondo${es14(b) ? " y raza" : ""}.</p>
    <div class="mr-opciones mr-chips2">${lista.filter((k) => !fijas.includes(k)).map((k) => `<button type="button" class="mr-op mini ${b.sk.includes(k) ? "on" : ""}" aria-pressed="${b.sk.includes(k)}" data-mr-sk="${k}"><span class="mr-opn">${SK[k][0]}</span><span class="mr-opd">${ABN[SK[k][1]]}</span></button>`).join("")}</div>
    <p class="mr-ayuda">Elegidas: ${b.sk.length} de ${skElige(b)}</p>
    <div class="mr-cab"><h3 class="mr-sub">Para terminar (opcional, editable después)</h3><span class="mr-ideas-b"><button type="button" data-mr-ideas title="Rellena con ideas de tablas al azar">🎲 Al azar</button><button type="button" data-mr-ideas-ia title="Ideas con IA gratuita (Pollinations). Envía solo especie, clase, trasfondo y nombre.">✨ Con IA</button></span></div>
    <p class="mr-nota">«Con IA» usa Pollinations (gratis, sin cuenta; una idea cada 45 segundos). Reemplaza lo que haya en los campos; luego puedes editarlo.</p>
    <label class="mr-campo"><span>Apariencia</span><textarea rows="2" data-mr-wi="apariencia">${esc(b.apariencia)}</textarea></label>
    <label class="mr-campo"><span>Rasgos de personalidad</span><textarea rows="2" data-mr-wi="personalidad">${esc(b.personalidad)}</textarea></label>
    <label class="mr-campo"><span>Ideales</span><textarea rows="2" data-mr-wi="ideales">${esc(b.ideales)}</textarea></label>
    <label class="mr-campo"><span>Vínculos</span><textarea rows="2" data-mr-wi="vinculos">${esc(b.vinculos)}</textarea></label>
    <label class="mr-campo"><span>Defectos</span><textarea rows="2" data-mr-wi="defectos">${esc(b.defectos)}</textarea></label>
    <label class="mr-campo"><span>Historia</span><textarea rows="4" data-mr-wi="historia">${esc(b.historia)}</textarea></label>`;
}

function pasoRevision(b) {
  const t = totales(b), c = CLASES[b.clase], tr = trasfondoDe(b), esp = especieDe(b), pg = c.dg + md(t.con) + (esp.pgExtra || b.especie === "Enano" ? 1 : 0);
  return `<div class="mr-detalle"><h3 class="mr-gtit">${esc(b.nombre)}</h3>
    <p>${esc(b.especie)}${b.legado ? ` (${esc(b.legado)})` : ""} · ${esc(c.n)} 1 · ${esc(tr.n)} · ${REGLAS[b.edicion].n}</p>
    <p><b>Características:</b> ${AB.map(([k, n]) => `${n.slice(0, 3)} ${t[k]} (${sg(md(t[k]))})`).join(" · ")}</p>
    <p><b>Puntos de golpe:</b> ${pg} · <b>Habilidades:</b> ${[...skFijas(b), ...b.sk].map((k) => SK[k][0]).join(", ")}</p>
    <p><b>Rasgos:</b> ${[...esp.r.map((r) => r[0]), ...rasgosNivel(b.clase, 1, b.subclase).map((r) => r[0]), tr.dote].map(esc).join(", ")}</p>
    <p><b>Equipo:</b> ${[...c.eq, ...tr.eq].map(esc).join(", ")}</p></div>
    <p class="mr-aviso">Al crear, este personaje reemplaza al de la hoja D20 Heroico actual.</p>`;
}

function pasoNivel(b) {
  const x = ctxNivel(b), { D, mc, k, c, nc } = x;
  if (b.paso === 0) {
    if (D.nivel >= nivelTope()) return `<div class="mr-detalle"><p><b>Nivel actual:</b> ${D.nivel} · ${esc(resumenClases(mc))}</p><p class="mr-aviso">${nivelTope() < REGLAS_PREMIUM.nivelContenido ? esc(avisoNivelMax()) : `Esta hoja llega por ahora hasta el nivel ${nivelTope()}.`}</p></div>`;
    const faltan = x.nueva ? [...new Set([...mc, k])].filter((kk) => !cumple(D.ab, kk)) : [];
    return `<div class="mr-detalle"><p><b>Nivel actual:</b> ${D.nivel} · ${esc(resumenClases(mc))}</p></div>
      <p class="mr-ayuda">Sube en tu clase o toma una clase nueva (multiclase). Vas a pasar a <b>nivel ${D.nivel + 1}</b> de personaje.</p>
      ${tarjetas(Object.entries(CLASES).map(([kk, cc]) => { const v = mc.filter((y) => y === kk).length; return [kk, cc.n, v ? `Tu clase: pasa a nivel ${v + 1}` : cc.d, v ? "" : `Multiclase · requiere ${reqTexto(kk)}`]; }), k, "clase")}
      ${x.nueva ? `<div class="mr-detalle"><p><b>Multiclase:</b> entras en ${esc(c.n)} a nivel 1. Ganas sus rasgos de nivel 1 y solo parte de sus competencias iniciales.</p>
        ${faltan.length ? `<p class="mr-aviso">Según las reglas necesitas ${faltan.map((kk) => `${reqTexto(kk)} para ${CLASES[kk].n}`).join(", ")}. Puedes seguir si tu máster lo permite.</p>` : `<p>Cumples los requisitos (${esc(reqTexto(k))}).</p>`}</div>` : ""}`;
  }
  if (b.paso === 1) {
    const mejora = x.nuevos.some(([n]) => n === "Mejora de característica");
    return `${x.elige ? tarjetasSub(k, x.sub) : ""}<p class="mr-ayuda">Obtienes estos rasgos de ${esc(c.n)} nivel ${nc}:</p>
      <div class="mr-detalle">${x.nuevos.map(([n, d]) => `<p><b>${esc(n)}.</b> ${esc(d)}</p>`).join("") || "<p>Sin rasgos nuevos en este nivel.</p>"}</div>
      ${mejora ? `<h3 class="mr-sub">Mejora de característica</h3>${tarjetas([["uno", "+2 a una", "Una característica sube 2"], ["dos", "+1 a dos", "Dos características suben 1"]], b.mejora, "mejora")}
        ${b.mejora ? `<div class="mr-fila"><label class="mr-campo"><span>${b.mejora === "uno" ? "+2 a" : "+1 a"}</span><select data-mr-wi="m1"><option value="">—</option>${AB.map(([kk, n]) => `<option value="${kk}" ${b.m1 === kk ? "selected" : ""}>${n} (${D.ab[kk]})</option>`).join("")}</select></label>
          ${b.mejora === "dos" ? `<label class="mr-campo"><span>+1 a</span><select data-mr-wi="m2"><option value="">—</option>${AB.map(([kk, n]) => `<option value="${kk}" ${b.m2 === kk ? "selected" : ""}>${n} (${D.ab[kk]})</option>`).join("")}</select></label>` : ""}</div>` : ""}` : ""}`;
  }
  if (b.paso === 2) {
    const media = c.dg / 2 + 1, con = md(D.ab.con);
    return `<p class="mr-ayuda">Dado de golpe de ${esc(c.n)}: lanza 1d${c.dg} o toma la media (${media}). Se suma tu modificador de Constitución (${sg(con)}).</p>
      <div class="mr-fila"><button class="mr-pri" data-mr-dg>Lanzar d${c.dg}</button><button data-mr-media>Usar la media (${media})</button></div>
      ${b.pg ? `<p class="mr-grande">${b.pg} ${sg(con)} = <b>${Math.max(1, b.pg + con)}</b> PG más</p>` : ""}`;
  }
  return `<div class="mr-detalle"><p>Nivel <b>${D.nivel} → ${D.nivel + 1}</b>: ${esc(resumenClases([...mc, k]))}</p>
    <p><b>Puntos de golpe:</b> +${Math.max(1, b.pg + md(D.ab.con))}</p>
    ${x.nuevos.length ? `<p><b>Rasgos nuevos:</b> ${x.nuevos.map((rr) => esc(rr[0])).join(", ")}</p>` : ""}
    ${b.mejora && b.m1 ? `<p><b>Mejora:</b> ${b.mejora === "uno" ? `${ABN[b.m1]} +2` : `${ABN[b.m1]} +1, ${ABN[b.m2]} +1`}</p>` : ""}</div>`;
}

// El asistente a medias se guarda: si se corta la sesión, se retoma donde quedó.
function guardarW() { try { window.__almacen.setItem("mr-asistente", W ? JSON.stringify(W) : ""); } catch {} }
function dibujar() {
  guardarW();
  let el = $("#mr-asistente");
  if (!W) { el?.remove(); return; }
  if (!el) { el = document.createElement("div"); el.id = "mr-asistente"; document.body.appendChild(el); }
  const pasos = W.tipo === "crear" ? PASOS_CREAR : PASOS_NIVEL;
  const cuerpo = W.tipo === "crear" ? [pasoDetalles, pasoTrasfondo, pasoCaracteristicas, pasoHabilidades, pasoRevision][W.paso](W) : pasoNivel(W);
  const ultimo = W.paso === pasos.length - 1;
  const bloqueado = !valido(W) || (W.tipo === "nivel" && ((W.paso === 0 && window.__hojas.getD().nivel >= nivelTope()) || (W.paso === 2 && !W.pg)));
  el.innerHTML = `<div class="mr-wcab"><b>${W.tipo === "crear" ? "Nuevo personaje · 5.ª ed." : "Subir de nivel · 5.ª ed."}</b><button data-mr-cerrar aria-label="Cerrar">✕</button></div>
    <div class="mr-progreso"><span>Paso ${W.paso + 1} de ${pasos.length}</span><div class="mr-barrap"><i style="width:${((W.paso + 1) / pasos.length) * 100}%"></i></div></div>
    <div class="mr-wcuerpo"><h2>${esc(pasos[W.paso])}</h2>${cuerpo}</div>
    <div class="mr-wpie">${W.paso ? `<button data-mr-atras>Anterior</button>` : `<button data-mr-cerrar>Cancelar</button>`}
      <button class="mr-pri" data-mr-sig ${bloqueado ? "disabled" : ""}>${ultimo ? (W.tipo === "crear" ? "Crear personaje" : "Confirmar") : "Siguiente"}</button></div>`;
}

// ---------- Aplicar a la hoja ----------
function crearPersonaje(b) {
  const t = totales(b), c = CLASES[b.clase], tr = trasfondoDe(b), esp = especieDe(b), skT = [...new Set([...skFijas(b), ...b.sk])];
  window.__personajes?.antesDeCrear?.(); // el personaje anterior queda en «Mis personajes»
  window.__hojas.setD({ edicion: b.edicion, nombre: b.nombre.trim(), especie: b.especie + (b.legado ? ` (${b.legado})` : ""), clase: b.clase, subclase: b.subclase, subclases: {}, mcNiv: [b.clase], nivel: 1, ab: t, sk: skT, dano: 0, usados: [0, 0, 0], rec: [], log: [], dgTiradas: [] });
  const pb = 2;
  window.__extra.reemplazar("d20", {
    trasfondo: { apariencia: b.apariencia, historia: b.historia, personalidad: b.personalidad, ideales: b.ideales, vinculos: b.vinculos, defectos: b.defectos, trasfondo: `${tr.n}. ${tr.d}`, competencias: `${REGLAS[b.edicion].n}. Habilidades: ${skT.map((k) => SK[k][0]).join(", ")}.` },
    grupos: [
      { id: uid(), nombre: b.especie + (b.legado ? ` (${b.legado})` : ""), tipo: es14(b) ? "Raza" : "Especie / linaje", desc: esp.d, rasgos: esp.r.map(([n, d]) => ({ id: uid(), nombre: n, sub: "", desc: d, usos: /una vez/i.test(d) ? 1 : 0, recarga: /una vez/i.test(d) ? "Descanso largo" : "—" })) },
      { id: uid(), nombre: c.n, nivel: "1", tipo: "Clase", desc: c.d, rasgos: rasgosNivel(b.clase, 1, b.subclase).map(([n, d]) => ({ id: uid(), nombre: n, sub: "Nivel 1", desc: d, usos: /descanso/i.test(d) ? 1 : 0, recarga: /descanso/i.test(d) ? "Descanso corto" : "—" })) },
      { id: uid(), nombre: tr.n, tipo: "Trasfondo", desc: tr.d, rasgos: [{ id: uid(), nombre: tr.dote, sub: tr.doteTipo || "Dote de origen", desc: tr.doteD || "", usos: 0, recarga: "—" }] },
      ...((window.__mesa || {}).casa?.dote1 ? [{ id: uid(), nombre: "Dote de la mesa", tipo: "Dote", desc: "Regla de la casa: una dote extra en nivel 1. Pulsa «Editar» y escribe cuál elegiste.", rasgos: [{ id: uid(), nombre: "Dote a elegir", sub: "Nivel 1", desc: "", usos: 0, recarga: "—" }] }] : []),
    ],
    armas: c.armas.map(([n, ab, dado, tipo]) => { const m = md(t[ab]); return { id: uid(), nombre: n, ataque: String(m + pb), dano: m ? `${dado}${m < 0 ? "-" : "+"}${Math.abs(m)}` : dado, tipo, props: "" }; }),
    inventario: { equipo: [...c.eq, ...tr.eq].map((n, i) => ({ id: uid(), nombre: n, cant: 1, nota: "", equipado: i < c.eq.length })), otras: "" },
  });
  window.__personajes?.trasCrear?.();
}

function subirNivel(b) {
  const x = ctxNivel(b), { D, k, c, nc } = x, n = D.nivel + 1;
  const ab = { ...D.ab };
  if (b.mejora === "uno" && b.m1) ab[b.m1] = Math.min(20, ab[b.m1] + 2);
  if (b.mejora === "dos" && b.m1 && b.m2) { ab[b.m1] = Math.min(20, ab[b.m1] + 1); ab[b.m2] = Math.min(20, ab[b.m2] + 1); }
  const dgTiradas = [...(D.dgTiradas || [])]; dgTiradas[n - 1] = b.pg;
  const rasgos = x.nuevos.map(([nom, d]) => ({ id: uid(), nombre: nom, sub: `Nivel ${nc}`, desc: d, usos: 0, recarga: "—" }));
  if (x.nueva) rasgos.unshift({ id: uid(), nombre: "Multiclase", sub: `Desde el nivel ${n} de personaje`, desc: "Al entrar en esta clase por multiclase solo ganas parte de sus competencias iniciales (consulta las reglas de multiclase).", usos: 0, recarga: "—" });
  // Historial para poder quitar este nivel después (con aprobación del máster).
  const historialNiveles = [...(D.historialNiveles || []), { nivel: D.nivel, ab: { ...D.ab }, clase: k, ids: rasgos.map((r) => r.id) }].slice(-10);
  const cambios = { nivel: n, ab, dgTiradas, mcNiv: [...x.mc, k], usados: [0, 0, 0], historialNiveles };
  if (k === D.clase) cambios.subclase = x.sub; else cambios.subclases = { ...(D.subclases || {}), [k]: x.sub };
  window.__hojas.setD({ ...D, ...cambios });
  window.__extra.agregarRasgosClase("d20", c.n, nc, rasgos);
}

// ---------- Personajes prearmados (reglas 2024), de nivel 1 a 3 ----------
export const PREARMADOS = [
  { id: "brann", n: "Brann Puñohierro", r: "Enano · Guerrero · Soldado", b: { especie: "Enano", clase: "guerrero", trasfondo: "Soldado", masDos: "fue", masUno: "con", asign: { fue: 15, con: 14, des: 13, sab: 12, int: 10, car: 8 },
      apariencia: "Barba trenzada con anillas de hierro y una armadura llena de abolladuras.", historia: "Sirvió diez años en la guardia de un paso de montaña hasta que la compañía se disolvió." } },
  { id: "lirien", n: "Lirien Hojaclara", r: "Elfa · Maga · Sabia", b: { especie: "Elfo", clase: "mago", trasfondo: "Sabio", masDos: "int", masUno: "con", asign: { int: 15, des: 14, con: 13, sab: 12, car: 10, fue: 8 },
      apariencia: "Gafas redondas, túnica azul con los bajos manchados de barro y un libro siempre abierto.", historia: "Dejó la biblioteca de su ciudad para encontrar las páginas arrancadas de un tratado prohibido." } },
  { id: "tobi", n: "Tobi Silbapiedra", r: "Mediano · Pícaro · Criminal", b: { especie: "Mediano", clase: "picaro", trasfondo: "Criminal", masDos: "des", masUno: "con", asign: { des: 15, con: 14, int: 13, sab: 12, car: 10, fue: 8 },
      apariencia: "Sonrisa fácil, capa gris con muchos bolsillos y una ganzúa detrás de la oreja.", historia: "Robaba a los recaudadores del barón hasta que le pusieron precio a su cabeza." } },
  { id: "ysolde", n: "Hermana Ysolde", r: "Humana · Clériga · Acólita", b: { especie: "Humano", clase: "clerigo", trasfondo: "Acólito", masDos: "sab", masUno: "car", asign: { sab: 15, con: 14, fue: 13, car: 12, des: 10, int: 8 },
      apariencia: "Hábito blanco remendado, símbolo sagrado de madera y botas de caminante.", historia: "Su orden la envió a llevar curación a las aldeas que nadie más visita." } },
  { id: "korga", n: "Korga la Roja", r: "Goliat · Bárbara · Soldado", b: { especie: "Goliat", clase: "barbaro", trasfondo: "Soldado", masDos: "fue", masUno: "con", asign: { fue: 15, con: 14, des: 13, sab: 12, car: 10, int: 8 },
      apariencia: "Piel gris con vetas como de piedra, pintura roja en los brazos y una gran hacha al hombro.", historia: "Fue campeona de su clan hasta perder un duelo que, según ella, estaba amañado." } },
  { id: "velka", n: "Velka Ascuanegra", r: "Tiflin · Bruja · Acólita", b: { especie: "Tiflin", legado: "infernal", clase: "brujo", trasfondo: "Acólito", masDos: "car", masUno: "sab", asign: { car: 15, con: 14, des: 13, sab: 12, int: 10, fue: 8 },
      apariencia: "Cuernos curvados hacia atrás, ojos dorados y un colgante que brilla cuando miente.", historia: "Hizo un pacto para salvar a su hermana y ahora su patrón le pide favores cada luna nueva." } },
];
export function crearPrearmado(id, nivel = 1) {
  const p = PREARMADOS.find((x) => x.id === id); if (!p) return;
  usarReglas("2024");
  const b = { ...nuevoBorrador(), edicion: "2024", metodo: "matriz", nombre: p.n, ...p.b };
  const tx = TEXTO_TRASFONDO[b.trasfondo] || {}; for (const k in tx) if (!b[k]) b[k] = tx[k];
  const fijas = skFijas(b), c = CLASES[b.clase], lista = (especieDe(b) || {}).skExtra ? Object.keys(SK) : c.sk;
  b.sk = lista.filter((k) => !fijas.includes(k)).slice(0, skElige(b));
  crearPersonaje(b);
  for (let n = 2; n <= Math.min(REGLAS_PREMIUM.nivelContenido, nivel); n++) {
    const w = { tipo: "nivel", paso: 0, clase: b.clase, mejora: "", m1: "", m2: "", pg: c.dg / 2 + 1, subclase: "" };
    if (ctxNivel(w).elige) w.subclase = subclasesDe(b.clase)[0].n;
    subirNivel(w);
  }
}

// ---------- Quitar el último nivel (deshacer la subida, como en Nivel20) ----------
// Qué pasaría al quitar el último nivel; null si la hoja ya está en nivel 1.
export function infoQuitarNivel() {
  const D = window.__hojas.getD();
  if (!(D.nivel > 1)) return null;
  usarReglas(D.edicion);
  const mc = mcDe(D), k = mc[mc.length - 1], nc = mc.filter((y) => y === k).length;
  return { nombre: D.nombre || "Personaje", nivel: D.nivel, clase: k, claseN: (CLASES[k] || { n: k }).n, nc, antes: resumenClases(mc), despues: resumenClases(mc.slice(0, -1)) };
}
// Deshace la última subida: nivel, clase de ese nivel (multiclase incluida), dado de golpe,
// subclase elegida en ese nivel, mejora de característica y los rasgos que dio.
export function quitarUltimoNivel() {
  const info = infoQuitarNivel(); if (!info) return null;
  const D = window.__hojas.getD(), mc = mcDe(D), { clase: k, nc } = info, resto = mc.slice(0, -1);
  const hist = [...(D.historialNiveles || [])];
  const h = hist.length && hist[hist.length - 1].nivel === D.nivel - 1 && hist[hist.length - 1].clase === k ? hist.pop() : null;
  const cambios = { nivel: D.nivel - 1, mcNiv: resto, dgTiradas: (D.dgTiradas || []).slice(0, D.nivel - 1), historialNiveles: hist, usados: [0, 0, 0] };
  if (h) cambios.ab = h.ab;
  const sinClase = !resto.includes(k);
  if (k === D.clase) { if (nivelSubclase(CLASES[k] || {}) === nc && nc > 1) cambios.subclase = ""; }
  else if (sinClase || nivelSubclase(CLASES[k] || {}) === nc) { const s = { ...(D.subclases || {}) }; delete s[k]; cambios.subclases = s; }
  window.__hojas.setD({ ...D, ...cambios });
  window.__extra.quitarRasgosClase("d20", info.claseN, nc, h ? h.ids : null, sinClase);
  return info;
}

// ---------- Eventos ----------
export function abrirCreador() { W = nuevoBorrador(); usarReglas(W.edicion); $("#mr-menu")?.setAttribute("hidden", ""); dibujar(); }
export function abrirSubirNivel() { usarReglas(window.__hojas.getD().edicion); $("#mr-menu")?.setAttribute("hidden", ""); W = { tipo: "nivel", paso: 0, clase: window.__hojas.getD().clase, mejora: "", m1: "", m2: "", pg: 0, subclase: "" }; dibujar(); }

export function iniciarCreador({ tirar, avisar }) {
  document.addEventListener("click", async (ev) => {
    const el = ev.target.closest("#mr-asistente button, [data-mr-crear], [data-mr-subir]");
    if (!el) return;
    const d = el.dataset;
    if (d.mrCrear !== undefined) { if (location.hash !== "#d20") location.hash = "d20"; return abrirCreador(); }
    if (d.mrSubir !== undefined) { if (location.hash !== "#d20") location.hash = "d20"; return abrirSubirNivel(); }
    if (!W) return;
    if (d.mrCerrar !== undefined) W = null;
    else if (d.mrAtras !== undefined) W.paso--;
    else if (d.mrSig !== undefined) {
      if (el.disabled) return;
      const fin = W.paso === (W.tipo === "crear" ? PASOS_CREAR : PASOS_NIVEL).length - 1;
      if (!fin) { W.paso++; $("#mr-asistente").scrollTop = 0; }
      else if (W.tipo === "crear") { crearPersonaje(W); W = null; avisar("Personaje creado."); }
      else { subirNivel(W); W = null; avisar("Nivel guardado correctamente."); }
    }
    else if (d.mrW) {
      W[d.mrW] = d.v;
      if (d.mrW === "edicion") { usarReglas(d.v); Object.assign(W, { especie: "", clase: "", subclase: "", trasfondo: "", masDos: "", masUno: "", e1: "", e2: "", tsk1: "", tsk2: "", sk: [], legado: "" }); }
      if (d.mrW === "especie") { W.e1 = ""; W.e2 = ""; W.sk = []; }
      if (d.mrW === "trasfondo") {
        W.masDos = ""; W.masUno = ""; W.tsk1 = ""; W.tsk2 = ""; W.sk = [];
        const tx = TEXTO_TRASFONDO[d.v]; // texto de partida del trasfondo, solo en campos vacíos
        if (tx) for (const k in tx) if (!W[k]) W[k] = tx[k];
      }
      if (d.mrW === "clase") { W.sk = []; W.subclase = ""; if (W.tipo === "nivel") Object.assign(W, { mejora: "", m1: "", m2: "", pg: 0 }); }
      if (d.mrW === "metodo") { W.asign = {}; if (d.v === "compra") W.base = { fue: 8, des: 8, con: 8, int: 8, sab: 8, car: 8 }; if (d.v === "manual") W.base = { fue: 10, des: 10, con: 10, int: 10, sab: 10, car: 10 }; }
      if (d.mrW === "mejora") { W.m1 = ""; W.m2 = ""; }
    }
    else if (d.mrPb) { const v = W.base[d.mrPb] + +d.d; if (v >= 8 && v <= 15) W.base[d.mrPb] = v; }
    else if (d.mrSk) { const k = d.mrSk; W.sk = W.sk.includes(k) ? W.sk.filter((x) => x !== k) : W.sk.length < skElige(W) ? [...W.sk, k] : W.sk; }
    else if (d.mrTirar4d6 !== undefined) {
      el.disabled = true; el.textContent = "Tirando…";
      const r = await tirar(Array(6).fill("4d6").join("+"), "Características (6 × 4d6)");
      const vals = r.valores;
      W.tiradas = Array.from({ length: 6 }, (_, i) => { const g = vals.slice(i * 4, i * 4 + 4).sort((a, b) => a - b); return g[1] + g[2] + g[3]; }).sort((a, b) => b - a);
      W.asign = {};
    }
    else if (d.mrDg !== undefined) {
      const c = ctxNivel(W).c;
      el.disabled = true; el.textContent = "Tirando…";
      const r = await tirar(`1d${c.dg}`, `Puntos de golpe (d${c.dg})`);
      W.pg = r.valores[0];
    }
    else if (d.mrMedia !== undefined) { W.pg = ctxNivel(W).c.dg / 2 + 1; }
    else if (d.mrNombreAzar !== undefined) { W.nombre = nombreAlAzar(W.especie); }
    else if (d.mrIdeas !== undefined) { const x = ideasAlAzar(); for (const k in x) W[k] = x[k]; }
    else if (d.mrIdeasIa !== undefined) {
      el.disabled = true; el.textContent = "Pensando…";
      const yo = W;
      try { const x = await ideasIA({ nombre: W.nombre, especie: W.especie, clase: (CLASES[W.clase] || {}).n, trasfondo: W.trasfondo }); if (W !== yo) return; Object.assign(W, x); }
      catch (e) { if (W !== yo) return; avisar(e.message); const x = ideasAlAzar(); for (const k in x) W[k] = x[k]; }
    }
    else return;
    dibujar();
  });
  const cambio = (ev) => {
    if (!W) return;
    const el = ev.target, d = el.dataset;
    if (d.mrWi) { W[d.mrWi] = el.value; if (el.tagName === "SELECT") dibujar(); else actualizarBoton(); } // redibujar al salir del campo se comía el primer clic en una tarjeta
    else if (d.mrAsign) { const v = el.value === "" ? undefined : +el.value; for (const k in W.asign) if (W.asign[k] === v && k !== d.mrAsign && W.metodo === "matriz") delete W.asign[k]; W.asign[d.mrAsign] = v; dibujar(); }
    else if (d.mrBase) { W.base[d.mrBase] = Math.max(1, Math.min(30, +el.value || 1)); if (ev.type === "change") dibujar(); }
  };
  document.addEventListener("input", (ev) => { if (ev.target.tagName !== "SELECT") cambio(ev); });
  document.addEventListener("change", cambio);
  // Retomar un asistente que quedó a medias (creación o subida de nivel).
  try {
    const g = window.__almacen.getItem("mr-asistente");
    if (g) { W = JSON.parse(g); usarReglas(W.tipo === "crear" ? W.edicion : window.__hojas.getD().edicion); dibujar(); avisar(W.tipo === "crear" ? "Tenías un personaje a medio crear: sigue donde lo dejaste." : "Tenías una subida de nivel a medias: sigue donde la dejaste."); }
  } catch { W = null; }
}
function actualizarBoton() { guardarW(); const b = $("#mr-asistente [data-mr-sig]"); if (b) b.disabled = !valido(W); }
