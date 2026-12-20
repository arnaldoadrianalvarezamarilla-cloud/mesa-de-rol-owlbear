// Biblioteca de compendios («libros de reglas» del usuario), al estilo de Nivel20:
// cada compendio es un paquete JSON con especies, trasfondos, clases, subclases, dotes,
// conjuros y monstruos. El usuario los crea, importa (texto, archivo o enlace) y comparte.
// La extensión solo trae de serie las reglas abiertas (SRD 5.1 y 5.2.1).
// Formato documentado en FORMATO-PAQUETES.md.

import * as R24 from "./srd.js?v=0.39.0";
import * as R14 from "./srd2014.js?v=0.39.0";

const CLAVE = "mr-biblioteca";
const CLAVE_BORRADOR = "mr-borrador-paquete";
export const FORMATO = "mesa-de-rol.paquete";

const $ = (q, el = document) => el.querySelector(q);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const AB = { fue: "Fuerza", des: "Destreza", con: "Constitución", int: "Inteligencia", sab: "Sabiduría", car: "Carisma" };
const SK = ["acro", "atle", "arca", "enga", "hist", "insi", "inti", "inve", "medi", "natu", "perc", "pers", "reli", "mano", "sigi", "supe"];
const SKN = { acro: "Acrobacias", atle: "Atletismo", arca: "Arcanos", enga: "Engaño", hist: "Historia", insi: "Perspicacia", inti: "Intimidación", inve: "Investigación", medi: "Medicina", natu: "Naturaleza", perc: "Percepción", pers: "Persuasión", reli: "Religión", mano: "Juego de manos", sigi: "Sigilo", supe: "Supervivencia" };

// Subclases que traen los SRD (una por clase): son las que se cambian al elegir otra.
export const SUBCLASES_SRD = new Set(["Senda del Berserker", "Colegio del Saber", "Dominio de la Vida", "Círculo de la Tierra", "Campeón",
  "Guerrero de la Mano abierta", "Camino de la Mano abierta", "Juramento de Devoción", "Cazador", "Ladrón", "Hechicería dracónica",
  "Linaje dracónico", "Patrón Infernal", "Evocador", "Escuela de Evocación"]);

// ---------- Almacén (navegador de cada usuario; la sala tiene un límite de 16 kB) ----------
let memoria = null;
function leer(k, def) {
  try { const t = localStorage.getItem(k); return t ? JSON.parse(t) : def; }
  catch { return memoria?.[k] ?? def; }
}
function escribir(k, v) {
  try { localStorage.setItem(k, JSON.stringify(v)); return true; }
  catch { memoria = memoria || {}; memoria[k] = v; return false; }
}
export const paquetes = () => leer(CLAVE, []);
const guardarPaquetes = (l) => escribir(CLAVE, l);

// ---------- Validación y normalización ----------
const lista = (x) => (Array.isArray(x) ? x : []);
const txt = (x, max = 4000) => String(x ?? "").slice(0, max);
const rasgos = (r) => lista(r).filter((x) => Array.isArray(x) && x[0]).map(([n, d]) => [txt(n, 120), txt(d)]);
const niveles = (o) => Object.fromEntries(Object.entries(o && typeof o === "object" ? o : {}).filter(([k]) => /^\d+$/.test(k)).map(([k, v]) => [k, rasgos(v)]));
const abs = (l) => lista(l).filter((k) => AB[k]);
const sks = (l) => lista(l).filter((k) => SK.includes(k));
const slug = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

