// Accesibilidad y atajos de teclado (0.39).
// ☰ → Accesibilidad: tamaño de letra, alto contraste, colores para daltonismo (azul/naranja en vez de
// verde/rojo), letra simple (sin letras «a mano») y menos movimiento. Se guarda en este navegador.
// Atajos (si no estás escribiendo): A atacar, I iniciativa, P percepción, D tirada libre, V ventaja,
// G grupo, M menú, Esc cerrar ventana, ? ayuda.
const CLAVE = "mr-acc";
const BASE = { tam: 100, contraste: false, daltonico: false, legible: false, movimiento: false, atajos: true };
const leer = () => { try { return { ...BASE, ...(JSON.parse(localStorage.getItem(CLAVE)) || {}) }; } catch { return { ...BASE }; } };
let cfg = leer();
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(cfg)); } catch {} aplicar(); };
export const ATAJOS = [["A", "Atacar con la primera arma"], ["I", "Tirar iniciativa"], ["P", "Tirar Percepción"], ["D", "Tirada libre (2d6+3…)"], ["V", "Cambiar normal / ventaja / desventaja"], ["G", "Abrir Grupo (misiones, cofre…)"], ["M", "Abrir el menú ☰ (máster: su pantalla)"], ["Esc", "Cerrar la ventana abierta"], ["?", "Ver esta ayuda"]];

