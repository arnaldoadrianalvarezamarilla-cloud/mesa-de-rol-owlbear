// Handouts (0.38, idea de Roll20 y Alchemy): el máster manda una carta, un mapa o una pista a toda la
// mesa o a un jugador. Llega al momento por broadcast y queda guardado en la hoja de quien lo recibe
// (☰ → 📜 Handouts). Los últimos 4 se guardan en la sala para quien entre más tarde.
// Las imágenes van por enlace (https): la sala de Owlbear tiene poco espacio para archivos.
const CANAL = "rodeo.mesaderol.hojas/handout";
const SALA = "rodeo.mesaderol.hojas/handouts";
const LOCAL = "mr-handouts";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const corta = (s, n) => String(s ?? "").slice(0, n);
let OBR = null, avisar = () => {}, rol = "PLAYER", yo = "", jugadores = [], msg = "", viendo = null;

const leer = () => { try { const l = JSON.parse(localStorage.getItem(LOCAL) || "[]"); return Array.isArray(l) ? l : []; } catch { return []; } };
const escribir = (l) => { try { localStorage.setItem(LOCAL, JSON.stringify(l.slice(0, 40))); } catch {} };
const paraMi = (h) => !h.para || h.para === yo;
const imagenOk = (u) => /^https:\/\/[^\s"'<>]+$/i.test(u || "");

function capa() {
  let c = document.getElementById("mr-ho-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-ho-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
function tarjeta(h, grande) {
  return `<article class="mr-ho ${grande ? "grande" : ""}"><h3>${esc(h.t)}</h3>${imagenOk(h.img) ? `<img src="${esc(h.img)}" alt="${esc(h.t)}" loading="lazy" referrerpolicy="no-referrer">` : ""}
    ${h.x ? `<p>${esc(h.x).replace(/\n/g, "<br>")}</p>` : ""}<small>${esc(h.de || "El máster")} · ${new Date(h.h).toLocaleString("es", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}${h.para ? " · solo para ti" : ""}</small></article>`;
}
function pintarJugador() {
  const l = leer();
  capa().innerHTML = `<div class="mr-ventana mr-ho-v" role="dialog" aria-label="Handouts"><div class="mr-pj-cab"><h2>Handouts</h2><button type="button" data-mr-ho-cerrar aria-label="Cerrar">✕</button></div>
    ${viendo ? tarjeta(viendo, true) + `<div class="mr-fila"><button type="button" data-mr-ho-lista>← Todos los handouts</button></div>`
    : l.length ? `<ul class="mr-ho-l">${l.map((h, i) => `<li><button type="button" data-mr-ho-ver="${i}"><b>${esc(h.t)}</b><small>${esc(h.de || "")} · ${new Date(h.h).toLocaleDateString("es")}</small></button><button type="button" class="ghost" data-mr-ho-borrar="${i}" aria-label="Borrar">✕</button></li>`).join("")}</ul>`
    : `<p class="mr-vacio">Todavía no recibiste handouts. Cuando el máster mande una carta, un mapa o una pista, aparecerá aquí.</p>`}</div>`;
  capa().hidden = false;
}
function pintarMaestro() {
  capa().innerHTML = `<div class="mr-ventana mr-ho-v" role="dialog" aria-label="Mandar handout"><div class="mr-pj-cab"><h2>Mandar un handout</h2><button type="button" data-mr-ho-cerrar aria-label="Cerrar">✕</button></div>
    <form data-mr-ho-form>
      <label class="mr-campo"><span>Título</span><input name="t" maxlength="80" required placeholder="Carta sellada del alcalde"></label>
      <label class="mr-campo"><span>Texto</span><textarea name="x" rows="5" maxlength="1500" placeholder="«Quien lea esto…»"></textarea></label>
      <label class="mr-campo"><span>Imagen (enlace https, opcional)</span><input name="img" maxlength="400" placeholder="https://… (mapa, retrato, pista)"></label>
      <label class="mr-campo"><span>Para</span><select name="para"><option value="">Toda la mesa</option>${jugadores.filter((p) => p.role !== "GM").map((p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join("")}</select></label>
      <div class="mr-fila"><button class="mr-dc-ok">Mandar</button><button type="button" data-mr-ho-propios>Ver los recibidos</button></div>
    </form>
    ${msg ? `<p class="mr-cta-msg">${esc(msg)}</p>` : ""}
    <p class="mr-nota">Llega al momento a quien tenga la hoja abierta. Los 4 últimos (para toda la mesa) quedan en la sala para quien entre después. Para imágenes, súbelas a Discord, Imgur o Google Drive y pega el enlace.</p></div>`;
  capa().hidden = false;
}
function recibir(h, avisarlo = true) {
  if (!h?.id || !paraMi(h)) return;
  const l = leer(); if (l.some((x) => x.id === h.id)) return;
  l.unshift(h); escribir(l);
  if (avisarlo) { avisar(`Nuevo handout: ${h.t}`); viendo = h; pintarJugador(); }
}
async function sincronizarSala() {
  try { const m = await OBR.room.getMetadata(); for (const h of (m[SALA] || []).slice().reverse()) recibir(h, false); } catch {}
}

// Manda un handout a toda la mesa (o a un jugador) y guarda la copia del máster.
export async function mandarHandout({ t, x = "", img = "", para = "" }) {
  let de = "El máster"; try { de = await OBR.player.getName(); } catch {}
  const h = { id: Math.random().toString(36).slice(2, 10), t: corta(t, 80).trim() || "Handout", x: corta(x, 1500), img: corta(img, 400), para: String(para || ""), de: corta(de, 40), h: Date.now() };
  await OBR.broadcast.sendMessage(CANAL, h, { destination: "REMOTE" });
  if (!h.para) try { const m = await OBR.room.getMetadata(); const l = [h, ...(m[SALA] || [])].slice(0, 4); if (new Blob([JSON.stringify(l)]).size < 5000) await OBR.room.setMetadata({ [SALA]: l }); } catch {}
  const l = leer(); l.unshift(h); escribir(l); // copia del máster
  return h;
}

export function iniciarHandouts(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar;
  window.__menuExtra = window.__menuExtra || [];
  window.__menuExtra.push(() => `<button data-mr-handouts>Handouts${leer().length ? ` (${leer().length})` : ""}</button>`);
  OBR.onReady(async () => {
    try { rol = await OBR.player.getRole(); yo = await OBR.player.getId(); } catch {}
    try { jugadores = await OBR.party.getPlayers(); OBR.party.onChange((p) => { jugadores = p; }); } catch {}
    try { OBR.broadcast.onMessage(CANAL, ({ data }) => recibir(data)); } catch {}
    if (rol !== "GM") sincronizarSala();
  });
  document.addEventListener("click", (ev) => {
    const t = ev.target;
    if (t.closest("[data-mr-handouts]")) { document.getElementById("mr-menu")?.setAttribute("hidden", ""); viendo = null; return pintarJugador(); }
    if (t.closest("[data-mr-handout-m]")) { msg = ""; return pintarMaestro(); }
    if (!capa().contains(t)) return;
    if (t === capa() || t.closest("[data-mr-ho-cerrar]")) { capa().hidden = true; return; }
    if (t.closest("[data-mr-ho-propios]") || t.closest("[data-mr-ho-lista]")) { viendo = null; return pintarJugador(); }
    const v = t.closest("[data-mr-ho-ver]"); if (v) { viendo = leer()[+v.dataset.mrHoVer] || null; return pintarJugador(); }
    const b = t.closest("[data-mr-ho-borrar]"); if (b) { const l = leer(); l.splice(+b.dataset.mrHoBorrar, 1); escribir(l); return pintarJugador(); }
  });
  document.addEventListener("submit", async (ev) => {
    if (!ev.target.matches("[data-mr-ho-form]")) return; ev.preventDefault();
    const f = new FormData(ev.target), img = String(f.get("img") || "").trim();
    if (img && !imagenOk(img)) { msg = "La imagen tiene que ser un enlace que empiece con https://"; return pintarMaestro(); }
    try {
      const h = await mandarHandout({ t: f.get("t"), x: f.get("x"), img, para: f.get("para") });
      const quien = h.para ? (jugadores.find((p) => p.id === h.para)?.name || "el jugador") : "toda la mesa";
      msg = `«${h.t}» enviado a ${quien}.`; avisar(msg);
    } catch (e) { msg = `No se pudo mandar: ${e.message || e}`; }
    pintarMaestro();
  });
}
