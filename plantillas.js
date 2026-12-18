// Plantillas de área en el mapa (premium): círculo, cono, línea y cubo con medidas del SRD.
// Se dibujan como figuras en la capa de dibujo; se pueden mover y girar en Owlbear.
// «¿Quién está dentro?» lista las fichas cubiertas por la plantilla.
import { esPremium, etiquetaPremium, bloqueoPremium } from "./premium.js?v=0.37.1";
const META = "rodeo.mesaderol.hojas/plantilla";
const FORMAS = [["circulo", "Esfera / círculo (radio)", 6], ["cono", "Cono (largo)", 4.5], ["linea", "Línea (largo × 1,5 m)", 9], ["cubo", "Cubo (lado)", 3]];
const COLORES = [["#c8282f", "Rojo (fuego)"], ["#2f6fd6", "Azul (frío)"], ["#3a9a4a", "Verde (veneno)"], ["#8a3fd1", "Violeta (magia)"], ["#e0a91f", "Amarillo (rayo)"]];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let OBR = null, avisar = () => {}, sel = { forma: "circulo", metros: 6, color: "#c8282f" }, ultima = null, salida = "";

async function sdk() { const m = await import("https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm"); if (!m.buildCurve) throw new Error("Las plantillas solo funcionan dentro de Owlbear."); return m; }
// Calibración (en este navegador): pies por casilla elegidos a mano y/o tamaño real de la casilla
// del mapa medido con una ficha o con el propio mapa.
const CAL = "mr-plant-cal";
const leerCal = () => { try { return JSON.parse(localStorage.getItem(CAL)) || {}; } catch { return {}; } };
const ponerCal = (c) => { try { localStorage.setItem(CAL, JSON.stringify(c)); } catch {} };
async function escena() {
  const dpi = await OBR.scene.grid.getDpi(), e = (await OBR.scene.grid.getScale()).parsed || { multiplier: 5, unit: "ft" };
  const pies = !/^m$|metro/i.test(e.unit || "ft");
  return { dpi, piesCasilla: pies ? e.multiplier || 5 : (e.multiplier || 1.5) / 0.3, texto: `${e.multiplier || ""} ${e.unit || ""}`.trim() };
}
async function pxPorMetro() {
  const esc0 = await escena(), cal = leerCal();
  const piesCasilla = +cal.pies > 0 ? +cal.pies : esc0.piesCasilla; // 5 pies = 1,5 m
  const pxCasilla = +cal.px > 0 ? +cal.px : esc0.dpi;
  return pxCasilla / (piesCasilla * 0.3);
}
async function calibrarConSeleccion() {
  const ids = await OBR.player.getSelection(); if (!ids?.length) throw new Error("Selecciona primero el mapa o una ficha mediana (de 1 casilla).");
  const [it] = await OBR.scene.items.getItems([ids[0]]), dpi = await OBR.scene.grid.getDpi();
  if (!it?.image || !it.grid?.dpi) throw new Error("Eso no es una imagen: selecciona el mapa o una ficha.");
  const sx = Math.abs(it.scale?.x || 1);
  const px = it.layer === "MAP" ? dpi * sx : (it.image.width / it.grid.dpi) * dpi * sx;
  ponerCal({ ...leerCal(), px: Math.round(px * 10) / 10 });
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
async function colocar() {
  const m = await sdk(), ppm = await pxPorMetro(), L = sel.metros * ppm;
  const pts = sel.forma === "linea" ? [{ x: 0, y: -0.75 * ppm }, { x: L, y: -0.75 * ppm }, { x: L, y: 0.75 * ppm }, { x: 0, y: 0.75 * ppm }] : puntos(sel.forma, L);
  const o = await origen(), nombre = `${FORMAS.find((f) => f[0] === sel.forma)[1].split(" (")[0]} ${String(sel.metros).replace(".", ",")} m`;
  const it = m.buildCurve().points(pts).closed(true).tension(0).fillColor(sel.color).fillOpacity(0.28).strokeColor(sel.color).strokeOpacity(0.9).strokeWidth(4)
    .position(o.p).layer("DRAWING").name(`Plantilla: ${nombre}`).metadata({ [META]: { forma: sel.forma, metros: sel.metros, desde: sel.forma === "circulo" ? "" : o.id || "" } }).build();
  await OBR.scene.items.addItems([it]);
  ultima = it.id;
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
  const fichas = todos.filter((i) => (i.layer === "CHARACTER" || i.layer === "MOUNT") && i.id !== desde).filter((i) => {
    const dx = i.position.x - pl.position.x, dy = i.position.y - pl.position.y;
    return dentroDe({ x: (dx * Math.cos(r) - dy * Math.sin(r)) / sx, y: (dx * Math.sin(r) + dy * Math.cos(r)) / sy }, pl.points);
  });
  salida = fichas.length ? `Dentro de «${pl.name.replace("Plantilla: ", "")}»: ${fichas.map((f) => f.text?.plainText || f.name).join(", ")}.` : "No hay fichas dentro de la plantilla (cuenta el centro de cada ficha).";
  avisar(salida); pintar();
}
async function plantillaActual(todos) {
  todos ||= await OBR.scene.items.getItems();
  let pl = todos.find((i) => i.id === ultima && i.metadata?.[META]);
  try { const ids = await OBR.player.getSelection(); const s = ids && todos.find((i) => ids.includes(i.id) && i.metadata?.[META]); if (s) pl = s; } catch {}
  return pl;
}
async function redimensionar(metros) {
  const pl = await plantillaActual(); if (!pl) throw new Error("Selecciona una plantilla (o coloca una) para cambiarle el tamaño.");
  const viejo = +pl.metadata[META].metros || 1, nuevo = Math.max(0.75, metros), f = nuevo / viejo;
  const nombre = pl.name.replace(/[\d,]+ m$/, `${String(nuevo).replace(".", ",")} m`);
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
let escTxt = "", piesAuto = 5, calAbierta = false;
function pintar() {
  const c = capa(); if (c.hidden) return;
  const cal = leerCal();
  c.innerHTML = `<div class="mr-ventana mr-plant" role="dialog" aria-label="Plantillas de área"><div class="mr-pj-cab"><h2>🎯 Plantillas de área</h2><button type="button" data-mr-plant-cerrar aria-label="Cerrar">✕</button></div>${etiquetaPremium()}
    ${!esPremium() ? bloqueoPremium("Las plantillas de área") : `
    <div class="mr-plant-formas">${FORMAS.map(([k, n]) => `<button data-mr-plant-forma="${k}" aria-pressed="${sel.forma === k}" class="${sel.forma === k ? "on" : ""}">${n}</button>`).join("")}</div>
    <div class="mr-fila"><label>Medida <input type="number" min="1.5" step="1.5" value="${sel.metros}" data-mr-plant-m style="width:80px"> m</label>
      <select data-mr-plant-color aria-label="Color">${COLORES.map(([v, n]) => `<option value="${v}" ${sel.color === v ? "selected" : ""}>${n}</option>`).join("")}</select></div>
    <div class="mr-fila"><span>Cambiar tamaño de la seleccionada:</span><span><button data-mr-plant-tam="-1.5">−1,5 m</button><button data-mr-plant-tam="1.5">+1,5 m</button><button data-mr-plant-tam="0">Usar la medida de arriba</button></span></div>
    <details class="mr-plant-cal" ${calAbierta ? "open" : ""}><summary>📏 Escala del mapa ${cal.pies || cal.px ? "(ajustada a mano)" : "(automática)"}</summary>
      <p class="mr-nota">La escena dice: 1 casilla = ${esc(escTxt)}. Si tu mapa no coincide con la cuadrícula de Owlbear, ajusta aquí.</p>
      <div class="mr-fila"><label>1 casilla = <input type="number" min="1" step="1" value="${cal.pies || ""}" placeholder="${esc(String(piesAuto || 5))}" data-mr-plant-pies style="width:70px"> pies</label><small>(5 pies = 1,5 m)</small></div>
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
      escena().then((e) => { escTxt = e.texto; piesAuto = Math.round(e.piesCasilla * 10) / 10; pintar(); }).catch(() => {}); return; }
    if (!t.closest("#mr-plant-capa")) return;
    if (t.id === "mr-plant-capa" || t.closest("[data-mr-plant-cerrar]")) { capa().hidden = true; return; }
    const f = t.closest("[data-mr-plant-forma]"); if (f) { sel.forma = f.dataset.mrPlantForma; sel.metros = FORMAS.find((x) => x[0] === sel.forma)[2]; pintar(); return; }
    if (t.closest("[data-mr-plant-poner]")) return intentar(colocar);
    if (t.closest("[data-mr-plant-dentro]")) return intentar(dentro);
    if (t.closest("[data-mr-plant-borrar]")) return intentar(borrar);
    const tm = t.closest("[data-mr-plant-tam]");
    if (tm) return intentar((async () => { const d = +tm.dataset.mrPlantTam, pl = await plantillaActual(); const base = pl ? +pl.metadata[META].metros : sel.metros; await redimensionar(d ? base + d : sel.metros); })());
    if (t.closest("[data-mr-plant-calibrar]")) { calAbierta = true; return intentar(calibrarConSeleccion().then((m) => { salida = m; pintar(); })); }
    if (t.closest("[data-mr-plant-cal-reset]")) { ponerCal({}); calAbierta = true; salida = "Escala automática (la de la cuadrícula de la escena)."; pintar(); return; }
  });
  document.addEventListener("change", (ev) => {
    if (ev.target.matches?.("[data-mr-plant-m]")) sel.metros = Math.max(1.5, +ev.target.value || 1.5);
    if (ev.target.matches?.("[data-mr-plant-color]")) sel.color = ev.target.value;
    if (ev.target.matches?.("[data-mr-plant-pies]")) { const v = +ev.target.value; ponerCal({ ...leerCal(), pies: v > 0 ? v : null }); calAbierta = true; setTimeout(pintar, 0); }
  });
}
