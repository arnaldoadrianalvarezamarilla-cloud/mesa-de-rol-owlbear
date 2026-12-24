// Cartas para imprimir (0.45, de pago): los conjuros del personaje en cartas de 63 × 88 mm (tamaño de
// naipe, 9 por hoja) y, para el máster, las criaturas del plan y del mapa (4 por hoja).
// La hoja se abre en cartas.html con los datos en la dirección (después de #): nada pasa por un servidor.
import { estrenado } from "./estrenos.js?v=0.48.1";
import { esPremium, personal, REGLAS, etiquetaPremium, bloqueoPremium } from "./premium.js?v=0.48.1";
import { conjurosParaCartas } from "./conjuros.js?v=0.48.1";
import { monstruosParaCartas } from "./bestiario.js?v=0.48.1";
import { IDIOMA, UNIDAD } from "./idioma.js?v=0.48.1";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let avisar = () => {}, modo = "conjuros", lista = [], sel = new Set();
const libre = () => (modo === "monstruos" ? esPremium() : personal(REGLAS.cartas));

function capa() {
  let c = document.getElementById("mr-car-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-car-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
async function gz(txt) {
  const buf = new Uint8Array(await new Response(new Blob([txt]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer());
  let b = ""; for (const x of buf) b += String.fromCharCode(x);
  return btoa(b);
}
function pintar() {
  const c = capa(), y = c.querySelector(".mr-car-l")?.scrollTop || 0, porHoja = modo === "monstruos" ? 4 : 9;
  const grupos = [...new Set(lista.map((x) => x.grupo))];
  c.innerHTML = `<div class="mr-ventana mr-car" role="dialog" aria-label="Cartas para imprimir"><div class="mr-pj-cab"><h2>Cartas para imprimir</h2><button type="button" data-mr-car-x aria-label="Cerrar">✕</button></div>${etiquetaPremium()}
    ${window.__rol === "GM" ? `<div class="mr-tabs mr-mae-tabs">${[["conjuros", "Conjuros"], ["monstruos", "Monstruos"]].map(([k, n]) => `<button type="button" data-mr-car-modo="${k}" aria-selected="${modo === k}">${n}</button>`).join("")}</div>` : ""}
    ${!libre() ? bloqueoPremium("Imprimir cartas") + `<p class="mr-nota">Tus conjuros en cartas del tamaño de un naipe, con la CD y el ataque de tu personaje ya puestos, listas para recortar.</p>`
    : !lista.length ? `<p class="mr-vacio">${modo === "monstruos" ? "Suma criaturas al plan del encuentro o ponlas en el mapa y aparecerán aquí." : "Este personaje no tiene conjuros para imprimir."}</p>`
    : `<div class="mr-fila"><button type="button" data-mr-car-todas>Marcar todas</button><button type="button" data-mr-car-ninguna>Ninguna</button></div>
      <div class="mr-car-l">${grupos.map((g) => `<h4>${esc(g)}</h4>${lista.map((x, i) => (x.grupo === g ? `<label><input type="checkbox" data-mr-car-i="${i}" ${sel.has(i) ? "checked" : ""}> <span>${esc(x.n)}</span></label>` : "")).join("")}`).join("")}</div>
      <div class="mr-fila"><small>${sel.size} cartas · ${Math.ceil(sel.size / porHoja)} hojas</small><button type="button" class="mr-dc-ok" data-mr-car-abrir ${sel.size ? "" : "disabled"}>Ver e imprimir</button></div>`}
    <p class="mr-nota">Se abre en una pestaña nueva. Imprime al 100 % (sin «ajustar a la página») para que salgan del tamaño justo.</p></div>`;
  const l = c.querySelector(".mr-car-l"); if (l) l.scrollTop = y;
}
async function cargar() {
  lista = []; sel = new Set();
  if (modo === "monstruos") { lista = (await monstruosParaCartas()).map((m) => ({ ...m, grupo: "Plan y mapa" })); sel = new Set(lista.keys()); }
  else if (document.body.dataset.sys === "d20") {
    let x = {}; try { x = JSON.parse(window.__almacen.getItem("mr-extra") || "{}").d20 || {}; } catch {}
    lista = conjurosParaCartas(x); lista.forEach((c, i) => { if (c.prep) sel.add(i); });
  }
}
const CSS = `.mr-ventana.mr-car{max-width:460px;max-height:88vh;overflow:auto}.mr-car-l{max-height:46vh;overflow:auto;border:1px solid var(--line,#ccc);border-radius:8px;padding:4px 10px;margin:8px 0}
.mr-car-l h4{margin:8px 0 2px;font-size:13px}.mr-car-l label{display:flex;gap:8px;align-items:center;padding:3px 0;font-size:14px}`;

export function iniciarCartas(o = {}) {
  avisar = o.avisar || avisar;
  const s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s);
  (window.__menuExtra ||= []).push(() => (document.body.dataset.sys === "d20" && estrenado("guion") ? `<button data-mr-cartas="conjuros">Cartas para imprimir ★</button>` : ""));
  document.addEventListener("click", async (ev) => {
    const t = ev.target, b = t.closest("[data-mr-cartas]");
    if (b) { const m = document.getElementById("mr-menu"); if (m) m.hidden = true; modo = b.dataset.mrCartas; await cargar(); capa().hidden = false; return pintar(); }
    const c = capa(); if (!c.contains(t)) return;
    if (t === c || t.closest("[data-mr-car-x]")) { c.hidden = true; return; }
    const md = t.closest("[data-mr-car-modo]"); if (md) { modo = md.dataset.mrCarModo; await cargar(); return pintar(); }
    if (t.closest("[data-mr-car-todas]")) { sel = new Set(lista.keys()); return pintar(); }
    if (t.closest("[data-mr-car-ninguna]")) { sel = new Set(); return pintar(); }
    if (!t.closest("[data-mr-car-abrir]") || !libre() || !sel.size) return;
    // La pestaña se abre antes de comprimir: si no, el navegador la toma por ventana emergente.
    const w = window.open("about:blank", "_blank");
    if (!w) return avisar("El navegador bloqueó la pestaña nueva. Permite las ventanas emergentes y vuelve a intentar.", "WARNING");
    const datos = { modo, pj: modo === "conjuros" ? window.__hojas.getD().nombre || "" : "", cartas: [...sel].sort((a, z) => a - z).map((i) => lista[i]) };
    w.location.href = new URL(`cartas.html?lang=${IDIOMA}&unidad=${UNIDAD}#${encodeURIComponent(await gz(JSON.stringify(datos)))}`, location.href).href;
  });
  document.addEventListener("change", (ev) => { const i = ev.target.dataset?.mrCarI; if (i == null) return; ev.target.checked ? sel.add(+i) : sel.delete(+i); pintar(); capa().querySelector(`[data-mr-car-i="${i}"]`)?.focus(); });
}
