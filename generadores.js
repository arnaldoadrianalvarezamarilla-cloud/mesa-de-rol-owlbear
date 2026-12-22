// Generadores de pago (0.36): PNJ en un clic (nombre, oficio, rasgo, voz, deseo y secreto) y
// botín al azar por nivel del encuentro (monedas, gemas y objetos de arte, objetos mágicos del SRD
// y, a veces, un mapa del tesoro). Tablas propias; los objetos mágicos son del SRD 5.1 (CC BY 4.0).
import { nombreAlAzar } from "./generador.js?v=0.44.0";
import { esPremium, etiquetaPremium, bloqueoPremium } from "./premium.js?v=0.44.0";

const al = (xs) => xs[Math.floor(Math.random() * xs.length)];
const d = (n, c = 1) => Array.from({ length: c }, () => 1 + Math.floor(Math.random() * n)).reduce((a, b) => a + b, 0);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const BOTIN = "rodeo.mesaderol.hojas/botin";
let OBR = null, avisar = () => {}, ultimo = null, modo = "pnj", nivel = "1";

// ---------- PNJ ----------
const ESPECIES = ["Humano", "Humano", "Humano", "Elfo", "Enano", "Mediano", "Gnomo", "Orco", "Tiflin", "Dracónido"];
const OFICIO = ["posadera", "herrero", "guardia de la puerta", "sacerdotisa de un templo pequeño", "contrabandista", "cartógrafo", "pescadora", "mercader de especias", "bardo ambulante", "alguacil cansado", "curandera", "noble venido a menos", "ladrón de poca monta", "mozo de cuadra", "bibliotecario", "cazadora de recompensas", "panadero", "minera", "ermitaño", "capitana de barcaza"];
const RASGO = ["no mira nunca a los ojos", "se ríe de sus propios chistes antes de terminarlos", "cuenta monedas mientras habla", "corrige a todo el mundo", "tiene una mascota escondida en el abrigo", "lo apunta todo en un cuaderno", "se rasca la barba (o la barbilla) cuando miente", "habla de sí en tercera persona", "es amable hasta la exageración", "desconfía de los magos", "colecciona rumores y los cambia por favores", "siempre tiene hambre"];
const VOZ = ["susurra como si alguien escuchara", "habla muy alto, como en una feria", "arrastra las erres", "voz ronca de fumador de pipa", "muy rápido, sin respirar", "lento y solemne, como en un funeral", "con un acento del norte muy cerrado", "agudo y nervioso", "canturrea entre frase y frase", "con refranes para todo"];
const DESEO = ["saldar una deuda antes de que llegue el invierno", "que alguien encuentre a su hija desaparecida", "salir de este pueblo para siempre", "vengarse del recaudador del barón", "proteger un secreto de su familia", "ganar una apuesta absurda", "conseguir un ingrediente raro", "que vuelva su antiguo amor", "ascender en su gremio", "que nadie descubra lo que vio anoche"];
const SECRETO = ["trabaja para la banda que dice odiar", "tiene sangre noble y no lo sabe nadie", "esconde un objeto mágico bajo el suelo", "vio quién cometió el crimen", "es un cambiaformas (o eso sospecha)", "debe dinero a un culto", "fue soldado en el bando perdedor", "lleva años escribiendo cartas a alguien muerto", "sabe dónde hay un pasadizo bajo la ciudad", "no tiene ningún secreto, y eso le avergüenza"];
const ACTITUD = ["Amistosa", "Indiferente", "Desconfiada", "Hostil, pero se le puede convencer"];
function pnj() {
  const e = al(ESPECIES);
  return { tipo: "pnj", nombre: nombreAlAzar(e), especie: e, oficio: al(OFICIO), rasgo: al(RASGO), voz: al(VOZ), deseo: al(DESEO), secreto: al(SECRETO), actitud: al(ACTITUD) };
}
const textoPnj = (p) => `${p.nombre} (${p.especie}, ${p.oficio}). Actitud: ${p.actitud.toLowerCase()}. Rasgo: ${p.rasgo}. Voz: ${p.voz}. Quiere ${p.deseo}. Secreto: ${p.secreto}.`;

