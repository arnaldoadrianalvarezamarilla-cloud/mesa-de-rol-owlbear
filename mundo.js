// Mundo (0.39), en la pantalla del máster: encuentros al azar por terreno, trampas y peligros,
// y viajes con clima. Desde la 0.46 lo automático es de pago (premium.js); gratis quedan la lista de
// trampas con sus CD y daños, quitar o mostrar las que ya estén en el mapa, y las duraciones. Textos propios; mecánicas inspiradas en el SRD 5.2.1 (CC-BY-4.0).
import { todos, dificultadDe } from "./bestiario.js?v=0.48.2";
import { estrenado } from "./estrenos.js?v=0.48.2";
import { maestroLibre, bloqueoPremium } from "./premium.js?v=0.48.2";
import { pedirTiradaDirecta } from "./mesa.js?v=0.48.2";
import { guardarGrupo, datosGrupo } from "./grupo.js?v=0.48.2";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const azar = (xs) => xs[Math.floor(Math.random() * xs.length)];
const d = (n) => 1 + Math.floor(Math.random() * n);
const META_T = "rodeo.mesaderol.hojas/trampa";
const DIARIO = "rodeo.mesaderol.hojas/diario";
let OBR = null, avisar = () => {}, sub = "Encuentros";
const repintar = () => window.__repintarMaestro?.("Mundo");

