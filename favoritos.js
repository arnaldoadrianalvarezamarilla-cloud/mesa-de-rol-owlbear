// Acciones favoritas (0.39): una barra fija bajo la barra de dados con los ataques, tiradas y conjuros que
// más usa cada personaje. «☆ Elegir» activa el modo de elección: cada botón ⚔ Atacar, de tirada o
// «Lanzar» que toques se agrega o se quita (sin tirarse). Se guarda por personaje en este navegador.
// Al tocar una favorita se usa el botón vivo de la hoja si está a la vista (así sigue los cambios de nivel);
// si no, una copia de sus datos que dispara el mismo manejador.
const SEL = "[data-mr-golpe],[data-mr-tirar],[data-mr-cj]";
const ATTRS = ["mrGolpe", "dano", "tipo", "props", "l", "mrTirar", "mrCj", "k"];
const MAX = 8;
let avisar = () => {}, eligiendo = false;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clave = () => `mr-fav-${window.__almacen?.getItem("mr-activo") || "hoja"}`;
const leer = () => { try { return JSON.parse(window.__almacen.getItem(clave()) || "[]"); } catch { return []; } };
const escribir = (l) => { try { window.__almacen.setItem(clave(), JSON.stringify(l.slice(0, MAX))); } catch {} };
const idDe = (d) => (d.mrCj ? `cj:${d.mrCj}:${d.k || ""}` : d.mrGolpe ? `g:${d.l}` : `t:${d.l}`);
const nombreDe = (b) => {
  const d = b.dataset;
  if (d.mrCj) return (b.closest("div.mr-cj")?.querySelector(".mr-cj-cab b")?.textContent || d.mrCj).trim();
  return (d.l || b.textContent || "").trim();
};
const icono = (f) => (f.d.mrCj ? "✨" : f.d.mrGolpe ? "⚔" : "🎲");
const vivo = (f) => [...document.querySelectorAll(`main ${SEL}`)].find((b) => idDe(b.dataset) === f.id);

function barra() {
  let b = document.getElementById("mr-fav");
  if (!b) { b = document.createElement("div"); b.id = "mr-fav"; b.setAttribute("aria-label", "Acciones favoritas"); document.getElementById("mr-barra")?.after(b); }
  return b;
}
function pintar() {
  const b = barra(), l = leer(), d20 = document.body.dataset.sys === "d20";
  b.hidden = !d20;
  const html = `${l.map((f, i) => `<button type="button" class="mr-fav-b" data-mr-fav="${i}" title="${esc(f.n)}">${icono(f)} ${esc(f.n.length > 22 ? f.n.slice(0, 21) + "…" : f.n)}</button>`).join("")}
    <button type="button" class="ghost mr-fav-elegir ${eligiendo ? "on" : ""}" data-mr-fav-elegir aria-pressed="${eligiendo}">${eligiendo ? "✓ Listo" : l.length ? "☆" : "☆ Favoritas"}</button>
    ${eligiendo ? `<small>Toca ⚔ Atacar, una tirada o «Lanzar» para agregarla o quitarla (máx. ${MAX}).</small>` : ""}`;
  if (b._html !== html) { b._html = html; b.innerHTML = html; }
  document.body.classList.toggle("mr-fav-eligiendo", eligiendo);
}

export function iniciarFavoritos(o = {}) {
  avisar = o.avisar || avisar;
  // Elegir: captura el toque antes que la hoja para que no tire.
  document.addEventListener("click", (ev) => {
    if (!eligiendo) return;
    const b = ev.target.closest(SEL); if (!b || b.closest("#mr-fav")) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    const d = {}; for (const k of ATTRS) if (b.dataset[k] !== undefined) d[k] = b.dataset[k];
    const id = idDe(b.dataset), l = leer(), i = l.findIndex((f) => f.id === id);
    if (i >= 0) { l.splice(i, 1); avisar(`Quitada de favoritas.`); }
    else if (l.length >= MAX) { avisar(`Ya tienes ${MAX} favoritas: quita alguna primero.`, "WARNING"); return; }
    else { l.push({ id, n: nombreDe(b), d }); avisar(`⭐ ${nombreDe(b)} en favoritas.`); }
    escribir(l); pintar();
  }, true);
  document.addEventListener("click", (ev) => {
    if (ev.target.closest("[data-mr-fav-elegir]")) { eligiendo = !eligiendo; pintar(); return; }
    const fb = ev.target.closest("[data-mr-fav]"); if (!fb) return;
    const f = leer()[+fb.dataset.mrFav]; if (!f) return;
    const v = vivo(f);
    if (v) { v.click(); return; }
    // Copia: un botón oculto con los mismos datos, para que lo atienda el manejador de la hoja.
    const t = document.createElement("button"); t.type = "button"; t.hidden = true;
    for (const [k, val] of Object.entries(f.d)) t.dataset[k] = val;
    document.body.appendChild(t); t.click(); t.remove();
  });
  pintar();
  addEventListener("hashchange", pintar);
  addEventListener("mr-personaje", pintar);
  setInterval(pintar, 1500); // cambia de personaje o de sistema sin aviso: barato (compara antes de escribir)
}
