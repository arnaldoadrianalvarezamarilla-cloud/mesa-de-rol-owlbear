// Pantalla del máster: tablas rápidas de las reglas abiertas (SRD), resumidas con palabras propias.
import { pedirParaMaestro, dejarMaestro } from "./compartir.js?v=0.36.1";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const CONDICIONES = [
  ["Agarrado", "Velocidad 0. Desventaja al atacar a quien no sea su captor (reglas 2024). Termina si el captor queda incapacitado o lo alejan."],
  ["Apresado", "Velocidad 0. Desventaja en sus ataques y en salvaciones de DES; los ataques contra él tienen ventaja."],
  ["Asustado", "Desventaja en pruebas y ataques mientras vea la fuente del miedo; no puede acercarse a ella por voluntad propia."],
  ["Aturdido", "Incapacitado, apenas habla. Falla salvaciones de FUE y DES; los ataques contra él tienen ventaja."],
  ["Cegado", "No ve: falla lo que requiera vista. Desventaja al atacar; los ataques contra él tienen ventaja."],
  ["Derribado", "Solo se arrastra o se levanta (mitad del movimiento). Desventaja al atacar. Contra él: ventaja a 1,5 m, desventaja de más lejos."],
  ["Ensordecido", "No oye: falla lo que requiera oído."],
  ["Envenenado", "Desventaja en tiradas de ataque y pruebas de característica."],
  ["Hechizado", "No puede atacar ni dañar a quien lo hechizó; ese ser tiene ventaja en pruebas sociales contra él."],
  ["Incapacitado", "Sin acciones, acciones adicionales ni reacciones. En 2024 además: pierde la concentración, no habla y tira la iniciativa con desventaja."],
  ["Inconsciente", "Incapacitado, derribado, suelta lo que tiene. Falla FUE y DES. Ventaja contra él; un golpe a 1,5 m es crítico."],
  ["Invisible", "No se le ve sin magia o sentidos especiales. Ventaja en sus ataques; desventaja para atacarlo."],
  ["Paralizado", "Incapacitado, velocidad 0. Falla FUE y DES. Ventaja contra él; un golpe a 1,5 m es crítico."],
  ["Petrificado", "Convertido en piedra: incapacitado, resiste todo daño, inmune a veneno y enfermedad. Falla FUE y DES."],
  ["Agotamiento", "2024: cada nivel resta 2 a las pruebas de d20 y 1,5 m a la velocidad; a nivel 6 muere. Un descanso largo quita 1 nivel. 2014: tabla de 6 niveles con efectos crecientes."],
];
const CD = [["Muy fácil", 5], ["Fácil", 10], ["Moderada", 15], ["Difícil", 20], ["Muy difícil", 25], ["Casi imposible", 30]];
const COBERTURA = [["Media", "+2 a la CA y a salvaciones de DES", "Un muro bajo, un mueble, otra criatura"], ["Tres cuartos", "+5 a la CA y a salvaciones de DES", "Una aspillera, un tronco grueso"], ["Total", "No puede ser objetivo directo", "Completamente oculto tras un obstáculo"]];
const LUZ = [["Luz brillante", "Visión normal."], ["Luz tenue", "Zona ligeramente oscura: desventaja en Percepción con la vista."], ["Oscuridad", "Zona muy oscura: a efectos prácticos, cegado (salvo visión en la oscuridad)."]];
const ACCIONES = ["Atacar", "Buscar", "Correr (el doble de movimiento)", "Desengancharse (sin ataques de oportunidad)", "Esquivar (desventaja para atacarte, ventaja en DES)", "Ayudar (ventaja a un aliado)", "Esconderse", "Influenciar (2024)", "Preparar una acción", "Usar un objeto", "Usar magia (2024) / Lanzar un conjuro", "Estudiar (2024)"];
const VIAJE = [["Rápido", "30 km al día", "−5 a Percepción pasiva"], ["Normal", "24 km al día", "—"], ["Lento", "18 km al día", "Puede moverse con sigilo"]];