export function validar(entrada) {
  const errores = [], avisos = [];
  let p = entrada;
  if (typeof p === "string") { try { p = JSON.parse(p); } catch (e) { return { errores: ["No es un JSON válido: " + e.message] }; } }
  if (!p || typeof p !== "object") return { errores: ["El paquete debe ser un objeto JSON."] };
  if (p.formato && p.formato !== FORMATO) avisos.push(`Formato «${p.formato}» desconocido; se intenta leer igual.`);
  if (!p.nombre) errores.push("Falta «nombre».");
  const ed = ["2014", "2024", "ambas"].includes(String(p.edicion)) ? String(p.edicion) : "ambas";
  const clases = {};
  for (const [k0, c] of Object.entries(p.clases && typeof p.clases === "object" ? p.clases : {})) {
    const k = slug(k0);
    if (!c || !c.n) { avisos.push(`Clase «${k0}» sin nombre: se ignora.`); continue; }
    if (R24.CLASES[k]) { avisos.push(`La clase «${k}» ya existe en las reglas base: se ignora (usa otra clave).`); continue; }
    const dg = [6, 8, 10, 12].includes(+c.dg) ? +c.dg : 8;
    clases[k] = { n: txt(c.n, 80), d: txt(c.d, 400), dg, elige: Math.max(0, Math.min(6, +c.elige || 2)), sk: sks(c.sk).length ? sks(c.sk) : SK,
      armas: lista(c.armas).filter((a) => Array.isArray(a) && a[0]).map(([n, ab, dado, tipo]) => [txt(n, 60), AB[ab] ? ab : "fue", /^\d*d\d+$/i.test(dado) ? dado : "1d6", txt(tipo, 80)]),
      eq: lista(c.eq).map((x) => txt(x, 80)), niveles: niveles(c.niveles), subclaseNivel: +c.subclaseNivel || 3, hoja: c.hoja && typeof c.hoja === "object" ? c.hoja : {} };
    if (!clases[k].niveles[1]) avisos.push(`La clase «${c.n}» no tiene rasgos de nivel 1.`);
  }
  const q = {
    formato: FORMATO, version: 1, id: slug(p.id || p.nombre) || "paquete-" + Date.now().toString(36),
    nombre: txt(p.nombre, 120), autor: txt(p.autor, 80), descripcion: txt(p.descripcion, 1500), edicion: ed, licencia: txt(p.licencia, 300), web: /^https:\/\//.test(p.web || "") ? txt(p.web, 300) : "",
    especies: lista(p.especies).filter((e) => e && e.n).map((e) => ({ n: txt(e.n, 80), d: txt(e.d, 400), m: txt(e.m, 300), r: rasgos(e.r),
      bon: Object.fromEntries(Object.entries(e.bon || {}).filter(([k, v]) => AB[k] && Number.isInteger(+v)).map(([k, v]) => [k, +v])),
      libres: Math.max(0, Math.min(3, +e.libres || 0)) || undefined, sk: sks(e.sk), skExtra: +e.skExtra || undefined, pgExtra: +e.pgExtra || undefined })),
    trasfondos: lista(p.trasfondos).filter((t) => t && t.n).map((t) => ({ n: txt(t.n, 80), d: txt(t.d, 400), ab: abs(t.ab).length === 3 ? abs(t.ab) : ["fue", "des", "con"],
      sk: sks(t.sk).slice(0, 2), dote: txt(t.dote || "Rasgo de trasfondo", 80), doteTipo: txt(t.doteTipo || "Dote de origen", 40), doteD: txt(t.doteD, 400), eq: lista(t.eq).map((x) => txt(x, 80)) })),
    clases,
    subclases: lista(p.subclases).filter((s) => s && s.n && s.clase).map((s) => ({ n: txt(s.n, 80), clase: slug(s.clase), d: txt(s.d, 400), niveles: niveles(s.niveles) })),
    dotes: lista(p.dotes).filter((x) => x && x.n).map((x) => ({ n: txt(x.n, 80), tipo: txt(x.tipo, 40), req: txt(x.req, 120), d: txt(x.d) })),
    conjuros: lista(p.conjuros).filter((x) => x && x.n).map((x) => ({ n: txt(x.n, 80), nivel: Math.max(0, Math.min(9, +x.nivel || 0)), escuela: txt(x.escuela, 40),
      clases: lista(x.clases).map((c) => txt(c, 40)), tiempo: txt(x.tiempo, 60), alcance: txt(x.alcance, 60), duracion: txt(x.duracion, 60), d: txt(x.d),
      tirada: /^[\dd+\- ]+$/i.test(x.tirada || "") ? txt(x.tirada, 40) : "", salv: AB[x.salv] ? x.salv : "",
      ti: ["ataque", "salv", "cura", "efecto"].includes(x.ti) ? x.ti : "", dt: txt(x.dt, 30), mitad: !!x.mitad, conc: !!x.conc })),
    monstruos: lista(p.monstruos).filter((x) => x && x.n).map((x) => ({ n: txt(x.n, 80), tipo: txt(x.tipo, 80), vd: txt(x.vd, 10), ca: +x.ca || 10, pg: txt(x.pg, 40), vel: txt(x.vel, 60),
      ab: Object.fromEntries(Object.keys(AB).map((k) => [k, Math.max(1, Math.min(30, +(x.ab || {})[k] || 10))])), d: txt(x.d), rasgos: rasgos(x.rasgos),
      vul: txt(x.vul, 200), resi: txt(x.resi, 200), inm: txt(x.inm, 200), salv: txt(x.salv, 80),
      acciones: lista(x.acciones).filter((a) => a && a.n).map((a) => ({ n: txt(a.n, 80), ataque: Number.isFinite(+a.ataque) && a.ataque !== "" && a.ataque != null ? +a.ataque : null,
        dano: /^[\dd+\- ]+$/i.test(a.dano || "") ? txt(a.dano, 40) : "", tipo: txt(a.tipo, 30), d: txt(a.d, 400) })) })),
    objetos: lista(p.objetos).filter((x) => x && x.n).map((x) => ({ n: txt(x.n, 80), tipo: txt(x.tipo, 60), d: txt(x.d), peso: Math.max(0, +x.peso || 0), dano: /^[\dd+\- ]+$/i.test(x.dano || "") ? txt(x.dano, 40) : "", dt: txt(x.dt, 30) })),
  };
  const total = CATEGORIAS.reduce((s, [k]) => s + cuantos(q, k), 0);
  if (!total) errores.push("El paquete no trae contenido (especies, trasfondos, clases, subclases, dotes, conjuros, monstruos u objetos).");
  return { paquete: q, errores, avisos };
}

// ---------- Contenido activo para el creador y la hoja ----------
const CATEGORIAS = [["clases", "Clases"], ["subclases", "Subclases"], ["especies", "Especies"], ["trasfondos", "Trasfondos"], ["dotes", "Dotes"], ["conjuros", "Conjuros"], ["monstruos", "Bestiario"], ["objetos", "Objetos"]];
const cuantos = (p, k) => (k === "clases" ? Object.keys(p.clases || {}).length : (p[k] || []).length);
const nombres = (p, k) => (k === "clases" ? Object.values(p.clases || {}).map((c) => c.n) : (p[k] || []).map((x) => x.n));
const activos = (ed) => paquetes().filter((p) => p.activo !== false && (!ed || p.edicion === "ambas" || p.edicion === ed));

// Lo que el creador suma a las reglas base de cada versión.
export function contenidoExtra(ed) {
  const ps = activos(ed);
  const etiqueta = (p, x) => ({ ...x, paquete: p.nombre });
  return {
    especies: ps.flatMap((p) => p.especies.map((x) => etiqueta(p, { bon: {}, ...x }))),
    trasfondos: ps.flatMap((p) => p.trasfondos.map((x) => etiqueta(p, ed === "2014" ? { ...x, doteTipo: x.doteTipo === "Dote de origen" ? "Rasgo de trasfondo" : x.doteTipo } : x))),
    clases: Object.fromEntries(ps.flatMap((p) => Object.entries(p.clases).map(([k, c]) => [k, etiqueta(p, c)]))),
    subclases: ps.flatMap((p) => p.subclases.map((x) => etiqueta(p, x))),
  };
}

