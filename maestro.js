// Pantalla del máster: pestañas con las hojas de los jugadores, bestiario (fichas al mapa), encuentro,
// reglas rápidas del SRD (resumidas con palabras propias) y herramientas del máster.
import { pedirParaMaestro, dejarMaestro, tarjeta } from "./compartir.js?v=0.48.1";
import { pantallaBestiario, pantallaEncuentro, iniciarBestiario, leerEscena, turnoHtml } from "./bestiario.js?v=0.48.1";
import { estrenado } from "./estrenos.js?v=0.48.1";
import { maestroLibre, bloqueoPremium } from "./premium.js?v=0.48.1";
import { torreHtml, iniciarTorre, CSS_TORRE } from "./torre.js?v=0.48.1";
import { mesaHtml, notasSinLeer } from "./mesa.js?v=0.48.1";
import { mundoHtml } from "./mundo.js?v=0.48.1";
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
const VIAJE = [["Rápido", "45 km al día", "−5 a Percepción pasiva"], ["Normal", "36 km al día", "—"], ["Lento", "27 km al día", "Puede moverse con sigilo"]];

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
      return `<tr data-mr-maestro-hoja="${esc(id)}" tabindex="0" class="mr-mae-click"><td><b>${esc(r.pj || "Sin nombre")}</b><small>${esc(r.clases)} · ${esc(r.jugador)}</small>${r.conc ? `<small>${esc(r.conc)}</small>` : ""}${r.pg[0] <= 0 ? `<small>0 PG${r.muerte ? ` · ${r.muerte.e || 0}✓ ${r.muerte.f || 0}✗` : ""}</small>` : ""}${r.insp ? `<small>${r.insp}</small>` : ""}</td>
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
const HERRAMIENTAS = [["data-mr-premios", "Recompensas", "Reparte XP, hitos e inspiración a los jugadores."], ["data-mr-botin", "Botín del grupo", "Monedas y objetos que comparte la mesa."],
  ["data-mr-reglas", "Reglas de la mesa", "Métodos de características, crítico, avance y reglas de la casa."], ["data-mr-plantillas", "Plantillas de área ★", "Conos, esferas y líneas en el mapa, y quién queda dentro."],
  ["data-mr-oneshot", "Paquete de oneshot ★", "Guarda o carga una aventura corta completa."], ["data-mr-biblioteca", "Biblioteca de compendios", "Tus monstruos, conjuros y objetos propios."],
  ["data-mr-handout-m", "Handouts", "Manda cartas, mapas o pistas a la hoja de los jugadores."], ["data-mr-desc-grupo", "Descanso del grupo", "Descanso corto o largo para toda la mesa con un toque."],
  ["data-mr-partidas", "Buscar grupo", "Publica tu partida en la cartelera y recibe jugadores."],
  ["data-mr-agenda", "Próxima sesión", "Propón fechas, la mesa vota y confirmas el día."], ["data-mr-discord", "Discord ★", "Manda tiradas y el resumen de la sesión a tu canal."],
  ["data-mr-stats", "Estadísticas de dados", "Cómo ruedan los d20 de cada uno."],
  ["data-mr-prueba", "Mesa de prueba", "Cuatro personajes de nivel 3, goblins y un lobo en el mapa, y una misión: para enseñar la extensión."],
  ["data-mr-rmesa", "Resumen de la mesa ★", "Junta las tiradas, el daño, los críticos y el botín de todos para pegarlo en Discord."],
  ["data-mr-guion", "Guion de la sesión ★", "Escenas en orden, texto para leer, notas secretas y su encuentro."],
  ["data-mr-cartas=\"monstruos\"", "Cartas de monstruos ★", "Imprime las criaturas del plan y del mapa, cuatro por hoja."],
  ["data-mr-gen=\"pnj\"", "PNJ en un clic ★", "Nombre, rasgo, voz y secreto, y su hoja lista con un toque."]];
// Herramientas que esperan su estreno (estrenos.js): atributo → tanda.
const ESPERAN = { "data-mr-partidas": "comunidad", "data-mr-discord": "discord", "data-mr-rmesa": "discord", "data-mr-guion": "guion", "data-mr-cartas": "guion" };
const aLaVista = ([a]) => { const t = ESPERAN[a.split("=")[0]]; return !t || estrenado(t); };
const herramientas = () => `<h3>Tirada secreta</h3><form class="mr-fila" data-mr-maestro-secreta><input name="n" placeholder="1d20+5" autocomplete="off" aria-label="Tirada secreta" style="width:120px"><button type="submit">Tirar solo para mí</button></form>
  <div id="mr-mae-secreta" class="mr-ultimo" aria-live="polite"></div>
  <h3>Herramientas</h3><div class="mr-mae-herr">${HERRAMIENTAS.filter(aLaVista).map(([a, n, d]) => `<button ${a}><b>${n}</b><small>${d}</small></button>`).join("")}</div>`;
// Estilos (skins) de la pantalla del máster y de las fichas de monstruo. De pago, con una prueba
// gratis de 24 horas por estilo (una vez por navegador).
const SKINS = [
  ["", "Cuaderno", "El aspecto de siempre, a juego con la hoja.", false],
  ["pergamino", "Pergamino", "Papel envejecido, tinta sepia y fichas con marco dorado.", true],
  ["forja", "Forja de guerra", "Hierro, remaches y rojo sangre; fichas con borde de escudo.", true],
];
const PRUEBA_MS = 24 * 3600 * 1000;
const lsGet = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const pruebas = () => { try { return JSON.parse(lsGet("mr-mskin-prueba") || "{}"); } catch { return {}; } };
const enPrueba = (id) => { const t = pruebas()[id]; return t && Date.now() - t < PRUEBA_MS; };
const skinPermitida = (id) => !id || maestroLibre("skins") || enPrueba(id);
const skinActual = () => { const id = lsGet("mr-mskin") || ""; return SKINS.some(([k]) => k === id) && skinPermitida(id) ? id : ""; };
window.__skinFichas = () => skinActual();
const horasPrueba = (id) => Math.max(0, Math.ceil((PRUEBA_MS - (Date.now() - pruebas()[id])) / 3600000));
const estilos = () => `<h3>Estilo del máster ★</h3><div class="mr-mae-skins">${SKINS.map(([id, n, d, pago]) => {
  const act = skinActual() === id, ok = skinPermitida(id), probada = pruebas()[id] != null;
  const estado = !pago ? "Gratis" : maestroLibre("skins") ? "Incluida en tu plan" : enPrueba(id) ? `Prueba gratis: quedan ${horasPrueba(id)} h` : probada ? "Prueba usada" : "Prueba gratis de 24 h";
  return `<div class="mr-mae-skin ${act ? "on" : ""}" data-mskin-muestra="${id}"><img src="./img/fichas/${id ? id + "/" : ""}humanoide.png" alt=""><span><b>${n}</b><small>${d}</small><i>${estado}</i></span>
    ${act ? `<em>En uso</em>` : ok ? `<button data-mr-mskin="${id}">Usar</button>` : !probada ? `<button data-mr-mskin-probar="${id}">Probar gratis</button>` : `<button disabled>Bloqueada</button>`}</div>`; }).join("")}</div>
  <p class="mr-nota">El estilo cambia esta pantalla y el marco de las fichas de monstruo que pongas desde ahora.</p>`;
const TABS = {
  Jugadores: ["jugadores", jugadores],
  Bestiario: ["bestiario", pantallaBestiario],
  Encuentro: ["encuentro", pantallaEncuentro],
  Mesa: ["mesa", mesaHtml],
  Mundo: ["mundo", mundoHtml],
  Reglas: ["reglas", reglas],
  Torre: ["torre", torreHtml],
  Herramientas: ["herramientas", () => herramientas() + estilos()],
};
const NOMBRE_TAB = { Jugadores: "Jugadores", Bestiario: "Bestiario", Encuentro: "Encuentro", Mesa: "Mesa", Mundo: "Mundo", Reglas: "Reglas", Torre: "Torre", Herramientas: "Más" };
function capa() {
  let c = document.getElementById("mr-maestro-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-maestro-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
function pintar() {
  const [clave, f] = TABS[tabActiva], sc = document.querySelector(".mr-maestro")?.scrollTop || 0;
  capa().innerHTML = `<div class="mr-ventana mr-maestro" data-mskin="${skinActual()}" role="dialog" aria-label="Pantalla del máster"><div class="mr-mae-top"><div class="mr-mae-cab"><h2>Pantalla del máster</h2><button type="button" data-mr-maestro-cerrar aria-label="Cerrar">✕</button></div>
    <div class="mr-tabs mr-mae-tabs" role="tablist">${Object.keys(TABS).map((t) => `<button role="tab" data-mr-maestro-tab="${esc(t)}" aria-selected="${t === tabActiva}">${t === "Mundo" && !estrenado("mundo") ? "Duraciones" : NOMBRE_TAB[t]}${t === "Mesa" && notasSinLeer() && t !== tabActiva ? ` <b class="mr-badge">${notasSinLeer()}</b>` : ""}</button>`).join("")}</div>
    ${turnoHtml()}</div><div class="mr-mae-cuerpo">${maestroLibre(clave) ? f() : bloqueoPremium(`La pestaña ${tabActiva}`)}</div><p class="mr-nota">Reglas y criaturas del SRD 5.1 y 5.2.1 (Wizards of the Coast, CC-BY-4.0), resumidas con palabras propias.</p></div>`;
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
  const b = document.createElement("button"); b.id = "mr-maestro-btn"; b.type = "button"; b.title = "Pantalla del máster"; b.innerHTML = '<svg class="mr-ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M2.5 5.5 7.5 4l5 1.5 5-1.5v10.5l-5 1.5-5-1.5-5 1.5zM7.5 4v10.5M12.5 5.5V16"/></svg><span>Máster</span>'; b.dataset.mrMaestro = "";
  const barra = document.getElementById("mr-barra"); if (barra) barra.insertBefore(b, document.getElementById("mr-grande"));
}
// Estilos propios de la pantalla del máster (aquí para no tocar extension.css).
const CSS = `
#mr-maestro-capa{padding:0!important}
#mr-maestro-capa>.mr-ventana.mr-maestro{width:100%;max-width:none;height:100vh;max-height:100vh!important;border-radius:0;margin:0;padding:0 12px 12px;overflow:auto}
@media (min-width:820px){#mr-maestro-capa{padding:16px!important}#mr-maestro-capa>.mr-ventana.mr-maestro{max-width:780px;height:auto;max-height:calc(100vh - 32px)!important;border-radius:12px;margin:auto}}
.mr-mae-top{position:sticky;top:0;z-index:3;background:inherit;margin:0 -12px 8px;padding:8px 12px 6px;border-bottom:1px solid rgba(127,127,127,.25)}
.mr-mae-cab{display:flex;align-items:center;justify-content:space-between;gap:8px}.mr-mae-cab h2{margin:0;font-size:17px}
.mr-mae-cab button{background:transparent;border:0;color:inherit;font-size:18px;cursor:pointer;padding:2px 6px}
.mr-maestro .mr-mae-tabs{display:flex;flex-wrap:nowrap!important;overflow-x:auto;gap:4px;padding:6px 0 4px!important;scrollbar-width:thin}
.mr-maestro .mr-mae-tabs button{flex:none;font-size:12px;padding:4px 7px;letter-spacing:-.01em}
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
.mr-turno{display:flex;flex-wrap:wrap;gap:2px 12px;align-items:center;margin:4px 0 0;padding:4px 8px;line-height:1.3;border-radius:8px;background:color-mix(in srgb,#e9b730 22%,transparent);font-size:13px}
.mr-turno small{opacity:.7}.mr-turno details[open]{flex-basis:100%;margin-left:0}.mr-turno details{margin-left:auto}.mr-turno summary{cursor:pointer;opacity:.75}.mr-turno ol{margin:4px 0;padding-left:20px}.mr-turno li.on{font-weight:700}
.mr-turno-ficha{padding:6px 10px;border-left:4px solid #c8282f;background:color-mix(in srgb,#c8282f 10%,transparent);font-size:13px}
.mr-enc-act td{background:color-mix(in srgb,#e9b730 18%,transparent)}
.mr-enc-bloque{margin:10px 0;padding:8px 10px;border:1px solid var(--line,#ccc);border-radius:8px}.mr-enc-bloque h4{margin:0 0 6px;font-size:14px}
.mr-enc-op{margin:8px 0;font-size:13px}
.mr-bes-var{margin:8px 0}.mr-bes-var small{font-size:12px;opacity:.8}
.mr-mae-candado{font-size:12.5px;opacity:.8;margin:8px 0}
.mr-dif b{padding:0 6px;border-radius:999px}.mr-dif-fácil b,.mr-dif-baja b{background:#cfe8d3;color:#1f4d3a}.mr-dif-moderada b{background:#f6e3a9;color:#6b4a00}.mr-dif-alta b{background:#f6c7a9;color:#7a2d00}.mr-dif-mortal b{background:#c8282f;color:#fff}
.mr-enc-dif{font-size:13px;margin:4px 0}.mr-enc-dif small{display:block;opacity:.7}
.mr-camp-l{list-style:none;padding:0;margin:6px 0;display:grid;gap:4px}.mr-camp-l li{display:flex;justify-content:space-between;gap:6px;align-items:center;font-size:13px}.mr-camp-l small{display:block;opacity:.65;font-size:11px}
.mr-mae-skins{display:grid;gap:6px}.mr-mae-skin{display:grid;grid-template-columns:44px 1fr auto;gap:8px;align-items:center;padding:6px;border:1px solid var(--line,#ccc);border-radius:8px}
.mr-mae-skin.on{outline:2px solid #e9b730}.mr-mae-skin img{width:44px;height:44px}.mr-mae-skin small{display:block;font-size:11.5px;opacity:.75}.mr-mae-skin i{display:block;font-size:11px;font-style:normal;opacity:.85}.mr-mae-skin em{font-size:12px;font-style:normal;opacity:.7}
/* ===== Skin «Pergamino»: libro del archimago ===== */
#mr-maestro-capa .mr-maestro[data-mskin=pergamino]{--tinta:#3b2a14;--sepia:#6b3d12;--oro:#a77b2c;--lacre:#8e1b1b;color:var(--tinta)!important;font-family:"EB Garamond","Libre Baskerville",Georgia,serif;font-size:15px;
  background:radial-gradient(ellipse at 20% 10%,rgb(255 255 255/.35),transparent 40%),radial-gradient(ellipse at 80% 90%,rgb(120 80 30/.18),transparent 45%),repeating-linear-gradient(0deg,rgb(120 80 30/.035) 0 2px,transparent 2px 5px),#f1e3bf!important;
  box-shadow:inset 0 0 40px rgb(110 70 20/.45),inset 0 0 0 6px #f1e3bf,inset 0 0 0 7px var(--oro),inset 0 0 0 10px #f1e3bf,inset 0 0 0 11px var(--oro)!important;border:0!important}
#mr-maestro-capa .mr-maestro[data-mskin=pergamino] .mr-mae-top{background:linear-gradient(#efdfb6,#ead8ab);border-bottom:2px double var(--oro);padding-top:12px}
#mr-maestro-capa .mr-maestro[data-mskin=pergamino] .mr-mae-cab h2{font-family:inherit!important;flex:1;text-align:center;font-variant:small-caps;letter-spacing:.08em;font-size:21px;color:var(--sepia)}
#mr-maestro-capa .mr-maestro[data-mskin=pergamino] .mr-mae-cab h2::before,#mr-maestro-capa .mr-maestro[data-mskin=pergamino] .mr-mae-cab h2::after{content:" ❦ ";color:var(--oro);font-size:16px}
#mr-maestro-capa .mr-maestro[data-mskin=pergamino] h3,#mr-maestro-capa .mr-maestro[data-mskin=pergamino] h4{font-variant:small-caps;letter-spacing:.06em;color:var(--sepia);border-bottom:1px solid var(--oro);padding-bottom:2px}
#mr-maestro-capa .mr-maestro[data-mskin=pergamino] .mr-mae-tabs{background:transparent!important;border-bottom:0!important;justify-content:center;gap:2px!important}
#mr-maestro-capa .mr-maestro[data-mskin=pergamino] .mr-mae-tabs button{font-family:inherit!important;border:0!important;border-radius:0!important;background:linear-gradient(#b98b44,#8a6326)!important;color:#fff8e6!important;opacity:.85;
  clip-path:polygon(0 0,100% 0,100% 100%,50% 82%,0 100%);padding:5px 9px 10px!important;font-family:inherit;font-variant:small-caps;font-size:13.5px!important}
#mr-maestro-capa .mr-maestro[data-mskin=pergamino] .mr-mae-tabs button[aria-selected=true]{background:linear-gradient(#a32626,#6d1212)!important;opacity:1;padding-bottom:14px!important}
#mr-maestro-capa .mr-maestro[data-mskin=pergamino] button{font-family:inherit;background:transparent!important;color:var(--tinta)!important;border:1px solid var(--sepia)!important;border-radius:2px!important;box-shadow:2px 2px 0 rgb(107 61 18/.25)}
#mr-maestro-capa .mr-maestro[data-mskin=pergamino] button:not(.mr-prim):not(.mr-golpe):hover{background:rgb(167 123 44/.15)!important}
#mr-maestro-capa .mr-maestro[data-mskin=pergamino] .mr-prim,#mr-maestro-capa .mr-maestro[data-mskin=pergamino] .mr-golpe{background:radial-gradient(circle at 35% 35%,#c43a3a,var(--lacre) 60%,#5a0e0e)!important;color:#ffeccc!important;border:0!important;border-radius:18px!important;box-shadow:0 2px 0 #4a0b0b,inset 0 0 0 2px rgb(255 220 180/.25)}
#mr-maestro-capa .mr-maestro[data-mskin=pergamino] input,#mr-maestro-capa .mr-maestro[data-mskin=pergamino] select{font-family:inherit;background:transparent!important;color:var(--tinta)!important;border:0!important;border-bottom:1px solid var(--sepia)!important;border-radius:0!important}
#mr-maestro-capa .mr-maestro[data-mskin=pergamino] .mr-tabla{border-top:3px double var(--sepia)!important;border-bottom:3px double var(--sepia)!important;background:transparent!important}
#mr-maestro-capa .mr-maestro[data-mskin=pergamino] .mr-tabla th{font-variant:small-caps;color:var(--sepia);border-bottom:1px solid var(--sepia)!important;background:transparent!important}
#mr-maestro-capa .mr-maestro[data-mskin=pergamino] .mr-tabla td{border-color:rgb(107 61 18/.25)!important;background:transparent!important}
#mr-maestro-capa .mr-maestro[data-mskin=pergamino] .mr-turno{background:linear-gradient(90deg,transparent,rgb(167 123 44/.25) 15%,rgb(167 123 44/.25) 85%,transparent);border-radius:0;border-top:1px solid var(--oro);border-bottom:1px solid var(--oro);font-style:italic}
#mr-maestro-capa .mr-maestro[data-mskin=pergamino] .mr-enc-bloque,#mr-maestro-capa .mr-maestro[data-mskin=pergamino] .mr-mae-skin,#mr-maestro-capa .mr-maestro[data-mskin=pergamino] .mr-mae-herr button,#mr-maestro-capa .mr-maestro[data-mskin=pergamino] .mr-bes-mapa{border:1px solid var(--oro)!important;border-radius:0!important;background:rgb(255 250 235/.45)!important;outline:1px solid rgb(167 123 44/.35);outline-offset:-4px}
#mr-maestro-capa .mr-maestro[data-mskin=pergamino] .mr-comp-ab button{border:3px double var(--sepia)!important;box-shadow:none}
#mr-maestro-capa .mr-maestro[data-mskin=pergamino] .mr-nota{font-style:italic;color:var(--sepia)}
#mr-maestro-capa .mr-maestro[data-mskin=pergamino] .mr-bes-cab h3::first-letter{font-size:1.6em;color:var(--lacre)}
/* ===== Skin «Forja de guerra»: placas de hierro y brasas ===== */
#mr-maestro-capa .mr-maestro[data-mskin=forja]{--brasa:#ff7a1a;--hierro:#3a3a40;--oro:#c9a24a;color:#e6dcc8!important;font-family:"Courier Prime",ui-monospace,monospace;
  background-color:#18181b!important;background-image:repeating-linear-gradient(90deg,rgb(255 255 255/.025) 0 1px,transparent 1px 3px),linear-gradient(#232327,#151517)!important;
  border:0!important;box-shadow:inset 0 0 0 3px #0c0c0e,inset 0 0 0 5px #4a4a52,inset 0 0 30px rgb(0 0 0/.7)!important}
#mr-maestro-capa .mr-maestro[data-mskin=forja] .mr-mae-top{background:linear-gradient(#3e3e45,#26262b);border-bottom:3px solid #0c0c0e;box-shadow:0 3px 0 #8e1b1b,0 6px 12px rgb(0 0 0/.5)}
#mr-maestro-capa .mr-maestro[data-mskin=forja] .mr-mae-cab h2,#mr-maestro-capa .mr-maestro[data-mskin=forja] h3,#mr-maestro-capa .mr-maestro[data-mskin=forja] h4{font-family:Impact,"Arial Black",sans-serif;font-weight:400;text-transform:uppercase;letter-spacing:.08em;color:var(--oro);text-shadow:0 2px 0 #000,0 0 10px rgb(255 122 26/.35)}
#mr-maestro-capa .mr-maestro[data-mskin=forja] .mr-mae-cab h2{font-size:22px;font-family:Impact,"Arial Black",sans-serif!important}
#mr-maestro-capa .mr-maestro[data-mskin=forja] h3,#mr-maestro-capa .mr-maestro[data-mskin=forja] h4{border-left:4px solid #8e1b1b;padding-left:6px}
#mr-maestro-capa .mr-maestro[data-mskin=forja] .mr-mae-tabs{background:transparent!important;border-bottom:2px solid #0c0c0e!important}
#mr-maestro-capa .mr-maestro[data-mskin=forja] .mr-mae-tabs button{font-family:Impact,"Arial Black",sans-serif!important;font-weight:400!important;text-transform:uppercase;letter-spacing:.05em;border:0!important;border-radius:0!important;
  clip-path:polygon(6px 0,calc(100% - 6px) 0,100% 6px,100% 100%,0 100%,0 6px);background:linear-gradient(#55555d,#2e2e33)!important;color:#cfc6b4!important;opacity:.9}
#mr-maestro-capa .mr-maestro[data-mskin=forja] .mr-mae-tabs button[aria-selected=true]{background:linear-gradient(#b3361a,#5e1208)!important;color:#fff!important;box-shadow:inset 0 -3px 0 var(--brasa)}
#mr-maestro-capa .mr-maestro[data-mskin=forja] button{font-family:inherit;background:linear-gradient(#4a4a52,#2b2b30)!important;color:#e6dcc8!important;border:1px solid #0c0c0e!important;border-radius:0!important;
  clip-path:polygon(5px 0,100% 0,100% calc(100% - 5px),calc(100% - 5px) 100%,0 100%,0 5px);box-shadow:inset 0 1px 0 rgb(255 255 255/.15)}
#mr-maestro-capa .mr-maestro[data-mskin=forja] button:not(.mr-prim):not(.mr-golpe):hover{box-shadow:inset 0 0 0 1px var(--brasa),0 0 8px rgb(255 122 26/.5)}
#mr-maestro-capa .mr-maestro[data-mskin=forja] .mr-prim,#mr-maestro-capa .mr-maestro[data-mskin=forja] .mr-golpe{background:linear-gradient(#c2401c,#6b1409)!important;color:#fff!important;text-transform:uppercase;letter-spacing:.04em}
#mr-maestro-capa .mr-maestro[data-mskin=forja] input,#mr-maestro-capa .mr-maestro[data-mskin=forja] select{font-family:inherit;background:#0f0f11!important;color:#ffcc66!important;border:1px solid #4a4a52!important;border-radius:0!important;box-shadow:inset 0 2px 4px rgb(0 0 0/.8)}
#mr-maestro-capa .mr-maestro[data-mskin=forja] .mr-tabla{background:#18181b!important;border:1px solid #0c0c0e!important}
#mr-maestro-capa .mr-maestro[data-mskin=forja] .mr-tabla th{background:#2b2b30!important;color:var(--oro)!important;text-transform:uppercase;font-size:11px;letter-spacing:.06em}
#mr-maestro-capa .mr-maestro[data-mskin=forja] .mr-tabla td,#mr-maestro-capa .mr-maestro[data-mskin=forja] .mr-tabla th{border-color:#3a3a3e!important;color:#e6dcc8}
#mr-maestro-capa .mr-maestro[data-mskin=forja] .mr-tabla tr:nth-child(even) td{background:#1f1f23!important}
#mr-maestro-capa .mr-maestro[data-mskin=forja] .mr-turno{background:repeating-linear-gradient(135deg,#2a1208 0 10px,#3a170a 10px 20px);border:1px solid var(--brasa);border-radius:0;color:#ffd9a8;box-shadow:0 0 10px rgb(255 122 26/.25)}
#mr-maestro-capa .mr-maestro[data-mskin=forja] .mr-enc-bloque,#mr-maestro-capa .mr-maestro[data-mskin=forja] .mr-mae-skin,#mr-maestro-capa .mr-maestro[data-mskin=forja] .mr-mae-herr button,#mr-maestro-capa .mr-maestro[data-mskin=forja] .mr-bes-mapa{background:linear-gradient(#2b2b30,#1d1d21)!important;border:1px solid #0c0c0e!important;border-radius:0!important;box-shadow:inset 0 1px 0 rgb(255 255 255/.08),0 2px 6px rgb(0 0 0/.5)}
#mr-maestro-capa .mr-maestro[data-mskin=forja] .mr-mae-herr button{clip-path:none}
#mr-maestro-capa .mr-maestro[data-mskin=forja] .mr-comp-ab button{clip-path:polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)}
#mr-maestro-capa .mr-maestro[data-mskin=forja] .mr-nota,#mr-maestro-capa .mr-maestro[data-mskin=forja] small{color:#9a9183}
#mr-maestro-capa .mr-maestro[data-mskin=forja] .mr-mae-bajo b{color:var(--brasa)!important}
#mr-maestro-btn{font-weight:700}
`;
function ponerCss() { if (document.getElementById("mr-maestro-css")) return; const s = document.createElement("style"); s.id = "mr-maestro-css"; s.textContent = CSS + CSS_TORRE; document.head.appendChild(s); }
export function iniciarMaestro(obr) {
  OBR = obr; ponerCss();
  const avisar = (t) => obr?.notification?.show?.(String(t).slice(0, 200), "INFO");
  window.__maestroLibre = maestroLibre; window.__grupoMaestro = () => Object.values(hojas);
  window.__repintarMaestro = (tab) => { if (!capa().hidden && (!tab || tab === tabActiva)) pintar(); };
  window.__maestroIr = (tab) => { tabActiva = tab; if (capa().hidden) abrir(tab); else { if (tab === "Encuentro") leerEscena().then(() => repintar("Encuentro")); pintar(); } };
  window.__pedirHojasMaestro = () => pedir();
  iniciarBestiario(obr, { repintar, avisar, cerrar: () => { capa().hidden = true; dejarMaestro(); },
    abrirFicha: () => { tabActiva = "Bestiario"; if (capa().hidden) abrir("Bestiario"); else pintar(); } });
  iniciarTorre(obr, { avisar, repintar: () => repintar("Torre") });
  let n = 0; const iv = setInterval(() => { botonBarra(); if (++n > 30 || document.getElementById("mr-maestro-btn")) clearInterval(iv); }, 1000);
  // Al pasar de jugador a máster en Owlbear, la pantalla del máster se abre sola (y se cierra al volver a jugador).
  let rolPrevio = null;
  obr?.player?.getRole?.().then((r) => { rolPrevio = r; }).catch(() => {});
  try { obr?.player?.onChange?.((p) => {
    const r = p?.role; if (!r || r === rolPrevio) return;
    const antes = rolPrevio; rolPrevio = r; window.__rol = r;
    document.getElementById("mr-menu")?.removeAttribute("data-html");
    if (r === "GM") { botonBarra(); if (antes) abrir(); }
    else { document.getElementById("mr-maestro-btn")?.remove(); capa().hidden = true; dejarMaestro(); }
  }); } catch {}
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
    const ms = t.closest("[data-mr-mskin]"); if (ms) { lsSet("mr-mskin", ms.dataset.mrMskin); return pintar(); }
    const mp = t.closest("[data-mr-mskin-probar]"); if (mp) { const p = pruebas(); if (p[mp.dataset.mrMskinProbar] == null) { p[mp.dataset.mrMskinProbar] = Date.now(); lsSet("mr-mskin-prueba", JSON.stringify(p)); } lsSet("mr-mskin", mp.dataset.mrMskinProbar); return pintar(); }
    const b = t.closest("[data-mr-maestro-tab]"); if (b) { tabActiva = b.dataset.mrMaestroTab; if (tabActiva === "Encuentro") leerEscena().then(() => repintar("Encuentro")); return pintar(); }
    // Herramientas: cierra la pantalla y deja que cada herramienta abra su ventana.
    if (t.closest(".mr-mae-herr button")) { capa().hidden = true; dejarMaestro(); }
  });
}
