// Plantillas de área en el mapa (premium): círculo, cono, línea y cubo con medidas del SRD.
// Se dibujan como figuras en la capa de dibujo; se pueden mover y girar en Owlbear.
// «¿Quién está dentro?» lista las fichas cubiertas por la plantilla.
import { esPremium, etiquetaPremium, bloqueoPremium } from "./premium.js?v=0.48.1";
import { enPies, t as enPantalla } from "./idioma.js?v=0.48.1";
import { metrosAPies, piesAMetros } from "./unidades.js?v=0.48.1";
import { escala, leerCal, ponerCal, pxPorMetro as ppmEscena, tamPx, MODOS } from "./escala.js?v=0.48.1";
const META = "rodeo.mesaderol.hojas/plantilla";
const FORMAS = [["circulo", "Esfera / círculo (radio)", 6], ["cono", "Cono (largo)", 4.5], ["linea", "Línea (largo × 1,5 m)", 9], ["cubo", "Cubo (lado)", 3]];
const COLORES = [["#c8282f", "Rojo (fuego)"], ["#2f6fd6", "Azul (frío)"], ["#3a9a4a", "Verde (veneno)"], ["#8a3fd1", "Violeta (magia)"], ["#e0a91f", "Amarillo (rayo)"]];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let OBR = null, avisar = () => {}, sel = { forma: "circulo", metros: 6, color: "#c8282f" }, ultima = null, salida = "";