// Clases de los paquetes en el formato de la hoja (objeto CL del prototipo).
const MEDIO = [[], [2], [2], [3]], PACTO = [[], [1], [2], [0, 2]];
export function clasesParaHoja() {
  const out = {};
  for (const p of activos()) for (const [k, c] of Object.entries(p.clases)) {
    const h = c.hoja || {};
    const m = /^(\d+)\s*(\+\s*des)?$/i.exec(String(h.ca ?? "10+des").replace(/\s/g, ""));
    const base = m ? +m[1] : 10, conDes = m ? !!m[2] : true;
    const acts = lista(h.acts).length ? h.acts : c.armas.map(([n, ab, d, tipo]) => ({ n, t: "ataque", ab, d, arma: 1, desc: tipo }));
    out[k] = { n: c.n, dg: c.dg, saves: abs(h.saves).slice(0, 2), ...(AB[h.cast] ? { cast: h.cast } : {}),
      ...(h.slots === "medio" ? { slots: MEDIO } : h.slots === "pacto" ? { slots: PACTO } : {}), ca: (d) => base + (conDes ? d : 0), acts };
  }
  return out;
}

// ---------- Interfaz ----------
let vista = "coleccion", previa = null, filtro = "", borrador = null, nuevoTipo = "especie";

function oficiales() {
  const sub = (C) => Object.values(C).flatMap((c) => Object.values(c.niveles).flat().map((r) => r[0]).filter((n) => SUBCLASES_SRD.has(n)));
  return [
    { id: "srd-5.2.1", nombre: "Reglas 2024 · SRD 5.2.1", autor: "Wizards of the Coast (CC BY 4.0), resumen propio", oficial: true,
      descripcion: "Reglas abiertas de la revisión 2024, resumidas con texto propio hasta nivel 3.",
      especies: R24.ESPECIES, trasfondos: R24.TRASFONDOS, clases: R24.CLASES, subclases: sub(R24.CLASES).map((n) => ({ n })) },
    { id: "srd-5.1", nombre: "Reglas 2014 · SRD 5.1", autor: "Wizards of the Coast (CC BY 4.0), resumen propio", oficial: true,
      descripcion: "Reglas abiertas de la versión 2014, resumidas con texto propio hasta nivel 3.",
      especies: R14.RAZAS, trasfondos: R14.TRASFONDOS, clases: R14.CLASES, subclases: sub(R14.CLASES).map((n) => ({ n })) },
  ];
}

function contenidoHtml(p) {
  const filas = CATEGORIAS.filter(([k]) => cuantos(p, k)).map(([k, n]) => {
    const ns = nombres(p, k), ej = ns.slice(0, 3).join(", ") + (ns.length > 3 ? "…" : "");
    return `<li><b>${cuantos(p, k)} ${esc(n)}:</b> ${esc(ej)}</li>`;
  });
  return `<ul class="mr-bib-cont">${filas.join("")}</ul>`;
}

function tarjeta(p, { previa: esPrevia = false } = {}) {
  const ya = paquetes().find((x) => x.id === p.id);
  const ed = p.oficial ? "" : `<span class="mr-bib-ed">${p.edicion === "ambas" ? "2014 y 2024" : "Reglas " + esc(p.edicion)}</span>`;
  let botones;
  if (p.oficial) botones = `<span class="mr-bib-ok">Incluido</span>`;
  else if (esPrevia) botones = `<button class="mr-pri" data-mr-bib-anadir>${ya ? "Actualizar en mi colección" : "Añadir a mi colección"}</button>`;
  else botones = `<label class="mr-bib-sw"><input type="checkbox" data-mr-bib-activo="${esc(p.id)}" ${p.activo !== false ? "checked" : ""}> Activo</label>
      <button data-mr-bib-compartir="${esc(p.id)}">Compartir</button><button data-mr-bib-editar="${esc(p.id)}">Editar</button><button data-mr-bib-quitar="${esc(p.id)}">Quitar</button>`;
  return `<article class="mr-bib-tarjeta ${p.activo === false ? "off" : ""}">
    <header><h4>${esc(p.nombre)}${p.oficial ? ' <span title="Reglas abiertas incluidas">✔</span>' : ""}</h4>${ed}</header>
    ${p.descripcion ? `<p>${esc(p.descripcion)}</p>` : ""}
    ${p.autor ? `<p class="mr-bib-autor">Creado por: <b>${esc(p.autor)}</b></p>` : ""}
    ${p.licencia ? `<p class="mr-bib-autor">Licencia: ${esc(p.licencia)}</p>` : ""}
    <p class="mr-bib-autor">Teniendo este compendio en tu colección tendrás acceso a:</p>${contenidoHtml(p)}
    <div class="mr-bib-bot">${botones}</div></article>`;
}

function vistaColeccion() {
  const ps = paquetes();
  return `<p class="mr-ayuda">Los compendios activos aparecen en el creador de personaje (especies, trasfondos, clases y subclases) y en el Compendio (dotes, conjuros, bestiario y objetos). Se guardan en este navegador.</p>
    ${ps.length ? ps.map((p) => tarjeta(p)).join("") : `<p class="mr-vacio">Todavía no añadiste compendios. Usa «Añadir» para importar uno o «Crear» para hacer el tuyo.</p>`}
    <h3 class="mr-sub">Incluidos</h3>${oficiales().map((p) => tarjeta(p)).join("")}`;
}