// ---------- Encuentros al azar ----------
export const TERRENOS = {
  "Bosque": ["wolf", "dire-wolf", "worg", "brown-bear", "black-bear", "giant-spider", "giant-wasp", "owlbear", "goblin", "hobgoblin", "bugbear", "bandit", "bandit-captain", "scout", "stirge", "harpy", "green-dragon-wyrmling"],
  "Camino": ["bandit", "bandit-captain", "thug", "guard", "scout", "spy", "noble", "knight", "cultist", "orc", "gnoll", "ogre", "veteran", "berserker", "worg"],
  "Cripta o ruinas": ["skeleton", "zombie", "ghoul", "ghast", "wight", "specter", "shadow", "mummy", "vampire-spawn", "wraith", "giant-rat", "swarm-of-rats", "cultist", "cult-fanatic", "gelatinous-cube", "mimic"],
  "Montaña": ["orc", "ogre", "hill-giant", "wyvern", "manticore", "harpy", "gargoyle", "red-dragon-wyrmling", "worg", "goblin", "berserker", "basilisk"],
  "Pantano": ["lizardfolk", "stirge", "giant-spider", "swarm-of-rats", "troll", "zombie", "ghoul", "giant-wasp", "giant-rat", "green-dragon-wyrmling"],
  "Ciudad": ["thug", "bandit", "guard", "spy", "assassin", "noble", "priest", "acolyte", "mage", "cultist", "cult-fanatic", "doppelganger", "giant-rat", "swarm-of-rats", "imp", "veteran", "knight"],
  "Tundra": ["white-dragon-wyrmling", "wolf", "dire-wolf", "berserker", "brown-bear", "troll", "hill-giant", "orc", "worg"],
  "Cavernas": ["kobold", "goblin", "bugbear", "gelatinous-cube", "mimic", "giant-spider", "minotaur", "basilisk", "ogre", "troll", "swarm-of-rats", "stirge", "gargoyle", "giant-rat"],
  "Desierto": ["gnoll", "giant-wasp", "mummy", "basilisk", "red-dragon-wyrmling", "bandit", "bandit-captain", "manticore", "hell-hound", "scout"],
  "Infernal": ["imp", "quasit", "hell-hound", "cultist", "cult-fanatic", "shadow", "specter", "gargoyle"],
};
const SITUACION = ["Los encuentran por sorpresa (emboscada).", "Están acampados y no esperan visitas.", "Pelean entre ellos o con otra criatura.", "Persiguen a alguien que pide ayuda.", "Custodian algo valioso.", "Están heridos o hambrientos: quizá se pueda negociar.", "Siguen el rastro del grupo desde hace rato.", "Cruzan el camino sin buscar pelea… todavía."];
let enc = { terreno: "Bosque", dif: 1, res: null };
function niveles() {
  try { const m = (localStorage.getItem("mr-enc-niveles") || "").match(/\d+/g)?.map(Number).filter((n) => n >= 1 && n <= 20); if (m?.length) return m; } catch {}
  const h = (window.__grupoMaestro?.() || []).map((r) => (String(r.clases || "").match(/\d+/g) || ["1"]).reduce((a, b) => a + +b, 0));
  return h.length ? h : [3, 3, 3, 3];
}
export function generarEncuentro(terreno, dif, nv = niveles()) {
  const ids = TERRENOS[terreno] || [], ms = todos().filter((m) => ids.includes(m.id) && m.xp > 0);
  const tope = dificultadDe(0, nv).b[dif], minimo = dif ? dificultadDe(0, nv).b[dif - 1] : tope * 0.5;
  let mejor = null;
  for (let intento = 0; intento < 60; intento++) {
    const tipos = Math.random() < 0.55 ? 1 : 2, el = [], usados = [];
    let xp = 0;
    for (let t = 0; t < tipos; t++) {
      const opciones = ms.filter((m) => !usados.includes(m.id) && xp + m.xp <= tope); if (!opciones.length) break;
      const m = azar(opciones); usados.push(m.id);
      const max = Math.min(8 - el.reduce((s, x) => s + x.c, 0), Math.floor((tope - xp) / m.xp));
      const c = Math.max(1, t === 0 && tipos === 2 ? 1 : d(Math.max(1, max)));
      el.push({ id: m.id, n: m.n, vd: m.vd, xp: m.xp, c }); xp += m.xp * c;
    }
    if (!el.length) continue;
    const puntaje = xp > tope ? -1 : xp >= minimo ? 2 - (tope - xp) / tope : xp / tope;
    if (!mejor || puntaje > mejor.p) mejor = { p: puntaje, el, xp };
  }
  if (!mejor) return null;
  return { ...mejor, nv, sit: azar(SITUACION), dificultad: dificultadDe(mejor.xp, nv).txt, terreno };
}
function encuentros() {
  if (!maestroLibre("encuentrosAzar")) return `${bloqueoPremium("El encuentro al azar")}
    <p class="mr-nota">Elige terreno y dificultad, y sale un encuentro a la medida de tu grupo, listo para el mapa.</p>
    <p>A mano sigue siendo gratis: elige las criaturas en el bestiario y mira la dificultad en Encuentro.</p><div class="mr-fila"><button data-mr-mun-ir="Bestiario">Ir al bestiario</button></div>`;
  const r = enc.res;
  return `<form class="mr-fila" data-mr-mun-enc><select name="t" aria-label="Terreno">${Object.keys(TERRENOS).map((t) => `<option ${t === enc.terreno ? "selected" : ""}>${t}</option>`).join("")}</select>
      <select name="d" aria-label="Dificultad">${["Baja", "Moderada", "Alta"].map((n, i) => `<option value="${i}" ${i === enc.dif ? "selected" : ""}>${n}</option>`).join("")}</select><button class="mr-prim">Generar</button></form>
    <small>Grupo: nivel ${esc(niveles().join(", "))} (se toma de las hojas abiertas o de los niveles escritos en Encuentro).</small>
    ${r ? `<div class="mr-enc-bloque"><h4>${esc(r.terreno)} · <span class="mr-dif mr-dif-${r.dificultad.toLowerCase()}"><b>${esc(r.dificultad)}</b></span> · ${r.xp} XP</h4>
      <ul class="mr-camp-l">${r.el.map((x) => `<li><span><b>${x.c} × ${esc(x.n)}</b><small>VD ${esc(x.vd)} · ${x.xp * x.c} XP</small></span></li>`).join("")}</ul>
      <p>💡 ${esc(r.sit)}</p><div class="mr-fila"><button class="mr-prim" data-mr-mun-mapa>Poner en el mapa</button><button data-mr-mun-plan>Llevar al plan</button><button class="ghost" data-mr-mun-otro>Otro</button></div></div>`
      : `<p class="mr-vacio">Elige terreno y dificultad. Usa las criaturas del SRD que hay en el bestiario.</p>`}`;
}
function alPlan() {
  const p = (enc.res?.el || []).map((x) => ({ id: x.id, c: x.c }));
  try { localStorage.setItem("mr-enc-plan", JSON.stringify(p)); } catch {}
}