async function sdk() { const m = await import("https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm"); if (!m.buildCurve) throw new Error("Las plantillas solo funcionan dentro de Owlbear."); return m; }
const medida = (m) => enPantalla(`${String(m).replace(".", ",")} m`); // «6 m» o «20 pies», para el nombre en el mapa
async function pxPorMetro() { return ppmEscena(OBR); }
async function escena() {
  const e = (await OBR.scene.grid.getScale()).parsed || { multiplier: 5, unit: "ft" };
  const pies = !/^m$|metro/i.test(e.unit || "ft");
  return { piesCasilla: pies ? e.multiplier || 5 : (e.multiplier || 1.5) / 0.3, texto: `${e.multiplier || ""} ${e.unit || ""}`.trim() };
}
async function calibrarConSeleccion() {
  const ids = await OBR.player.getSelection(); if (!ids?.length) throw new Error("Selecciona primero el mapa o una ficha mediana (de 1 casilla).");
  const [it] = await OBR.scene.items.getItems([ids[0]]), dpi = await OBR.scene.grid.getDpi();
  if (!it?.image || !it.grid?.dpi) throw new Error("Eso no es una imagen: selecciona el mapa o una ficha.");
  const sx = Math.abs(it.scale?.x || 1);
  const px = it.layer === "MAP" ? dpi * sx : (it.image.width / it.grid.dpi) * dpi * sx;
  ponerCal({ ...leerCal(), px: Math.round(px * 10) / 10, modo: "manual" });
  return `Calibrado con «${it.name}»: una casilla mide ${Math.round(px)} px en el mapa.`;
}
function puntos(forma, L) {
  if (forma === "circulo") return Array.from({ length: 36 }, (_, i) => ({ x: L * Math.cos((i / 36) * 2 * Math.PI), y: L * Math.sin((i / 36) * 2 * Math.PI) }));
  if (forma === "cono") return [{ x: 0, y: 0 }, { x: L, y: -L / 2 }, { x: L, y: L / 2 }];
  if (forma === "cubo") return [{ x: 0, y: -L / 2 }, { x: L, y: -L / 2 }, { x: L, y: L / 2 }, { x: 0, y: L / 2 }];
  return null; // línea: se calcula con el ancho
}
async function origen() {
  try { const ids = await OBR.player.getSelection(); if (ids?.length) { const [it] = await OBR.scene.items.getItems([ids[0]]); if (it) return { p: it.position, de: it.name, id: it.id }; } } catch {}
  const w = await OBR.viewport.getWidth(), h = await OBR.viewport.getHeight();
  return { p: await OBR.viewport.inverseTransformPoint({ x: w / 2, y: h / 2 }), de: "" };
}
async function colocar(opc = {}) {
  if (opc.forma) sel = { ...sel, forma: opc.forma, metros: opc.metros, color: opc.color || sel.color };
  const m = await sdk(), ppm = await pxPorMetro(), L = sel.metros * ppm;
  const pts = sel.forma === "linea" ? [{ x: 0, y: -0.75 * ppm }, { x: L, y: -0.75 * ppm }, { x: L, y: 0.75 * ppm }, { x: 0, y: 0.75 * ppm }] : puntos(sel.forma, L);
  const o = opc.origen || await origen(), nombre = `${FORMAS.find((f) => f[0] === sel.forma)[1].split(" (")[0]} ${medida(sel.metros)}`;
  const meta = { [META]: { forma: sel.forma, metros: sel.metros, desde: sel.forma === "circulo" ? "" : o.id || "" } };
  let it;
  try {
    it = m.buildCurve().points(pts).closed(true).tension(0).fillColor(sel.color).fillOpacity(0.28).strokeColor(sel.color).strokeOpacity(0.9).strokeWidth(4)
      .position(o.p).layer("DRAWING").name(`Plantilla: ${nombre}`).metadata(meta).build();
  } catch (e) { // modo demo (sin Owlbear): una curva simple para probar el resto
    if (!window.__OBRdemo) throw e;
    it = { id: Math.random().toString(36).slice(2), type: "CURVE", points: pts, position: o.p, rotation: 0, scale: { x: 1, y: 1 }, layer: "DRAWING", name: `Plantilla: ${nombre}`, metadata: meta };
  }
  await OBR.scene.items.addItems([it]);
  ultima = it.id;
  if (opc.silencio) return it.id;
  avisar(`Plantilla colocada${o.de ? ` desde ${o.de}` : " en el centro de la vista"}. Muévela o gírala y pulsa «¿Quién está dentro?».`);
  setTimeout(dentro, 300);
}
function dentroDe(pt, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a.y > pt.y) !== (b.y > pt.y) && pt.x < ((b.x - a.x) * (pt.y - a.y)) / (b.y - a.y) + a.x) c = !c; } return c; }
async function dentro() {
  const todos = await OBR.scene.items.getItems();
  const pl = await plantillaActual(todos);
  if (!pl) { salida = "Selecciona una plantilla (o coloca una) y vuelve a pulsar."; pintar(); return; }
  const r = -((pl.rotation || 0) * Math.PI) / 180, sx = pl.scale?.x || 1, sy = pl.scale?.y || 1;
  const desde = pl.metadata[META].desde;
  const fichas = await fichasDentro(pl, todos);
  salida = fichas.length ? `Dentro de «${pl.name.replace("Plantilla: ", "")}»: ${fichas.map((f) => f.text?.plainText || f.name).join(", ")}.` : "No hay fichas dentro de la plantilla (cuenta el centro de cada ficha).";
  avisar(salida); pintar();
}
// Fichas tocadas por la plantilla: cuenta el centro y también un anillo a un tercio del tamaño de la ficha,
// así una criatura que pisa el borde queda dentro (como en la mesa).
async function fichasDentro(pl, todos) {
  const r = -((pl.rotation || 0) * Math.PI) / 180, sx = pl.scale?.x || 1, sy = pl.scale?.y || 1, desde = pl.metadata[META]?.desde;
  let dpi = 150; try { dpi = await OBR.scene.grid.getDpi(); } catch {}
  const local = (x, y) => { const dx = x - pl.position.x, dy = y - pl.position.y; return { x: (dx * Math.cos(r) - dy * Math.sin(r)) / sx, y: (dx * Math.sin(r) + dy * Math.cos(r)) / sy }; };
  return todos.filter((i) => (i.layer === "CHARACTER" || i.layer === "MOUNT") && i.id !== desde && !i.metadata?.[META]).filter((i) => {
    const t = tamPx(i, dpi), rr = Math.min(t.w, t.h) / 3;
    const pts = [[0, 0], [rr, 0], [-rr, 0], [0, rr], [0, -rr], [rr * 0.7, rr * 0.7], [-rr * 0.7, rr * 0.7], [rr * 0.7, -rr * 0.7], [-rr * 0.7, -rr * 0.7]];
    return pts.some(([a, b]) => dentroDe(local(i.position.x + a, i.position.y + b), pl.points));
  });
}
// Para los conjuros de área (area.js): colocar desde una ficha y ver quién queda dentro.
export async function quienDentro(id) { const todos = await OBR.scene.items.getItems(), pl = todos.find((i) => i.id === id); return pl ? fichasDentro(pl, todos) : null; }
export async function colocarArea(opc) { return colocar({ ...opc, silencio: true }); }
export async function borrarPlantilla(id) { try { await OBR.scene.items.deleteItems([id]); } catch {} }
async function plantillaActual(todos) {
  todos ||= await OBR.scene.items.getItems();
  let pl = todos.find((i) => i.id === ultima && i.metadata?.[META]);
  try { const ids = await OBR.player.getSelection(); const s = ids && todos.find((i) => ids.includes(i.id) && i.metadata?.[META]); if (s) pl = s; } catch {}
  return pl;
}
async function redimensionar(metros) {
  const pl = await plantillaActual(); if (!pl) throw new Error("Selecciona una plantilla (o coloca una) para cambiarle el tamaño.");
  const viejo = +pl.metadata[META].metros || 1, nuevo = Math.max(0.75, metros), f = nuevo / viejo;
  const nombre = pl.name.replace(/[\d.,]+ (?:m|pies?|ft)$/, medida(nuevo));
  await OBR.scene.items.updateItems([pl.id], (xs) => { for (const x of xs) {
    if (x.metadata[META].forma === "linea") x.scale = { x: (x.scale?.x || 1) * f, y: x.scale?.y || 1 }; // la línea solo se alarga
    else x.scale = { x: (x.scale?.x || 1) * f, y: (x.scale?.y || 1) * f };
    x.metadata[META] = { ...x.metadata[META], metros: nuevo }; x.name = nombre; } });
  sel.metros = nuevo; salida = `Plantilla cambiada a ${String(nuevo).replace(".", ",")} m.`; pintar();
}
async function borrar() {
  const ids = (await OBR.scene.items.getItems()).filter((i) => i.metadata?.[META]).map((i) => i.id);
  if (ids.length) await OBR.scene.items.deleteItems(ids);
  salida = ids.length ? `Borradas ${ids.length} plantillas.` : "No hay plantillas en el mapa."; pintar();
}