function vistaAnadir() {
  return `<p class="mr-ayuda">Pega el enlace a un compendio (un archivo .json publicado, por ejemplo en GitHub o un Gist), sube el archivo, o pega su texto.</p>
    <div class="mr-fila"><label class="mr-campo"><span>Enlace</span><input id="mr-bib-url" type="url" placeholder="https://…/mi-compendio.json"></label><button data-mr-bib-url>Buscar</button></div>
    <div class="mr-fila"><label class="mr-campo"><span>Archivo</span><input id="mr-bib-archivo" type="file" accept=".json,application/json"></label></div>
    <label class="mr-campo"><span>Texto del compendio</span><textarea id="mr-bib-texto" rows="5" placeholder='{"formato":"mesa-de-rol.paquete","nombre":"…"}'></textarea></label>
    <div class="mr-fila"><button data-mr-bib-leer>Ver compendio</button><button data-mr-bib-ejemplo>Probar con el compendio de ejemplo</button></div>
    <div id="mr-bib-previa">${previaHtml()}</div>
    <p class="mr-aviso">Añade solo contenido propio o con licencia que permita compartirlo. No compartas texto copiado de libros de pago.</p>`;
}
function previaHtml() {
  if (!previa) return "";
  if (previa.errores?.length) return `<div class="mr-aviso">${previa.errores.map(esc).join("<br>")}</div>`;
  return `${previa.avisos?.length ? `<p class="mr-ayuda">${previa.avisos.map(esc).join("<br>")}</p>` : ""}${tarjeta(previa.paquete, { previa: true })}`;
}

// --- Editor simple: datos del compendio + elementos de uno en uno ---
const TIPOS_DANO_HB = ["ácido", "contundente", "cortante", "frío", "fuego", "fuerza", "necrótico", "perforante", "psíquico", "radiante", "relámpago", "trueno", "veneno"];
const TIPOS = [["especie", "Especie"], ["trasfondo", "Trasfondo"], ["subclase", "Subclase"], ["dote", "Dote"], ["conjuro", "Conjuro"], ["monstruo", "Monstruo"], ["objeto", "Objeto"]];
const CAMPO = { especie: "especies", trasfondo: "trasfondos", subclase: "subclases", dote: "dotes", conjuro: "conjuros", monstruo: "monstruos", objeto: "objetos" };
const nuevoBorrador = () => ({ formato: FORMATO, version: 1, id: "", nombre: "", autor: "", descripcion: "", edicion: "ambas", licencia: "Contenido propio", especies: [], trasfondos: [], clases: {}, subclases: [], dotes: [], conjuros: [], monstruos: [], objetos: [] });
const lineas = (t) => String(t || "").split("\n").map((l) => l.trim()).filter(Boolean);
const aRasgos = (t) => lineas(t).map((l) => { const i = l.indexOf(":"); return i > 0 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : [l, ""]; });
const sel = (id, opts, v = "") => `<select id="${id}">${opts.map(([k, n]) => `<option value="${esc(k)}" ${k === v ? "selected" : ""}>${esc(n)}</option>`).join("")}</select>`;
const campo = (et, html) => `<label class="mr-campo"><span>${et}</span>${html}</label>`;
const inp = (id, ph = "", tipo = "text") => `<input id="${id}" type="${tipo}" placeholder="${esc(ph)}">`;
const area = (id, ph = "", filas = 3) => `<textarea id="${id}" rows="${filas}" placeholder="${esc(ph)}"></textarea>`;

function camposTipo(t) {
  const clases = [...Object.entries(R24.CLASES).map(([k, c]) => [k, c.n]), ...Object.entries(contenidoExtra().clases).map(([k, c]) => [k, c.n + " (compendio)"]), ...Object.entries(borrador.clases).map(([k, c]) => [k, c.n])];
  const abOpts = Object.entries(AB);
  switch (t) {
    case "especie": return campo("Resumen corto (se ve en la tarjeta)", inp("mr-e-m", "Visión en la oscuridad 18 m · …"))
      + `<div class="mr-fila">${campo("Bonus 2014 (+2)", sel("mr-e-b2", [["", "—"], ...abOpts]))}${campo("Bonus 2014 (+1)", sel("mr-e-b1", [["", "—"], ...abOpts]))}</div>`
      + campo("Rasgos (uno por línea: Nombre: descripción)", area("mr-e-r", "Visión en la oscuridad: Ves en penumbra hasta 18 m.", 4));
    case "trasfondo": return `<div class="mr-fila">${[1, 2, 3].map((i) => campo(`Característica ${i}`, sel(`mr-e-ab${i}`, abOpts, ["fue", "des", "con"][i - 1]))).join("")}</div>`
      + `<div class="mr-fila">${[1, 2].map((i) => campo(`Habilidad ${i}`, sel(`mr-e-sk${i}`, SK.map((k) => [k, SKN[k]])))).join("")}</div>`
      + `<div class="mr-fila">${campo("Dote o rasgo", inp("mr-e-dote", "Alerta"))}${campo("Descripción de la dote", inp("mr-e-doted"))}</div>`
      + campo("Equipo (uno por línea)", area("mr-e-eq", "Mochila\nCuerda de 15 m"));
    case "subclase": return `<div class="mr-fila">${campo("Clase", sel("mr-e-clase", clases))}</div>`
      + campo("Rasgos (uno por línea: Nivel | Nombre: descripción)", area("mr-e-r", "3 | Golpe preciso: Una vez por turno sumas 1d6 al daño.", 4));
    case "dote": return `<div class="mr-fila">${campo("Tipo", inp("mr-e-tipo", "Origen, General…"))}${campo("Requisito", inp("mr-e-req", "Nivel 4+"))}</div>`;
    case "conjuro": return `<div class="mr-fila">${campo("Nivel (0 = truco)", `<input id="mr-e-nivel" type="number" min="0" max="9" value="1">`)}${campo("Escuela", inp("mr-e-esc", "Evocación"))}</div>`
      + `<div class="mr-fila">${campo("Tiempo", inp("mr-e-tiempo", "1 acción"))}${campo("Alcance", inp("mr-e-alc", "18 m"))}${campo("Duración", inp("mr-e-dur", "Instantáneo"))}</div>`
      + `<div class="mr-fila">${campo("Tirada (opcional)", inp("mr-e-tir", "2d6"))}${campo("Tipo de daño", inp("mr-e-dt", "fuego"))}${campo("Clases (separadas por coma)", inp("mr-e-cls", "Mago, Hechicero"))}</div>`
      + `<div class="mr-fila">${campo("Cómo funciona", sel("mr-e-ti", [["", "Solo efecto"], ["ataque", "Ataque de conjuro"], ["salv", "Salvación"], ["cura", "Curación"]]))}${campo("Salvación", sel("mr-e-salv", [["", "—"], ...abOpts]))}</div>`
      + `<div class="mr-fila"><label class="mr-check-l"><input type="checkbox" id="mr-e-mitad"> Mitad del daño si supera la salvación</label><label class="mr-check-l"><input type="checkbox" id="mr-e-conc"> Concentración</label></div>`
      + `<p class="mr-ayuda">Con el compendio activo, el conjuro aparece en la pestaña Conjuros de las clases que escribas y se lanza como los del SRD.</p>`;
    case "monstruo": return `<div class="mr-fila">${campo("Tipo", inp("mr-e-tipo", "Bestia mediana"))}${campo("VD", inp("mr-e-vd", "1/2"))}${campo("CA", `<input id="mr-e-ca" type="number" value="12">`)}${campo("PG", inp("mr-e-pg", "22 (4d8+4)"))}${campo("Velocidad", inp("mr-e-vel", "12 m"))}</div>`
      + `<div class="mr-fila">${Object.entries(AB).map(([k, n]) => campo(n.slice(0, 3), `<input id="mr-e-${k}" type="number" min="1" max="30" value="10">`)).join("")}</div>`
      + `<div class="mr-fila">${campo("Vulnerable a", inp("mr-e-vul", "fuego"))}${campo("Resistente a", inp("mr-e-resi", "frío, veneno"))}${campo("Inmune a", inp("mr-e-inm", "necrótico"))}${campo("Salvaciones", inp("mr-e-msalv", "DES +4, SAB +2"))}</div>`
      + campo("Rasgos (uno por línea: Nombre: descripción)", area("mr-e-r", "Olfato agudo: Ventaja en Percepción por olfato."))
      + campo("Acciones (una por línea: Nombre: +ataque, daño, tipo de daño, descripción)", area("mr-e-acc", "Mordisco: +4, 2d4+2, perforante"))
      + `<p class="mr-ayuda">Las resistencias e inmunidades se aplican solas cuando un jugador ataca a esta criatura en el mapa.</p>`;
    case "objeto": return `<div class="mr-fila">${campo("Tipo", inp("mr-e-tipo", "Objeto maravilloso, arma…"))}${campo("Peso (kg)", `<input id="mr-e-peso" type="number" min="0" step="0.1" value="0">`)}${campo("Daño (si es arma)", inp("mr-e-odano", "1d8"))}${campo("Tipo de daño", inp("mr-e-odt", "cortante"))}</div>`;
    default: return "";
  }
}

