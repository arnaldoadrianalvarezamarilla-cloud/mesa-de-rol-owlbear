// Registro de tiradas compartido por la sala.
// Las tiradas para "Toda la mesa" se guardan en los datos de la sala (las ven todos los que
// tienen la extensión); las privadas solo quedan en el registro de quien tiró.
import { creditosSistemas } from "./sistemas.js?v=0.48.1";
import { pruebasHtml } from "./estrenos.js?v=0.48.1";
const CLAVE = "rodeo.mesaderol.hojas/registro";
const MAX = 24; // los datos de la sala tienen un límite de 16 kB entre todo
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const corta = (s, n) => String(s ?? "").slice(0, n);

let OBR = null, yo = { id: "", nombre: "", rol: "PLAYER" }, sala = [], propias = [];
const filtro = { q: "", jugador: "", ocultas: true }; // filtros del registro (0.38)
const oyentes = new Set();
const avisar = () => oyentes.forEach((f) => { try { f(); } catch (e) { console.error(e); } });
const leer = (m) => { sala = Array.isArray(m?.[CLAVE]) ? m[CLAVE] : []; avisar(); };

// Redibuja sin perder el foco del buscador.
function avisarFiltro(el) { const pos = el.selectionStart; avisar(); const n = document.querySelector("[data-mr-reg-q]"); if (n && n !== el) { n.focus(); try { n.setSelectionRange(pos, pos); } catch {} } }
export function alCambiarRegistro(f) { oyentes.add(f); return () => oyentes.delete(f); }

export async function iniciarRegistro(obr) {
  OBR = obr;
  try { yo.id = await OBR.player.getId(); yo.nombre = await OBR.player.getName(); yo.rol = await OBR.player.getRole(); } catch {}
  document.addEventListener("input", (ev) => { const q = ev.target.closest?.("[data-mr-reg-q]"); if (q) { filtro.q = q.value; avisarFiltro(q); } });
  document.addEventListener("change", (ev) => {
    const j = ev.target.closest?.("[data-mr-reg-j]"); if (j) { filtro.jugador = j.value; avisar(); }
    const o = ev.target.closest?.("[data-mr-reg-o]"); if (o) { filtro.ocultas = o.checked; avisar(); }
  });
  try { leer(await OBR.room.getMetadata()); } catch {}
  OBR.room.onMetadataChange?.(leer);
  OBR.player.onChange?.((p) => { if (p?.name) yo.nombre = p.name; });
}

// entrada: {pj, t, x, n}; destino: valor del selector "Quién ve la tirada".
export async function anotarTirada(entrada, destino = "everyone") {
  if (!entrada || !entrada.t) return;
  const e = { id: Math.random().toString(36).slice(2, 9), pid: yo.id, q: corta(yo.nombre || "Jugador", 30), pj: corta(entrada.pj, 40),
    t: corta(entrada.t, 60), x: corta(entrada.x, 160), n: entrada.n ?? null, h: Date.now() };
  if (destino === "everyone" && OBR) {
    try {
      const m = await OBR.room.getMetadata();
      const lista = [e, ...(Array.isArray(m[CLAVE]) ? m[CLAVE] : [])].slice(0, MAX);
      sala = lista;
      await OBR.room.setMetadata({ [CLAVE]: lista });
    } catch (err) { console.warn("No se pudo publicar la tirada", err); e.priv = "local"; propias = [e, ...propias].slice(0, MAX); }
  } else {
    e.priv = destino; propias = [e, ...propias].slice(0, MAX);
    // Tirada oculta del máster: la mesa ve que tiró algo, sin el resultado (como en Roll20).
    if (yo.rol === "GM" && OBR) {
      try { const m = await OBR.room.getMetadata(); const o = { id: e.id, pid: yo.id, q: e.q, pj: "", t: "Tirada oculta del máster", x: "", n: null, h: e.h, oculto: 1 };
        sala = [o, ...(Array.isArray(m[CLAVE]) ? m[CLAVE] : [])].slice(0, MAX); await OBR.room.setMetadata({ [CLAVE]: sala }); } catch {}
    }
  }
  avisar();
}

export async function vaciarRegistro() {
  propias = [];
  if (OBR) await OBR.room.setMetadata({ [CLAVE]: [] });
  sala = []; avisar();
}

// La versión oculta de mis propias tiradas secretas no se repite en mi registro (ya tengo el resultado).
const todas = () => [...sala.filter((e) => !(e.oculto && e.pid === yo.id && propias.some((p) => p.id === e.id))), ...propias].sort((a, b) => b.h - a.h).slice(0, MAX * 2);
const hora = (h) => new Date(h).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" });
const ETQ = { self: "solo tú", dm: "tú y el máster", local: "no se pudo compartir" };

export function ultimaTiradaHtml() {
  const e = todas()[0];
  if (!e) return "";
  return `<b>${esc(e.q)}</b>${e.pj ? ` (${esc(e.pj)})` : ""} · ${esc(e.t)}${e.n != null ? `: <strong>${esc(e.n)}</strong>` : ""}`;
}