// ---------- Trampas ----------
// dano: dados por escalón 1 (niveles 1–4); los escalones siguientes los multiplican (×2, ×4, ×6) y suben la CD.
export const TRAMPAS = [
  { id: "foso", n: "Foso oculto", i: "🕳", det: 12, sv: ["Destreza", 12], dano: [2, 6, "contundente"], fx: "Cae 3 m. Salir: Atletismo CD 12 o una cuerda.", des: "Tapar con tablones o marcar el borde." },
  { id: "estacas", n: "Foso con estacas", i: "🗡", det: 14, sv: ["Destreza", 13], dano: [3, 6, "perforante"], fx: "Caída más estacas en el fondo.", des: "Tapar o saltar (Atletismo CD 10)." },
  { id: "dardos", n: "Dardos envenenados", i: "🎯", det: 15, sv: ["Destreza", 13], dano: [2, 4, "veneno"], fx: "Salen de la pared al pisar una losa.", des: "Bloquear los agujeros o trabar la losa (herramientas de ladrón CD 15)." },
  { id: "aguja", n: "Aguja en la cerradura", i: "🔒", det: 15, sv: ["Constitución", 13], dano: [1, 10, "veneno"], fx: "Si falla: envenenado 1 hora.", des: "Herramientas de ladrón CD 15 antes de abrir." },
  { id: "red", n: "Red que cae", i: "🕸", det: 11, sv: ["Destreza", 11], dano: [0, 0, ""], fx: "Si falla: apresado. Escapar: FUE CD 10, o cortar la red (CA 10, 5 PG).", des: "Cortar el cable trampa." },
  { id: "techo", n: "Techo que se derrumba", i: "🪨", det: 13, sv: ["Destreza", 15], dano: [2, 10, "contundente"], fx: "La zona queda como terreno difícil.", des: "Apuntalar el techo o rodear la zona." },
  { id: "estatua", n: "Estatua que escupe fuego", i: "🔥", det: 15, sv: ["Destreza", 15], dano: [3, 10, "fuego"], fx: "Cono de 4,5 m frente a la estatua.", des: "Tapar la boca de la estatua o romper la losa que la activa." },
  { id: "roca", n: "Roca rodante", i: "⚫", det: 15, sv: ["Destreza", 15], dano: [4, 10, "contundente"], fx: "Si falla: derribado. Rueda por el pasillo hasta chocar.", des: "Trabar el mecanismo (CD 15) o calzar la roca." },
  { id: "runa", n: "Runa explosiva", i: "✴", det: 16, sv: ["Destreza", 14], dano: [5, 8, "trueno"], fx: "Estalla en 6 m alrededor al leerla o tocarla.", des: "Arcanos CD 15 para borrarla sin activarla." },
  { id: "gas", n: "Gas somnífero", i: "💨", det: 14, sv: ["Constitución", 13], dano: [0, 0, ""], fx: "Si falla: inconsciente 10 minutos (despierta si recibe daño o lo sacuden).", des: "Tapar los conductos o contener la respiración." },
  { id: "cuchillas", n: "Pared de cuchillas", i: "⚔", det: 15, sv: ["Destreza", 15], dano: [3, 10, "cortante"], fx: "Cuchillas giratorias que barren el pasillo.", des: "Trabar las ruedas (CD 15)." },
  { id: "aceite", n: "Suelo de aceite", i: "🛢", det: 10, sv: ["Destreza", 12], dano: [0, 0, ""], fx: "Si falla: derribado. Con una chispa arde: 2d6 de fuego por turno.", des: "Echar arena o rodear la zona." },
];
const ESCALON = [["Niveles 1–4", 1, 0], ["Niveles 5–10", 2, 2], ["Niveles 11–16", 4, 4], ["Niveles 17–20", 6, 6]];
export const datosTrampa = (t, e = 0) => { const [, mult, extra] = ESCALON[e] || ESCALON[0]; return { det: t.det + extra, sv: [t.sv[0], t.sv[1] + extra], dano: t.dano[0] ? `${t.dano[0] * mult}d${t.dano[1]}` : "", tipo: t.dano[2] }; };
let escalon = 0, enMapa = [], trSalida = "";
async function sdk() { const m = await import("https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm"); if (!m.buildShape) throw new Error("Poner trampas solo funciona dentro de Owlbear."); return m; }
async function leerTrampas() { try { enMapa = (await OBR.scene.items.getItems()).filter((i) => i.metadata?.[META_T]); } catch { enMapa = []; } }
async function ponerTrampa(t) {
  const s = await sdk(), dpi = await OBR.scene.grid.getDpi();
  const w = await OBR.viewport.getWidth(), h = await OBR.viewport.getHeight(), c = await OBR.viewport.inverseTransformPoint({ x: w / 2, y: h / 2 });
  const pos = { x: Math.round(c.x / dpi) * dpi + dpi / 2, y: Math.round(c.y / dpi) * dpi + dpi / 2 };
  const forma = s.buildShape().shapeType("CIRCLE").width(dpi).height(dpi).fillColor("#c8282f").fillOpacity(0.3).strokeColor("#c8282f").strokeWidth(4).strokeDash([12, 8])
    .position(pos).layer("PROP").visible(false).name(`Trampa: ${t.n}`).metadata({ [META_T]: { id: t.id, e: escalon } }).build();
  const items = [forma];
  if (s.buildText) items.push(s.buildText().plainText(`${t.i} ${t.n}`).textType("PLAIN").fontSize(Math.round(dpi / 6)).textAlign("CENTER").width(dpi * 2).height("AUTO")
    .position({ x: pos.x - dpi, y: pos.y + dpi / 2 }).layer("TEXT").visible(false).locked(true).disableHit(true).attachedTo(forma.id).name(`Trampa: ${t.n} (nombre)`).build());
  await OBR.scene.items.addItems(items);
  trSalida = `${t.n} colocada (oculta para los jugadores) en el centro de tu vista.`;
}
function quienLaVe(det) {
  const hs = window.__grupoMaestro?.() || []; if (!hs.length) return "";
  const ven = hs.filter((r) => (r.pas ?? 10) >= det).map((r) => r.pj || r.jugador);
  return ven.length ? `👁 La notan con su Percepción pasiva: <b>${esc(ven.join(", "))}</b>` : "👁 Nadie la nota con su Percepción pasiva.";
}
function trampas() {
  const libre = maestroLibre("trampas");
  return `${libre ? "" : bloqueoPremium("Poner trampas en el mapa")}<div class="mr-fila"><label>Para <select data-mr-mun-escalon>${ESCALON.map(([n], i) => `<option value="${i}" ${i === escalon ? "selected" : ""}>${n}</option>`).join("")}</select></label><small>La CD y el daño se ajustan al nivel.</small></div>
    ${trSalida ? `<div class="mr-ultimo">${esc(trSalida)}</div>` : ""}
    ${enMapa.length ? `<div class="mr-enc-bloque"><h4>En el mapa</h4><ul class="mr-camp-l">${enMapa.map((it) => { const m = it.metadata[META_T], t = TRAMPAS.find((x) => x.id === m.id); if (!t) return ""; const x = datosTrampa(t, m.e);
      return `<li><span><b>${t.i} ${esc(t.n)}</b>${it.visible === false ? " <small>🙈 oculta</small>" : " <small>👁 a la vista</small>"}<small>${quienLaVe(x.det)}</small></span><span class="mr-fila">${libre ? `<button data-mr-tr-activar="${esc(it.id)}">Activar</button>` : ""}${it.visible === false ? `<button data-mr-tr-revelar="${esc(it.id)}">Mostrar</button>` : ""}<button class="ghost" data-mr-tr-quitar="${esc(it.id)}" aria-label="Quitar">✕</button></span></li>`; }).join("")}</ul></div>` : ""}
    <div class="mr-trampas">${TRAMPAS.map((t) => { const x = datosTrampa(t, escalon); return `<div class="mr-trampa"><b>${t.i} ${esc(t.n)}</b>
      <small><span>Detectar: Percepción o Investigación CD ${x.det}</span> · <span>Salvación de ${x.sv[0]} CD ${x.sv[1]}</span>${x.dano ? ` · <span>${x.dano}</span> <span>de ${x.tipo} (mitad si la supera)</span>` : ""}</small>
      <p>${esc(t.fx)} <i><span>Desactivar:</span> <span>${esc(t.des)}</span></i></p>${libre ? `<button data-mr-tr-poner="${t.id}">Esconder en el mapa</button>` : ""}</div>`; }).join("")}</div>
    <p class="mr-nota">${libre ? "La trampa queda oculta: solo tú la ves en el mapa. «Activar» pide la salvación a la mesa y tira el daño." : "A mano sigue siendo gratis: usa estos datos, pide la salvación en la pestaña Mesa y tira el daño."}</p>`;
}

