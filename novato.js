// Modo novato: explicaciones cortas junto a cada parte de la hoja (5.ª edición).
// Se añaden solo si faltan, así el redibujo no entra en bucle.

const CLAVE = "mr-novato";
export const novatoActivo = () => { try { return window.__almacen?.getItem(CLAVE) === "1"; } catch { return false; } };
export function alternarNovato() {
  window.__almacen.setItem(CLAVE, novatoActivo() ? "0" : "1");
  pintarNovato();
}

// [selector, texto, dónde: "dentro" (al final del elemento) | "tras-titulo" (después del h3)]
const AYUDAS = [
  ["#d20 .st.shield", "Lo que un ataque debe igualar o superar para golpearte.", "dentro"],
  ["#d20 .mr-ini", "Púlsalo al empezar un combate: 1d20 + este número decide el orden de turnos.", "dentro"],
  ["#d20 .stats > .st:nth-child(3)", "Se suma a todo lo que dominas: habilidades marcadas, armas, conjuros. Sube con el nivel.", "dentro"],
  ["#d20 .stats > .st:nth-child(4)", "Se tira al subir de nivel (PG nuevos) y en el descanso corto para curarte.", "dentro"],
  ["#d20 .mr-vida", "Si llegan a 0 caes inconsciente. Escribe una cantidad y pulsa Daño o Curar. Los PG temporales (azul) se pierden primero y no se suman entre sí.", "tras-titulo"],
  ["#d20 .mr-recursos", "Habilidades con usos limitados. Marca un círculo cada vez que uses una; vuelven al descansar.", "tras-titulo"],
  ["#d20 .card:has(> ul.sk):not(:has(button[data-a=prof]))", "El máster te pide una salvación para resistir venenos, trampas o conjuros. Pulsa una para tirar 1d20 + el número. El círculo lleno indica que tienes competencia.", "tras-titulo"],
  ["#d20 .card:has(button[data-a=prof])", "Pulsa el nombre para tirar 1d20 + el número cuando el máster te pida una prueba (Percepción, Sigilo…). El círculo lleno indica competencia.", "tras-titulo"],
  [".mr-cj-res", "CD: lo que el objetivo debe sacar en su salvación para resistir tu conjuro. Ataque: lo que sumas a 1d20 para impactar con un conjuro.", "dentro"],
  [".mr-tabla", "«Atacar» tira 1d20 + bonificador contra la CA del enemigo. Si impacta, pulsa «Daño».", "antes"],
  [".mr-turno", "En tu turno tienes 1 acción, 1 acción adicional (si algo te la da) y movimiento. La reacción se usa una vez por ronda, incluso en el turno de otro.", "dentro"],
];

function pintarNovato() {
  const on = novatoActivo();
  document.body.classList.toggle("mr-novato", on);
  if (!on) { document.querySelectorAll(".mr-ayuda").forEach((n) => n.remove()); return; }
  for (const [sel, txt, donde] of AYUDAS) {
    let els = []; try { els = [...document.querySelectorAll(sel)]; } catch { continue; }
    for (const el of els) {
      if (el.closest("#print")) continue;
      const ya = donde === "antes" ? el.previousElementSibling?.classList.contains("mr-ayuda") : el.querySelector(":scope > .mr-ayuda");
      if (ya) continue;
      const n = document.createElement(donde === "dentro" ? "small" : "p");
      n.className = "mr-ayuda"; n.textContent = "💡 " + txt;
      if (donde === "antes") el.before(n);
      else if (donde === "tras-titulo") { const h = el.querySelector(":scope > h3, :scope > .hpt"); h ? h.after(n) : el.prepend(n); }
      else el.append(n);
    }
  }
}

export function iniciarNovato() {
  let pend = false;
  const obs = new MutationObserver(() => {
    if (pend || !novatoActivo()) return;
    pend = true; requestAnimationFrame(() => { pend = false; pintarNovato(); });
  });
  obs.observe(document.body, { childList: true, subtree: true });
  document.addEventListener("click", (ev) => {
    if (ev.target.closest("[data-mr-novato]")) { alternarNovato(); window.__menuNovato?.(); }
  });
  pintarNovato();
}
