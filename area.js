// Conjuros de área de punta a punta (0.39, como en Foundry): al lanzar un conjuro con área (Bola de fuego,
// Manos ardientes, Relámpago…) se pone su plantilla en el mapa, el jugador la acomoda y con «💥 Resolver»
// se ve quién quedó dentro: los monstruos tiran su salvación y reciben el daño con sus defensas, y a cada
// jugador alcanzado su propia hoja le pide la salvación (la tira él, con sus dados) y se resta sola.
// También sirve para conjuros de un objetivo con salvación contra otro jugador («Pedir su salvación»).
import { colocarArea, quienDentro, borrarPlantilla } from "./plantillas.js?v=0.48.2";
import { leerEnMetros } from "./unidades.js?v=0.48.2";
import { esPremium } from "./premium.js?v=0.48.2";
import { META_PJ, META_M, BURBUJAS, vidaDe, defensasDe, salvacionDe, ajustarDano, aplicarDano, tipoDano } from "./mapa.js?v=0.48.2";
const CANAL = "rodeo.mesaderol.hojas/salvacion";
const CANAL_R = "rodeo.mesaderol.hojas/salvacion-r";
const ABN = { fue: "Fuerza", des: "Destreza", con: "Constitución", int: "Inteligencia", sab: "Sabiduría", car: "Carisma" };
const COLOR = { fuego: "#c8282f", frío: "#2f6fd6", relámpago: "#e0a91f", trueno: "#8a3fd1", veneno: "#3a9a4a", ácido: "#7fae1f", necrótico: "#4b3a5a", radiante: "#f2d16b", fuerza: "#8a3fd1", psíquico: "#c04fb3" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let OBR = null, avisar = () => {}, actual = null, respuestas = [];

// Área de un conjuro a partir de su alcance y su descripción. null si es de un objetivo.
export function areaDe(c) {
  const t = leerEnMetros(`${c.al || ""} · ${c.desc || ""}`).toLowerCase(), n = (x) => +String(x).replace(",", ".");
  let m;
  if ((m = /cono de (\d+(?:,\d+)?) m/.exec(t))) return { forma: "cono", metros: n(m[1]), desde: "yo" };
  if ((m = /l[ií]nea (?:recta )?de (\d+(?:,\d+)?) m/.exec(t))) return { forma: "linea", metros: n(m[1]), desde: "yo" };
  if ((m = /personal \((\d+(?:,\d+)?) m\)/.exec(t))) return { forma: "circulo", metros: n(m[1]), desde: "centro" };
  if ((m = /(?:cubo|cuadrado) de (\d+(?:,\d+)?) m/.exec(t))) return { forma: "cubo", metros: n(m[1]), desde: "punto" };
  if ((m = /(\d+(?:,\d+)?) m de radio/.exec(t)) || (m = /(?:esfera|nube[^.]*?|niebla[^.]*?) de (\d+(?:,\d+)?) m/.exec(t))) return { forma: "circulo", metros: n(m[1]), desde: "punto" };
  const fijo = { "Rayo de luna": 1.5, "Llamar al relámpago": 1.5 }[c.n]; // cilindros de 1,5 m que el texto no mide
  if (fijo) return { forma: "circulo", metros: fijo, desde: "punto" };
  return null;
}

function barra() {
  let b = document.getElementById("mr-area");
  if (!b) { b = document.createElement("div"); b.id = "mr-area"; b.className = "mr-area"; b.hidden = true; b.setAttribute("role", "status"); document.body.appendChild(b); }
  return b;
}
const pintar = (html) => { const b = barra(); b.innerHTML = html; b.hidden = false; };

// 1) Coloca la plantilla. opc: { titulo, area, cd, k (característica), dano, mitad, tipo }
export async function lanzarArea(opc) {
  if (!esPremium() && !window.__areaDemo) return false;
  const H = window.__hojas, D = H.getD();
  let origen = null;
  try {
    const items = await OBR.scene.items.getItems(), mio = D.token && items.find((i) => i.id === D.token);
    const obj = window.__objetivo?.actual?.()?.item;
    if (opc.area.desde !== "punto" && mio) origen = { p: mio.position, de: mio.name, id: mio.id };
    else if (obj) origen = { p: obj.position, de: obj.name, id: "" };
    else if (mio) origen = { p: mio.position, de: mio.name, id: opc.area.desde === "centro" ? mio.id : "" };
  } catch {}
  const id = await colocarArea({ forma: opc.area.forma, metros: opc.area.metros, color: COLOR[tipoDano(opc.tipo)] || "#c8282f", origen: origen || undefined });
  actual = { ...opc, id }; respuestas = [];
  pintar(`<div><b>${esc(opc.titulo)}</b> · ${esc({ circulo: "esfera", cono: "cono", linea: "línea", cubo: "cubo" }[opc.area.forma])} de ${String(opc.area.metros).replace(".", ",")} m${opc.dano ? ` · ${opc.dano} de daño${opc.tipo ? ` de ${esc(tipoDano(opc.tipo) || opc.tipo)}` : ""}` : ""}${opc.k ? ` · salvación de ${ABN[opc.k]} CD ${opc.cd}` : ""}</div>
    <small>Mueve o gira la plantilla en el mapa hasta cubrir lo que quieras y pulsa Resolver.</small>
    <div class="mr-golpe-bt"><button type="button" data-mr-area-resolver>Resolver</button><button type="button" class="ghost" data-mr-area-cancelar>Cancelar</button></div>`);
  return true;
}

// 2) Resuelve: salvaciones, defensas y daño para cada ficha dentro.
async function resolver() {
  const a = actual; if (!a) return;
  const dentro = await quienDentro(a.id);
  if (!dentro) return pintar(`<div>No encuentro la plantilla: ¿la borraron?</div><div class="mr-golpe-bt"><button type="button" class="ghost" data-mr-area-x>Cerrar</button></div>`);
  window.__efectoArea?.(a.id, a.tipo); // fuego, hielo o rayo sobre la plantilla (efectos.js)
  const D = window.__hojas.getD(), filas = [];
  let de = "Alguien"; try { de = await OBR.player.getName(); } catch {}
  for (const it of dentro) {
    const v = vidaDe(it), def = defensasDe(it), pj = it.metadata?.[META_PJ];
    if (pj && it.id !== D.token) { // otro jugador: su hoja tira la salvación
      try { await OBR.broadcast.sendMessage(CANAL, { para: it.id, titulo: a.titulo, k: a.k, cd: a.cd, dano: a.dano || 0, mitad: !!a.mitad, tipo: a.tipo || "", de, ref: a.id }, { destination: "REMOTE" }); } catch {}
      filas.push(`🛡 <b>${esc(it.name)}</b>: se le pidió la salvación en su hoja…`); continue;
    }
    let bon = null, quien = it.name;
    if (it.id === D.token) bon = window.__hojas.info().sv?.[a.k] ?? 0; // yo mismo dentro de mi área
    else if (def) bon = salvacionDe(def, a.k) ?? 0;
    let supera = null, txt = "";
    if (a.k && bon !== null) { const d20 = 1 + Math.floor(Math.random() * 20), tot = d20 + bon; supera = d20 !== 1 && (d20 === 20 || tot >= a.cd); txt = `${d20}${bon ? (bon > 0 ? "+" : "−") + Math.abs(bon) : ""} = ${tot}, ${supera ? "supera" : "falla"}`; }
    let n = a.dano || 0; if (supera) n = a.mitad ? Math.floor(n / 2) : 0;
    const aj = def ? ajustarDano(def, a.tipo, n) : { n, nota: "" }; n = aj.n;
    if (!v) { filas.push(`❔ <b>${esc(quien)}</b>${txt ? ` (${esc(txt)})` : ""}: sin PG conocidos, aplica ${n} a mano.`); continue; }
    if (supera === null && a.k) { filas.push(`❔ <b>${esc(quien)}</b>: no sé su salvación. <button type="button" class="ghost" data-mr-area-dano="${esc(it.id)}" data-n="${a.dano || 0}">−${a.dano || 0}</button>${a.mitad ? `<button type="button" class="ghost" data-mr-area-dano="${esc(it.id)}" data-n="${Math.floor((a.dano || 0) / 2)}">−${Math.floor((a.dano || 0) / 2)}</button>` : ""}`); continue; }
    let res = null, fallo = false; if (n > 0) try { res = await aplicarDano(OBR, it.id, n); } catch { fallo = true; }
    if (fallo) { filas.push(`⚠ <b>${esc(quien)}</b>: no pude restar ${n} de daño (¿permisos sobre la ficha?). Réstalo a mano.`); continue; }
    const oculto = v.tipo === "monstruo" && window.__rol !== "GM";
    const estado = !res ? "" : res.pg <= 0 ? " → cae a 0 PG 💀" : oculto ? (res.pg <= res.pgMax / 2 ? " → malherido" : "") : ` → ${res.pg}/${res.pgMax} PG`;
    filas.push(`${supera ? "🛡" : "💥"} <b>${esc(quien)}</b>${txt ? ` (${esc(txt)})` : ""}: ${n} de daño${aj.nota ? ` (${esc(aj.nota)})` : ""}${estado}`);
    if (res?.pg <= 0) window.__sesion?.anotar?.({ derrotas: 1 });
  }
  actual = { ...a, resuelto: true };
  pintar(`<div><b>${esc(a.titulo)}</b>: ${dentro.length ? `${dentro.length} dentro del área` : "nadie dentro del área"}.</div>
    <ul class="mr-area-l" id="mr-area-l">${filas.map((f) => `<li>${f}</li>`).join("")}</ul>
    <div class="mr-golpe-bt"><button type="button" class="ghost" data-mr-area-borrar>Borrar la plantilla</button><button type="button" class="ghost" data-mr-area-x aria-label="Cerrar">✕</button></div>`);
}

// ---------- Lado del jugador alcanzado ----------
function pedido(d) {
  let c = document.getElementById("mr-salv-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-salv-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  const sv = window.__hojas.info().sv?.[d.k] ?? 0;
  c.innerHTML = `<div class="mr-ventana mr-salv" role="dialog" aria-label="Salvación"><div class="mr-pj-cab"><h2>¡${esc(d.titulo)}!</h2></div>
    <p><b>${esc(d.de)}</b> te alcanza con <b>${esc(d.titulo)}</b>.${d.k ? ` Haz una salvación de <b>${ABN[d.k]}</b> CD <b>${d.cd}</b> (tu bonificador: ${sv >= 0 ? "+" : ""}${sv}).` : ""}</p>
    ${d.dano ? `<p>Daño: <b>${d.dano}</b>${d.tipo ? ` de ${esc(tipoDano(d.tipo) || d.tipo)}` : ""}${d.mitad ? " (mitad si la superas)" : " (nada si la superas)"}.</p>` : ""}
    <div class="mr-fila"><button type="button" class="mr-dc-ok" data-mr-salv-tirar>Tirar la salvación</button></div>
    <p class="mr-nota">Si tienes resistencia o algún rasgo que cambie el daño, ajusta tus PG después.</p></div>`;
  c.hidden = false; c._pedido = d;
}
async function tirarPedido() {
  const c = document.getElementById("mr-salv-capa"), d = c?._pedido; if (!d) return;
  c.hidden = true;
  const sv = window.__hojas.info().sv?.[d.k] ?? 0;
  const r = await window.__tirarNotacion(`1d20${sv ? (sv > 0 ? "+" : "") + sv : ""}`, `Salvación de ${ABN[d.k] || ""} contra ${d.titulo}`);
  const d20 = r.valores?.[0] ?? r.total, supera = d20 !== 1 && (d20 === 20 || r.total >= d.cd);
  const n = supera ? (d.mitad ? Math.floor(d.dano / 2) : 0) : d.dano;
  const tk = window.__hojas.getD().token;
  if (n > 0 && tk) { try { await aplicarDano(OBR, tk, n); } catch {} }
  else if (n > 0) { const D = window.__hojas.getD(); window.__hojas.setD({ ...D, dano: Math.min(window.__hojas.info().pgMax, (D.dano || 0) + n) }); }
  avisar(`${supera ? "Superas" : "Fallas"} la salvación (${r.total}): recibes ${n} de daño.`);
  try { await OBR.broadcast.sendMessage(CANAL_R, { ref: d.ref, nombre: window.__hojas.getD().nombre || "Jugador", total: r.total, supera, n }, { destination: "REMOTE" }); } catch {}
}

export function iniciarArea(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar;
  window.__area = { areaDe, disponible: () => !!OBR && (esPremium() || !!window.__areaDemo), lanzar: lanzarArea,
    pedirSalvacion: async (it, d) => { let de = "Alguien"; try { de = await OBR.player.getName(); } catch {} await OBR.broadcast.sendMessage(CANAL, { para: it.id, de, ref: "", ...d }, { destination: "REMOTE" }); } };
  OBR.onReady(() => {
    try {
      OBR.broadcast.onMessage(CANAL, ({ data }) => { if (data?.para && data.para === window.__hojas?.getD?.().token) pedido(data); });
      OBR.broadcast.onMessage(CANAL_R, ({ data }) => {
        if (!data) return;
        const txt = `${data.supera ? "🛡" : "💥"} <b>${esc(data.nombre)}</b> (salvación ${data.total}, ${data.supera ? "supera" : "falla"}): ${data.n} de daño`;
        const l = document.getElementById("mr-area-l");
        if (l && actual?.id === data.ref) l.insertAdjacentHTML("beforeend", `<li>${txt}</li>`);
        else avisar(`${data.nombre}: salvación ${data.total}, ${data.supera ? "supera" : "falla"} (${data.n} de daño).`);
      });
    } catch {}
  });
  document.addEventListener("click", async (ev) => {
    const t = ev.target;
    if (t.closest("[data-mr-salv-tirar]")) return tirarPedido();
    if (!t.closest("#mr-area")) return;
    try {
      if (t.closest("[data-mr-area-resolver]")) { t.disabled = true; await resolver(); return; }
      if (t.closest("[data-mr-area-cancelar]")) { if (actual?.id) await borrarPlantilla(actual.id); actual = null; barra().hidden = true; return; }
      if (t.closest("[data-mr-area-borrar]")) { if (actual?.id) await borrarPlantilla(actual.id); barra().hidden = true; actual = null; return; }
      if (t.closest("[data-mr-area-x]")) { barra().hidden = true; return; }
      const dn = t.closest("[data-mr-area-dano]"); if (dn) { const r = await aplicarDano(OBR, dn.dataset.mrAreaDano, +dn.dataset.n); dn.parentElement.innerHTML += ` ✔ ${r ? `${r.pg}/${r.pgMax} PG` : ""}`; }
    } catch (e) { avisar(String(e.message || e), "WARNING"); }
  });
}
