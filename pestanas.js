// Capa de presentación para las hojas por sistema dentro de Owlbear:
// - menú retráctil para elegir sistema (sustituye la cabecera y el catálogo del prototipo),
// - pestañas: solo se ve la sección activa (principal, habilidades, magia, acciones…),
// - páginas propias de la extensión: Rasgos (al estilo Nivel20) y Trasfondo.
// No toca el código del prototipo: reordena lo que él dibuja cada vez que redibuja.

const $ = (q, el = document) => el.querySelector(q);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
import { agruparMenu, icono } from "./menu.js?v=0.48.0";
import { textoOriginal } from "./idioma.js?v=0.48.0";
import { pantallaConjuros, lanzar, descansoLargoConjuros, prepAbierta } from "./conjuros.js?v=0.48.0";
import { pantallaNotas, iniciarNotas } from "./notas.js?v=0.48.0";
import { novatoActivo } from "./novato.js?v=0.48.0";
import { ataqueCompleto } from "./combate.js?v=0.48.0";
import { pantallaCompaneros } from "./companeros.js?v=0.48.0";
import { botonesConsumible, gastarMunicion, beber } from "./consumibles.js?v=0.48.0";
import { caDe, armaDe, armaduraDe, ataqueSRD, ARMAS, ARMADURAS, pesoSRD } from "./equipo.js?v=0.48.0";
import { registroHtml, ultimaTiradaHtml, alCambiarRegistro, vaciarRegistro, creditosHtml } from "./registro.js?v=0.48.0";
const VERSION = new URL(import.meta.url).searchParams.get("v") || "dev";
const uid = () => Math.random().toString(36).slice(2, 9);

// Qué bloques tiene cada hoja y cómo se agrupan. El título de un bloque es su primer h2/h3.
// Bloques sin grupo y con título forman su propia pestaña; "siempre" se ve en todas.
const CONF = {
  d20: { sec: "#d20", bloques: ".dg > .abs, .dg > .col > *",
    grupos: [["Principal", ["", "Puntos de golpe", "Recursos de clase", "En el mapa", "Tiradas de salvación"]], ["Habilidades", ["Habilidades"]], ["Acciones", ["Conjuros y acciones", "Acciones y rasgos", "Acciones en combate"]]],
    siempre: [], ocultar: ["Registro de tiradas"] },
  pf: { sec: "#pf", bloques: ".pg > .col > *",
    grupos: [["Principal", ["Modificadores de atributo", "Puntos de golpe", "Salvaciones"]], ["Habilidades", ["Habilidades"]], ["Acciones", ["Acciones"]]],
    siempre: ["Resultados"] },
  got: { sec: "#got", bloques: ".gg > div > section, .gg > aside",
    grupos: [["Atributos", ["Atributos"]], ["Habilidades", ["Habilidades"]], ["Estado", [""]]],
    siempre: ["Reserva de dados"] },
  apoc: { sec: "#apoc", bloques: ".zg > .zm, .zg > .zside > *",
    grupos: [["Movimientos", ["Movimientos"]], ["Estado", ["Daño", "Experiencia", "Adelante"]]],
    siempre: [""] },
};
const EXTRAS = ["Conjuros", "Armas", "Rasgos", "Inventario", "Compañeros", "Trasfondo", "Notas", "Registro"];

const sistema = () => document.body.dataset.sys;
const confDe = (s) => CONF[s === "vamp" || s === "lobo" ? "got" : s];
const tituloDe = (el) => textoOriginal(el.querySelector("h2, h3") || el.querySelector(".hpt")).trim(); // en español también con la pantalla en inglés

// ---------- Datos propios (rasgos, trasfondo, inventario), guardados con el resto ----------
// Organización inspirada en Nivel20: los rasgos se agrupan por de dónde vienen
// (especie, clase y nivel, subclase, dotes…), se leen como texto y se editan con «Editar».
const KEY = "mr-extra";
let datos = null;
function D() {
  if (!datos) { try { datos = JSON.parse(window.__almacen.getItem(KEY)) || {}; } catch { datos = {}; } }
  const d = (datos[sistema()] ||= {});
  d.trasfondo ||= {};
  d.inventario ||= { equipo: [], otras: "" };
  d.armas ||= [];
  if (!d.grupos) {
    // Migración desde la 0.4 (lista plana con «origen»).
    d.grupos = [];
    for (const r of d.rasgos || []) {
      let g = d.grupos.find((x) => x.nombre === r.origen);
      if (!g) d.grupos.push((g = { id: uid(), nombre: r.origen || "Otros", tipo: r.origen || "Otro", desc: "", rasgos: [] }));
      g.rasgos.push({ id: r.id || uid(), nombre: r.nombre, sub: "", desc: r.desc, usos: r.usos, gastados: r.gastados, recarga: r.recarga });
    }
    delete d.rasgos;
  }
  return d;
}
const guardar = () => window.__almacen.setItem(KEY, JSON.stringify(datos));
// CA con el equipo del inventario (la pide la hoja al dibujarse). null = usa la CA de la clase.
window.__caEquipo = (Dh) => { try { D(); return caDe(Dh, datos.d20?.inventario, Array.isArray(Dh.mcNiv) && Dh.mcNiv.length ? Dh.mcNiv : [Dh.clase]); } catch { return null; } };
const refrescarHoja = () => { const H = window.__hojas; if (H && sistema() === "d20") H.setD(H.getD()); };

// API para el creador de personaje y la subida de nivel.
window.__extra = {
  reemplazar(sis, nuevo) {
    D(); datos[sis] = { trasfondo: {}, inventario: { equipo: [], otras: "" }, armas: [], grupos: [], ...nuevo };
    guardar(); $(".mr-extra")?.remove(); aplicar(); refrescarHoja(); // la CA depende del inventario
  },
  agregarRasgosClase(sis, clase, nivel, rasgos) {
    D(); const d = (datos[sis] ||= {}); d.grupos ||= [];
    let g = d.grupos.find((x) => x.tipo === "Clase" && x.nombre === clase);
    if (!g) d.grupos.push((g = { id: uid(), nombre: clase, tipo: "Clase", desc: "", rasgos: [] }));
    g.nivel = String(nivel); g.rasgos.push(...rasgos);
    guardar(); $(".mr-extra")?.remove(); aplicar();
  },
  // Deshace agregarRasgosClase: quita los rasgos de ese nivel (por id si se conocen; si no, los
  // marcados "Nivel N") y, si la clase se va del todo (multiclase), su grupo entero.
  // Botín y compañeros (botin.js, companeros.js): leer y cambiar el inventario y las monedas.
  inventario() { return JSON.parse(JSON.stringify(D().inventario)); },
  ponerCantidad(i, n) { const o = D().inventario.equipo[i]; if (!o) return; o.cant = Math.max(0, n); guardar(); redibujarExtra(); },
  quitarObjeto(i) { D().inventario.equipo.splice(i, 1); guardar(); redibujarExtra(); },
  agregarObjeto(nombre, cant = 1) { D().inventario.equipo.push({ id: uid(), nombre: String(nombre).slice(0, 80), cant: Math.max(1, +cant || 1), nota: "", equipado: false }); guardar(); redibujarExtra(); },
  sumarMonedas(m) { const inv = D().inventario; inv.monedas ||= {}; for (const [k, v] of Object.entries(m)) inv.monedas[k] = Math.max(0, (+inv.monedas[k] || 0) + (+v || 0)); guardar(); redibujarExtra(); },
  datos(clave) { return JSON.parse(JSON.stringify(D()[clave] ?? null)); },
  ponerDatos(clave, v) { D()[clave] = v; guardar(); redibujarExtra(); },
  // Descansos (los llama recursos.js): rasgos con usos y poderes de especie.
  descanso(tipo) {
    const x = D(), cubre = tipo === "Descanso largo" ? ["Descanso corto", "Descanso largo", "Escena", "Día"] : ["Descanso corto", "Escena"];
    x.grupos.forEach((g) => g.rasgos.forEach((r) => { if (cubre.includes(r.recarga)) r.gastados = 0; }));
    if (tipo === "Descanso largo") { x.usosEsp = {}; x.prepAbierto = true; }
    guardar(); redibujarExtra();
  },
  quitarRasgosClase(sis, clase, nivel, ids, quitarGrupo) {
    D(); const d = datos[sis]; if (!d || !d.grupos) return;
    const g = d.grupos.find((x) => x.tipo === "Clase" && x.nombre === clase);
    if (!g) return;
    if (quitarGrupo) d.grupos = d.grupos.filter((x) => x !== g);
    else {
      g.rasgos = ids ? g.rasgos.filter((r) => !ids.includes(r.id)) : g.rasgos.filter((r) => r.sub !== `Nivel ${nivel}`);
      g.nivel = String(nivel - 1);
    }
    guardar(); $(".mr-extra")?.remove(); aplicar();
  },
};
const editando = {}; // página -> true cuando está en modo edición

