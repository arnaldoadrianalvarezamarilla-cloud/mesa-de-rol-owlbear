// Hoja unida a su ficha del mapa (0.35):
//  · «Unir a la ficha seleccionada»: los PG, PG temporales, CA y condiciones de la hoja se copian
//    a la ficha (barra de «Stat Bubbles for D&D» y fila de iconos), y si el máster cambia los PG
//    de la ficha, la hoja se entera.
//  · Condiciones con iconos, desde la hoja (las tuyas) o desde el menú contextual de cualquier ficha.
//  · Objetivo: eliges una ficha; los ataques dicen si impactan contra su CA y el daño se resta
//    con un clic (barra de resultado, fuera de <main> para no despertar el redibujo).
import { CONDICIONES, META_PJ, META_COND, BURBUJAS, vidaDe, condDe, aplicarDano, pintarIconos, defensasDe, ajustarDano, salvacionDe, tipoDano } from "./mapa.js?v=0.42.0";
// Owl Trackers (otra extensión de Owlbear): barras y números sobre la ficha. Escribimos solo los nuestros (id "mr-…").
const OWL = "com.owl-trackers/trackers";
const pref = (k, def) => { try { const v = localStorage.getItem(k); return v == null ? def : v; } catch { return def; } };
const guardarPref = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const barrasModo = () => pref("mr-barras", "bubbles");     // bubbles | owl | ambas
const autoDano = () => pref("mr-auto-dano", "0") === "1";  // restar el daño sin preguntar
const seguirSel = () => pref("mr-obj-sel", "1") === "1";    // la ficha que seleccionas pasa a ser el objetivo

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let OBR = null, avisar = () => {}, rol = "PLAYER", yo = "";
let fichas = [];            // fichas con PG/CA conocidos (para el objetivo)
let firmaLista = "";        // para redibujar la tarjeta solo si cambian nombres o CA
let objetivo = "";          // id de la ficha objetivo (solo en este navegador)
let enviado = null;         // lo último que la hoja escribió en su ficha
let enviando = false;

const H = () => window.__hojas;
const D = () => H().getD();
const condHoja = (d) => ({ l: Array.isArray(d.cond?.l) ? d.cond.l : [], agot: +d.cond?.agot || 0 });

// ---------- Tarjeta en la pestaña Principal ----------
function tarjeta(d) {
  const ficha = d.token && fichas.find((f) => f.id === d.token) || null, c = condHoja(d);
  const union = d.token
    ? `<div class="mr-mapa-fila">🔗 Unida a <b>${esc(ficha ? ficha.name : "tu ficha")}</b>${ficha ? "" : " <small>(no está en esta escena)</small>"} <button class="ghost" type="button" data-mr-desunir>Separar</button></div>`
    : `<div class="mr-mapa-fila"><span>Selecciona tu ficha en el mapa y pulsa:</span> <button type="button" data-mr-unir>🔗 Unir a la ficha seleccionada</button></div>`;
  const chips = CONDICIONES.map(([k, n, i, t]) => `<button type="button" class="mr-cond ${c.l.includes(k) ? "on" : ""}" data-mr-cond="${k}" title="${esc(t)}" aria-pressed="${c.l.includes(k)}">${i} ${esc(n)}</button>`).join("");
  const agot = `<span class="mr-cond-agot">😩 Cansancio <button type="button" class="ghost" data-mr-agot="-1" aria-label="Menos cansancio">−</button><b>${c.agot}</b><button type="button" class="ghost" data-mr-agot="1" aria-label="Más cansancio">+</button></span>`;
  const otras = fichas.filter((f) => f.id !== d.token && f.ca);
  const sel = `<label class="mr-campo mr-obj"><span>🎯 Objetivo de tus ataques</span><select data-mr-obj><option value="">— Ninguno (sin comprobar la CA) —</option>${otras.map((f) => `<option value="${esc(f.id)}" ${f.id === objetivo ? "selected" : ""}>${esc(f.name)} · CA ${esc(f.ca)}</option>`).join("")}</select></label>`;
  const opciones = `<details class="mr-obj-op"><summary>⚙ Ataque automático y barras</summary>
    <label class="mr-check-l"><input type="checkbox" data-mr-pref="mr-obj-sel" ${seguirSel() ? "checked" : ""}> La ficha que selecciono en el mapa es mi objetivo</label>
    <label class="mr-check-l"><input type="checkbox" data-mr-pref="mr-auto-dano" ${autoDano() ? "checked" : ""}> Restar el daño solo al impactar (con resistencias y salvaciones)</label>
    <label class="mr-campo"><span>Barras sobre mi ficha</span><select data-mr-barras>${[["bubbles", "Stat Bubbles for D&D"], ["owl", "Owl Trackers"], ["ambas", "Las dos"]].map(([k, n]) => `<option value="${k}" ${barrasModo() === k ? "selected" : ""}>${n}</option>`).join("")}</select></label>
    <p class="mr-nota">Activa en la sala la extensión que elijas (Stat Bubbles o Owl Trackers) para ver las barras. El orden de turnos usa Initiative Tracker y los dados, Dice+.</p></details>`;
  return `<div class="card mr-mapa"><h3>En el mapa</h3>${union}
    ${window.__tacticaHtml ? window.__tacticaHtml(d) : ""}
    <div class="mr-conds">${chips}${agot}</div>
    ${otras.length ? sel + `<button type="button" class="ghost mr-obj-sel" data-mr-obj-sel>🎯 Usar la ficha seleccionada</button>` : `<p class="mr-nota">Cuando haya fichas con CA en la escena (del bestiario, de otras hojas o con Stat Bubbles) podrás elegir un objetivo y tus ataques dirán si impactan.</p>`}
    ${opciones}</div>`;
}