function vistaCrear() {
  borrador = borrador || leer(CLAVE_BORRADOR, null) || nuevoBorrador();
  const b = borrador, items = TIPOS.flatMap(([t, n]) => (b[CAMPO[t]] || []).map((x, i) => [t, n, x, i]));
  const nClases = Object.keys(b.clases).length;
  return `<p class="mr-ayuda">Arma tu compendio, guárdalo en tu colección y compártelo como archivo. Las clases completas se escriben en el JSON avanzado (ver FORMATO-PAQUETES.md).</p>
    <div class="mr-fila">${campo("Nombre del compendio", `<input data-mr-bib-b="nombre" value="${esc(b.nombre)}" placeholder="Bestiario del pantano">`)}${campo("Autor", `<input data-mr-bib-b="autor" value="${esc(b.autor)}">`)}</div>
    ${campo("Descripción", `<textarea data-mr-bib-b="descripcion" rows="2">${esc(b.descripcion)}</textarea>`)}
    <div class="mr-fila">${campo("Reglas", `<select data-mr-bib-b="edicion">${[["ambas", "2014 y 2024"], ["2024", "Solo 2024"], ["2014", "Solo 2014"]].map(([k, n]) => `<option value="${k}" ${b.edicion === k ? "selected" : ""}>${n}</option>`).join("")}</select>`)}${campo("Licencia", `<input data-mr-bib-b="licencia" value="${esc(b.licencia)}">`)}</div>
    <h3 class="mr-sub">Contenido <small>${items.length + nClases} elementos</small></h3>
    ${items.length || nClases ? `<ul class="mr-bib-items">${Object.values(b.clases).map((c) => `<li><span>Clase</span> ${esc(c.n)} <small>(editar en JSON)</small></li>`).join("")}${items.map(([t, n, x, i]) => `<li><span>${esc(n)}</span> ${esc(x.n)}${x.clase ? ` <small>(${esc(x.clase)})</small>` : ""}<button data-mr-bib-borrar-item="${t}:${i}" aria-label="Quitar ${esc(x.n)}">✕</button></li>`).join("")}</ul>` : `<p class="mr-vacio">Aún vacío.</p>`}
    <div class="mr-bib-nuevo"><h3 class="mr-sub">Añadir elemento</h3>
      <div class="mr-opciones mr-bib-tipos">${TIPOS.map(([t, n]) => `<button type="button" class="mr-op mini ${t === nuevoTipo ? "on" : ""}" data-mr-bib-tipo="${t}"><span class="mr-opn">${n}</span></button>`).join("")}</div>
      ${campo("Nombre", inp("mr-e-n"))}${campo("Descripción", area("mr-e-d", "", 3))}${camposTipo(nuevoTipo)}
      <div class="mr-fila"><button class="mr-pri" data-mr-bib-anadir-item>Añadir al compendio</button></div></div>
    <details class="mr-bib-json"><summary>JSON avanzado (clases y todo lo demás)</summary>
      <textarea id="mr-bib-json" rows="12">${esc(JSON.stringify(b, null, 2))}</textarea>
      <div class="mr-fila"><button data-mr-bib-aplicar-json>Aplicar cambios del JSON</button></div></details>
    <div class="mr-fila"><button class="mr-pri" data-mr-bib-guardar>Guardar en mi colección</button><button data-mr-bib-descargar>Descargar .json</button><button data-mr-bib-nuevo>Empezar otro</button></div>
    <p id="mr-bib-msg" class="mr-ayuda" aria-live="polite"></p>`;
}