export function registroHtml() {
  const tod = todas(), jugadores = [...new Set(tod.map((e) => e.q))].sort();
  const q = filtro.q.trim().toLowerCase();
  const l = tod.filter((e) => (!filtro.jugador || e.q === filtro.jugador) && (filtro.ocultas || !e.oculto)
    && (!q || `${e.q} ${e.pj} ${e.t} ${e.x}`.toLowerCase().includes(q)));
  const filtros = tod.length ? `<div class="mr-reg-filtros"><select data-mr-reg-j aria-label="Jugador"><option value="">Todos los jugadores</option>${jugadores.map((j) => `<option ${j === filtro.jugador ? "selected" : ""}>${esc(j)}</option>`).join("")}</select>
    <input data-mr-reg-q value="${esc(filtro.q)}" placeholder="Buscar: ataque, Sigilo, daño…" aria-label="Buscar en el registro">
    <label class="mr-check-l"><input type="checkbox" data-mr-reg-o ${filtro.ocultas ? "checked" : ""}> Ver tiradas ocultas del máster</label></div>` : "";
  return `<div class="card mr-registro"><h3>Registro de tiradas de la sala</h3>
    <p class="mr-vacio">Las tiradas para «Toda la mesa» las ve todo el que tenga la extensión en esta sala. Las privadas solo aparecen aquí, para ti.</p>
    ${filtros}${tod.length && !l.length ? `<p class="mr-vacio">Ninguna tirada coincide con el filtro.</p>` : ""}
    ${l.length ? `<ol class="mr-reg">${l.map((e) => `<li class="${e.pid === yo.id || e.q === yo.nombre ? "mio" : ""}${e.oculto ? " mr-reg-oculta" : ""}">
      <div class="mr-reg-cab"><b>${esc(e.q)}</b>${e.pj ? `<span>${esc(e.pj)}</span>` : ""}<time>${hora(e.h)}</time>${e.priv ? `<em>${esc(ETQ[e.priv] || e.priv)}</em>` : ""}</div>
      <div class="mr-reg-t">${e.oculto ? "🙈 " : ""}${esc(e.t)}${e.n != null ? `<strong>${esc(e.n)}</strong>` : e.oculto ? "<strong>?</strong>" : ""}</div>
      ${e.x ? `<small>${esc(e.x)}</small>` : ""}</li>`).join("")}</ol>
      <button data-mr-vaciar-reg>Vaciar registro</button>`
    : tod.length ? "" : `<p class="mr-vacio">Todavía no hay tiradas en esta sala.</p>`}</div>`;
}

export function creditosHtml() {
  return `<div class="mr-creditos">
    <h3>Créditos y licencia</h3>
    <p>Esta obra incluye material del System Reference Document 5.2.1 («SRD 5.2.1») de Wizards of the Coast LLC, disponible en <a href="https://www.dndbeyond.com/srd" target="_blank" rel="noopener">dndbeyond.com/srd</a>. El SRD 5.2.1 se publica bajo la licencia Creative Commons Reconocimiento 4.0 Internacional, disponible en <a href="https://creativecommons.org/licenses/by/4.0/legalcode" target="_blank" rel="noopener">creativecommons.org/licenses/by/4.0/legalcode</a>.</p>
    <p lang="en"><i>This work includes material from the System Reference Document 5.2.1 ("SRD 5.2.1") by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.</i></p>
    <p>Las reglas de 2014 incluyen material del System Reference Document 5.1 («SRD 5.1») de Wizards of the Coast LLC, disponible en <a href="https://dnd.wizards.com/resources/systems-reference-document" target="_blank" rel="noopener">dnd.wizards.com/resources/systems-reference-document</a>. El SRD 5.1 se publica bajo la licencia Creative Commons Reconocimiento 4.0 Internacional, disponible en <a href="https://creativecommons.org/licenses/by/4.0/legalcode" target="_blank" rel="noopener">creativecommons.org/licenses/by/4.0/legalcode</a>.</p>
    <p lang="en"><i>This work includes material taken from the System Reference Document 5.1 ("SRD 5.1") by Wizards of the Coast LLC and available at https://dnd.wizards.com/resources/systems-reference-document. The SRD 5.1 is licensed under the Creative Commons Attribution 4.0 International License available at https://creativecommons.org/licenses/by/4.0/legalcode.</i></p>
    <p>Cambios: las reglas de 2024 y de 2014 (especies y razas, clases, trasfondos y rasgos hasta nivel 3) están resumidas y adaptadas con texto propio; no es el texto completo del SRD. Esta extensión no está afiliada ni respaldada por Wizards of the Coast.</p>
    <p>Dibujos de las fichas del bestiario: siluetas de <a href="https://game-icons.net" target="_blank" rel="noopener">Game-icons.net</a> (Lorc, Delapouite y colaboradores), bajo licencia <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">Creative Commons Reconocimiento 3.0</a>. Cambios: color y marco redondo propios.</p>
    <p>Las tiradas en 3D usan la extensión Dice+ de Owlbear Rodeo, si está activa en la sala.</p>
    ${creditosSistemas()}
    ${pruebasHtml()}
  </div>`;
}
