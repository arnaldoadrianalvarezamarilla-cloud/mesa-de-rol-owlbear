// Estilo visual de la hoja (solo cambia el aspecto; nada de datos).
// «Cuaderno de campaña» es el estilo por defecto. «Forja» es la vista previa de un skin
// que más adelante sería parte del plan pago. Se guarda en este navegador.
const TEMAS = [
  { id: "cuaderno", n: "Cuaderno de campaña", d: "Papel rayado, máquina de escribir y rojo de neón. Un cuaderno de los 80 con un acabado limpio.", c: ["#f1ebda", "#1e2433", "#c8282f", "#e9b730"] },
  { id: "clasico", n: "Clásico", d: "El aspecto original: verde bosque y dorado, sin texturas.", c: ["#fbfaf6", "#1f4d3a", "#a8740a", "#ffffff"] },
  { id: "forja", n: "Forja de guerra", d: "Acero, cuero y sangre: escudos, remaches y letras grabadas. Vista previa de un estilo del plan pago.", c: ["#15120f", "#3a3a3e", "#8e1b1b", "#c9a24a"], pago: true },
];
import { personal, REGLAS, bloqueoPremium } from "./premium.js?v=0.39.1";
const CLAVE = "mr-tema";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function leer() { try { return localStorage.getItem(CLAVE); } catch { try { return window.__almacen?.getItem(CLAVE); } catch { return null; } } }
function escribir(v) { try { localStorage.setItem(CLAVE, v); } catch { try { window.__almacen?.setItem(CLAVE, v); } catch {} } }

const permitido = (x) => !x.pago || personal(REGLAS.estilosExtra);
export function temaActual() { const t = leer(), x = TEMAS.find((y) => y.id === t); return x && permitido(x) ? t : "cuaderno"; }
export function nombreTema() { return TEMAS.find((x) => x.id === temaActual()).n; }

function cargarRecursos() {
  if (document.getElementById("mr-tema-css")) return;
  const q = new URL(import.meta.url).search;
  const l = document.createElement("link"); l.id = "mr-tema-css"; l.rel = "stylesheet"; l.href = new URL("./tema.css" + q, import.meta.url).href;
  document.head.appendChild(l);
  const d = document.createElement("link"); d.id = "mr-diseno-css"; d.rel = "stylesheet"; d.href = new URL("./diseno.css" + q, import.meta.url).href;
  document.head.appendChild(d);
  const f = document.createElement("link"); f.rel = "stylesheet";
  f.href = "https://fonts.googleapis.com/css2?family=Courier+Prime:ital,wght@0,400;0,700;1,400&family=Fraunces:opsz,wght,SOFT,WONK@9..144,400..800,0..100,0..1&family=EB+Garamond:wght@400;600;700&display=swap";
  document.head.appendChild(f);
}

function aplicarTema(t) { document.documentElement.dataset.tema = t; }

function capa() {
  let c = document.getElementById("mr-tema-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-tema-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
function pintar() {
  const t = temaActual();
  capa().innerHTML = `<div class="mr-ventana mr-temas" role="dialog" aria-label="Estilo de la hoja"><h2>🎨 Estilo de la hoja</h2>
    <p class="mr-sub">Solo cambia el aspecto. Tus datos no se tocan y puedes volver cuando quieras.</p>${TEMAS.some((x) => !permitido(x)) ? bloqueoPremium("Los estilos extra") : ""}
    ${TEMAS.map((x) => `<button class="mr-tema-op${x.id === t ? " on" : ""}" data-mr-tema-elegir="${x.id}" aria-pressed="${x.id === t}">
      <span class="mr-tema-mu" style="--a:${x.c[0]};--b:${x.c[1]};--c:${x.c[2]};--d:${x.c[3]}"><i></i><i></i><i></i></span>
      <span class="mr-tema-tx"><b>${esc(x.n)}${x.pago ? ` <em>${permitido(x) ? "★ premium" : "🔒 Héroe o Leyenda"}</em>` : ""}</b><small>${esc(x.d)}</small></span></button>`).join("")}
    <div class="mr-fila"><span></span><button data-mr-tema-cerrar>Cerrar</button></div></div>`;
}

export function iniciarTema() {
  cargarRecursos();
  aplicarTema(temaActual());
  addEventListener("mr-cuenta", () => aplicarTema(temaActual())); // al conocer el nivel, quitar lo que ya no corresponde
  document.addEventListener("click", (ev) => {
    if (ev.target.closest("[data-mr-tema]")) { pintar(); capa().hidden = false; const m = document.getElementById("mr-menu"); if (m) m.hidden = true; return; }
    const op = ev.target.closest("[data-mr-tema-elegir]");
    if (op) { if (!permitido(TEMAS.find((x) => x.id === op.dataset.mrTemaElegir))) return; escribir(op.dataset.mrTemaElegir); aplicarTema(op.dataset.mrTemaElegir); pintar(); return; }
    if (ev.target.closest("[data-mr-tema-cerrar]") || ev.target.id === "mr-tema-capa") capa().hidden = true;
  });
}