function leerElemento() {
  const v = (id) => ($("#" + id)?.value ?? "").trim();
  const n = v("mr-e-n"), d = v("mr-e-d");
  if (!n) return { error: "Escribe un nombre." };
  switch (nuevoTipo) {
    case "especie": { const bon = {}; if (v("mr-e-b2")) bon[v("mr-e-b2")] = 2; if (v("mr-e-b1") && v("mr-e-b1") !== v("mr-e-b2")) bon[v("mr-e-b1")] = 1; return { n, d, m: v("mr-e-m"), bon, r: aRasgos(v("mr-e-r")) }; }
    case "trasfondo": return { n, d, ab: [v("mr-e-ab1"), v("mr-e-ab2"), v("mr-e-ab3")], sk: [v("mr-e-sk1"), v("mr-e-sk2")], dote: v("mr-e-dote") || "Rasgo de trasfondo", doteD: v("mr-e-doted"), eq: lineas(v("mr-e-eq")) };
    case "subclase": { const niv = {}; for (const l of lineas(v("mr-e-r"))) { const m = /^(\d+)\s*\|\s*(.+)$/.exec(l); const lv = m ? m[1] : "3"; const [r] = aRasgos(m ? m[2] : l); (niv[lv] = niv[lv] || []).push(r); } return { n, d, clase: v("mr-e-clase"), niveles: niv }; }
    case "dote": return { n, d, tipo: v("mr-e-tipo"), req: v("mr-e-req") };
    case "conjuro": return { n, d, nivel: +v("mr-e-nivel") || 0, escuela: v("mr-e-esc"), tiempo: v("mr-e-tiempo"), alcance: v("mr-e-alc"), duracion: v("mr-e-dur"), tirada: v("mr-e-tir"), salv: v("mr-e-salv"), clases: v("mr-e-cls").split(",").map((x) => x.trim()).filter(Boolean),
      ti: v("mr-e-ti") || (v("mr-e-salv") ? "salv" : ""), dt: v("mr-e-dt"), mitad: !!$("#mr-e-mitad")?.checked, conc: !!$("#mr-e-conc")?.checked };
    case "monstruo": return { n, d, tipo: v("mr-e-tipo"), vd: v("mr-e-vd"), ca: +v("mr-e-ca") || 10, pg: v("mr-e-pg"), vel: v("mr-e-vel"), ab: Object.fromEntries(Object.keys(AB).map((k) => [k, +v("mr-e-" + k) || 10])), rasgos: aRasgos(v("mr-e-r")),
      vul: v("mr-e-vul"), resi: v("mr-e-resi"), inm: v("mr-e-inm"), salv: v("mr-e-msalv"),
      acciones: lineas(v("mr-e-acc")).map((l) => { const i = l.indexOf(":"), nom = i > 0 ? l.slice(0, i).trim() : l, resto = i > 0 ? l.slice(i + 1).split(",").map((x) => x.trim()) : []; const at = /^[+-]?\d+$/.test(resto[0] || "") ? +resto.shift() : null; const dn = /^\d*d\d+([+-]\d+)?$/i.test(resto[0] || "") ? resto.shift() : ""; const tp = dn && TIPOS_DANO_HB.includes((resto[0] || "").toLowerCase()) ? resto.shift().toLowerCase() : ""; return { n: nom, ataque: at, dano: dn, tipo: tp, d: resto.join(", ") }; }) };
    case "objeto": return { n, d, tipo: v("mr-e-tipo"), peso: +v("mr-e-peso") || 0, dano: v("mr-e-odano"), dt: v("mr-e-odt") };
  }
}