// ---------- Hoja → ficha ----------
function estadoHoja() {
  const d = D(), info = H().info(), pgMax = info.pgMax, pg = Math.max(0, pgMax - (d.dano || 0));
  const nv = Array.isArray(d.mcNiv) && d.mcNiv.length ? d.mcNiv.length : +d.nivel || 1;
  return { pj: { n: d.nombre || "Personaje", pg, pgMax, tmp: d.tmp || 0, ca: info.ca, jugador: yo, nv }, cond: { ...condHoja(d), conc: d.conc || "" }, barras: barrasModo() };
}
async function enviar(forzar) {
  const d = D(); if (!d.token || enviando) return;
  const e = estadoHoja(), firma = JSON.stringify(e);
  if (!forzar && enviado && firma === enviado.firma) return;
  if (!fichas.some((f) => f.id === d.token) && !forzar) return;
  enviando = true;
  try {
    const condCambia = !enviado || JSON.stringify(enviado.cond) !== JSON.stringify(e.cond);
    await OBR.scene.items.updateItems([d.token], (its) => { for (const it of its) {
      it.metadata[META_PJ] = e.pj; it.metadata[META_COND] = e.cond;
      const bub = e.barras !== "owl";
      if (bub) it.metadata[BURBUJAS] = { ...(it.metadata[BURBUJAS] || {}), health: e.pj.pg, "max health": e.pj.pgMax, "temporary health": e.pj.tmp, "armor class": e.pj.ca, hide: false };
      const otros = (Array.isArray(it.metadata[OWL]) ? it.metadata[OWL] : []).filter((t) => !String(t?.id).startsWith("mr-"));
      if (e.barras !== "bubbles") it.metadata[OWL] = [...owlTrackers(e.pj), ...otros];
      else if (otros.length) it.metadata[OWL] = otros; else delete it.metadata[OWL];
    } });
    enviado = { ...e, firma };
    if (condCambia) await pintarIconos(OBR, [d.token]);
  } catch (err) { console.warn("No se pudo actualizar la ficha", err); }
  enviando = false;
}

function owlTrackers(pj) {
  return [{ id: "mr-pg", variant: "value-max", name: "PG", value: pj.pg, max: pj.pgMax, color: 2, showOnMap: true },
    { id: "mr-ca", variant: "value", name: "CA", value: +pj.ca || 10, color: 5, showOnMap: true },
    ...(pj.tmp ? [{ id: "mr-tmp", variant: "value", name: "PG temp.", value: pj.tmp, color: 7, showOnMap: true }] : [])];
}
const owlDe = (it, id) => (Array.isArray(it.metadata?.[OWL]) ? it.metadata[OWL] : []).find((t) => t?.id === id);