// ---------- PNJ con hoja (0.42) ----------
// Del PNJ generado sale una hoja jugable: clase según el oficio, nivel a elegir, características con la
// serie estándar repartida por clase, habilidades y equipo básico. Queda en «Mis personajes» como PNJ.
const CLASE_OFICIO = [[/guardia|alguacil|soldad|herrer|cazador|mercenari|noble/i, "guerrero"], [/contrabandista|ladr|esp[ií]a|mercader|tahúr|carterista/i, "picaro"],
  [/sacerdot|curander|monj|ermitañ/i, "clerigo"], [/bardo|juglar|actor/i, "bardo"], [/mago|alquimista|sabi|cart[oó]graf|escriba|erudit/i, "mago"], [/druid|pastor|leñador|pescador/i, "druida"]];
const SERIE = [15, 14, 13, 12, 10, 8];
const ORDEN = { guerrero: ["fue", "con", "des", "sab", "car", "int"], picaro: ["des", "con", "car", "int", "sab", "fue"], clerigo: ["sab", "con", "fue", "car", "des", "int"],
  bardo: ["car", "des", "con", "sab", "int", "fue"], mago: ["int", "con", "des", "sab", "car", "fue"], druida: ["sab", "con", "des", "int", "car", "fue"] };
const HABIL = { guerrero: ["atle", "inti", "perc"], picaro: ["sigi", "enga", "mano", "perc"], clerigo: ["medi", "reli", "insi"], bardo: ["pers", "enga", "inte"], mago: ["arca", "hist", "inve"], druida: ["natu", "supe", "medi"] };
const EQUIPO = { guerrero: ["Cota de malla", "Escudo", "Espada larga"], picaro: ["Armadura de cuero", "Espada corta", "Daga"], clerigo: ["Cota de escamas", "Escudo", "Maza"],
  bardo: ["Armadura de cuero", "Estoque", "Laúd"], mago: ["Bastón", "Daga", "Libro de conjuros"], druida: ["Armadura de cuero", "Escudo de madera", "Bastón"] };
export const claseParaOficio = (oficio) => (CLASE_OFICIO.find(([re]) => re.test(oficio)) || [null, "picaro"])[1]; // sin pista: gente común con oficio, no guerreros
export function hojaPnj(p, nv = 1) {
  const clase = claseParaOficio(p.oficio), ab = {};
  ORDEN[clase].forEach((k, i) => { ab[k] = SERIE[i]; });
  const uid = () => Math.random().toString(36).slice(2, 8);
  return { formato: "mesa-de-rol.personaje", version: 1, sistema: "5e-srd", edicion: "2024", tipo: "pnj",
    hoja: { nombre: p.nombre, especie: p.especie, clase, nivel: Math.max(1, Math.min(10, +nv || 1)), edicion: "2024", ab, sk: HABIL[clase], dano: 0, usados: [0, 0, 0], rec: [], log: [] },
    extra: { trasfondo: { trasfondo: p.oficio, personalidad: `${p.rasgo}. Voz: ${p.voz}.`, ideales: `Quiere ${p.deseo}.`, defectos: `Secreto: ${p.secreto}.`, apariencia: `Actitud: ${p.actitud.toLowerCase()}.` },
      inventario: { equipo: EQUIPO[clase].map((n) => ({ id: uid(), nombre: n, cant: 1, nota: "", equipado: true })), otras: "" }, armas: [], grupos: [] } };
}
let nivelPnj = 1;