function capa() {
  let c = document.getElementById("mr-plant-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-plant-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
let escTxt = "", piesAuto = 5, calAbierta = false, escInfo = "";
const refrescarEscala = () => escala(OBR).then((e) => { escInfo = `${e.texto} · ${Math.round(e.px)} px (${e.nota})`; pintar(); }).catch(() => {});
function pintar() {
  const c = capa(); if (c.hidden) return;
  const cal = leerCal();
  c.innerHTML = `<div class="mr-ventana mr-plant" role="dialog" aria-label="Plantillas de área"><div class="mr-pj-cab"><h2>Plantillas de área</h2><button type="button" data-mr-plant-cerrar aria-label="Cerrar">✕</button></div>${etiquetaPremium()}
    ${!esPremium() ? bloqueoPremium("Las plantillas de área") : `
    <div class="mr-plant-formas">${FORMAS.map(([k, n]) => `<button data-mr-plant-forma="${k}" aria-pressed="${sel.forma === k}" class="${sel.forma === k ? "on" : ""}">${n}</button>`).join("")}</div>
    <div class="mr-fila"><label>Medida <input type="number" min="${enPies() ? 5 : 1.5}" step="${enPies() ? 5 : 1.5}" value="${enPies() ? metrosAPies(sel.metros) : sel.metros}" data-mr-plant-m style="width:80px"> ${enPies() ? "pies" : "m"}</label>
      <select data-mr-plant-color aria-label="Color">${COLORES.map(([v, n]) => `<option value="${v}" ${sel.color === v ? "selected" : ""}>${n}</option>`).join("")}</select></div>
    <div class="mr-fila"><span>Cambiar tamaño de la seleccionada:</span><span><button data-mr-plant-tam="-1.5">−1,5 m</button><button data-mr-plant-tam="1.5">+1,5 m</button><button data-mr-plant-tam="0">Usar la medida de arriba</button></span></div>
    <details class="mr-plant-cal" ${calAbierta ? "open" : ""}><summary>Escala del mapa: ${esc(escInfo || "…")}</summary>
      <p class="mr-nota">La escena dice: 1 casilla = ${esc(escTxt)}. Muchos mapas se suben gigantes y se reescalan: por eso, por defecto, la casilla se mide con el tamaño de las fichas de la escena.</p>
      <label class="mr-campo"><span>Medir la casilla con</span><select data-mr-plant-modo>${MODOS.map(([k, n]) => `<option value="${k}" ${(cal.modo || (cal.px ? "manual" : "fichas")) === k ? "selected" : ""}>${n}</option>`).join("")}</select></label>
      <div class="mr-fila"><label>1 casilla = <input type="number" min="1" step="1" value="${cal.pies || ""}" placeholder="${esc(String(piesAuto || 5))}" data-mr-plant-pies style="width:70px"> pies</label>${enPies() ? "" : "<small>(5 pies = 1,5 m)</small>"}</div>
      <div class="mr-fila"><button data-mr-plant-calibrar>Medir la casilla con el mapa o una ficha seleccionada</button></div>
      ${cal.px ? `<p class="mr-nota">Casilla medida: ${Math.round(cal.px)} px.</p>` : ""}
      <button data-mr-plant-cal-reset>Volver a la escala automática</button></details>
    <div class="mr-fila"><button class="mr-dc-ok" data-mr-plant-poner>Colocar en el mapa</button><button data-mr-plant-dentro>¿Quién está dentro?</button><button data-mr-plant-borrar>Borrar plantillas</button></div>
    <p class="mr-nota">Sale desde la ficha que tengas seleccionada (o en el centro de la vista). En Owlbear puedes moverla y girarla. Ejemplos: Bola de fuego 6 m de radio, Manos ardientes cono de 4,5 m, Relámpago línea de 30 m.</p>
    ${salida ? `<p class="mr-cta-msg">${esc(salida)}</p>` : ""}`}</div>`;
}
export function iniciarPlantillas(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar;
  const intentar = (f) => (typeof f === "function" ? f() : f).catch((e) => { salida = e.message || "No se pudo."; pintar(); });
  document.addEventListener("click", (ev) => {
    const t = ev.target;
    if (t.closest("[data-mr-plantillas]")) { const m = document.getElementById("mr-menu"); if (m) m.hidden = true; capa().hidden = false; pintar();
      escena().then((e) => { escTxt = e.texto; piesAuto = Math.round(e.piesCasilla * 10) / 10; pintar(); }).catch(() => {}); refrescarEscala(); return; }
    if (!t.closest("#mr-plant-capa")) return;
    if (t.id === "mr-plant-capa" || t.closest("[data-mr-plant-cerrar]")) { capa().hidden = true; return; }
    const f = t.closest("[data-mr-plant-forma]"); if (f) { sel.forma = f.dataset.mrPlantForma; sel.metros = FORMAS.find((x) => x[0] === sel.forma)[2]; pintar(); return; }
    if (t.closest("[data-mr-plant-poner]")) return intentar(colocar);
    if (t.closest("[data-mr-plant-dentro]")) return intentar(dentro);
    if (t.closest("[data-mr-plant-borrar]")) return intentar(borrar);
    const tm = t.closest("[data-mr-plant-tam]");
    if (tm) return intentar((async () => { const d = +tm.dataset.mrPlantTam, pl = await plantillaActual(); const base = pl ? +pl.metadata[META].metros : sel.metros; await redimensionar(d ? base + d : sel.metros); })());
    if (t.closest("[data-mr-plant-calibrar]")) { calAbierta = true; return intentar(calibrarConSeleccion().then((m) => { salida = m; refrescarEscala(); })); }
    if (t.closest("[data-mr-plant-cal-reset]")) { ponerCal({}); calAbierta = true; salida = "Escala automática (tamaño de las fichas)."; refrescarEscala(); return; }
  });
  document.addEventListener("change", (ev) => {
    if (ev.target.matches?.("[data-mr-plant-m]")) sel.metros = Math.max(1.5, (enPies() ? piesAMetros(+ev.target.value) : +ev.target.value) || 1.5);
    if (ev.target.matches?.("[data-mr-plant-color]")) sel.color = ev.target.value;
    if (ev.target.matches?.("[data-mr-plant-pies]")) { const v = +ev.target.value; ponerCal({ ...leerCal(), pies: v > 0 ? v : null }); calAbierta = true; setTimeout(refrescarEscala, 0); }
    if (ev.target.matches?.("[data-mr-plant-modo]")) { ponerCal({ ...leerCal(), modo: ev.target.value }); calAbierta = true; setTimeout(refrescarEscala, 0); }
  });
}
