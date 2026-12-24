// Estilo visual de la hoja (solo cambia el aspecto; nada de datos).
// Gratis: «Cuaderno de campaña» (por defecto) y «Clásico». De pago (Héroe y Leyenda): las 25 skins
// artísticas de skins.js, cada una con una prueba gratis de 24 h. Se guarda en este navegador.
import { personal, REGLAS, bloqueoPremium } from "./premium.js?v=0.48.0";
import { SKINS, GRUPOS, skinDe, arteDe, aplicarSkin, enPrueba, pruebaUsada, horasPrueba, empezarPrueba } from "./skins.js?v=0.48.0";
const BASE = [
  { id: "cuaderno", n: "Cuaderno de campaña", d: "Papel rayado, máquina de escribir y rojo de neón. Un cuaderno de los 80 con un acabado limpio.", c: ["#f1ebda", "#1e2433", "#c8282f", "#e9b730"] },
  { id: "clasico", n: "Clásico", d: "El aspecto original: verde bosque y dorado, sin texturas.", c: ["#fbfaf6", "#1f4d3a", "#a8740a", "#ffffff"] },
];
const CLAVE = "mr-tema";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function leer() { try { return localStorage.getItem(CLAVE); } catch { try { return window.__almacen?.getItem(CLAVE); } catch { return null; } } }
function escribir(v) { try { localStorage.setItem(CLAVE, v); } catch { try { window.__almacen?.setItem(CLAVE, v); } catch {} } }

const dePago = () => personal(REGLAS.estilosExtra);
const permitido = (id) => BASE.some((x) => x.id === id) || (!!skinDe(id) && (dePago() || enPrueba(id)));
export function temaActual() { const t = leer(); return t && permitido(t) ? t : "cuaderno"; }
export function nombreTema() { const t = temaActual(); return (BASE.find((x) => x.id === t) || skinDe(t)).n; }
export const skinActiva = () => (skinDe(temaActual()) ? temaActual() : null);

function cargarRecursos() {
  if (document.getElementById("mr-tema-css")) return;
  const q = new URL(import.meta.url).search;
  const l = document.createElement("link"); l.id = "mr-tema-css"; l.rel = "stylesheet"; l.href = new URL("./tema.css" + q, import.meta.url).href;
  document.head.appendChild(l);
  const d = document.createElement("link"); d.id = "mr-diseno-css"; d.rel = "stylesheet"; d.href = new URL("./diseno.css" + q, import.meta.url).href;
  document.head.appendChild(d);
  const f = document.createElement("link"); f.rel = "stylesheet";
  f.href = "https://fonts.googleapis.com/css2?family=Courier+Prime:ital,wght@0,400;0,700;1,400&family=Grenze+Gotisch:wght@400..800&family=Grenze:ital,wght@0,400;0,600;0,700;1,400&family=Righteous&family=Nunito+Sans:wght@400;600;700&family=Creepster&family=EB+Garamond:wght@400;600;700&display=swap";
  document.head.appendChild(f);
}

function aplicarTema(t) { document.documentElement.dataset.tema = t; aplicarSkin(skinDe(t) ? t : null); window.__repintarMaestro?.(); }

function capa() {
  let c = document.getElementById("mr-tema-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-tema-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
function estado(id) {
  if (dePago()) return "Héroe y Leyenda";
  if (enPrueba(id)) return `Prueba gratis: quedan ${horasPrueba(id)} h`;
  return pruebaUsada(id) ? "Prueba usada · Héroe o Leyenda" : "Prueba gratis de 24 h";
}
function tarjetaSkin(s, t) {
  const a = arteDe(s.id), on = s.id === t, ok = permitido(s.id);
  const acc = on ? "" : ok ? `<button data-mr-tema-elegir="${s.id}">Usar</button>` : !pruebaUsada(s.id) ? `<button data-mr-tema-probar="${s.id}">Probar gratis</button>` : "";
  return `<div class="mr-skin-op${on ? " on" : ""}" role="group" aria-label="${esc(s.n)}">
    <span class="mr-skin-mu" style="background-image:${a.cab.replace(/"/g, "&quot;")}"><i style="left:8px;background:${s.c[1]}"></i><i style="left:28px;background:${s.c[4]}"></i><i style="left:48px;background:${s.c[7]}"></i></span>
    <span class="mr-skin-tx"><b>${esc(s.n)}</b><small>${esc(s.d)}</small><em>${on ? "En uso" : esc(estado(s.id))}</em></span>${acc ? `<span class="mr-skin-acc">${acc}</span>` : ""}</div>`;
}
function pintar() {
  const t = temaActual();
  capa().innerHTML = `<div class="mr-ventana mr-temas" role="dialog" aria-label="Estilo de la hoja"><h2>Estilo de la hoja</h2>
    <p class="mr-sub">Solo cambia el aspecto. Tus datos no se tocan y puedes volver cuando quieras.</p>
    ${BASE.map((x) => `<button class="mr-tema-op${x.id === t ? " on" : ""}" data-mr-tema-elegir="${x.id}" aria-pressed="${x.id === t}">
      <span class="mr-tema-mu" style="--a:${x.c[0]};--b:${x.c[1]};--c:${x.c[2]};--d:${x.c[3]}"><i></i><i></i><i></i></span>
      <span class="mr-tema-tx"><b>${esc(x.n)} <em>Gratis</em></b><small>${esc(x.d)}</small></span></button>`).join("")}
    <h3 style="margin:16px 0 2px">Skins artísticas</h3>
    <p class="mr-sub">Cambian todo: fondo, cabecera ilustrada, marcos, letras, botones, menú, pantalla del máster, torre de dados y tarjeta del héroe. Algunas tienen animación (se apaga con «Menos movimiento»).</p>
    ${dePago() ? "" : bloqueoPremium("Las skins artísticas")}
    ${GRUPOS.map(([g, n]) => `<div class="mr-skin-grupo">${n}</div><div class="mr-skin-lista">${SKINS.filter((s) => s.g === g).map((s) => tarjetaSkin(s, t)).join("")}</div>`).join("")}
    <div class="mr-fila"><span></span><button data-mr-tema-cerrar>Cerrar</button></div></div>`;
}

export function iniciarTema() {
  cargarRecursos();
  aplicarTema(temaActual());
  addEventListener("mr-cuenta", () => aplicarTema(temaActual())); // al conocer el nivel, quitar lo que ya no corresponde
  // Al vencer una prueba, volver al cuaderno sin recargar.
  setInterval(() => { const t = leer(); if (t && skinDe(t) && !permitido(t) && document.documentElement.dataset.tema === t) aplicarTema("cuaderno"); }, 60000);
  document.addEventListener("click", (ev) => {
    if (ev.target.closest("[data-mr-tema]")) { pintar(); capa().hidden = false; const m = document.getElementById("mr-menu"); if (m) m.hidden = true; return; }
    const pr = ev.target.closest("[data-mr-tema-probar]");
    if (pr) { const id = pr.dataset.mrTemaProbar; if (empezarPrueba(id)) { escribir(id); aplicarTema(id); } pintar(); return; }
    const op = ev.target.closest("[data-mr-tema-elegir]");
    if (op) { const id = op.dataset.mrTemaElegir; if (!permitido(id)) return; escribir(id); aplicarTema(id); pintar(); return; }
    if (ev.target.closest("[data-mr-tema-cerrar]") || ev.target.id === "mr-tema-capa") capa().hidden = true;
  });
}
