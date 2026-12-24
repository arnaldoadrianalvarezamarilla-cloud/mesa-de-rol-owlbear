// Guía de primera vez (0.42): un recorrido corto que ilumina cada parte de la hoja y explica para qué sirve.
// Sale sola la primera vez que alguien abre la extensión (una vez por navegador) y se repite desde
// ☰ → Ajustes → «Guía de primera vez». Los pasos cuyo elemento no está en pantalla se saltan solos.
import { alternarNovato, novatoActivo } from "./novato.js?v=0.48.1";
import { estrenado } from "./estrenos.js?v=0.48.1";
import { textoOriginal } from "./idioma.js?v=0.48.1";

const CLAVE = "mr-guia";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const lsGet = (k) => { try { return localStorage.getItem(k) ?? window.__almacen?.getItem(k); } catch { return window.__almacen?.getItem(k) ?? null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch { try { window.__almacen?.setItem(k, v); } catch {} } };

// [selector, título, texto, pestaña que hay que abrir antes (opcional)]
const JUGADOR = [
  [null, "¡Bienvenido a la mesa!", "Te muestro en un minuto dónde está cada cosa. Puedes saltarla cuando quieras y repetirla desde el menú."],
  ["#mr-sis", "El menú", "Aquí están tus personajes, crear uno nuevo, subir de nivel, el grupo, la cuenta y los ajustes."],
  [".mr-tabs", "Las páginas de la hoja", "Principal, habilidades, conjuros, armas, inventario… Toca una para cambiar de página."],
  ["#d20 .mr-vida", "Puntos de golpe", "Escribe una cantidad y toca Daño o Curar. Si llegas a 0 la hoja te guía con las salvaciones de muerte.", "Principal"],
  ["#d20 li:has(> button[data-l=\"Percepción\"])", "Tirar dados", "Toca una habilidad (como Percepción), una salvación o un arma y los dados se tiran solos (con Dice+ si está en la sala).", "Habilidades"],
  ["#mr-target", "Quién ve la tirada", "Toda la mesa, solo el máster o solo tú."],
  ["#mr-ventaja", "Ventaja y desventaja", "Elígela antes de tirar: vale para el próximo d20 y vuelve sola a normal."],
  ["#mr-libre-btn", "Tirada libre", "Para cualquier otra tirada: escribe 2d6+3 y listo."],
  ["#mr-estado", "Con qué se tiran", "Te dice si los dados van por Dice+ (dados 3D que ve toda la mesa) o por el dado interno."],
  ["#mr-guardado", "Dónde se guarda", "Tu hoja se guarda sola. Con una cuenta (☰ → Cuenta y nube) también queda una copia en la nube."],
];
const MASTER = () => [
  ["#mr-maestro-btn", "Tu pantalla de máster", "Bestiario, encuentro, la mesa y las recompensas. Si es tu primera vez, abre Herramientas → «Mesa de prueba»: pone personajes y monstruos de ejemplo."],
  ["#mr-sis", "El menú del máster", estrenado("discord") ? "En la sección Máster del menú están también la mesa de prueba, el resumen de la sesión para Discord y los PNJ en un clic." : "En la sección Máster del menú están también la mesa de prueba y los PNJ en un clic."],
];
const FIN = [null, "¡Listo!", "Eso es todo. Si eres nuevo en el rol, el modo novato pone explicaciones cortas junto a cada parte de la hoja."];

let pasos = [], i = 0, alCerrar = null;

function capa() {
  let c = document.getElementById("mr-guia");
  if (!c) {
    c = document.createElement("div"); c.id = "mr-guia"; c.hidden = true;
    c.innerHTML = `<div class="mr-guia-hueco"></div><div class="mr-guia-caja" role="dialog" aria-modal="true" aria-labelledby="mr-guia-t" tabindex="-1"></div>`;
    document.body.appendChild(c);
  }
  return c;
}
function scrollPadre(el) {
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    const s = getComputedStyle(p).overflowY;
    if ((s === "auto" || s === "scroll") && p.scrollHeight > p.clientHeight) return p;
  }
  return document.scrollingElement || document.documentElement;
}
const visible = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden"; };

function irPestana(nombre) {
  if (!nombre) return;
  const b = [...document.querySelectorAll(".mr-tabs button")].find((x) => textoOriginal(x).trim() === nombre);
  if (b && b.getAttribute("aria-selected") !== "true" && !b.classList.contains("on")) b.click();
}

