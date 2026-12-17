// Pantalla del máster: pestañas con las hojas de los jugadores, bestiario (fichas al mapa), encuentro,
// reglas rápidas del SRD (resumidas con palabras propias) y herramientas del máster.
import { pedirParaMaestro, dejarMaestro, tarjeta } from "./compartir.js?v=0.34.0";
import { pantallaBestiario, pantallaEncuentro, iniciarBestiario, leerEscena } from "./bestiario.js?v=0.34.0";
import { maestroLibre, bloqueoPremium } from "./premium.js?v=0.34.0";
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

const DESCANSOS = [
  ["Descanso corto", "Al menos 1 hora sin esfuerzo. Se pueden gastar dados de golpe: cada uno cura su tirada + mod. de CON."],
  ["Descanso largo", "8 horas (dormir al menos 6). Recupera todos los PG y la mitad de los dados de golpe (mínimo 1). Solo uno cada 24 horas."],
  ["A 0 PG", "Cae inconsciente. Al empezar cada turno tira 1d20: 10 o más es un éxito, menos es un fallo. 3 éxitos: estable. 3 fallos: muere."],
  ["Natural 1 y 20", "Un 1 cuenta como dos fallos. Un 20 recupera 1 PG y despierta."],
  ["Daño a 0 PG", "Cada golpe recibido es un fallo (dos si es crítico). Si el daño sobrante iguala sus PG máximos, muere en el acto."],
  ["Estabilizar", "Acción: Medicina CD 10 a una criatura a 0 PG (o un botiquín). Queda estable y recupera 1 PG en 1d4 horas."],
];
const DANO = [
  ["Resistencia", "Recibe la mitad del daño de ese tipo (redondeando hacia abajo)."],
  ["Vulnerabilidad", "Recibe el doble del daño de ese tipo."],
  ["Inmunidad", "No recibe daño de ese tipo."],
  ["Crítico", "Un 20 natural en el ataque. Se tiran el doble de dados de daño (o la regla de crítico que elijas en Reglas de la mesa)."],
  ["PG temporales", "Se pierden primero, no se suman entre sí (te quedas con los más altos) y se van con un descanso largo."],
  ["Tipos de daño", "Ácido, contundente, cortante, frío, fuego, fuerza, necrótico, perforante, psíquico, radiante, relámpago, trueno y veneno."],
];
const dl = (xs) => `<dl class="mr-mae-dl">${xs.map(([n, d]) => `<dt>${n}</dt><dd>${d}</dd>`).join("")}</dl>`;

