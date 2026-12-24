// Táctica en el mapa (0.39):
//  · Economía de acciones del turno: acción, acción adicional, reacción y movimiento. Se reinicia sola cuando
//    Initiative Tracker te da el turno (o con «Nuevo turno»), los ataques y conjuros marcan lo que gastan y
//    el movimiento se mide solo desde donde estaba tu ficha al empezar el turno.
//  · Condiciones que aplican su regla: las tuyas y las del objetivo dan ventaja o desventaja automática,
//    y los golpes a 1,5 m contra alguien paralizado o inconsciente son crítico.
//  · Alcance: mide la distancia a tu objetivo con la escala real del mapa (escala.js). Fuera de alcance avisa
//    y pide un segundo toque; en alcance largo, desventaja.
import { condDe } from "./mapa.js?v=0.48.2";
import { enPies } from "./idioma.js?v=0.48.2";
import { leerEnMetros, metrosAPies, piesAMetros } from "./unidades.js?v=0.48.2";
import { distancia, alcanceDe, escala } from "./escala.js?v=0.48.2";
import { armaDe } from "./equipo.js?v=0.48.2";
let OBR = null, avisar = () => {}, insistir = null, midiendo = false;
const H = () => window.__hojas;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = (x) => String(Math.round(x * 10) / 10).replace(".", ",");
const ECO = [["a", "Acción", "⚔"], ["aa", "Adicional", "⚡"], ["r", "Reacción", "↩"]];
const velocidad = (d) => (d.vel === 0 ? 0 : +d.vel || 9);
const turnoDe = (d) => d.turno || { a: 0, aa: 0, r: 0, mov: 0, activo: false };

// Qué gasta un tiempo de lanzamiento / uso: "Acción", "Acción adicional", "Reacción"
export function claveTiempo(t) {
  const s = String(t || "").toLowerCase();
  if (/adicional/.test(s)) return "aa";
  if (/reacci/.test(s)) return "r";
  if (/^acci/.test(s)) return "a";
  return "";
}
function gastar(t) {
  const k = claveTiempo(t), d = H().getD(), tu = turnoDe(d);
  if (!k || !tu.activo) return;
  if (tu[k]) avisar(`Ya usaste tu ${ECO.find((e) => e[0] === k)[1].toLowerCase()} este turno.`, "WARNING");
  H().setD({ ...d, turno: { ...tu, [k]: 1 } });
}
async function nuevoTurno(auto) {
  const d = H().getD();
  let desde = null;
  try { if (d.token && OBR) { const it = (await OBR.scene.items.getItems()).find((i) => i.id === d.token); if (it) desde = { ...it.position }; } } catch {}
  H().setD({ ...d, turno: { a: 0, aa: 0, r: 0, mov: 0, activo: true, desde } });
  if (!auto) avisar("Nuevo turno: acción, adicional, reacción y movimiento disponibles.");
}

// Tarjeta dentro de «En el mapa»
export function tacticaHtml(d) {
  const tu = turnoDe(d), v = velocidad(d);
  const chips = ECO.map(([k, n, i]) => `<button type="button" class="mr-eco ${tu[k] ? "usada" : ""}" data-mr-eco="${k}" aria-pressed="${!!tu[k]}" title="${tu[k] ? "Usada (toca para devolverla)" : "Disponible (toca para marcarla)"}">${i} ${n}</button>`).join("");
  const mov = `<span class="mr-eco-mov ${tu.mov > v ? "excede" : ""}" id="mr-eco-mov">${num(tu.mov || 0)} / ${num(v)} m</span>`;
  return `<div class="mr-eco-caja"><div class="mr-eco-cab"><b>Tu turno</b>${tu.activo ? "" : ` <small>(fuera de combate)</small>`}
    <button type="button" class="ghost" data-mr-eco-nuevo>↻ Nuevo turno</button></div>
    <div class="mr-eco-fila">${chips}${mov}</div>
    <label class="mr-eco-vel">Velocidad <input type="number" min="0" step="${enPies() ? 5 : 1.5}" value="${enPies() ? metrosAPies(v) : v}" data-mr-vel aria-label="${enPies() ? "Velocidad en pies" : "Velocidad en metros"}"> ${enPies() ? "pies" : "m"}</label></div>`;
}

// Movimiento: distancia de la ficha desde el inicio del turno (casillas × metros de la escala real).
async function medir(items) {
  const d = H().getD(), tu = turnoDe(d);
  if (!tu.activo || !tu.desde || !d.token || midiendo) return;
  const it = items.find((i) => i.id === d.token); if (!it) return;
  midiendo = true;
  try {
    const e = await escala(OBR, items);
    const cas = Math.round(Math.max(Math.abs(it.position.x - tu.desde.x), Math.abs(it.position.y - tu.desde.y)) / e.px);
    const m = cas * e.metros;
    if (m !== tu.mov) {
      H().setD({ ...H().getD(), turno: { ...turnoDe(H().getD()), mov: m } });
      const v = velocidad(d);
      if (m > v && (tu.mov || 0) <= v) avisar(`Te moviste ${num(m)} m y tu velocidad es ${num(v)} m (¿usaste Correr?).`, "WARNING");
    }
  } finally { midiendo = false; }
}