let tabActiva = "Jugadores", hojas = {};
const md = (v) => Math.floor(((+v || 10) - 10) / 2), sg = (n) => (n < 0 ? "−" : "+") + Math.abs(n);
function jugadores() {
  const hs = Object.values(hojas);
  if (!hs.length) return `<p class="mr-vacio">Esperando las hojas… Solo aparecen los jugadores con la extensión abierta. <button data-mr-maestro-pedir>↻ Pedir otra vez</button></p>`;
  return `<div class="mr-fila"><small>${hs.length} hoja${hs.length > 1 ? "s" : ""} abierta${hs.length > 1 ? "s" : ""}.</small><button data-mr-maestro-pedir>↻ Actualizar</button></div>
    <div class="mr-mae-tabla-w"><table class="mr-tabla mr-mae-j"><thead><tr><th>Personaje</th><th>CA</th><th>PG</th><th>Inic.</th><th title="Percepción pasiva">Pas.</th><th>Salvaciones</th></tr></thead><tbody>
    ${hs.map((r) => { const bajo = r.pg[1] && r.pg[0] <= r.pg[1] / 4;
      return `<tr><td><b>${esc(r.pj || "Sin nombre")}</b><small>${esc(r.clases)} · ${esc(r.jugador)}</small>${r.conc ? `<small>🔮 ${esc(r.conc)}</small>` : ""}${r.pg[0] <= 0 ? `<small>💀 0 PG${r.muerte ? ` · ${r.muerte.e || 0}✓ ${r.muerte.f || 0}✗` : ""}</small>` : ""}${r.insp ? `<small>✨ ${r.insp}</small>` : ""}</td>
        <td><b>${esc(r.ca)}</b></td><td class="${bajo ? "mr-mae-bajo" : ""}"><b>${esc(r.pg[0])}</b>/${esc(r.pg[1])}${r.pg[2] ? ` +${esc(r.pg[2])}` : ""}</td><td>${sg(r.ini)}</td><td>${esc(r.pas ?? "—")}</td>
        <td class="mr-mae-sv">${["FUE", "DES", "CON", "INT", "SAB", "CAR"].map((n, i) => `<span>${n} ${sg(r.sv?.[i] ?? md(r.ab?.[i]))}</span>`).join("")}</td></tr>`; }).join("")}</tbody></table></div>`;
}
const TABS = {
  Jugadores: jugadores,
  Condiciones: () => `<dl class="mr-mae-dl">${CONDICIONES.map(([n, d]) => `<dt>${n}</dt><dd>${d}</dd>`).join("")}</dl>`,
  "CD y cobertura": () => `<h3>Dificultad (CD)</h3><table class="mr-tabla"><tbody>${CD.map(([n, v]) => `<tr><td>${n}</td><td><b>${v}</b></td></tr>`).join("")}</tbody></table>
    <h3>Cobertura</h3><table class="mr-tabla"><tbody>${COBERTURA.map(([n, e, x]) => `<tr><td><b>${n}</b><small>${x}</small></td><td>${e}</td></tr>`).join("")}</tbody></table>
    <h3>Luz y visión</h3><table class="mr-tabla"><tbody>${LUZ.map(([n, e]) => `<tr><td><b>${n}</b></td><td>${e}</td></tr>`).join("")}</tbody></table>`,
  Combate: () => `<h3>Acciones en combate</h3><ul class="mr-mae-ul">${ACCIONES.map((a) => `<li>${a}</li>`).join("")}</ul>
    <h3>Recordatorios</h3><ul class="mr-mae-ul"><li>Ataque de oportunidad: reacción cuando un enemigo sale de tu alcance.</li><li>Dos armas: con armas ligeras, ataque extra como acción adicional (sin modificador al daño, salvo estilo).</li><li>Caída: 1d6 contundente por cada 3 m, máximo 20d6.</li><li>Asfixia: aguanta la respiración 1 + mod. de CON minutos (mínimo 30 s).</li></ul>
    <h3>Viaje</h3><table class="mr-tabla"><tbody>${VIAJE.map(([n, d, e]) => `<tr><td><b>${n}</b></td><td>${d}</td><td>${e}</td></tr>`).join("")}</tbody></table>`,
};
function capa() {
  let c = document.getElementById("mr-maestro-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-maestro-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
function pintar() {
  capa().innerHTML = `<div class="mr-ventana mr-maestro" role="dialog" aria-label="Pantalla del máster"><div class="mr-pj-cab"><h2>📜 Pantalla del máster</h2><button type="button" data-mr-maestro-cerrar aria-label="Cerrar">✕</button></div>
    <div class="mr-tabs mr-mae-tabs">${Object.keys(TABS).map((t) => `<button data-mr-maestro-tab="${esc(t)}" aria-selected="${t === tabActiva}">${esc(t)}</button>`).join("")}</div>
    ${TABS[tabActiva]()}<p class="mr-nota">Resumen de las reglas abiertas (SRD 5.1 y 5.2.1, CC-BY-4.0).</p></div>`;
}
export function iniciarMaestro() {
  document.addEventListener("click", (ev) => {
    const t = ev.target;
    const pedir = () => pedirParaMaestro((h) => { hojas = h; if (!capa().hidden && tabActiva === "Jugadores") pintar(); });
    if (t.closest("[data-mr-maestro]")) { const m = document.getElementById("mr-menu"); if (m) m.hidden = true; capa().hidden = false; pintar(); pedir(); return; }
    if (t.closest("[data-mr-maestro-pedir]")) { pedir(); return; }
    if (t.id === "mr-maestro-capa" || t.closest("[data-mr-maestro-cerrar]")) { capa().hidden = true; dejarMaestro(); return; }
    const b = t.closest("[data-mr-maestro-tab]"); if (b) { tabActiva = b.dataset.mrMaestroTab; pintar(); }
  });
}
