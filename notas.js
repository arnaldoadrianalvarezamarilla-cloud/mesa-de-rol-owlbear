// Notas de sesión por personaje. Se guardan SOLO en este navegador (localStorage), nunca en la sala,
// para no gastar el espacio de Owlbear. Si el navegador no deja guardar, viven hasta cerrar la pestaña.
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let memoria = {};
const local = (() => { try { localStorage.setItem("mr-t", "1"); localStorage.removeItem("mr-t"); return true; } catch { return false; } })();
const clave = () => `mr-notas-${window.__almacen?.getItem("mr-activo") || "hoja"}`;
function leer() { try { return JSON.parse(local ? localStorage.getItem(clave()) : memoria[clave()]) || []; } catch { return []; } }
function escribir(ns) { const t = JSON.stringify(ns); if (local) localStorage.setItem(clave(), t); else memoria[clave()] = t; }

export function pantallaNotas() {
  const ns = leer();
  return `<div class="mr-pag"><div class="mr-cab"><h2>Notas de sesión</h2><button data-mr-nota-nueva>+ Nueva sesión</button></div>
    <p class="mr-nota">${local ? "Se guardan solo en este navegador (no ocupan espacio en la sala de Owlbear)." : "Este navegador no deja guardar datos de la extensión: las notas se pierden al cerrar Owlbear. Cópialas antes."}</p>
    ${ns.length ? ns.map((n, i) => `<div class="mr-nota-s"><div class="mr-fila"><input class="mr-nota-t" data-mr-nota="${i}" data-k="t" value="${esc(n.t)}" aria-label="Título de la sesión"><button class="mr-quitar" data-mr-nota-borrar="${i}">Borrar</button></div>
      <textarea rows="6" data-mr-nota="${i}" data-k="x" placeholder="PNJ que conocimos, pistas, botín, deudas, lo que prometimos…">${esc(n.x)}</textarea></div>`).join("")
    : `<p class="mr-vacio">Sin notas todavía. Pulsa «Nueva sesión» para empezar a anotar.</p>`}</div>`;
}

export function iniciarNotas({ redibujar }) {
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-mr-nota-nueva],[data-mr-nota-borrar]"); if (!b) return;
    const ns = leer();
    if (b.dataset.mrNotaNueva !== undefined) ns.unshift({ t: `Sesión ${ns.length + 1} · ${new Date().toLocaleDateString("es")}`, x: "" });
    else { if (!b.dataset.armado) { b.dataset.armado = 1; b.textContent = "¿Seguro?"; return; } ns.splice(+b.dataset.mrNotaBorrar, 1); }
    escribir(ns); redibujar();
  });
  document.addEventListener("input", (ev) => {
    const el = ev.target; if (!el.dataset?.mrNota) return;
    const ns = leer(), n = ns[+el.dataset.mrNota]; if (!n) return;
    n[el.dataset.k] = el.value; escribir(ns);
  });
}