// ---------- Ficha → hoja (el máster u otro jugador cambió los PG o las condiciones) ----------
function recibir(it) {
  if (!enviado || enviando) return;
  const d = D(), m = it.metadata || {}, pj = m[META_PJ], b = m[BURBUJAS];
  if (!pj) return;
  let pg = +pj.pg, tmp = +pj.tmp || 0;
  if (b && +b.health !== enviado.pj.pg && +b.health !== pg) pg = +b.health; // editado en la burbuja
  if (b && b["temporary health"] != null && +b["temporary health"] !== enviado.pj.tmp && +b["temporary health"] !== tmp) tmp = +b["temporary health"];
  const op = owlDe(it, "mr-pg"), ot = owlDe(it, "mr-tmp"); // editado en Owl Trackers
  if (op && +op.value !== enviado.pj.pg && +op.value !== pg) pg = Math.max(0, +op.value || 0);
  if (ot && +ot.value !== enviado.pj.tmp && +ot.value !== tmp) tmp = Math.max(0, +ot.value || 0);
  const c = condDe(it), cambios = {};
  if (pg !== enviado.pj.pg || tmp !== enviado.pj.tmp) {
    const pgMax = H().info().pgMax, antes = Math.max(0, pgMax - (d.dano || 0)), q = antes - pg;
    cambios.dano = Math.max(0, Math.min(pgMax, pgMax - pg)); cambios.tmp = Math.max(0, tmp);
    if (pg <= 0 && antes > 0) cambios.muerte = { e: 0, f: 0 };
    if (q > 0 && d.conc) { if (pg <= 0) cambios.conc = ""; else cambios.concPend = q; }
    avisar(q > 0 ? `${d.nombre || "Tu personaje"} recibe ${q} de daño (queda en ${pg} PG).` : q < 0 ? `${d.nombre || "Tu personaje"} recupera ${-q} PG.` : "Tus PG temporales cambiaron.");
  }
  if (JSON.stringify((c.l || []).slice().sort()) !== JSON.stringify(enviado.cond.l.slice().sort()) || (+c.agot || 0) !== enviado.cond.agot)
    cambios.cond = { l: (c.l || []).filter((k) => CONDICIONES.some(([x]) => x === k)), agot: Math.max(0, Math.min(6, +c.agot || 0)) };
  if (!Object.keys(cambios).length) return;
  H().setD({ ...d, ...cambios });
  enviado = null; // se reenvía el estado nuevo, ya coherente
}

// ---------- Escena ----------
function leer(items) {
  fichas = items.filter((i) => i.layer === "CHARACTER" && (rol === "GM" || i.visible !== false)).map((i) => ({ id: i.id, name: i.name || "Ficha", ca: vidaDe(i)?.ca || null, item: i }));
  if (objetivo && !fichas.some((f) => f.id === objetivo)) objetivo = "";
  const firma = JSON.stringify(fichas.map((f) => [f.id, f.name, f.ca]));
  if (firma !== firmaLista) { firmaLista = firma; H().setD(D()); }
  const t = D().token && items.find((i) => i.id === D().token);
  if (t) recibir(t);
}