// ---------- Viaje y clima ----------
const RITMO = { rapido: ["Rápido", 30, "−5 a la Percepción pasiva"], normal: ["Normal", 24, ""], lento: ["Lento", 18, "Pueden avanzar con sigilo"] };
const CLIMA = {
  Templado: [["Despejado", ""], ["Nublado", ""], ["Lluvia", "Desventaja en Percepción con el oído y la vista lejana; fuegos al aire libre se apagan."], ["Niebla", "Zona ligeramente oscura más allá de 9 m."], ["Tormenta", "Viento fuerte: desventaja en ataques a distancia; sin vuelo no mágico."], ["Viento fuerte", "Desventaja en ataques a distancia y en Percepción con el oído."]],
  Frío: [["Despejado y helado", "Sin abrigo: salvación de CON CD 10 cada hora o 1 nivel de agotamiento."], ["Nevada", "Terreno difícil; zona ligeramente oscura."], ["Ventisca", "Terreno difícil, zona muy oscura más allá de 9 m, desventaja a distancia."], ["Gris y frío", ""], ["Viento helado", "Desventaja en ataques a distancia."]],
  Cálido: [["Calor", "Con armadura pesada o sin agua: salvación de CON CD 5 (+1 por hora) o agotamiento."], ["Lluvia tropical", "Terreno embarrado: difícil."], ["Bochorno", ""], ["Tormenta eléctrica", "Desventaja a distancia; rayos lejanos."]],
  Desierto: [["Sol abrasador", "Sin agua: salvación de CON CD 5 (+1 por hora) o agotamiento."], ["Tormenta de arena", "Zona muy oscura; desventaja en Percepción; terreno difícil."], ["Noche helada", "Sin abrigo: salvación de CON CD 10 o agotamiento."], ["Calma", ""]],
};
let viaje = { km: 72, ritmo: "normal", extra: 0, clima: "Templado", gente: 0, res: null };
const gente = () => viaje.gente || (window.__grupoMaestro?.() || []).length || 4;
function planearViaje() {
  const [, kmDia] = RITMO[viaje.ritmo], horas = 8 + viaje.extra, porDia = Math.round(kmDia * (horas / 8));
  const dias = Math.max(1, Math.ceil(viaje.km / porDia)), climas = Array.from({ length: Math.min(dias, 14) }, () => azar(CLIMA[viaje.clima]));
  viaje.res = { dias, porDia, climas, raciones: dias * gente(), cd: viaje.extra ? 10 + viaje.extra : 0 };
}
function viajes() {
  if (!maestroLibre("viaje")) return `${bloqueoPremium("El viaje automático")}
    <p class="mr-nota">Calcula los días y las raciones, sortea el clima de cada día y avanza el calendario.</p>
    <p>A mano sigue siendo gratis. Ritmos para 8 horas de marcha:</p>
    <ul>${Object.values(RITMO).map(([n, km, e]) => `<li><b>${n}</b> <span>${km} km</span> <span>por día</span>${e ? ` <small>${esc(e)}</small>` : ""}</li>`).join("")}</ul>`;
  const r = viaje.res, rac = (datosGrupo().co?.o || []).find((o) => /raci/i.test(o.n));
  return `<form class="mr-viaje" data-mr-mun-viaje><label>Distancia <input name="km" type="number" min="1" value="${viaje.km}" style="width:70px"> km</label>
      <label>Ritmo <select name="ritmo">${Object.entries(RITMO).map(([k, [n, km]]) => `<option value="${k}" ${k === viaje.ritmo ? "selected" : ""}>${n} (${km} km/día)</option>`).join("")}</select></label>
      <label>Marcha forzada <select name="extra">${[0, 1, 2, 3, 4].map((h) => `<option value="${h}" ${h === viaje.extra ? "selected" : ""}>${h ? `+${h} h al día` : "No"}</option>`).join("")}</select></label>
      <label>Clima <select name="clima">${Object.keys(CLIMA).map((c) => `<option ${c === viaje.clima ? "selected" : ""}>${c}</option>`).join("")}</select></label>
      <label>Viajeros <input name="gente" type="number" min="1" max="20" value="${gente()}" style="width:52px"></label><button class="mr-prim">Planear</button></form>
    ${r ? `<div class="mr-enc-bloque"><h4>${r.dias} día${r.dias > 1 ? "s" : ""} de viaje · ${r.porDia} km por día</h4>
      <p>🍞 Hacen falta <b>${r.raciones} raciones</b> (${gente()} viajeros). En el cofre del grupo: <b>${rac ? rac.c : 0}</b>${rac && rac.c < r.raciones ? " — ⚠ no alcanzan" : ""}.</p>
      ${RITMO[viaje.ritmo][2] ? `<p>🚶 ${esc(RITMO[viaje.ritmo][2])}.</p>` : ""}
      ${r.cd ? `<p>🥵 Marcha forzada: al final de cada día, salvación de Constitución CD ${r.cd} o 1 nivel de agotamiento. <button data-mr-mun-pedir-con>Pedir la salvación a la mesa</button></p>` : ""}
      <ol class="mr-clima">${r.climas.map(([c, e], i) => `<li><b>Día ${i + 1}:</b> ${esc(c)}${e ? ` <small>${esc(e)}</small>` : ""}</li>`).join("")}</ol>
      <div class="mr-fila"><button class="mr-prim" data-mr-mun-viajar>Hacer el viaje</button><small>Avanza el calendario del diario, anota el viaje y gasta raciones del cofre.</small></div></div>` : ""}`;
}
async function hacerViaje() {
  const r = viaje.res; if (!r) return;
  // Primero las raciones: si no se puede guardar el cofre, no se avanza el calendario.
  let gastadas = 0;
  await guardarGrupo((x) => { const o = x.co.o.find((y) => /raci/i.test(y.n)); if (o) { gastadas = Math.min(o.c, r.raciones); o.c -= gastadas; if (o.c <= 0) x.co.o = x.co.o.filter((y) => y !== o); x.co.h.push(`Viaje: se comieron ${gastadas} raciones`); } });
  const m = await OBR.room.getMetadata(), dia = { dia: 1, mes: 0, anio: 1, e: [], ...(m[DIARIO] || {}) };
  const nm = (dia.meses || []).length || 12; let total = (dia.anio * nm + dia.mes) * 30 + (dia.dia - 1) + r.dias;
  dia.dia = (total % 30) + 1; total = Math.floor(total / 30); dia.mes = total % nm; dia.anio = Math.floor(total / nm);
  const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
  const f = `${dia.dia} de ${(dia.meses || MESES)[dia.mes] || "?"}, año ${dia.anio}`;
  dia.e.push({ id: Math.random().toString(36).slice(2, 8), t: `Viaje de ${viaje.km} km en ${r.dias} día${r.dias > 1 ? "s" : ""}. Clima: ${r.climas.map((c) => c[0]).join(", ")}.`, a: "Máster", id_a: "", f });
  while (JSON.stringify(dia).length > 6000 && dia.e.length) dia.e.shift();
  try { await OBR.room.setMetadata({ [DIARIO]: dia }); }
  catch (e) {
    // El diario no se pudo guardar: devolver las raciones para que reintentar no las gaste dos veces.
    if (gastadas) await guardarGrupo((x) => { const o = x.co.o.find((y) => /raci/i.test(y.n)); if (o) o.c += gastadas; else x.co.o.push({ id: Math.random().toString(36).slice(2, 8), n: "Raciones", c: gastadas, de: "Máster" }); x.co.h.push(`Viaje cancelado: vuelven ${gastadas} raciones`); }).catch(() => {});
    throw e;
  }
  avisar(`Viaje hecho: ${r.dias} días. Hoy es ${f}. Raciones gastadas del cofre: ${gastadas}${gastadas < r.raciones ? ` (faltaron ${r.raciones - gastadas})` : ""}.`);
  viaje.res = null;
}