// ---------- Antes de atacar: condiciones, alcance y crítico automático ----------
// opc: { nombre, arma (nombre del arma), alcance (texto del conjuro), conjuro, tiempo }
// Devuelve { ok, critAuto, nota }. ok=false si está fuera de alcance y no se insistió.
export async function antesDeAtacar(opc = {}) {
  const d = H().getD(), notas = [];
  let ven = 0, des = 0, critAuto = false;
  const mias = Array.isArray(d.cond?.l) ? d.cond.l : [];
  for (const c of mias) {
    if (["envenenado", "asustado", "cegado", "derribado", "apresado"].includes(c)) { des++; notas.push(`desventaja: estás ${c}`); }
    if (c === "invisible") { ven++; notas.push("ventaja: eres invisible"); }
  }
  const obj = window.__objetivo?.actual?.();
  let dist = null, distancia_ = false, rango = null;
  if (obj && OBR) {
    try {
      const items = await OBR.scene.items.getItems(), yo = d.token && items.find((i) => i.id === d.token), el = items.find((i) => i.id === obj.id);
      if (yo && el) dist = (await distancia(OBR, yo, el, items)).metros;
      const cs = condDe(el || obj.item).l || [];
      // Alcance del arma o del conjuro
      if (opc.conjuro) rango = alcanceDe(opc.alcance, false) || alcanceDe(opc.alcance, true);
      else {
        const w = opc.arma ? armaDe(opc.arma) : null, props = w ? w[5] : leerEnMetros(opc.props || ""), cuerpo = alcanceDe(props, true);
        const lejos = w ? w[4] : /munici|\d+\s*\/\s*\d+\s*m/i.test(props) && !/arrojadiza/i.test(props);
        const dist0 = (lejos || /arrojadiza|munici/i.test(props)) ? alcanceDe(props, false) : null;
        if (!w && !props) rango = null; // arma sin datos: no se mide el alcance
        else if (lejos) rango = dist0 || cuerpo;
        else if (dist0 && dist != null && dist > (/alcance/i.test(props) ? 3 : 1.5)) rango = dist0; // arma arrojadiza lanzada
        else rango = { normal: /alcance/i.test(props) ? 3 : 1.5, largo: /alcance/i.test(props) ? 3 : 1.5 };
      }
      distancia_ = !!rango?.dist;
      for (const c of cs) {
        if (["cegado", "apresado", "aturdido", "paralizado", "inconsciente", "petrificado"].includes(c)) { ven++; notas.push(`ventaja: está ${c}`); }
        if (c === "derribado" && dist != null) { if (dist <= 1.5) { ven++; notas.push("ventaja: derribado a 1,5 m"); } else { des++; notas.push("desventaja: derribado y lejos"); } }
        if (c === "invisible") { des++; notas.push("desventaja: es invisible"); }
        if ((c === "paralizado" || c === "inconsciente") && dist != null && dist <= 1.5) critAuto = true;
      }
      if (dist != null && rango) {
        if (dist > rango.largo) {
          const clave = `${opc.nombre}|${obj.id}`;
          if (!insistir || insistir.clave !== clave || Date.now() - insistir.t > 8000) {
            insistir = { clave, t: Date.now() };
            avisar(`${obj.name} está a ${num(dist)} m y el alcance es ${num(rango.largo)} m. Pulsa otra vez para atacar igual.`, "WARNING");
            return { ok: false };
          }
          insistir = null; notas.push("fuera de alcance (lo decidió el jugador)");
        } else if (dist > rango.normal) { des++; notas.push(`desventaja: alcance largo (${num(dist)} m)`); }
        if (distancia_ && dist <= 1.5 && !opc.conjuroToque && !opc.sinVentaja) { des++; notas.push("desventaja: a distancia con el enemigo al lado"); }
      }
    } catch {}
  }
  // Ventaja y desventaja se anulan (regla del SRD). Se suma a lo que el jugador eligió a mano.
  // Lo que puso la táctica antes (data-auto) no cuenta como elección del jugador.
  const sel = document.getElementById("mr-ventaja"), mano = sel?.dataset.auto === "1" ? 0 : +(sel?.value || 0);
  if (sel?.dataset.auto === "1") { sel.value = "0"; sel.dataset.v = "0"; delete sel.dataset.auto; }
  const auto = ven && des ? 0 : ven ? 1 : des ? -1 : 0;
  if (sel && auto && !mano && !opc.sinVentaja) { sel.value = String(auto); sel.dataset.v = sel.value; sel.dataset.auto = "1"; }
  if (opc.tiempo !== false) gastar(opc.tiempo || "Acción");
  if (opc.sinVentaja) notas.splice(0, notas.length, ...notas.filter((n) => !/ventaja/.test(n)));
  const nota = notas.length ? `${dist != null ? `A ${num(dist)} m · ` : ""}${notas.join(" · ")}${ven && des ? " (se anulan)" : ""}` : dist != null ? `A ${num(dist)} m` : "";
  return { ok: true, critAuto, nota, dist };
}

export function iniciarTactica(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar;
  window.__tacticaHtml = tacticaHtml;
  window.__tactica = { antesDeAtacar, gastar, nuevoTurno, claveTiempo };
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-mr-eco],[data-mr-eco-nuevo]"); if (!b) return;
    if (b.dataset.mrEcoNuevo !== undefined) { nuevoTurno(); return; }
    const d = H().getD(), tu = turnoDe(d), k = b.dataset.mrEco;
    H().setD({ ...d, turno: { ...tu, activo: true, [k]: tu[k] ? 0 : 1 } });
  });
  document.addEventListener("change", (ev) => {
    const i = ev.target.closest("[data-mr-vel]"); if (!i) return;
    const d = H().getD(), v = i.value === "" ? 9 : Math.max(0, enPies() ? piesAMetros(+i.value) : +i.value); H().setD({ ...d, vel: Number.isFinite(v) ? v : 9 });
  });
  try {
    OBR.onReady?.(() => { try { OBR.scene.items.onChange((items) => { medir(items); }); } catch {} });
  } catch {}
}