const CAMPOS_TRASFONDO = [
  ["apariencia", "Apariencia", "Edad, altura, rasgos, ropa, marcas.", 3],
  ["historia", "Historia", "¿De dónde viene tu personaje? ¿Qué le pasó antes de la aventura?", 8],
  ["trasfondo", "Trasfondo", "Oficio o vida anterior (soldado, acólito, criminal…) y lo que te dejó.", 4],
  ["personalidad", "Rasgos de personalidad", "Cómo se comporta, manías, forma de hablar.", 3],
  ["ideales", "Ideales", "Qué busca, en qué cree.", 3],
  ["vinculos", "Vínculos", "Personas, lugares u objetos que le importan.", 3],
  ["defectos", "Defectos", "Lo que puede meterle en problemas.", 3],
  ["alineamiento", "Alineamiento", "", 1],
  ["edad", "Edad", "", 1],
  ["idiomas", "Idiomas", "", 1],
  ["competencias", "Competencias e idiomas", "Armaduras, armas, herramientas, idiomas.", 3],
  ["aliados", "Aliados, enemigos y organizaciones", "", 3],
  ["notas", "Notas", "", 3],
];
const TIPOS_GRUPO = ["Especie / linaje", "Clase", "Subclase / arquetipo", "Trasfondo", "Dotes / dones", "Objetos", "Otro"];
const RECARGAS = ["—", "Descanso corto", "Descanso largo", "Escena", "Sesión", "Día"];
const parrafos = (t) => esc(t).split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g, "<br>")}</p>`).join("");
const cabecera = (titulo, pag) => `<div class="mr-cab"><h2>${titulo}</h2><button class="mr-editar ${editando[pag] ? "on" : ""}" data-mr-editar="${pag}">${editando[pag] ? "Listo" : "Editar"}</button></div>`;

function pantallaTrasfondo() {
  const t = D().trasfondo;
  if (editando.Trasfondo)
    return `<div class="mr-pag">${cabecera("Trasfondo", "Trasfondo")}${CAMPOS_TRASFONDO.map(([k, n, ph, filas]) =>
      `<label class="mr-campo"><span>${n}</span><textarea rows="${filas}" data-mr-tf="${k}" placeholder="${esc(ph)}">${esc(t[k])}</textarea></label>`).join("")}</div>`;
  const llenos = CAMPOS_TRASFONDO.filter(([k]) => (t[k] || "").trim());
  return `<div class="mr-pag mr-leer">${cabecera("Trasfondo", "Trasfondo")}${llenos.length
    ? llenos.map(([k, n]) => k === "historia" || k === "trasfondo"
      ? `<h3 class="mr-sub">${n}</h3>${parrafos(t[k])}`
      : `<p><b>${n}.</b> ${esc(t[k]).replace(/\n/g, "<br>")}</p>`).join("")
    : `<p class="mr-vacio">Todavía no hay trasfondo. Pulsa «Editar» para escribir la historia de tu personaje.</p>`}</div>`;
}

// ---------- Cuándo se usa cada rasgo (ayuda visual para el turno) ----------
const TIEMPOS = ["Automático", "Acción", "Acción adicional", "Reacción", "Especial", "Pasivo"];
const TIEMPO_CORTO = { "Acción": "A", "Acción adicional": "AA", "Reacción": "R", "Especial": "★" };
function tiempoDe(r) {
  if (r.tiempo && r.tiempo !== "Automático") return r.tiempo;
  const t = `${r.nombre || ""}. ${r.desc || ""}`.toLowerCase();
  if (/acción adicional/.test(t)) return "Acción adicional";
  if (/reacción/.test(t)) return "Reacción";
  if (/acción extra|sin gastar (tu )?acción|vuelves a tirar|volver a tirar|repite|cuando (sacas|fallas|aciertas|tiras)|al acertar|si sacas/.test(t)) return "Especial";
  if (/(^|[\s.(])acción( mágica)?[:)]|como acción|usas tu acción|gastas tu acción|una acción\b/.test(t)) return "Acción";
  return "Pasivo";
}
// Usos: el número fijo del rasgo o, si la descripción lo dice, el modificador de una característica.
const AB_DE = { fuerza: "fue", destreza: "des", constitución: "con", inteligencia: "int", sabiduría: "sab", carisma: "car" };
function usosDe(r) {
  const m = /usos\s*=\s*(?:1\s*\+\s*)?(?:mod\.|modificador) de (fuerza|destreza|constitución|inteligencia|sabiduría|carisma)/i.exec(r.desc || "");
  if (!m) return +r.usos || 0;
  const ab = (window.__hojas?.getD?.().ab || {})[AB_DE[m[1].toLowerCase()]] || 10;
  return Math.max(1, Math.floor((ab - 10) / 2) + (/1\s*\+/.test(m[0]) ? 1 : 0));
}
function panelTurno(gs) {
  const usables = [];
  gs.forEach((g, gi) => g.rasgos.forEach((r, ri) => { const t = tiempoDe(r); if (t !== "Pasivo") usables.push({ r, gi, ri, t }); }));
  if (!usables.length) return "";
  const fila = (t) => {
    const xs = usables.filter((u) => u.t === t);
    if (!xs.length) return "";
    return `<div class="mr-turno-fila"><span class="mr-tiempo t-${TIEMPO_CORTO[t] === "★" ? "E" : TIEMPO_CORTO[t]}">${t}</span><div>${xs.map(({ r, gi, ri }) => {
      const u = usosDe(r), quedan = Math.max(0, u - (+r.gastados || 0));
      return `<button type="button" class="mr-chip ${u && !quedan ? "agotado" : ""}" data-mr-ir="mr-r-${gi}-${ri}">${esc(r.nombre || "Rasgo")}${u ? ` <small>${quedan}/${u}</small>` : ""}</button>`;
    }).join("")}</div></div>`;
  };
  return `<div class="mr-turno"><h3>En tu turno y fuera de él</h3>${["Acción", "Acción adicional", "Reacción", "Especial"].map(fila).join("")}
    <p class="mr-turno-ley">A = acción · AA = acción adicional · R = reacción (fuera de tu turno, una por ronda) · ★ = especial (al tirar, al acertar o sin gastar acción)</p></div>`;
}

function usosHtml(gi, ri, r) {
  const usos = usosDe(r), gast = Math.min(usos, +r.gastados || 0);
  if (!usos) return "";
  return `<span class="mr-usos" title="Usos${r.recarga && r.recarga !== "—" ? " · se recupera: " + esc(r.recarga) : ""}">${Array.from({ length: usos }, (_, k) =>
    `<button class="${k < gast ? "on" : ""}" data-mr-uso="${gi}:${ri}" data-n="${k + 1}" aria-label="Uso ${k + 1} de ${esc(r.nombre)}"></button>`).join("")}</span>`;
}

function pantallaRasgos() {
  const gs = D().grupos, ed = editando.Rasgos;
  const lectura = (g, gi) => `<div class="mr-grupo">
      <h3 class="mr-gtit">${esc(g.nombre || "Sin nombre")}${g.nivel ? ` <small>Nivel ${esc(g.nivel)}</small>` : ""}</h3>
      ${g.desc ? `<div class="mr-gdesc">${parrafos(g.desc)}</div>` : ""}
      ${g.rasgos.map((r, ri) => { const t = tiempoDe(r); return `<div class="mr-r" id="mr-r-${gi}-${ri}"><div class="mr-rtit"><b>${t !== "Pasivo" ? `<span class="mr-tiempo t-${TIEMPO_CORTO[t] === "★" ? "E" : TIEMPO_CORTO[t]}" title="${t}">${TIEMPO_CORTO[t]}</span> ` : ""}${esc(r.nombre || "Rasgo")}</b>${usosHtml(gi, ri, r)}</div>
        ${r.sub || t !== "Pasivo" ? `<div class="mr-rsub">${[t !== "Pasivo" ? t : "", r.sub].filter(Boolean).map(esc).join(" · ")}</div>` : ""}${r.desc ? parrafos(r.desc) : ""}</div>`; }).join("")}
    </div>`;
  const edicion = (g, gi) => `<div class="mr-grupo mr-ed">
      <div class="mr-fila">
        <label class="mr-campo"><span>Grupo</span><input data-mr-g="${gi}" data-k="nombre" value="${esc(g.nombre)}" placeholder="Ej.: Hombre lagarto, Guerrero, Maestro de batalla"></label>
        <label class="mr-campo mr-corto"><span>Nivel</span><input data-mr-g="${gi}" data-k="nivel" value="${esc(g.nivel)}"></label>
        <label class="mr-campo"><span>Tipo</span><select data-mr-g="${gi}" data-k="tipo">${TIPOS_GRUPO.map((o) => `<option ${o === g.tipo ? "selected" : ""}>${o}</option>`).join("")}</select></label>
      </div>
      <label class="mr-campo"><span>Descripción del grupo</span><textarea rows="2" data-mr-g="${gi}" data-k="desc">${esc(g.desc)}</textarea></label>
      ${g.rasgos.map((r, ri) => `<div class="mr-red">
        <div class="mr-fila">
          <label class="mr-campo"><span>Rasgo</span><input data-mr-r="${gi}:${ri}" data-k="nombre" value="${esc(r.nombre)}"></label>
          <label class="mr-campo"><span>Subtítulo</span><input data-mr-r="${gi}:${ri}" data-k="sub" value="${esc(r.sub)}" placeholder="Ej.: Maniobra, Estilo de combate"></label>
        </div>
        <label class="mr-campo"><span>Descripción</span><textarea rows="3" data-mr-r="${gi}:${ri}" data-k="desc">${esc(r.desc)}</textarea></label>
        <div class="mr-fila">
          <label class="mr-campo mr-corto"><span>Usos</span><input type="number" min="0" max="12" data-mr-r="${gi}:${ri}" data-k="usos" value="${+r.usos || 0}"></label>
          <label class="mr-campo"><span>Cuándo se usa</span><select data-mr-r="${gi}:${ri}" data-k="tiempo">${TIEMPOS.map((o) => `<option ${o === (r.tiempo || "Automático") ? "selected" : ""}>${o}</option>`).join("")}</select></label>
          <label class="mr-campo"><span>Se recupera</span><select data-mr-r="${gi}:${ri}" data-k="recarga">${RECARGAS.map((o) => `<option ${o === (r.recarga || "—") ? "selected" : ""}>${o}</option>`).join("")}</select></label>
          <button class="mr-quitar" data-mr-quitar-r="${gi}:${ri}">Quitar rasgo</button>
        </div></div>`).join("")}
      <div class="mr-fila"><button data-mr-nuevo-r="${gi}">+ Rasgo</button><button class="mr-quitar" data-mr-quitar-g="${gi}">Quitar grupo</button></div>
    </div>`;
  const hayUsos = gs.some((g) => g.rasgos.some((r) => +r.usos));
  return `<div class="mr-pag ${ed ? "" : "mr-leer"}">${cabecera("Rasgos", "Rasgos")}
    ${!ed && gs.length ? panelTurno(gs) : ""}
    ${gs.length ? gs.map(ed ? edicion : lectura).join("") : `<p class="mr-vacio">Aún no hay rasgos. Pulsa «Editar» y crea un grupo por cada origen: tu especie, tu clase, tu subclase, tus dotes.</p>`}
    ${ed ? `<button class="mr-pri" data-mr-nuevo-g>+ Grupo de rasgos</button>` : hayUsos ? `<div class="mr-fila mr-desc"><button type="button" data-mr-dcorto>Descanso corto</button><button type="button" data-mr-dlargo>Descanso largo</button></div>` : ""}
  </div>`;
}

// Monedas del SRD: cobre, plata, electro, oro y platino. 50 monedas pesan 0,5 kg.
const MONEDAS = [["pc", "Cobre"], ["pp", "Plata"], ["pe", "Electro"], ["po", "Oro"], ["ppt", "Platino"]];
const pesoDe = (o) => (o.peso !== undefined && o.peso !== "" ? +o.peso || 0 : pesoSRD(o.nombre) ?? 0) * (+o.cant || 1);
const kg = (n) => (Math.round(n * 10) / 10).toLocaleString("es");
function bloqueMonedas(inv) {
  const m = inv.monedas || {};
  return `<h3 class="mr-sub">Monedas</h3><div class="mr-monedas">${MONEDAS.map(([k, n]) =>
    `<label><span>${n}</span><input type="number" min="0" data-mr-moneda="${k}" value="${+m[k] || 0}" aria-label="${n}"><small>${k}</small></label>`).join("")}</div>`;
}
function bloquePeso(inv) {
  const on = !!inv.conPeso;
  let txt = "";
  if (on) {
    const m = inv.monedas || {}, monedas = MONEDAS.reduce((t, [k]) => t + (+m[k] || 0), 0) / 100;
    const total = inv.equipo.reduce((t, o) => t + pesoDe(o), 0) + monedas;
    const fue = window.__hojas?.getD?.().ab?.fue || 10, cap = fue * 7.5;
    txt = `<p class="mr-peso ${total > cap ? "exceso" : ""}">Carga: <b>${kg(total)} kg</b> de ${kg(cap)} kg (Fuerza ${fue} × 7,5)${total > cap ? " · ¡sobrecargado! tu velocidad baja" : ""}${monedas ? ` · monedas ${kg(monedas)} kg` : ""}</p>`;
  }
  return `<label class="mr-check-l"><input type="checkbox" data-mr-peso-on ${on ? "checked" : ""}> Llevar la cuenta del peso</label>${txt}`;
}

function pantallaInventario() {
  const inv = D().inventario, ed = editando.Inventario, conPeso = sistema() === "d20" && inv.conPeso;
  const fila = (o, i) => ed
    ? `<div class="mr-fila mr-item"><label class="mr-campo"><span>Objeto</span><input data-mr-o="${i}" data-k="nombre" value="${esc(o.nombre)}"></label>
        <label class="mr-campo mr-corto"><span>Cant.</span><input type="number" min="0" data-mr-o="${i}" data-k="cant" value="${+o.cant || 1}"></label>
        <label class="mr-campo"><span>Nota</span><input data-mr-o="${i}" data-k="nota" value="${esc(o.nota)}" placeholder="Daño, CA, propiedades…"></label>
        ${conPeso ? `<label class="mr-campo mr-corto"><span>Peso (kg)</span><input type="number" min="0" step="0.1" data-mr-o="${i}" data-k="peso" value="${o.peso ?? ""}" placeholder="${pesoSRD(o.nombre) ?? 0}"></label>` : ""}
        <button class="mr-quitar" data-mr-quitar-o="${i}" aria-label="Quitar ${esc(o.nombre)}">✕</button></div>`
    : `<div class="mr-obj"><button class="mr-check ${o.equipado ? "on" : ""}" data-mr-equipar="${i}" aria-label="Equipado">${o.equipado ? "✓" : ""}</button>
        <span><b>${esc(o.nombre || "Objeto")}</b>${+o.cant > 1 ? ` ×${+o.cant}` : ""}${conPeso && pesoDe(o) ? ` <small class="mr-kg">${kg(pesoDe(o))} kg</small>` : ""}${datoSRD(o.nombre)}${o.nota ? `<small>${esc(o.nota)}</small>` : ""}</span>${sistema() === "d20" ? botonesConsumible(o, i) : ""}</div>`;
  const equipados = inv.equipo.map((o, i) => [o, i]).filter(([o]) => ed || o.equipado);
  const resto = inv.equipo.map((o, i) => [o, i]).filter(([o]) => !ed && !o.equipado);
  return `<div class="mr-pag ${ed ? "" : "mr-leer"}">${cabecera("Inventario", "Inventario")}
    ${sistema() === "d20" ? selectorSRD() : ""}
    ${ed ? inv.equipo.map(fila).join("") + `<button data-mr-nuevo-o>+ Objeto</button>`
      : `<h3 class="mr-sub">Equipado <small>${equipados.length}</small></h3>${equipados.map(([o, i]) => fila(o, i)).join("") || `<p class="mr-vacio">Nada equipado.</p>`}
         ${resto.length ? `<h3 class="mr-sub">En la mochila <small>${resto.length}</small></h3>${resto.map(([o, i]) => fila(o, i)).join("")}` : ""}`}
    ${sistema() === "d20" ? bloqueMonedas(inv) + bloquePeso(inv) : ""}
    <h3 class="mr-sub">Otras posesiones</h3>
    ${ed ? `<textarea class="mr-area" rows="5" data-mr-otras placeholder="Tesoros, recuerdos, monedas…">${esc(inv.otras)}</textarea>`
      : inv.otras ? parrafos(inv.otras) : `<p class="mr-vacio">Anota aquí tesoros, recuerdos y monedas.</p>`}
  </div>`;
}

// Equipo del SRD: datos que se muestran junto al objeto y selector para añadirlo.
function datoSRD(nombre) {
  if (sistema() !== "d20") return "";
  const a = armaduraDe(nombre);
  if (a) return `<small class="mr-srd">${a[2] === "escudo" ? "Escudo · +2 a la CA" : `CA ${a[1]}${a[2] === "ligera" ? " + Des" : a[2] === "media" ? " + Des (máx. 2)" : ""} · armadura ${a[2]}`}${a[3] && a[2] !== "escudo" ? " · " + esc(a[3]) : ""}</small>`;
  const w = armaDe(nombre);
  if (w) return `<small class="mr-srd">${w[1]} ${w[2].toLowerCase()}${w[5] ? " · " + esc(w[5]) : ""} · arma ${w[3] === "s" ? "sencilla" : "marcial"}</small>`;
  return "";
}
function selectorSRD() {
  const op = (xs) => xs.map((x) => `<option>${esc(x[0])}</option>`).join("");
  return `<div class="mr-fila mr-srd-sel"><select data-mr-srd-sel aria-label="Equipo del SRD"><option value="">Añadir equipo del SRD…</option>
    <optgroup label="Armaduras y escudo">${op(ARMADURAS)}</optgroup><optgroup label="Armas sencillas">${op(ARMAS.filter((w) => w[3] === "s"))}</optgroup><optgroup label="Armas marciales">${op(ARMAS.filter((w) => w[3] === "m"))}</optgroup></select>
    <button data-mr-srd-add>Añadir</button></div><p class="mr-nota">Marca ✓ lo que llevas puesto: la armadura y el escudo equipados calculan tu CA, y las armas equipadas aparecen en «Armas» con su ataque y daño.</p>`;
}

// Notación válida para tirar: "1d20+5", "2d6-1", "1d8+1d6+3".
const NOTACION = /^\s*(\d*d\d+|\d+)(\s*[+-]\s*(\d*d\d+|\d+))*\s*$/i;
const ataqueDe = (a) => { const b = String(a.ataque ?? "").trim(); if (!b) return ""; if (/d/i.test(b)) return b; const n = +b || 0; return `1d20${n < 0 ? "-" : "+"}${Math.abs(n)}`; };
const sg = (n) => (n < 0 ? "−" : "+") + Math.abs(n);

function pantallaArmas() {
  const as = D().armas, ed = editando.Armas;
  if (ed) return `<div class="mr-pag">${cabecera("Armas", "Armas")}
    ${as.map((a, i) => `<div class="mr-red">
      <div class="mr-fila">
        <label class="mr-campo"><span>Arma o ataque</span><input data-mr-a="${i}" data-k="nombre" value="${esc(a.nombre)}" placeholder="Ej.: Alabarda"></label>
        <label class="mr-campo mr-corto"><span>Bonif. ataque</span><input data-mr-a="${i}" data-k="ataque" value="${esc(a.ataque)}" placeholder="+5"></label>
        <label class="mr-campo mr-corto"><span>Daño</span><input data-mr-a="${i}" data-k="dano" value="${esc(a.dano)}" placeholder="1d10+3"></label>
      </div>
      <div class="mr-fila">
        <label class="mr-campo"><span>Tipo de daño</span><input data-mr-a="${i}" data-k="tipo" value="${esc(a.tipo)}" placeholder="Cortante, perforante…"></label>
        <label class="mr-campo"><span>Alcance y propiedades</span><input data-mr-a="${i}" data-k="props" value="${esc(a.props)}" placeholder="A dos manos, alcance 3 m…"></label>
        <button class="mr-quitar" data-mr-quitar-a="${i}">Quitar</button>
      </div>${armaDe(a.nombre) ? `<label class="mr-check-l"><input type="checkbox" data-mr-a-auto="${i}" ${a.manual ? "" : "checked"}> Calcular ataque y daño con las reglas (${esc(armaDe(a.nombre)[0])})</label>` : ""}</div>`).join("")}
    <button class="mr-pri" data-mr-nueva-a>+ Arma</button>
    <p class="mr-vacio">El bonificador puede ser un número (+5 → 1d20+5) o una tirada completa para otros sistemas (2d6+1). El daño se escribe como tirada: 1d8+3, 2d6, 1d10+1d6+2.</p></div>`;
  // Armas del SRD: ataque y daño calculados con la hoja (salvo que se marquen como manuales);
  // las armas equipadas en el inventario que no están en la lista se añaden solas.
  const info = sistema() === "d20" ? window.__hojas?.info?.() : null, Dh = info ? window.__hojas.getD() : null;
  const calc = (a) => { const w = info && !a.manual && armaDe(a.nombre); if (!w) return a; const r = ataqueSRD(w, Dh, info); return { ...a, ataque: r.ataque, dano: r.dano, tipo: a.tipo || r.tipo, props: a.props || r.props, auto: true, comp: r.comp }; };
  const ya = new Set(as.map((a) => armaDe(a.nombre)?.[0]).filter(Boolean));
  const delInv = info ? D().inventario.equipo.filter((o) => { const k = o.equipado && armaDe(o.nombre)?.[0]; if (!k || ya.has(k)) return false; ya.add(k); return true; }).map((o) => ({ nombre: armaDe(o.nombre)[0], inv: true })) : [];
  const vista = [...as, ...delInv].map(calc);
  return `<div class="mr-pag mr-leer">${cabecera("Armas", "Armas")}
    ${vista.length ? `<table class="mr-tabla"><thead><tr><th>Nombre</th><th>Bonif.</th><th>Daño</th><th></th></tr></thead><tbody>
      ${vista.map((a, i) => {
        const at = ataqueDe(a), okA = NOTACION.test(at), okD = NOTACION.test(a.dano || "");
        const bon = a.auto ? sg(+at.replace(/^1d20/i, "") || 0) : /d/i.test(a.ataque || "") ? a.ataque : a.ataque !== "" && a.ataque != null ? sg(+a.ataque || 0) : "—";
        return `<tr><td><b>${esc(a.nombre || "Arma")}</b>${a.props ? `<small>${esc(a.props)}</small>` : ""}${a.auto ? `<small class="mr-srd">${a.inv ? "Del inventario · " : ""}calculado${a.comp === false ? " · sin competencia" : ""}</small>` : ""}</td>
          <td>${esc(bon)}</td>
          <td>${esc(a.dano || "—")}${a.tipo ? `<small>${esc(a.tipo)}</small>` : ""}</td>
          <td class="mr-tirar">${okA ? `<button class="mr-golpe" data-mr-golpe="${esc(at)}" data-dano="${okD ? esc(a.dano) : ""}" data-tipo="${esc(a.tipo || "")}" data-props="${esc(a.props || "")}" data-l="${esc(a.nombre || "Arma")}" title="Tira ataque y daño a la vez; con 20 natural aplica el crítico de la mesa">Atacar</button>` : ""}${okA ? `<button data-mr-tirar="${esc(at)}" data-l="${esc((a.nombre || "Arma") + " · ataque")}">Solo ataque</button>` : ""}${okD ? `<button data-mr-tirar="${esc(a.dano)}" data-l="${esc((a.nombre || "Arma") + " · daño")}">Daño</button>` : ""}</td></tr>`;
      }).join("")}</tbody></table>`
      : `<p class="mr-vacio">Añade armas a tu personaje para ver aquí el resumen de tus ataques y tirarlos con Dice+.</p>`}
    <div id="mr-ultimo" class="mr-ultimo" aria-live="polite"></div></div>`;
}

const PAGINAS = { Armas: pantallaArmas,  Rasgos: pantallaRasgos, Trasfondo: pantallaTrasfondo, Inventario: pantallaInventario, Registro: registroHtml, Notas: pantallaNotas, Conjuros: () => pantallaConjuros(D()), "Compañeros": pantallaCompaneros };

// ---------- Pestañas ----------
const activa = {};
function aplicar() {
  const s = sistema(), conf = confDe(s);
  document.querySelectorAll(".mr-tabs, .mr-extra, .mr-acc").forEach((el) => { if (el.closest(".mr-capa")) return; if (!conf || !el.closest(conf.sec)) el.remove(); });
  if (!conf) return;
  const sec = $(conf.sec);
  if (!sec || sec.hidden) return;
  const bloques = [...sec.querySelectorAll(conf.bloques)];
  if (!bloques.length) return;
  const grid = bloques[0].closest(".w") || bloques[0].parentElement;

  // Agrupar bloques en pestañas.
  const tabs = [], deBloque = new Map();
  const tab = (n) => { if (!tabs.includes(n)) tabs.push(n); return n; };
  for (const [n] of conf.grupos) tab(n);
  for (const b of bloques) {
    const t = tituloDe(b);
    if (conf.siempre.includes(t)) { deBloque.set(b, null); continue; }
    if (conf.ocultar?.includes(t)) { deBloque.set(b, "__oculto"); continue; }
    const g = conf.grupos.find(([, ts]) => ts.includes(t));
    deBloque.set(b, g ? g[0] : t ? tab(t) : tabs[0]);
  }
  const usados = new Set(deBloque.values());
  const lista = [...tabs.filter((t) => usados.has(t)), ...EXTRAS.filter((t) => (t !== "Conjuros" && t !== "Compañeros") || s === "d20")];
  if (!lista.includes(activa[s])) activa[s] = lista[0];
  const act = activa[s], extra = EXTRAS.includes(act);

  if (s === "d20" && !$(".mr-acc", sec)) {
    const acc = document.createElement("div"); acc.className = "mr-acc";
    acc.innerHTML = `<button data-mr-pj>${icono("gente")}Personajes</button><button data-mr-subir>${icono("subir")}Subir de nivel</button><button data-mr-quitar-nivel title="Quitar el último nivel subido (lo aprueba el máster)">${icono("bajar")}Quitar nivel</button>`;
    grid.before(acc);
  }
  if (s === "d20") cabeceraD20(sec);
  if (s === "d20") {
    const acc = $(".mr-acc", sec);
    let eb = $("[data-mr-editar-hoja]", acc);
    if (!eb) { eb = document.createElement("button"); eb.dataset.mrEditarHoja = ""; acc.append(eb); }
    const et = editandoHoja ? "Guardar" : "Editar personaje";
    if (eb.dataset.l !== et) { eb.dataset.l = et; eb.innerHTML = icono(editandoHoja ? "listo" : "lapiz") + et; }
    eb.classList.toggle("mr-activo", editandoHoja);
    let cb = $("[data-mr-cancelar-hoja]", acc);
    if (editandoHoja && !cb) { cb = document.createElement("button"); cb.dataset.mrCancelarHoja = ""; cb.textContent = "Cancelar"; eb.after(cb); }
    if (!editandoHoja) cb?.remove();
  }
  if (s === "d20") {
    const acc = $(".mr-acc", sec), ed = window.__hojas.getD().edicion === "2014" ? "Reglas 2014" : "Reglas 2024";
    let e = $(".mr-ed", acc); if (!e) { e = document.createElement("span"); e.className = "mr-ed"; acc.append(e); }
    if (e.dataset.l !== ed) { e.dataset.l = ed; e.textContent = ed; }
  }
  if (s === "d20") {
    let l = $(".mr-guardado-l", sec);
    if (!l) { l = document.createElement("div"); l.className = "mr-guardado-l"; $(".mr-acc", sec).after(l); }
    pintarLinea();
  }
  let barra = $(".mr-tabs", sec);
  const html = lista.map((t) => `<button role="tab" aria-selected="${t === act}" data-mr-tab="${esc(t)}">${esc(t)}</button>`).join("");
  if (!barra) { barra = document.createElement("div"); barra.className = "mr-tabs"; barra.setAttribute("role", "tablist"); grid.before(barra); }
  if (barra.dataset.html !== html) { barra.innerHTML = html; barra.dataset.html = html; }
  barra.style.background = fondoDe(sec);
  let ult = $(".mr-ult", sec);
  if (!ult) { ult = document.createElement("div"); ult.className = "mr-ult"; ult.setAttribute("aria-live", "polite"); barra.after(ult); }
  ult.style.background = barra.style.background;
  pintarUltima();

  for (const [b, t] of deBloque) b.classList.toggle("mr-oculto", extra || (t !== null && t !== act));
  grid.querySelectorAll(":scope > .col, :scope > div, :scope > aside").forEach((c) => {
    if (deBloque.has(c)) return;
    const hijos = [...c.children].filter((h) => deBloque.has(h));
    if (hijos.length) c.classList.toggle("mr-oculto", hijos.every((h) => h.classList.contains("mr-oculto")));
  });
  grid.classList.toggle("mr-unacol", true);
  // En una página añadida (Armas, Rasgos…) la cuadrícula queda vacía: se oculta para no dejar un hueco arriba.
  grid.classList.toggle("mr-oculto", extra && [...grid.children].every((c) => c.classList.contains("mr-oculto") || deBloque.get(c) === "__oculto"));

  let panel = $(".mr-extra", sec);
  if (extra) {
    if (!panel || panel.dataset.pag !== act + s) {
      panel?.remove();
      panel = document.createElement("div");
      panel.className = "mr-extra w"; panel.dataset.pag = act + s;
      panel.innerHTML = PAGINAS[act]();
      grid.after(panel);
    }
  } else panel?.remove();
}
// ---------- Cabecera de la hoja D20: compacta, con características al lado y datos fijos ----------
// Nombre, especie, clase y nivel solo cambian con el creador, al subir de nivel o con «Editar hoja».
let editandoHoja = false, copiaHoja = null; // copia para «Cancelar»
function cabeceraD20(sec) {
  const w = $(".dh .w", sec), abs = $(".abs", sec);
  if (!w) return;
  sec.classList.toggle("mr-bloq", !editandoHoja);
  if (abs && abs.parentElement !== w) { abs.classList.add("mr-abs-cab"); w.append(abs); }
  abs?.querySelectorAll(".abn").forEach((n) => {
    if (n.dataset.full) return;
    n.dataset.full = n.textContent; n.title = n.textContent; n.textContent = n.textContent.slice(0, 3).toUpperCase();
  });
  // Multiclase: «Guerrero 2 / Mago 1» en lugar de los selectores de clase y nivel.
  const D = window.__hojas.getD(), meta = $(".meta", w);
  const mc = Array.isArray(D.mcNiv) && D.mcNiv.length === D.nivel && D.mcNiv[0] === D.clase ? D.mcNiv : null;
  const multi = !!(mc && new Set(mc).size > 1 && meta);
  sec.classList.toggle("mr-multi", multi);
  let lab = $(".mr-mc", sec);
  if (multi) {
    const nom = (k) => ([...($("#d-clase", sec)?.options || [])].find((o) => o.value === k) || {}).textContent || k;
    const n = {}; for (const k of mc) n[k] = (n[k] || 0) + 1;
    const txt = Object.entries(n).map(([k, v]) => `${nom(k)} ${v}`).join(" / ");
    if (!lab) { lab = document.createElement("label"); lab.className = "mr-mc"; meta.prepend(lab); }
    const html = `<span>Clases · nivel ${D.nivel}</span><b>${esc(txt)}</b>`;
    if (lab.innerHTML !== html) lab.innerHTML = html;
  } else lab?.remove();
  // Clase y nivel solo cambian con «Nuevo personaje», «Subir de nivel» o «Quitar nivel».
  const fijo = { "d-nivel": true, "d-clase": true };
  for (const id of ["d-nombre", "d-clase", "d-nivel", "d-especie"]) {
    const el = $("#" + id, sec), off = !editandoHoja || !!fijo[id];
    if (el && el.disabled !== off) el.disabled = off;
  }
  window.__retratoCab?.(w);
}
window.__pintarRetrato = () => window.__retratoCab?.($("#d20 .dh .w"));

// Color de fondo real (opaco) bajo la barra de pestañas, para que no se vea el texto de detrás.
function fondoDe(el) {
  for (let e = el; e; e = e.parentElement) {
    const c = getComputedStyle(e).backgroundColor;
    const m = /rgba?\(([^)]+)\)/.exec(c || "");
    if (m) { const v = m[1].split(/[ ,/]+/).filter(Boolean); if (v.length < 4 || +v[3] > 0.9) return c; }
  }
  return matchMedia("(prefers-color-scheme: dark)").matches ? "#141a17" : "#f6f3ec";
}
// Hora del último guardado y botones de .json (lo arma personajes.js).
function pintarLinea() {
  const h = window.__personajes?.lineaHtml?.() || "";
  document.querySelectorAll(".mr-guardado-l").forEach((u) => { if (u.dataset.html !== h) { u.innerHTML = h; u.dataset.html = h; } });
}
window.__pintarLinea = pintarLinea;
function pintarUltima() {
  // Solo se toca el DOM si cambió: cada cambio dispara el observador que vuelve a llamar a aplicar().
  const h = ultimaTiradaHtml(), html = h ? `🎲 ${h}` : "";
  document.querySelectorAll(".mr-ult").forEach((u) => { if (u.dataset.html !== html) { u.innerHTML = html; u.dataset.html = html; } if (u.hidden !== !h) u.hidden = !h; });
}
function abrirCreditos() {
  let c = $("#mr-creditos-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-creditos-capa"; document.body.append(c); }
  c.innerHTML = `<div class="mr-capa-caja"><button data-mr-cerrar-cred aria-label="Cerrar">✕</button>${creditosHtml()}</div>`;
  c.hidden = false;
}
const redibujarExtra = () => { $(".mr-extra")?.remove(); aplicar(); };

// ---------- Menú de sistemas ----------
// Foco actual: 5.ª edición (SRD). El resto de sistemas sigue disponible en un apartado plegado.
const PRINCIPALES = ["d20"];
const principales = () => [...PRINCIPALES, ...Object.keys(window.__sistemas || {})];
window.__menuNovato = () => { $("#mr-menu").hidden = true; menu(); };
function menu() {
  const nav = [...document.querySelectorAll("#nav [data-go]")];
  const cur = nav.find((b) => b.getAttribute("aria-current") === "true");
  const sis = cur ? (cur.dataset.go === "d20" ? "5.ª edición (SRD)" : cur.textContent) : "Catálogo";
  const tr = window.__t || ((x) => x), nombre = tr("Menú"), titulo = tr("Menú · " + sis);
  if ($("#mr-sis-nombre").textContent !== nombre) $("#mr-sis-nombre").textContent = nombre;
  if ($("#mr-sis").title !== titulo) $("#mr-sis").title = titulo;
  const item = (b) => `<button data-go="${esc(b.dataset.go)}" ${b === cur ? 'aria-current="true"' : ""}>${esc(b.dataset.go === "d20" ? "5.ª edición · SRD (hoja D20 Heroico)" : b.textContent)}</button>`;
  const otros = nav.filter((b) => !principales().includes(b.dataset.go)), otro = !!window.__sistemas?.[document.body.dataset.sys];
  const abierto = cur && !principales().includes(cur.dataset.go);
  const menuHtml = nav.filter((b) => principales().includes(b.dataset.go)).map(item).join("")
    + `${otro ? "" : `<button data-mr-crear>Crear personaje</button>`}${document.body.dataset.sys === "d20" ? `<button data-mr-subir>Subir de nivel</button><button data-mr-quitar-nivel>Quitar último nivel</button>` : ""}`
    + (document.body.dataset.sys === "d20" ? `<button data-mr-imprimir>Hoja imprimible (PDF)</button><button data-mr-novato>Modo novato: ${novatoActivo() ? "activado" : "desactivado"}</button><button data-mr-tema>Estilo de la hoja</button>` : "")
    + `${otro ? "" : `<button data-mr-pj>Mis personajes y PNJ</button><button data-mr-mesa>Hojas de la mesa (compartir)</button>`}<button data-mr-botin>Botín del grupo</button>${document.body.dataset.sys === "d20" ? `<button data-mr-sesion>Resumen de la sesión</button><button data-mr-logros>Logros</button><button data-mr-plantillas>Plantillas de área ★</button>` : ""}${window.__rol === "GM" ? `<button data-mr-maestro>Pantalla del máster</button><button data-mr-oneshot>Paquete de oneshot ★</button><button data-mr-premios>Recompensas (máster)</button><button data-mr-reglas>Reglas de la mesa (máster)</button>` : ""}${(window.__menuExtra || []).map((f) => { try { return f() || ""; } catch { return ""; } }).join("")}<button data-mr-biblioteca>Biblioteca de compendios</button><button data-mr-cuenta>Cuenta y personajes en la nube</button><button data-mr-idioma data-no-traducir>${window.__idioma === "en" ? "Language: English · Cambiar a español" : "Idioma: Español · Switch to English"}</button><button data-mr-unidad data-no-traducir>${window.__idioma === "en" ? (window.__unidad === "pies" ? "Units: feet · Switch to meters" : "Units: meters · Switch to feet") : (window.__unidad === "pies" ? "Medidas: pies · Cambiar a metros" : "Medidas: metros · Cambiar a pies")}</button><hr><button data-mr-sug>Errores y sugerencias</button><button data-mr-creditos>ⓘ Créditos y licencia · versión ${esc(VERSION)}</button><details ${abierto ? "open" : ""}><summary>Otros sistemas (en desarrollo)</summary>${[...nav.filter((b) => window.__sistemas?.[b.dataset.go]), ...otros].map(item).join("")}<button data-go="inicio">Catálogo de sistemas</button><a href="./simples.html?v=0.48.0">Mis hojas simples</a></details>`;
  const mn = $("#mr-menu");
  if (mn.dataset.html !== menuHtml) { mn.innerHTML = agruparMenu(menuHtml); mn.dataset.html = menuHtml; }
}

export function iniciarPestanas() {
  iniciarNotas({ redibujar: () => redibujarExtra() });
  if (!location.hash || location.hash === "#inicio") {
    let ultimo = null; try { ultimo = window.__almacen.getItem("mr-ultimo"); } catch {}
    location.hash = ultimo && $(`#nav [data-go="${CSS.escape(ultimo)}"]`) ? ultimo : "d20";
  }
  let pendiente = false;
  const programar = () => { if (pendiente) return; pendiente = true; requestAnimationFrame(() => { pendiente = false; aplicar(); menu(); }); };
  new MutationObserver(programar).observe($("main"), { childList: true, subtree: true });
  addEventListener("hashchange", () => {
    const h = location.hash.slice(1);
    if (h && h !== "inicio" && !h.startsWith("imprimir")) window.__almacen.setItem("mr-ultimo", h);
    $("#mr-menu").hidden = true; programar();
  });

  $("#mr-sis").addEventListener("click", () => { $("#mr-menu").hidden = !$("#mr-menu").hidden; });
  document.addEventListener("click", (ev) => {
    if (!ev.target.closest("#mr-menu, #mr-sis")) $("#mr-menu").hidden = true;
    const cj = ev.target.closest("[data-mr-cj],[data-mr-cj-uso],[data-mr-esp],[data-mr-cj-descanso],[data-mr-prep],[data-mr-prep-listo]");
    if (cj) {
      const x = D(), d = cj.dataset, H = window.__hojas;
      if (d.mrCj) {
        lanzar(d.mrCj, d.k, x, { tirar: (n, l) => window.__tirarNotacion(n, l), avisar: (m, t) => window.__avisar?.(m, t) })
          .then(() => { guardar(); redibujarExtra(); });
        return;
      }
      if (d.mrCjUso) { const k = d.mrCjUso.slice(4), n = +d.n; x.usosEsp ||= {}; x.usosEsp[k] = (x.usosEsp[k] || 0) === n ? n - 1 : n; }
      else if (d.mrEsp) { const D0 = H.getD(), i = +d.mrEsp, n = +d.n, u = [...(D0.usados || [0, 0, 0])]; u[i] = (u[i] || 0) === n ? n - 1 : n; H.setD({ ...D0, usados: u }); }
      else if (d.mrCjDescanso !== undefined) descansoLargoConjuros(x);
      else if (d.mrPrep) {
        x.prep ||= []; const Dh = H.getD(), quitar = x.prep.includes(d.mrPrep);
        if (!prepAbierta(x, Dh)) { window.__avisar?.("🔒 Tu lista de conjuros está cerrada: se cambia tras un descanso largo (o al subir de nivel).", "WARNING"); return; }
        x.prep = quitar ? x.prep.filter((n) => n !== d.mrPrep) : [...x.prep, d.mrPrep];
      }
      else if (d.mrPrepListo !== undefined) { x.prepAbierto = false; x.prepNivel = H.getD().nivel || 1; }
      guardar(); redibujarExtra(); return;
    }
    const ir = ev.target.closest("[data-mr-ir]");
    if (ir) { const el = document.getElementById(ir.dataset.mrIr); el?.scrollIntoView({ behavior: "smooth", block: "center" }); el?.classList.add("mr-destello"); setTimeout(() => el?.classList.remove("mr-destello"), 1200); return; }
    if (ev.target.closest("[data-mr-editar-hoja]") && !editandoHoja && window.__abrirEditor) { window.__abrirEditor(); return; }
    if (ev.target.closest("[data-mr-editar-hoja]")) {
      editandoHoja = !editandoHoja;
      copiaHoja = editandoHoja ? window.__hojas.snap() : null;
      aplicar(); return;
    }
    if (ev.target.closest("[data-mr-cancelar-hoja]")) {
      editandoHoja = false;
      if (copiaHoja) window.__hojas.restore(copiaHoja);
      copiaHoja = null; aplicar(); return;
    }
    if (ev.target.closest("[data-mr-idioma]")) { window.__ponerIdioma?.(window.__idioma === "en" ? "es" : "en"); return; }
    if (ev.target.closest("[data-mr-unidad]")) { window.__ponerUnidad?.(window.__unidad === "pies" ? "m" : "pies"); return; }
    if (ev.target.closest("[data-mr-creditos]")) { $("#mr-menu").hidden = true; abrirCreditos(); return; }
    if (ev.target.closest("[data-mr-cerrar-cred]") || ev.target.id === "mr-creditos-capa") { $("#mr-creditos-capa").hidden = true; return; }
    const vr = ev.target.closest("[data-mr-vaciar-reg]");
    if (vr) { if (!vr.dataset.armado) { vr.dataset.armado = 1; vr.textContent = "¿Vaciar para toda la sala? Pulsa otra vez"; return; } vaciarRegistro(); return; }
    const el = ev.target.closest("[data-mr-beber],[data-mr-gastar],[data-mr-golpe],[data-mr-tirar],[data-mr-nueva-a],[data-mr-quitar-a],[data-mr-tab],[data-mr-editar],[data-mr-nuevo-g],[data-mr-nuevo-r],[data-mr-quitar-g],[data-mr-quitar-r],[data-mr-uso],[data-mr-descanso],[data-mr-nuevo-o],[data-mr-quitar-o],[data-mr-equipar],[data-mr-srd-add]");
    if (!el) return;
    const d = el.dataset, s = sistema();
    if (d.mrTab) { activa[s] = d.mrTab; aplicar(); scrollTo(0, 0); return; }
    if (d.mrBeber) { beber(+d.mrBeber, window.__avisar); return; }
    if (d.mrGastar) { const o = D().inventario.equipo[+d.mrGastar]; if (o && +o.cant > 0) { o.cant = +o.cant - 1; guardar(); redibujarExtra(); } return; }
    if (d.mrGolpe || d.mrTirar) {
      const nombre = (d.l || "").replace(/ · (ataque|daño)$/, "");
      if ((d.mrGolpe || / · ataque$/.test(d.l || "")) && sistema() === "d20" && armaDe(nombre) && !gastarMunicion(nombre, window.__avisar)) return;
    }
    if (d.mrGolpe) {
      const caja = $("#mr-ultimo"); if (caja) caja.textContent = "Tirando ataque y daño…";
      ataqueCompleto(d.mrGolpe, d.dano, d.l, { tipo: d.tipo || "", props: d.props || "" }).then((r) => { const c = $("#mr-ultimo"); if (c) c.innerHTML = `<b>${esc(d.l)}</b>: ${esc(r.texto)}`; window.__avisar?.(`${d.l}: ${r.texto}`); });
      return;
    }
    if (d.mrTirar) {
      const caja = $("#mr-ultimo");
      if (caja) caja.textContent = "Tirando…";
      window.__tirarNotacion(d.mrTirar, d.l).then((r) => { const c = $("#mr-ultimo"); if (c) c.innerHTML = `<b>${esc(d.l)}</b>: ${esc(r.texto)}`; });
      return;
    }
    const x = D(), gs = x.grupos, par = (v) => v.split(":").map(Number);
    const confirmar = () => { if (el.dataset.armado) return true; el.dataset.armado = 1; el.textContent = "¿Seguro? Pulsa otra vez"; return false; };
    if (d.mrEditar) editando[d.mrEditar] = !editando[d.mrEditar];
    else if (d.mrNuevoG !== undefined) gs.push({ id: uid(), nombre: "", tipo: TIPOS_GRUPO[gs.length ? 1 : 0], nivel: "", desc: "", rasgos: [{ id: uid(), nombre: "", sub: "", desc: "", usos: 0, recarga: "—" }] });
    else if (d.mrNuevoR) gs[+d.mrNuevoR].rasgos.push({ id: uid(), nombre: "", sub: "", desc: "", usos: 0, recarga: "—" });
    else if (d.mrQuitarG) { if (!confirmar()) return; gs.splice(+d.mrQuitarG, 1); }
    else if (d.mrQuitarR) { if (!confirmar()) return; const [g, r] = par(d.mrQuitarR); gs[g].rasgos.splice(r, 1); }
    else if (d.mrUso) { const [g, r] = par(d.mrUso), ra = gs[g].rasgos[r], n = +d.n; ra.gastados = (ra.gastados || 0) === n ? n - 1 : n; }
    else if (d.mrDescanso) {
      const cubre = d.mrDescanso === "Descanso largo" ? ["Descanso corto", "Descanso largo", "Escena", "Día"] : ["Descanso corto", "Escena"];
      gs.forEach((g) => g.rasgos.forEach((r) => { if (cubre.includes(r.recarga)) r.gastados = 0; }));
    }
    else if (d.mrNuevaA !== undefined) x.armas.push({ id: uid(), nombre: "", ataque: "", dano: "", tipo: "", props: "" });
    else if (d.mrQuitarA) { if (!confirmar()) return; x.armas.splice(+d.mrQuitarA, 1); }
    else if (d.mrNuevoO !== undefined) x.inventario.equipo.push({ id: uid(), nombre: "", cant: 1, nota: "", equipado: true });
    else if (d.mrQuitarO) x.inventario.equipo.splice(+d.mrQuitarO, 1);
    else if (d.mrEquipar) { const o = x.inventario.equipo[+d.mrEquipar]; o.equipado = !o.equipado; guardar(); redibujarExtra(); refrescarHoja(); return; }
    else if (d.mrSrdAdd !== undefined) {
      const n = $("[data-mr-srd-sel]")?.value; if (!n) return;
      x.inventario.equipo.push({ id: uid(), nombre: n, cant: 1, nota: "", equipado: false });
      guardar(); redibujarExtra(); refrescarHoja(); return;
    }
    guardar(); redibujarExtra();
  });
  document.addEventListener("change", (ev) => {
    const el = ev.target;
    if (el.matches?.("[data-mr-solo-prep]")) { D().soloPrep = el.checked; guardar(); redibujarExtra(); }
    else if (el.matches?.("[data-mr-truco-elfo]")) { D().trucoElfo = el.value; guardar(); redibujarExtra(); }
    else if (el.matches?.("[data-mr-peso-on]")) { D().inventario.conPeso = el.checked; guardar(); redibujarExtra(); }
    else if (el.matches?.("[data-mr-moneda]") && D().inventario.conPeso) redibujarExtra(); // recalcula la carga
    else if (el.matches?.("[data-mr-a-auto]")) { D().armas[+el.dataset.mrAAuto].manual = !el.checked; guardar(); }
  });
  document.addEventListener("input", (ev) => {
    const el = ev.target, d = el.dataset;
    if (!d || !Object.keys(d).some((k) => k.startsWith("mr"))) return;
    const x = D(), val = el.type === "number" ? +el.value : el.value;
    if (d.mrTf) x.trasfondo[d.mrTf] = el.value;
    else if (d.mrG) x.grupos[+d.mrG][d.k] = val;
    else if (d.mrR) { const [g, r] = d.mrR.split(":").map(Number); x.grupos[g].rasgos[r][d.k] = val; }
    else if (d.mrA) x.armas[+d.mrA][d.k] = el.value;
    else if (d.mrO) { const o = x.inventario.equipo[+d.mrO]; if (d.k === "peso" && el.value === "") delete o.peso; else o[d.k] = val; }
    else if (d.mrOtras !== undefined) x.inventario.otras = el.value;
    else if (d.mrMoneda) { x.inventario.monedas ||= {}; x.inventario.monedas[d.mrMoneda] = Math.max(0, Math.floor(+el.value || 0)); }
    else return;
    guardar();
  });
  alCambiarRegistro(() => {
    pintarUltima();
    const p = $(".mr-extra"); if (p && p.dataset.pag?.startsWith("Registro")) redibujarExtra();
  });
  programar();
}