function mostrar() {
  const c = capa(), [sel, tit, txt, pest] = pasos[i];
  irPestana(pest);
  const el = sel ? document.querySelector(sel) : null;
  if (sel && !visible(el)) { // sin elemento: se salta en la dirección en que se iba
    if (i < pasos.length - 1) { i++; return mostrar(); }
  }
  const hueco = c.querySelector(".mr-guia-hueco"), caja = c.querySelector(".mr-guia-caja");
  const ultimo = i === pasos.length - 1;
  caja.innerHTML = `<small class="mr-guia-n">${i + 1} de ${pasos.length}</small><h3 id="mr-guia-t">${esc(tit)}</h3><p>${esc(txt)}</p>
    <div class="mr-guia-bt">${i ? `<button type="button" class="ghost" data-mr-guia-atras>Anterior</button>` : `<button type="button" class="ghost" data-mr-guia-saltar>Saltar la guía</button>`}
    ${ultimo ? `${document.body.dataset.sys === "d20" && !novatoActivo() ? `<button type="button" class="ghost" data-mr-guia-novato>Activar modo novato</button>` : ""}<button type="button" data-mr-guia-fin>Empezar a jugar</button>`
      : `<button type="button" data-mr-guia-sig>Siguiente</button>`}</div>`;
  caja.classList.remove("centro", "arriba", "abajo"); caja.style.bottom = "";
  if (el && sel) {
    // La caja va pegada al borde de abajo del panel (o al de arriba si el elemento está abajo y no se
    // puede mover), así nunca tapa la barra, las pestañas ni el renglón que se está explicando.
    caja.classList.add("abajo");
    // En el celular las pestañas van fijas abajo: la caja se apoya encima de ellas.
    const tabs = document.querySelector(".mr-tabs"), rt = tabs?.getBoundingClientRect();
    const tabsAbajo = !!rt && rt.height > 0 && getComputedStyle(tabs).position === "fixed" && rt.top > innerHeight / 2;
    const piso = tabsAbajo ? innerHeight - rt.top : 0;
    caja.style.bottom = `${8 + piso}px`;
    const m = 6, alto = caja.offsetHeight || 150;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    let r = el.getBoundingClientRect();
    const tope = innerHeight - piso - alto - 16; // hasta dónde puede llegar el elemento sin quedar bajo la caja
    if (r.bottom + m > tope) {
      // Subir el elemento, pero sin meterlo bajo la barra fija de arriba (pestañas).
      const techo = tabs && !tabsAbajo && !tabs.contains(el) && !el.contains(tabs) ? tabs.getBoundingClientRect().bottom + 4 : 0;
      const d = Math.min(r.bottom + m - tope, r.top - m - techo);
      if (d > 0) { scrollPadre(el).scrollBy({ top: d, behavior: "instant" }); r = el.getBoundingClientRect(); }
      if (r.bottom + m > tope && r.top - m > alto + 16) { caja.classList.replace("abajo", "arriba"); caja.style.bottom = ""; }
    }
    // Panel muy bajo: si aun así no entra entero, el recuadro termina donde empieza la caja.
    const alt = caja.classList.contains("abajo") ? Math.min(r.height + m * 2, Math.max(44, tope + 8 - (r.top - m))) : r.height + m * 2;
    Object.assign(hueco.style, { display: "block", left: `${r.left - m}px`, top: `${r.top - m}px`, width: `${r.width + m * 2}px`, height: `${alt}px` });
  } else {
    hueco.style.display = "none";
    caja.classList.add("centro");
  }
  c.classList.toggle("sin-hueco", !el);
  caja.querySelector("[data-mr-guia-sig],[data-mr-guia-fin]")?.focus({ preventScroll: true });
}

export function abrirGuia() {
  const gm = window.__rol === "GM";
  pasos = [...JUGADOR, ...(gm ? MASTER() : []), FIN];
  i = 0;
  const m = document.getElementById("mr-menu"); if (m) m.hidden = true;
  capa().hidden = false; mostrar();
}
// Hacia atrás también se saltan los pasos sin elemento (mostrar() solo salta hacia adelante).
function atras() {
  do { i--; } while (i > 0 && pasos[i][0] && !visible(document.querySelector(pasos[i][0])));
  mostrar();
}
function cerrar() { capa().hidden = true; lsSet(CLAVE, "1"); alCerrar?.(); }

export function iniciarGuia(o = {}) {
  alCerrar = o.alCerrar || null;
  window.__guia = { abrir: abrirGuia };
  (window.__menuExtra ||= []).push(() => `<button data-mr-guia>Guía de primera vez</button>`);
  document.addEventListener("click", (ev) => {
    const t = ev.target;
    if (t.closest("[data-mr-guia]")) { abrirGuia(); return; }
    if (!t.closest("#mr-guia")) return;
    if (t.closest("[data-mr-guia-sig]")) { i = Math.min(pasos.length - 1, i + 1); mostrar(); }
    else if (t.closest("[data-mr-guia-atras]")) atras();
    else if (t.closest("[data-mr-guia-saltar],[data-mr-guia-fin]")) cerrar();
    else if (t.closest("[data-mr-guia-novato]")) { if (!novatoActivo()) alternarNovato(); cerrar(); }
  });
  document.addEventListener("keydown", (ev) => {
    if (capa().hidden) return;
    if (ev.key === "Escape") { ev.preventDefault(); cerrar(); }
    else if (ev.key === "ArrowRight" && i < pasos.length - 1) { i++; mostrar(); }
    else if (ev.key === "ArrowLeft" && i > 0) atras();
  });
  addEventListener("resize", () => { if (!capa().hidden) mostrar(); });
  // Primera vez: sale sola cuando la hoja ya está dibujada. No en copias de solo lectura ni para imprimir.
  const q = new URLSearchParams(location.search);
  if (!lsGet(CLAVE) && !q.has("p") && !q.has("sin-guia")) setTimeout(() => { if (!lsGet(CLAVE)) abrirGuia(); }, 1800);
}