// --- Compendio: dotes, conjuros, bestiario y objetos de los compendios activos ---
function vistaCompendio() {
  const ps = activos(), f = filtro.toLowerCase();
  const pasa = (x) => !f || JSON.stringify(x).toLowerCase().includes(f);
  const bloque = (tit, items, fn) => (items.length ? `<h3 class="mr-sub">${tit} <small>${items.length}</small></h3>${items.map(fn).join("")}` : "");
  const de = (k) => ps.flatMap((p) => p[k].map((x) => ({ ...x, paquete: p.nombre }))).filter(pasa);
  const sg = (n) => (n < 0 ? "−" : "+") + Math.abs(n), md = (s) => Math.floor((s - 10) / 2);
  const html = bloque("Conjuros", de("conjuros").sort((a, b) => a.nivel - b.nivel || a.n.localeCompare(b.n)), (c) => `<details class="mr-bib-ent"><summary><b>${esc(c.n)}</b> <small>${c.nivel ? "Nivel " + c.nivel : "Truco"}${c.escuela ? " · " + esc(c.escuela) : ""}</small></summary>
        <p class="mr-bib-autor">${[c.tiempo, c.alcance, c.duracion].filter(Boolean).map(esc).join(" · ")}${c.clases.length ? " · " + c.clases.map(esc).join(", ") : ""}</p><p>${esc(c.d)}</p>
        ${c.tirada ? `<button data-mr-bib-tirar="${esc(c.tirada)}" data-et="${esc(c.n)}">🎲 ${esc(c.tirada)}${c.salv ? ` (salvación de ${AB[c.salv]})` : ""}</button>` : ""}<p class="mr-bib-autor">${esc(c.paquete)}</p></details>`)
    + bloque("Bestiario", de("monstruos"), (m) => `<details class="mr-bib-ent"><summary><b>${esc(m.n)}</b> <small>${esc(m.tipo)}${m.vd ? " · VD " + esc(m.vd) : ""}</small></summary>
        <p><b>CA</b> ${m.ca} · <b>PG</b> ${esc(m.pg)}${m.vel ? ` · <b>Vel.</b> ${esc(m.vel)}` : ""}</p>
        <div class="mr-bib-abs">${Object.entries(AB).map(([k, n]) => `<button data-mr-bib-tirar="1d20${m.ab[k] - 10 >= 0 ? "+" : ""}${md(m.ab[k])}" data-et="${esc(m.n)}: ${n}"><b>${n.slice(0, 3)}</b> ${m.ab[k]} (${sg(md(m.ab[k]))})</button>`).join("")}</div>
        ${m.d ? `<p>${esc(m.d)}</p>` : ""}${m.rasgos.map(([n, d]) => `<p><b>${esc(n)}.</b> ${esc(d)}</p>`).join("")}
        ${m.acciones.length ? `<p><b>Acciones</b></p>${m.acciones.map((a) => `<p><b>${esc(a.n)}.</b> ${a.ataque != null ? `<button data-mr-bib-tirar="1d20${a.ataque >= 0 ? "+" : ""}${a.ataque}" data-et="${esc(m.n)}: ${esc(a.n)}">🎲 ${sg(a.ataque)}</button>` : ""}${a.dano ? ` <button data-mr-bib-tirar="${esc(a.dano)}" data-et="${esc(m.n)}: daño de ${esc(a.n)}">💥 ${esc(a.dano)}</button>` : ""} ${esc(a.d)}</p>`).join("")}` : ""}
        <p class="mr-bib-autor">${esc(m.paquete)}</p></details>`)
    + bloque("Dotes", de("dotes"), (x) => `<details class="mr-bib-ent"><summary><b>${esc(x.n)}</b> <small>${esc(x.tipo)}${x.req ? " · " + esc(x.req) : ""}</small></summary><p>${esc(x.d)}</p><p class="mr-bib-autor">${esc(x.paquete)}</p></details>`)
    + bloque("Objetos", de("objetos"), (x) => `<details class="mr-bib-ent"><summary><b>${esc(x.n)}</b> <small>${esc(x.tipo)}</small></summary><p>${esc(x.d)}</p>${x.dano ? `<p><b>Daño</b> ${esc(x.dano)} ${esc(x.dt || "")}</p>` : ""}<div class="mr-fila"><button data-mr-bib-inv="${esc(x.n)}" data-dano="${esc(x.dano || "")}" data-dt="${esc(x.dt || "")}">🎒 A mi inventario</button></div><p class="mr-bib-autor">${esc(x.paquete)}</p></details>`);
  return `<label class="mr-campo"><span>Buscar</span><input id="mr-bib-filtro" value="${esc(filtro)}" placeholder="Nombre, tipo, escuela…"></label>
    ${html || `<p class="mr-vacio">${ps.length ? "Nada coincide con la búsqueda." : "Activa un compendio con dotes, conjuros, monstruos u objetos para verlos aquí."}</p>`}`;
}

function dibujar() {
  const c = $("#mr-bib-capa");
  if (!c || c.hidden) return;
  const VISTAS = [["coleccion", "Mi colección"], ["anadir", "Añadir"], ["crear", "Crear"], ["compendio", "Compendio"]];
  const cuerpo = { coleccion: vistaColeccion, anadir: vistaAnadir, crear: vistaCrear, compendio: vistaCompendio }[vista]();
  c.innerHTML = `<div class="mr-capa-caja mr-bib"><button data-mr-bib-cerrar aria-label="Cerrar">✕</button><h3>📚 Biblioteca</h3>
    <div class="mr-tabs" role="tablist">${VISTAS.map(([k, n]) => `<button role="tab" aria-selected="${k === vista}" data-mr-bib-vista="${k}">${n}</button>`).join("")}</div>
    <div class="mr-bib-cuerpo">${cuerpo}</div></div>`;
}

export function abrirBiblioteca(v) {
  let c = $("#mr-bib-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-bib-capa"; document.body.append(c); }
  if (v) vista = v;
  c.hidden = false; $("#mr-menu")?.setAttribute("hidden", "");
  dibujar();
}

function compartir(p) {
  const t = JSON.stringify(p, null, 2);
  descargar(p);
  navigator.clipboard?.writeText(t).catch(() => {});
}
function descargar(p) {
  const { activo, ...limpio } = p;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(limpio, null, 2)], { type: "application/json" }));
  a.download = (slug(p.nombre) || "compendio") + ".json";
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

async function traer(url) {
  const r = await fetch(url, { cache: "no-store" });
  if (!r.ok) throw new Error(`El enlace respondió ${r.status}.`);
  return r.text();
}