// ---------- Objetivo y resultado ----------
export const objetivoActual = () => (objetivo && fichas.find((f) => f.id === objetivo)) || null;
// ¿Impacta? 20 natural siempre, 1 natural nunca, si no, total ≥ CA.
export function resolver(total, d20) {
  const o = objetivoActual(); if (!o || !o.ca) return null;
  const impacta = d20 === 20 || (d20 !== 1 && total >= o.ca);
  return { impacta, ca: o.ca, nombre: o.name, id: o.id };
}
function barra() {
  let b = document.getElementById("mr-golpe");
  if (!b) { b = document.createElement("div"); b.id = "mr-golpe"; b.hidden = true; b.setAttribute("role", "status"); document.body.appendChild(b); }
  return b;
}
let pendienteSalv = null;
// Muestra el resultado con botones para restar el daño al objetivo. Con criaturas del bestiario
// (o de un compendio) aplica sus resistencias, vulnerabilidades e inmunidades y tira su salvación.
export function mostrar({ titulo, texto, dano = 0, mitad = false, tipo = "", salv = null }) {
  const o = objetivoActual(), b = barra();
  const def = o ? defensasDe(o.item) : null, notas = [];
  let base = dano, supera = null;
  if (o && salv?.k && def && dano > 0) { // salvación del monstruo, tirada aquí mismo
    const bon = salvacionDe(def, salv.k) ?? 0, d20 = 1 + Math.floor(Math.random() * 20), tot = d20 + bon;
    supera = d20 !== 1 && (d20 === 20 || tot >= salv.cd);
    notas.push(`salvación de ${salv.n || salv.k}: ${d20}${bon ? (bon > 0 ? "+" : "−") + Math.abs(bon) : ""} = ${tot} contra CD ${salv.cd}, ${supera ? "la supera" : "falla"}`);
    if (supera) base = mitad ? Math.floor(dano / 2) : 0;
  }
  const aj = def ? ajustarDano(def, tipo, base) : { n: base, nota: "" };
  if (aj.nota) notas.push(aj.nota);
  const n = aj.n, tp = tipoDano(tipo);
  const extra = notas.length ? ` (${notas.join("; ")})` : "";
  let botones = "";
  if (o && dano > 0) {
    if (supera !== null || def) botones = `<button type="button" data-mr-aplicar="${n}">− ${n} PG a ${esc(o.name)}</button>`;
    else botones = `<button type="button" data-mr-aplicar="${dano}">− ${dano} PG a ${esc(o.name)}</button>${mitad ? `<button type="button" class="ghost" data-mr-aplicar="${Math.floor(dano / 2)}">− ${Math.floor(dano / 2)} (superó la salvación)</button>` : ""}`;
  }
  pendienteSalv = null;
  if (o && salv?.k && !def && o.item?.metadata?.[META_PJ] && o.id !== D().token && window.__area) {
    pendienteSalv = { it: o.item, d: { titulo, k: salv.k, cd: salv.cd, dano, mitad: !!mitad, tipo } };
    botones = `<button type="button" data-mr-pedir-salv>🛡 Pedir su salvación</button>` + botones;
  }
  b.innerHTML = `<div><b>${esc(titulo)}</b> ${esc(texto)}${tp && dano > 0 ? ` <small>${esc(tp)}</small>` : ""}${esc(extra)}</div><div class="mr-golpe-bt">${botones}<button type="button" class="ghost" data-mr-golpe-x aria-label="Cerrar">✕</button></div>`;
  b.hidden = false;
  // Automático: con defensas conocidas (o sin salvación pendiente) se resta sin preguntar.
  // Con salvación pedida y sin defensas conocidas no se sabe si la supera: se espera al botón.
  if (o && dano > 0 && autoDano() && (def || (!mitad && !salv?.k))) aplicar(def ? n : dano);
}
async function aplicar(n) {
  const o = objetivoActual(), b = barra(); if (!o) return;
  try {
    const r = await aplicarDano(OBR, o.id, n);
    if (!r) { b.querySelector(".mr-golpe-bt").innerHTML = "<span>Esa ficha no tiene PG que restar.</span>"; return; }
    const oculto = r.tipo === "monstruo" && rol !== "GM";
    const estado = r.pg <= 0 ? "cae a 0 PG" : oculto ? (r.pg <= r.pgMax / 2 ? "está malherido" : "sigue en pie") : `queda en ${r.pg} / ${r.pgMax} PG`;
    b.querySelector(".mr-golpe-bt").innerHTML = `<span>✔ ${esc(r.nombre)} recibe ${n} de daño y ${estado}.</span><button type="button" class="ghost" data-mr-golpe-x aria-label="Cerrar">✕</button>`;
    window.__sesion?.anotar?.({ derrotas: r.pg <= 0 ? 1 : 0 });
  } catch (e) { b.querySelector(".mr-golpe-bt").innerHTML = `<span>No se pudo: ${esc(e.message || e)}</span>`; }
}

// ---------- Objetivo desde la selección del mapa ----------
let ultimaSel = "";
async function usarSeleccion(manual, ids) {
  try { ids = ids || (await OBR.player.getSelection()) || []; } catch { ids = []; }
  const f = ids.map((id) => fichas.find((x) => x.id === id && x.id !== D().token && x.ca)).find(Boolean);
  if (!f) { if (manual) avisar("Selecciona en el mapa una ficha con CA (no la tuya) y vuelve a pulsar."); return; }
  if (f.id === objetivo && !manual) return;
  objetivo = f.id; H().setD(D());
  if (manual) avisar(`🎯 Objetivo: ${f.name} (CA ${f.ca}).`);
}