let tabActiva = "Jugadores", subReglas = "Condiciones", hojas = {}, verHoja = null, OBR = null;
const md = (v) => Math.floor(((+v || 10) - 10) / 2), sg = (n) => (n < 0 ? "−" : "+") + Math.abs(n);
function jugadores() {
  const hs = Object.entries(hojas);
  if (!hs.length) return `<p class="mr-vacio">Esperando las hojas… Solo aparecen los jugadores con la extensión abierta. <button data-mr-maestro-pedir>↻ Pedir otra vez</button></p>`;
  if (verHoja && hojas[verHoja]) return `<button data-mr-maestro-hoja="" class="mr-bes-volver">← Volver a la mesa</button>${tarjeta(hojas[verHoja])}<p class="mr-nota">Solo lectura. Se actualiza al pulsar ↻ en la mesa.</p>`;
  return `<div class="mr-fila"><small>${hs.length} hoja${hs.length > 1 ? "s" : ""} abierta${hs.length > 1 ? "s" : ""}. Toca un personaje para ver su hoja.</small><button data-mr-maestro-pedir>↻ Actualizar</button></div>
    <div class="mr-mae-tabla-w"><table class="mr-tabla mr-mae-j"><thead><tr><th>Personaje</th><th>CA</th><th>PG</th><th>Inic.</th><th title="Percepción pasiva">Pas.</th><th>Salvaciones</th></tr></thead><tbody>
    ${hs.map(([id, r]) => { const bajo = r.pg[1] && r.pg[0] <= r.pg[1] / 4;
      return `<tr data-mr-maestro-hoja="${esc(id)}" tabindex="0" class="mr-mae-click"><td><b>${esc(r.pj || "Sin nombre")}</b><small>${esc(r.clases)} · ${esc(r.jugador)}</small>${r.conc ? `<small>🔮 ${esc(r.conc)}</small>` : ""}${r.pg[0] <= 0 ? `<small>💀 0 PG${r.muerte ? ` · ${r.muerte.e || 0}✓ ${r.muerte.f || 0}✗` : ""}</small>` : ""}${r.insp ? `<small>✨ ${r.insp}</small>` : ""}</td>
        <td><b>${esc(r.ca)}</b></td><td class="${bajo ? "mr-mae-bajo" : ""}"><b>${esc(r.pg[0])}</b>/${esc(r.pg[1])}${r.pg[2] ? ` +${esc(r.pg[2])}` : ""}</td><td>${sg(r.ini)}</td><td>${esc(r.pas ?? "—")}</td>
        <td class="mr-mae-sv">${["FUE", "DES", "CON", "INT", "SAB", "CAR"].map((n, i) => `<span>${n} ${sg(r.sv?.[i] ?? md(r.ab?.[i]))}</span>`).join("")}</td></tr>`; }).join("")}</tbody></table></div>`;
}
const REGLAS_SUB = {
  Condiciones: () => dl(CONDICIONES),
  "CD y cobertura": () => `<h3>Dificultad (CD)</h3><table class="mr-tabla"><tbody>${CD.map(([n, v]) => `<tr><td>${n}</td><td><b>${v}</b></td></tr>`).join("")}</tbody></table>
    <h3>Cobertura</h3><table class="mr-tabla"><tbody>${COBERTURA.map(([n, e, x]) => `<tr><td><b>${n}</b><small>${x}</small></td><td>${e}</td></tr>`).join("")}</tbody></table>
    <h3>Luz y visión</h3><table class="mr-tabla"><tbody>${LUZ.map(([n, e]) => `<tr><td><b>${n}</b></td><td>${e}</td></tr>`).join("")}</tbody></table>`,
  Combate: () => `<h3>Acciones en combate</h3><ul class="mr-mae-ul">${ACCIONES.map((a) => `<li>${a}</li>`).join("")}</ul>
    <h3>Recordatorios</h3><ul class="mr-mae-ul"><li>Ataque de oportunidad: reacción cuando un enemigo sale de tu alcance.</li><li>Dos armas: con armas ligeras, ataque extra como acción adicional (sin modificador al daño, salvo estilo).</li><li>Caída: 1d6 contundente por cada 3 m, máximo 20d6.</li><li>Asfixia: aguanta la respiración 1 + mod. de CON minutos (mínimo 30 s).</li></ul>
    <h3>Viaje</h3><table class="mr-tabla"><tbody>${VIAJE.map(([n, d, e]) => `<tr><td><b>${n}</b></td><td>${d}</td><td>${e}</td></tr>`).join("")}</tbody></table>`,
  "Descansos y muerte": () => dl(DESCANSOS),
  "Daño": () => dl(DANO),
};
const reglas = () => `<div class="mr-mae-sub">${Object.keys(REGLAS_SUB).map((t) => `<button data-mr-maestro-sub="${esc(t)}" aria-pressed="${t === subReglas}" class="${t === subReglas ? "on" : ""}">${esc(t)}</button>`).join("")}</div>${REGLAS_SUB[subReglas]()}`;
const HERRAMIENTAS = [["data-mr-premios", "🏆 Recompensas", "Reparte XP, hitos e inspiración a los jugadores."], ["data-mr-botin", "💰 Botín del grupo", "Monedas y objetos que comparte la mesa."],
  ["data-mr-reglas", "⚙ Reglas de la mesa", "Métodos de características, crítico, avance y reglas de la casa."], ["data-mr-plantillas", "🎯 Plantillas de área ★", "Conos, esferas y líneas en el mapa, y quién queda dentro."],
  ["data-mr-oneshot", "📦 Paquete de oneshot ★", "Guarda o carga una aventura corta completa."], ["data-mr-biblioteca", "📚 Biblioteca de compendios", "Tus monstruos, conjuros y objetos propios."]];
const herramientas = () => `<h3>Tirada secreta</h3><form class="mr-fila" data-mr-maestro-secreta><input name="n" placeholder="1d20+5" autocomplete="off" aria-label="Tirada secreta" style="width:120px"><button type="submit">🎲 Tirar solo para mí</button></form>
  <div id="mr-mae-secreta" class="mr-ultimo" aria-live="polite"></div>
  <h3>Herramientas</h3><div class="mr-mae-herr">${HERRAMIENTAS.map(([a, n, d]) => `<button ${a}><b>${n}</b><small>${d}</small></button>`).join("")}</div>`;