export function iniciarBiblioteca({ tirar, avisar, recargar }) {
  const aviso = (m) => (avisar ? avisar(m) : console.log(m));
  const msg = (m) => { const e = $("#mr-bib-msg"); if (e) e.textContent = m; };
  const guardarBorrador = () => escribir(CLAVE_BORRADOR, borrador);
  const instalar = (p) => {
    const l = paquetes(), i = l.findIndex((x) => x.id === p.id), traeClases = Object.keys(p.clases).length;
    const nuevo = { ...p, activo: true };
    if (i >= 0) l[i] = nuevo; else l.push(nuevo);
    const ok = guardarPaquetes(l);
    aviso(ok ? `«${p.nombre}» está en tu colección.` : "Tu navegador no deja guardar: el compendio dura hasta cerrar la extensión.");
    if (traeClases) setTimeout(() => recargar?.(), 600); // la hoja lee las clases al arrancar
  };

  document.addEventListener("click", async (ev) => {
    if (ev.target.closest("[data-mr-biblioteca]")) { ev.preventDefault(); return abrirBiblioteca(); }
    const c = $("#mr-bib-capa");
    if (!c || c.hidden || !c.contains(ev.target)) return;
    if (ev.target === c || ev.target.closest("[data-mr-bib-cerrar]")) { c.hidden = true; return; }
    const el = ev.target.closest("button"); if (!el) return;
    const d = el.dataset;
    if (d.mrBibVista) { vista = d.mrBibVista; return dibujar(); }
    if (d.mrBibTirar) return tirar?.(d.mrBibTirar, d.et || "Tirada");
    if (d.mrBibInv) { // objeto propio → inventario (y a Armas si tiene daño)
      const x = window.__extra; if (!x?.agregarObjeto) return;
      x.agregarObjeto(d.mrBibInv, 1);
      if (d.dano) { const as = x.datos("armas") || []; if (!as.some((a) => a.nombre === d.mrBibInv)) { as.push({ nombre: d.mrBibInv, ataque: "", dano: d.dano, tipo: d.dt || "", props: "Objeto propio: escribe su bonificador de ataque" }); x.ponerDatos("armas", as); } }
      el.textContent = "✔ En tu inventario"; return;
    }
    // Colección
    if (d.mrBibQuitar) {
      if (!d.armado) { d.armado = 1; el.textContent = "¿Quitar? Pulsa otra vez"; return; }
      const p = paquetes().find((x) => x.id === d.mrBibQuitar);
      guardarPaquetes(paquetes().filter((x) => x.id !== d.mrBibQuitar));
      aviso("Compendio quitado de tu colección."); if (p && Object.keys(p.clases).length) setTimeout(() => recargar?.(), 600);
      return dibujar();
    }
    if (d.mrBibCompartir) { const p = paquetes().find((x) => x.id === d.mrBibCompartir); if (p) { compartir(p); aviso("Descargado el .json (y copiado su texto). Compártelo en Discord o súbelo a GitHub para tener un enlace."); } return; }
    if (d.mrBibEditar) { const p = paquetes().find((x) => x.id === d.mrBibEditar); if (p) { const { activo, ...b } = p; borrador = b; guardarBorrador(); vista = "crear"; dibujar(); } return; }
    // Añadir
    if (d.mrBibUrl !== undefined || d.mrBibEjemplo !== undefined) {
      const url = d.mrBibEjemplo !== undefined ? new URL("./ejemplos/compendio-ejemplo.json", import.meta.url).href : $("#mr-bib-url").value.trim();
      if (!/^https:\/\//.test(url) && d.mrBibEjemplo === undefined) { previa = { errores: ["El enlace debe empezar por https://"] }; return dibujar(); }
      el.disabled = true; el.textContent = "Buscando…";
      try { previa = validar(await traer(url)); }
      catch (e) { previa = { errores: [`No se pudo leer el enlace (${e.message}). Si es de Discord o Drive, descárgalo y súbelo como archivo.`] }; }
      return dibujar();
    }
    if (d.mrBibLeer !== undefined) { previa = validar($("#mr-bib-texto").value); return dibujar(); }
    if (d.mrBibAnadir !== undefined && previa?.paquete) { instalar(previa.paquete); previa = null; vista = "coleccion"; return dibujar(); }
    // Crear
    if (d.mrBibTipo) { nuevoTipo = d.mrBibTipo; return dibujar(); }
    if (d.mrBibAnadirItem !== undefined) {
      const x = leerElemento();
      if (x.error) return msg(x.error);
      borrador[CAMPO[nuevoTipo]].push(x); guardarBorrador(); dibujar(); msg(`Añadido: ${x.n}.`); return;
    }
    if (d.mrBibBorrarItem) { const [t, i] = d.mrBibBorrarItem.split(":"); borrador[CAMPO[t]].splice(+i, 1); guardarBorrador(); return dibujar(); }
    if (d.mrBibAplicarJson !== undefined) {
      try { borrador = { ...nuevoBorrador(), ...JSON.parse($("#mr-bib-json").value) }; guardarBorrador(); dibujar(); msg("JSON aplicado."); }
      catch (e) { msg("El JSON tiene un error: " + e.message); }
      return;
    }
    if (d.mrBibGuardar !== undefined || d.mrBibDescargar !== undefined) {
      const r = validar(borrador);
      if (r.errores.length) return msg(r.errores.join(" "));
      borrador.id = r.paquete.id; guardarBorrador();
      if (d.mrBibDescargar !== undefined) { descargar(r.paquete); return msg("Descargado."); }
      instalar(r.paquete); return msg("Guardado en tu colección." + (r.avisos.length ? " " + r.avisos.join(" ") : ""));
    }
    if (d.mrBibNuevo !== undefined) {
      if (!d.armado) { d.armado = 1; el.textContent = "¿Descartar el borrador? Pulsa otra vez"; return; }
      borrador = nuevoBorrador(); guardarBorrador(); return dibujar();
    }
  });

  document.addEventListener("change", async (ev) => {
    const el = ev.target;
    if (el.matches?.("[data-mr-bib-activo]")) {
      const l = paquetes(), p = l.find((x) => x.id === el.dataset.mrBibActivo);
      if (p) { p.activo = el.checked; guardarPaquetes(l); if (Object.keys(p.clases).length) setTimeout(() => recargar?.(), 400); }
      return dibujar();
    }
    if (el.id === "mr-bib-archivo" && el.files?.[0]) { previa = validar(await el.files[0].text()); return dibujar(); }
    if (el.dataset?.mrBibB && borrador) { borrador[el.dataset.mrBibB] = el.value; guardarBorrador(); }
  });
  document.addEventListener("input", (ev) => {
    if (ev.target.id === "mr-bib-filtro") {
      filtro = ev.target.value; const pos = ev.target.selectionStart; dibujar();
      const n = $("#mr-bib-filtro"); n.focus(); n.setSelectionRange(pos, pos);
    } else if (ev.target.dataset?.mrBibB && borrador) { borrador[ev.target.dataset.mrBibB] = ev.target.value; guardarBorrador(); }
  });

  // Enlace directo: hojas.html?paquete=https://… abre la biblioteca con ese compendio listo para añadir.
  const url = new URLSearchParams(location.search).get("paquete");
  if (url && /^https:\/\//.test(url)) traer(url).then((t) => { previa = validar(t); abrirBiblioteca("anadir"); })
    .catch((e) => { previa = { errores: ["No se pudo leer el enlace: " + e.message] }; abrirBiblioteca("anadir"); });
}