// ---------- Acciones de la tarjeta ----------
async function unir() {
  const ids = (await OBR.player.getSelection()) || [];
  const its = ids.length ? await OBR.scene.items.getItems(ids) : [];
  const t = its.find((i) => i.layer === "CHARACTER") || its[0];
  if (!t) return avisar("Primero selecciona tu ficha en el mapa (un clic sobre ella) y vuelve a pulsar.");
  enviado = null;
  H().setD({ ...D(), token: t.id });
  await enviar(true);
  avisar(`Hoja unida a «${t.name}». Sus PG, CA y condiciones se verán en el mapa.`);
}
async function separar() {
  const id = D().token; if (!id) return;
  H().setD({ ...D(), token: "" }); enviado = null;
  try {
    await OBR.scene.items.updateItems([id], (its) => { for (const it of its) { delete it.metadata[META_PJ]; delete it.metadata[META_COND]; } });
    await pintarIconos(OBR, [id]);
  } catch {}
}

export function iniciarToken(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar;
  window.__tokenHtml = tarjeta;
  window.__objetivo = { actual: objetivoActual, resolver, mostrar };
  document.addEventListener("click", (ev) => {
    if (ev.target.closest("[data-mr-obj-sel]")) { usarSeleccion(true); return; }
    if (ev.target.closest("[data-mr-pedir-salv]") && pendienteSalv) { const p = pendienteSalv; pendienteSalv = null; window.__area.pedirSalvacion(p.it, p.d).then(() => { barra().querySelector(".mr-golpe-bt").innerHTML = `<span>🛡 Se le pidió la salvación a ${esc(p.it.name)}; su hoja resta el daño.</span><button type="button" class="ghost" data-mr-golpe-x aria-label="Cerrar">✕</button>`; }).catch((e) => avisar(String(e.message || e))); return; }
    const t = ev.target.closest("[data-mr-cond],[data-mr-agot],[data-mr-unir],[data-mr-desunir],[data-mr-aplicar],[data-mr-golpe-x]"); if (!t) return;
    const ds = t.dataset;
    if (ds.mrCond !== undefined) { const d = D(), c = condHoja(d), l = c.l.includes(ds.mrCond) ? c.l.filter((k) => k !== ds.mrCond) : [...c.l, ds.mrCond]; H().setD({ ...d, cond: { ...c, l } }); }
    else if (ds.mrAgot !== undefined) { const d = D(), c = condHoja(d); H().setD({ ...d, cond: { ...c, agot: Math.max(0, Math.min(6, c.agot + +ds.mrAgot)) } }); }
    else if (ds.mrUnir !== undefined) unir().catch((e) => avisar(String(e.message || e)));
    else if (ds.mrDesunir !== undefined) separar();
    else if (ds.mrAplicar !== undefined) aplicar(+ds.mrAplicar);
    else if (ds.mrGolpeX !== undefined) barra().hidden = true;
  });
  document.addEventListener("change", (ev) => {
    const s = ev.target.closest("[data-mr-obj]"); if (s) objetivo = s.value;
    const p = ev.target.closest("[data-mr-pref]"); if (p) guardarPref(p.dataset.mrPref, p.checked ? "1" : "0");
    const br = ev.target.closest("[data-mr-barras]"); if (br) { guardarPref("mr-barras", br.value); enviado = null; enviar(true); }
  });
  OBR.onReady(async () => {
    try { rol = await OBR.player.getRole(); yo = await OBR.player.getName(); } catch {}
    const cargar = async () => { try { if (OBR.scene?.isReady && !(await OBR.scene.isReady())) { fichas = []; return; } leer(await OBR.scene.items.getItems()); } catch {} };
    await cargar();
    try { OBR.scene.items.onChange((its) => leer(its)); } catch {}
    // Como en Foundry: seleccionar una ficha ajena la marca como objetivo.
    try { OBR.player.onChange?.((p) => { const sel = (p?.selection || []).join(","); if (sel !== ultimaSel) { ultimaSel = sel; if (seguirSel()) usarSeleccion(false, p.selection); } }); } catch {}
    try { OBR.scene.onReadyChange?.((r) => { if (r) cargar(); }); } catch {}
    setInterval(() => enviar(false), 800);
  });
}