// ---------- Botín ----------
// Monedas aproximadas por nivel de desafío (tabla propia, no la de la guía del máster).
const NIVELES = [["1", "VD 0–4"], ["2", "VD 5–10"], ["3", "VD 11–16"], ["4", "VD 17+"]];
const GEMAS = { 1: ["ágata con bandas (10 po)", "cuarzo azul (10 po)", "ojo de tigre (10 po)", "hematites (10 po)"], 2: ["amatista (100 po)", "perla (100 po)", "granate (100 po)", "jade (100 po)"], 3: ["topacio (500 po)", "peridoto (500 po)", "perla negra (500 po)"], 4: ["zafiro (1000 po)", "esmeralda (1000 po)", "rubí (5000 po)", "diamante (5000 po)"] };
const ARTE = { 1: ["copa de plata grabada (25 po)", "figura de hueso tallada (25 po)", "brazalete de cobre con runas (25 po)"], 2: ["tapiz de lana fina (250 po)", "anillo de oro con sello (250 po)", "máscara ceremonial de bronce (250 po)"], 3: ["ídolo de marfil con incrustaciones (750 po)", "cáliz de oro con gemas (750 po)"], 4: ["corona de oro y platino (2500 po)", "estatuilla de jade de un dragón (7500 po)"] };
const MAGIA = {
  1: ["Poción de curación", "Poción de curación", "Pergamino de conjuro (truco)", "Pergamino de conjuro (nivel 1)", "Poción de trepar", "Bolsa de contención", "Saco de judías", "Piedras mensajeras"],
  2: ["Poción de curación mayor", "Pergamino de conjuro (nivel 2)", "Pergamino de conjuro (nivel 3)", "Arma +1", "Escudo +1", "Botas élficas", "Capa élfica", "Anillo de protección", "Varita de proyectiles mágicos", "Poción de fuerza de gigante de las colinas"],
  3: ["Poción de curación superior", "Pergamino de conjuro (nivel 4)", "Pergamino de conjuro (nivel 5)", "Arma +2", "Armadura +1", "Capa de desplazamiento", "Anillo de evasión", "Varita de bolas de fuego", "Brazales de defensa"],
  4: ["Poción de curación suprema", "Pergamino de conjuro (nivel 6)", "Arma +3", "Armadura +2", "Anillo de regeneración", "Bastón del poder", "Capa de invisibilidad"],
};
const MAPA = ["un mapa a medio quemar que señala una cueva tras la cascada", "un pergamino con la planta de una cripta olvidada y una X roja", "un trozo de piel tatuada con las estrellas que guían a un barco hundido", "una carta cifrada que menciona «el cofre bajo la tercera campana»"];
function tesoro(n) {
  const k = +n, mon = {};
  const coin = { 1: () => ({ pc: d(6, 5) * 10, pp: d(6, 4) * 10, po: d(6, 2) * 5 }), 2: () => ({ pp: d(6, 4) * 50, po: d(6, 6) * 20 }), 3: () => ({ po: d(6, 8) * 100, ppt: d(6, 2) * 10 }), 4: () => ({ po: d(6, 10) * 500, ppt: d(6, 6) * 50 }) }[k]();
  Object.assign(mon, coin);
  const obj = [];
  const nG = d(4) - 1 + (k > 2 ? 1 : 0); for (let i = 0; i < nG; i++) obj.push(al(Math.random() < 0.6 ? GEMAS[k] : ARTE[k]));
  const nM = Math.random() < 0.35 + 0.15 * k ? d(k > 2 ? 3 : 2) : 0; for (let i = 0; i < nM; i++) obj.push(`${al(MAGIA[k])}`);
  if (Math.random() < 0.15) obj.push(`Mapa del tesoro: ${al(MAPA)}`);
  return { tipo: "tesoro", nivel: k, mon, obj };
}
const textoTesoro = (t) => `Botín (${NIVELES[t.nivel - 1][1]}): ${Object.entries(t.mon).map(([k, v]) => `${v} ${k}`).join(", ")}${t.obj.length ? `; ${t.obj.join("; ")}` : ""}.`;