export function mundoHtml() {
  const S = { Encuentros: ["Encuentro al azar ★", encuentros], Trampas: ["Trampas ★", trampas], Viaje: ["Viaje y clima ★", viajes], Duraciones: ["Duraciones y luz", () => window.__duracionesHtml?.() || ""] };
  if (!estrenado("mundo")) return S.Duraciones[1]();
  return `<div class="mr-mae-sub">${Object.entries(S).map(([k, [n]]) => `<button data-mr-mun-sub="${k}" class="${k === sub ? "on" : ""}" aria-pressed="${k === sub}">${n}</button>`).join("")}</div>${S[sub][1]()}`;
}

export function iniciarMundo(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar;
  try { OBR.scene?.items?.onChange?.((its) => { const n = its.filter((i) => i.metadata?.[META_T]); if (JSON.stringify(n.map((i) => [i.id, i.visible])) !== JSON.stringify(enMapa.map((i) => [i.id, i.visible]))) { enMapa = n; if (sub === "Trampas") repintar(); } }); } catch {}
  document.addEventListener("submit", (ev) => {
    const f = ev.target;
    if (f.matches?.("[data-mr-mun-enc]")) { ev.preventDefault(); if (!maestroLibre("encuentrosAzar")) return repintar(); enc.terreno = f.t.value; enc.dif = +f.d.value; enc.res = generarEncuentro(enc.terreno, enc.dif); if (!enc.res) avisar("No hay criaturas que entren en ese presupuesto: prueba otra dificultad o terreno."); return repintar(); }
    if (f.matches?.("[data-mr-mun-viaje]")) { ev.preventDefault(); if (!maestroLibre("viaje")) return repintar(); viaje = { ...viaje, km: Math.max(1, +f.km.value || 1), ritmo: f.ritmo.value, extra: +f.extra.value || 0, clima: f.clima.value, gente: Math.max(1, +f.gente.value || 1) }; planearViaje(); return repintar(); }
  });
  document.addEventListener("change", (ev) => { if (ev.target.matches?.("[data-mr-mun-escalon]")) { escalon = +ev.target.value || 0; repintar(); } });
  document.addEventListener("click", async (ev) => {
    const t = ev.target; if (!t.closest("#mr-maestro-capa")) return;
    const s = t.closest("[data-mr-mun-sub]"); if (s) { sub = s.dataset.mrMunSub; if (sub === "Trampas") await leerTrampas(); return repintar(); }
    const ir = t.closest("[data-mr-mun-ir]"); if (ir) return window.__maestroIr?.(ir.dataset.mrMunIr);
    // Una pantalla pintada antes de que cambie el plan no debe saltarse el bloqueo.
    const pide = t.closest("[data-mr-mun-otro],[data-mr-mun-plan],[data-mr-mun-mapa]") ? "encuentrosAzar" : t.closest("[data-mr-tr-poner],[data-mr-tr-activar]") ? "trampas" : t.closest("[data-mr-mun-pedir-con],[data-mr-mun-viajar]") ? "viaje" : "";
    if (pide && !maestroLibre(pide)) return repintar();
    try {
      if (t.closest("[data-mr-mun-otro]")) { enc.res = generarEncuentro(enc.terreno, enc.dif); return repintar(); }
      if (t.closest("[data-mr-mun-plan]")) { alPlan(); return window.__maestroIr?.("Encuentro"); }
      if (t.closest("[data-mr-mun-mapa]")) { alPlan(); window.__maestroIr?.("Encuentro"); setTimeout(() => document.querySelector("[data-mr-plan-poner]")?.click(), 150); return; }
      const tp = t.closest("[data-mr-tr-poner]"); if (tp) { await ponerTrampa(TRAMPAS.find((x) => x.id === tp.dataset.mrTrPoner)); await leerTrampas(); return repintar(); }
      const ta = t.closest("[data-mr-tr-activar]");
      if (ta) { const it = enMapa.find((i) => i.id === ta.dataset.mrTrActivar), m = it?.metadata[META_T], tr = TRAMPAS.find((x) => x.id === m?.id); if (!tr) return;
        const x = datosTrampa(tr, m.e);
        await pedirTiradaDirecta(`Salvación de ${x.sv[0]}`, x.sv[1]);
        let dano = ""; if (x.dano && window.__tirarNotacion) { const r = await window.__tirarNotacion(x.dano, `${tr.i} ${tr.n} · daño`); dano = ` Daño: ${r.total} de ${x.tipo} (mitad si superan la salvación).`; }
        trSalida = `💥 ${tr.n}: salvación de ${x.sv[0]} CD ${x.sv[1]} pedida a la mesa (resultados en la pestaña Mesa).${dano} ${tr.fx}`;
        await OBR.scene.items.updateItems([it.id], (xs) => { for (const y of xs) y.visible = true; }); await leerTrampas(); return repintar(); }
      const tv = t.closest("[data-mr-tr-revelar]"); if (tv) { await OBR.scene.items.updateItems([tv.dataset.mrTrRevelar], (xs) => { for (const y of xs) y.visible = true; }); await leerTrampas(); return repintar(); }
      const tq = t.closest("[data-mr-tr-quitar]"); if (tq) { const hijos = (await OBR.scene.items.getItems()).filter((i) => i.attachedTo === tq.dataset.mrTrQuitar).map((i) => i.id); await OBR.scene.items.deleteItems([tq.dataset.mrTrQuitar, ...hijos]); await leerTrampas(); return repintar(); }
      if (t.closest("[data-mr-mun-pedir-con]")) return pedirTiradaDirecta("Salvación de Constitución", viaje.res?.cd || 10);
      if (t.closest("[data-mr-mun-viajar]")) { await hacerViaje(); return repintar(); }
    } catch (e) { trSalida = e.message || String(e); avisar(trSalida); repintar(); }
  });
}