const CSS = `
:root[data-acc-tam] body{zoom:var(--acc-zoom,1)}
:root[data-acc-contraste] body,:root[data-acc-contraste] .mr-ventana,:root[data-acc-contraste] #mr-barra,:root[data-acc-contraste] #mr-menu{background:#fff!important;color:#000!important;text-shadow:none!important}
:root[data-acc-contraste] button,:root[data-acc-contraste] input,:root[data-acc-contraste] select,:root[data-acc-contraste] textarea{border:2px solid #000!important;color:#000!important;background:#fff!important;opacity:1!important}
:root[data-acc-contraste] .mr-prim,:root[data-acc-contraste] .mr-golpe,:root[data-acc-contraste] button[aria-pressed=true],:root[data-acc-contraste] button[aria-selected=true]{background:#000!important;color:#fff!important}
:root[data-acc-contraste] small,:root[data-acc-contraste] .mr-nota{opacity:1!important;color:#111!important}
:root[data-acc-contraste] :focus-visible{outline:3px solid #0a58ff!important;outline-offset:2px}
:root[data-acc-daltonico]{--acc-ok:#0072b2;--acc-mal:#d55e00}
:root[data-acc-daltonico] .mr-ok{color:#0072b2!important}:root[data-acc-daltonico] .mr-mal{color:#d55e00!important}
:root[data-acc-daltonico] .mr-dif-fácil b,:root[data-acc-daltonico] .mr-dif-baja b{background:#cfe3f3!important;color:#004a75!important}
:root[data-acc-daltonico] .mr-dif-mortal b{background:#d55e00!important;color:#fff!important}
:root[data-acc-daltonico] .mr-mae-bajo b,:root[data-acc-daltonico] .mr-vida-c{color:#d55e00!important}
:root[data-acc-daltonico] .mr-vida i,:root[data-acc-daltonico] .mr-anillo circle:last-child{stroke:#0072b2!important}
:root[data-acc-legible] body *:not(.mr-tj-estilos *){font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif!important;letter-spacing:normal!important}
:root[data-acc-mov] *,:root[data-acc-mov] *::before,:root[data-acc-mov] *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}
#mr-acc-ayuda kbd{display:inline-block;min-width:1.6em;text-align:center;padding:1px 6px;border:1px solid currentColor;border-radius:4px;font-family:monospace;margin-right:6px}
#mr-acc-ayuda li{margin:4px 0;list-style:none}#mr-acc-ayuda ul{padding:0}
.mr-acc-op{display:grid;gap:8px;margin:8px 0}.mr-acc-op label{display:flex;gap:8px;align-items:center}
`;
function aplicar() {
  const r = document.documentElement;
  r.toggleAttribute("data-acc-tam", cfg.tam !== 100); r.style.setProperty("--acc-zoom", String(cfg.tam / 100));
  r.toggleAttribute("data-acc-contraste", !!cfg.contraste); r.toggleAttribute("data-acc-daltonico", !!cfg.daltonico);
  r.toggleAttribute("data-acc-legible", !!cfg.legible); r.toggleAttribute("data-acc-mov", !!cfg.movimiento);
  window.__menosMovimiento = !!cfg.movimiento;
}
function capa(id) {
  let c = document.getElementById(id);
  if (!c) { c = document.createElement("div"); c.id = id; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
function pintar() {
  const c = capa("mr-acc-capa"); if (c.hidden) return;
  c.innerHTML = `<div class="mr-ventana" role="dialog" aria-label="Accesibilidad"><div class="mr-pj-cab"><h2>♿ Accesibilidad</h2><button type="button" data-mr-acc-x aria-label="Cerrar">✕</button></div>
    <div class="mr-acc-op">
      <label>Tamaño de letra <input type="range" min="85" max="150" step="5" value="${cfg.tam}" data-mr-acc="tam" aria-valuetext="${cfg.tam}%"> <b>${cfg.tam}%</b></label>
      <label><input type="checkbox" data-mr-acc="contraste" ${cfg.contraste ? "checked" : ""}> Alto contraste (fondo blanco, texto negro, bordes marcados)</label>
      <label><input type="checkbox" data-mr-acc="daltonico" ${cfg.daltonico ? "checked" : ""}> Colores para daltonismo (azul y naranja en vez de verde y rojo)</label>
      <label><input type="checkbox" data-mr-acc="legible" ${cfg.legible ? "checked" : ""}> Letra simple (sin letras de máquina de escribir ni «a mano»)</label>
      <label><input type="checkbox" data-mr-acc="movimiento" ${cfg.movimiento ? "checked" : ""}> Menos movimiento (sin animaciones)</label>
      <label><input type="checkbox" data-mr-acc="atajos" ${cfg.atajos ? "checked" : ""}> Atajos de teclado</label>
    </div>
    <button data-mr-acc-ayuda>⌨ Ver los atajos</button> <button class="ghost" data-mr-acc-reset>Volver a lo normal</button>
    <p class="mr-nota">Se guarda en este navegador. Los colores también llevan símbolos (✔ ✘ 💀) para no depender solo del color.</p></div>`;
}
function ayuda() {
  const c = capa("mr-acc-ayuda");
  c.innerHTML = `<div class="mr-ventana" role="dialog" aria-label="Atajos de teclado"><div class="mr-pj-cab"><h2>⌨ Atajos de teclado</h2><button type="button" data-mr-acc-ayuda-x aria-label="Cerrar">✕</button></div>
    <ul>${ATAJOS.map(([k, d]) => `<li><kbd>${k}</kbd>${d}</li>`).join("")}</ul><p class="mr-nota">Funcionan cuando no estás escribiendo en un campo. Se apagan en ☰ → Accesibilidad.</p></div>`;
  c.hidden = false;
}
const escribiendo = (el) => el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
const visibles = (sel) => [...document.querySelectorAll(sel)].filter((b) => b.offsetParent !== null || b.closest("#d20"));
function atajo(ev) {
  if (ev.key === "Escape") {
    const abiertas = [...document.querySelectorAll(".mr-capa:not([hidden])")];
    const ult = abiertas[abiertas.length - 1]; if (ult) { ult.hidden = true; ev.preventDefault(); }
    const menu = document.getElementById("mr-menu"); if (menu && !menu.hidden) menu.hidden = true;
    return;
  }
  if (!cfg.atajos || ev.ctrlKey || ev.metaKey || ev.altKey || escribiendo(ev.target)) return;
  if (document.querySelector(".mr-capa:not([hidden])") && ev.key !== "?") return; // con una ventana abierta, solo Esc y ?
  const d20 = document.body.dataset.sys === "d20", k = ev.key.toLowerCase();
  const pulsar = (b) => { if (b) { ev.preventDefault(); b.click(); return true; } return false; };
  if (ev.key === "?") { ev.preventDefault(); return ayuda(); }
  if (k === "a" && d20) return pulsar(visibles('#d20 .mr-golpe[data-mr-golpe]')[0] || document.querySelector('#d20 .mr-golpe[data-mr-golpe]'));
  if (k === "i" && d20) return pulsar(document.querySelector('#d20 button[data-a="tirar"][data-l="Iniciativa"]'));
  if (k === "p" && d20) return pulsar(document.querySelector('#d20 button[data-a="tirar"][data-l="Percepción"]'));
  if (k === "d") { const b = document.getElementById("mr-libre-btn"); if (pulsar(b)) setTimeout(() => document.getElementById("mr-libre-n")?.focus(), 30); return; }
  if (k === "v") { const s = document.getElementById("mr-ventaja"); if (!s) return; ev.preventDefault(); s.value = s.value === "0" ? "1" : s.value === "1" ? "-1" : "0"; s.dispatchEvent(new Event("change", { bubbles: true })); window.__avisar?.(`Próxima tirada: ${s.value === "1" ? "con ventaja" : s.value === "-1" ? "con desventaja" : "normal"}`); return; }
  if (k === "g") { ev.preventDefault(); return window.__abrirGrupo?.(); }
  if (k === "m") return pulsar(window.__rol === "GM" ? document.getElementById("mr-maestro-btn") : document.getElementById("mr-sis"));
}
export function iniciarAccesible() {
  if (!document.getElementById("mr-acc-css")) { const s = document.createElement("style"); s.id = "mr-acc-css"; s.textContent = CSS; document.head.appendChild(s); }
  aplicar();
  (window.__menuExtra ||= []).push(() => `<button data-mr-accesible>♿ Accesibilidad y atajos</button>`);
  document.addEventListener("keydown", atajo);
  document.addEventListener("input", (ev) => { const el = ev.target.closest?.('[data-mr-acc="tam"]'); if (el) { cfg.tam = +el.value; guardar(); const b = el.parentElement.querySelector("b"); if (b) b.textContent = `${cfg.tam}%`; } });
  document.addEventListener("change", (ev) => { const el = ev.target.closest?.("[data-mr-acc]"); if (el && el.type === "checkbox") { cfg[el.dataset.mrAcc] = el.checked; guardar(); } });
  document.addEventListener("click", (ev) => {
    const t = ev.target;
    if (t.closest("[data-mr-accesible]")) { const m = document.getElementById("mr-menu"); if (m) m.hidden = true; capa("mr-acc-capa").hidden = false; return pintar(); }
    if (t.closest("[data-mr-acc-x]") || t.id === "mr-acc-capa") { capa("mr-acc-capa").hidden = true; return; }
    if (t.closest("[data-mr-acc-ayuda]")) return ayuda();
    if (t.closest("[data-mr-acc-ayuda-x]") || t.id === "mr-acc-ayuda") { capa("mr-acc-ayuda").hidden = true; return; }
    if (t.closest("[data-mr-acc-reset]")) { cfg = { ...BASE }; guardar(); return pintar(); }
  });
}