// ---------- Ventana ----------
function capa() {
  let c = document.getElementById("mr-gen-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-gen-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
function pintar() {
  const c = capa(), r = ultimo;
  const cuerpo = !esPremium() ? bloqueoPremium(modo === "pnj" ? "El generador de PNJ" : "El botín al azar")
    : modo === "pnj" ? (r ? `<div class="mr-gen-res"><h3>${esc(r.nombre)}</h3><p><small>${esc(r.especie)} · ${esc(r.oficio)} · actitud ${esc(r.actitud.toLowerCase())}</small></p>
        <p><b>Rasgo:</b> ${esc(r.rasgo)}</p><p><b>Voz:</b> ${esc(r.voz)}</p><p><b>Quiere:</b> ${esc(r.deseo)}</p><p><b>Secreto:</b> ${esc(r.secreto)}</p>
        <div class="mr-fila mr-gen-hoja"><label>Nivel <select data-mr-gen-pnv>${[1, 2, 3, 4, 5].map((n) => `<option ${n === nivelPnj ? "selected" : ""}>${n}</option>`).join("")}</select></label><button type="button" data-mr-gen-hoja>Crear su hoja (${esc({ guerrero: "guerrero", picaro: "pícaro", clerigo: "clérigo", bardo: "bardo", mago: "mago", druida: "druida" }[claseParaOficio(r.oficio)])})</button>${window.__grupoContacto ? `<button type="button" class="ghost" data-mr-gen-contacto>A contactos del grupo</button>` : ""}</div></div>` : "")
      : `<div class="mr-fila">${NIVELES.map(([k, n]) => `<button type="button" class="${k === nivel ? "on" : "ghost"}" data-mr-gen-nv="${k}">${n}</button>`).join("")}</div>
        ${r ? `<div class="mr-gen-res"><p><b>Monedas:</b> ${Object.entries(r.mon).map(([k, v]) => `${v} ${k}`).join(", ")}</p>${r.obj.length ? `<ul>${r.obj.map((o) => `<li>${esc(o)}</li>`).join("")}</ul>` : "<p>Sin objetos esta vez.</p>"}</div>` : ""}`;
  c.innerHTML = `<div class="mr-ventana mr-gen" role="dialog" aria-label="Generadores">
    <div class="mr-pj-cab"><h2>${modo === "pnj" ? "PNJ en un clic" : "Botín al azar"} ${etiquetaPremium()}</h2><button type="button" data-mr-gen-x aria-label="Cerrar">✕</button></div>
    <div class="mr-fila"><button type="button" class="${modo === "pnj" ? "on" : "ghost"}" data-mr-gen-modo="pnj">PNJ</button><button type="button" class="${modo === "tesoro" ? "on" : "ghost"}" data-mr-gen-modo="tesoro">Botín</button></div>
    ${cuerpo}
    ${esPremium() ? `<div class="mr-fila"><button type="button" data-mr-gen-otro>🎲 ${r ? "Otro" : modo === "pnj" ? "Generar PNJ" : "Generar botín"}</button>${r ? `<button type="button" class="ghost" data-mr-gen-copiar>Copiar</button><button type="button" class="ghost" data-mr-gen-diario>Al diario</button>${r.tipo === "tesoro" ? `<button type="button" class="ghost" data-mr-gen-botin>Al botín del grupo</button>` : ""}` : ""}</div>` : ""}
    <p class="mr-nota">${modo === "pnj" ? "Ideas para improvisar: cámbialas a tu gusto." : "Cantidades orientativas (tabla propia). Los objetos mágicos son del SRD."}</p></div>`;
}
const texto = () => (ultimo?.tipo === "pnj" ? textoPnj(ultimo) : ultimo ? textoTesoro(ultimo) : "");
async function alDiario() {
  const C = "rodeo.mesaderol.hojas/diario", m = await OBR.room.getMetadata(), dd = { dia: 1, mes: 0, anio: 1, e: [], ...(m[C] || {}) };
  dd.e.push({ id: Math.random().toString(36).slice(2, 8), t: texto().slice(0, 400), a: "Máster", id_a: await OBR.player.getId(), f: `${dd.dia}/${dd.mes + 1}/${dd.anio}` });
  while (JSON.stringify(dd).length > 6000 && dd.e.length) dd.e.shift();
  await OBR.room.setMetadata({ [C]: dd }); avisar("Anotado en el diario de la campaña.");
}
async function alBotin() {
  const m = await OBR.room.getMetadata(), b = m[BOTIN] && typeof m[BOTIN] === "object" ? { mon: { ...(m[BOTIN].mon || {}) }, obj: [...(m[BOTIN].obj || [])] } : { mon: {}, obj: [] };
  for (const [k, v] of Object.entries(ultimo.mon)) b.mon[k] = (+b.mon[k] || 0) + v;
  for (const o of ultimo.obj) if (b.obj.length < 40) b.obj.push({ id: Math.random().toString(36).slice(2, 8), n: o.slice(0, 60), c: 1, de: "Máster" });
  await OBR.room.setMetadata({ [BOTIN]: b }); avisar("Puesto en el botín del grupo.");
}
export function iniciarGeneradores(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar;
  document.addEventListener("change", (ev) => { if (ev.target.matches?.("[data-mr-gen-pnv]")) nivelPnj = +ev.target.value || 1; });
  (window.__menuExtra ||= []).push(() => (window.__rol === "GM" ? `<button data-mr-gen="pnj">PNJ en un clic ★</button><button data-mr-gen="tesoro">Botín al azar ★</button>` : ""));
  document.addEventListener("click", async (ev) => {
    const b = ev.target.closest("[data-mr-gen],[data-mr-gen-x],[data-mr-gen-modo],[data-mr-gen-otro],[data-mr-gen-nv],[data-mr-gen-copiar],[data-mr-gen-diario],[data-mr-gen-botin],[data-mr-gen-hoja],[data-mr-gen-contacto]");
    if (!b) { if (ev.target.id === "mr-gen-capa") capa().hidden = true; return; }
    const ds = b.dataset;
    try {
      if (ds.mrGen) { const mn = document.getElementById("mr-menu"); if (mn) mn.hidden = true; modo = ds.mrGen; ultimo = null; capa().hidden = false; }
      else if (ds.mrGenX !== undefined) { capa().hidden = true; return; }
      else if (ds.mrGenModo) { modo = ds.mrGenModo; ultimo = null; }
      else if (ds.mrGenNv) { nivel = ds.mrGenNv; ultimo = null; }
      else if (ds.mrGenOtro !== undefined) ultimo = modo === "pnj" ? pnj() : tesoro(nivel);
      else if (ds.mrGenCopiar !== undefined) { await navigator.clipboard.writeText(texto()).then(() => avisar("Copiado."), () => avisar("No se pudo copiar.")); return; }
      else if (ds.mrGenDiario !== undefined) { await alDiario(); return; }
      else if (ds.mrGenBotin !== undefined) { await alBotin(); return; }
      else if (ds.mrGenHoja !== undefined && ultimo?.tipo === "pnj") {
        const r = window.__personajes?.importarVarios?.([hojaPnj(ultimo, nivelPnj)]);
        avisar(r?.nombres?.length ? `Hoja de ${ultimo.nombre} creada: está en «Mis personajes» como PNJ.` : "No pude crear la hoja.", r?.nombres?.length ? "SUCCESS" : "WARNING"); return;
      }
      else if (ds.mrGenContacto !== undefined && ultimo?.tipo === "pnj") { await window.__grupoContacto({ n: ultimo.nombre, r: "neutral", d: `${ultimo.especie}, ${ultimo.oficio}. ${ultimo.rasgo}.` }); avisar("Añadido a los contactos del grupo."); return; }
      pintar();
    } catch (e) { avisar(String(e.message || e)); }
  });
}

// Desde la pantalla del máster (Encuentro): abre el botín al azar con el nivel del combate y lo genera.
export function abrirTesoro(n) {
  modo = "tesoro"; nivel = String(Math.max(1, Math.min(4, +n || 1)));
  ultimo = esPremium() ? tesoro(nivel) : null;
  capa().hidden = false; pintar();
}