const TABS = {
  Jugadores: ["jugadores", jugadores],
  Bestiario: ["bestiario", pantallaBestiario],
  Encuentro: ["encuentro", pantallaEncuentro],
  Reglas: ["reglas", reglas],
  Herramientas: ["herramientas", herramientas],
};
const NOMBRE_TAB = { Jugadores: "👥 Jugadores", Bestiario: "🐉 Bestiario", Encuentro: "⚔ Encuentro", Reglas: "📖 Reglas", Herramientas: "🧰 Herramientas" };
function capa() {
  let c = document.getElementById("mr-maestro-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-maestro-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
function pintar() {
  const [clave, f] = TABS[tabActiva], sc = document.querySelector(".mr-maestro")?.scrollTop || 0;
  capa().innerHTML = `<div class="mr-ventana mr-maestro" role="dialog" aria-label="Pantalla del máster"><div class="mr-pj-cab"><h2>📜 Pantalla del máster</h2><button type="button" data-mr-maestro-cerrar aria-label="Cerrar">✕</button></div>
    <div class="mr-tabs mr-mae-tabs" role="tablist">${Object.keys(TABS).map((t) => `<button role="tab" data-mr-maestro-tab="${esc(t)}" aria-selected="${t === tabActiva}">${NOMBRE_TAB[t]}</button>`).join("")}</div>
    <div class="mr-mae-cuerpo">${maestroLibre(clave) ? f() : bloqueoPremium(`La pestaña ${tabActiva}`)}</div><p class="mr-nota">Reglas y criaturas del SRD 5.1 y 5.2.1 (Wizards of the Coast, CC-BY-4.0), resumidas con palabras propias.</p></div>`;
  const v = document.querySelector(".mr-maestro"); if (v) v.scrollTop = sc;
}
const repintar = (tab) => { if (!capa().hidden && (!tab || tab === tabActiva)) pintar(); };
const abrir = async (tab) => {
  const m = document.getElementById("mr-menu"); if (m) m.hidden = true;
  if (tab) tabActiva = tab;
  capa().hidden = false; pintar(); pedir();
  await leerEscena(); repintar("Encuentro");
};
const pedir = () => pedirParaMaestro((h) => { hojas = h; repintar("Jugadores"); });
// Botón «📜 Máster» en la barra, solo para el máster.
function botonBarra() {
  if (window.__rol !== "GM" || document.getElementById("mr-maestro-btn")) return;
  const b = document.createElement("button"); b.id = "mr-maestro-btn"; b.type = "button"; b.title = "Pantalla del máster"; b.textContent = "📜 Máster"; b.dataset.mrMaestro = "";
  const barra = document.getElementById("mr-barra"); if (barra) barra.insertBefore(b, document.getElementById("mr-grande"));
}
// Estilos propios de la pantalla del máster (aquí para no tocar extension.css).
const CSS = `
.mr-ventana.mr-maestro{max-width:640px}
.mr-mae-cuerpo{min-height:200px}
.mr-mae-click{cursor:pointer}.mr-mae-click:hover td{background:color-mix(in srgb,currentColor 7%,transparent)}
.mr-mae-sub{display:flex;flex-wrap:wrap;gap:4px;margin:2px 0 8px}
.mr-mae-sub button{font-size:12px;padding:3px 9px;border-radius:999px;border:1px solid var(--line,#bbb);background:transparent;color:inherit;cursor:pointer;opacity:.8}
.mr-mae-sub button.on{opacity:1;font-weight:700;background:color-mix(in srgb,currentColor 14%,transparent)}
.mr-mae-filtros{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}.mr-mae-filtros input{flex:1;min-width:150px}
.mr-bes-l td,.mr-bes-l th,.mr-enc td,.mr-enc th{padding:5px 6px;font-size:13px;vertical-align:middle}
.mr-bes-l tr[data-mr-bes-ver]{cursor:pointer}.mr-bes-l tr[data-mr-bes-ver]:hover td{background:color-mix(in srgb,currentColor 7%,transparent)}
.mr-bes-l td small,.mr-enc td small{display:block;font-size:11px;opacity:.7}
.mr-bes-volver{margin-bottom:8px;background:transparent;border:0;color:inherit;cursor:pointer;padding:2px 0;opacity:.8}
.mr-bes-cab{display:flex;gap:10px;align-items:center}.mr-bes-cab img{width:52px;height:52px}.mr-bes-cab h3{margin:0}.mr-bes-cab small{opacity:.75}
.mr-bes-st{display:flex;gap:12px;flex-wrap:wrap;margin:8px 0;font-size:14px}.mr-bes-st button{font-size:12px;padding:1px 6px}
.mr-bes-ficha p{margin:4px 0;font-size:13px}.mr-bes-ficha h4{margin:12px 0 4px;font-size:14px;border-bottom:1px solid var(--line,#ccc)}
.mr-bes-acc{margin:6px 0;padding-bottom:4px}.mr-bes-bot{display:flex;gap:6px;flex-wrap:wrap}
.mr-bes-ficha .mr-golpe{font-weight:700;background:var(--g,#1f4d3a);color:#fff;border-color:var(--g,#1f4d3a)}
.mr-bes-mapa{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:12px 0 6px;padding:8px;border:1px dashed var(--line,#bbb);border-radius:8px;font-size:13px}
.mr-bes-mapa input[type=number]{width:52px}
.mr-prim{font-weight:700}
.mr-enc-pg span{display:inline-flex;gap:2px;margin-left:6px}.mr-enc-pg input{width:48px}
.mr-enc-caido{opacity:.55}.mr-enc button{padding:2px 6px}
.mr-mae-herr{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.mr-mae-herr button{display:grid;text-align:left;gap:2px;padding:8px;border:1px solid var(--line,#bbb);border-radius:8px;background:transparent;color:inherit;cursor:pointer}
.mr-mae-herr small{opacity:.7;font-size:11.5px}
#mr-maestro-btn{font-weight:700}
`;
function estilos() { if (document.getElementById("mr-maestro-css")) return; const s = document.createElement("style"); s.id = "mr-maestro-css"; s.textContent = CSS; document.head.appendChild(s); }
export function iniciarMaestro(obr) {
  OBR = obr; estilos();
  iniciarBestiario(obr, { repintar, avisar: (t) => obr?.notification?.show?.(String(t).slice(0, 200), "INFO") });
  let n = 0; const iv = setInterval(() => { botonBarra(); if (++n > 30 || document.getElementById("mr-maestro-btn")) clearInterval(iv); }, 1000);
  document.addEventListener("submit", async (ev) => {
    if (!ev.target.matches?.("[data-mr-maestro-secreta]")) return;
    ev.preventDefault();
    const n = ev.target.n.value.trim(); if (!/^[\dd+\- ]+$/i.test(n)) return;
    const sel = document.getElementById("mr-target"), antes = sel?.value; if (sel) sel.value = "self";
    try { const x = await window.__tirarNotacion(n, "Tirada secreta"); const c = document.getElementById("mr-mae-secreta"); if (c) c.innerHTML = `<b>${esc(n)}</b>: ${esc(x.texto)}`; }
    finally { if (sel) sel.value = antes; }
  });
  document.addEventListener("keydown", (ev) => { const r = ev.target.closest?.("[data-mr-maestro-hoja]"); if (r && ev.key === "Enter") { verHoja = r.dataset.mrMaestroHoja || null; pintar(); } });
  document.addEventListener("click", (ev) => {
    const t = ev.target;
    if (t.closest("[data-mr-maestro]")) return abrir();
    if (!t.closest("#mr-maestro-capa")) return;
    if (t.closest("[data-mr-maestro-pedir]")) return pedir();
    if (t.id === "mr-maestro-capa" || t.closest("[data-mr-maestro-cerrar]")) { capa().hidden = true; dejarMaestro(); return; }
    const h = t.closest("[data-mr-maestro-hoja]"); if (h) { verHoja = h.dataset.mrMaestroHoja || null; return pintar(); }
    const s = t.closest("[data-mr-maestro-sub]"); if (s) { subReglas = s.dataset.mrMaestroSub; return pintar(); }
    const b = t.closest("[data-mr-maestro-tab]"); if (b) { tabActiva = b.dataset.mrMaestroTab; if (tabActiva === "Encuentro") leerEscena().then(() => repintar("Encuentro")); return pintar(); }
    // Herramientas: cierra la pantalla y deja que cada herramienta abra su ventana.
    if (t.closest(".mr-mae-herr button")) { capa().hidden = true; dejarMaestro(); }
  });
}
