// Invocaciones al mapa (0.39): «📍 Al mapa» en cada compañero pone su ficha junto a la tuya, con sus PG en
// Stat Bubbles y sincronizados en los dos sentidos (el daño en el mapa baja los PG de la mini hoja y al revés).
// Al lanzar Conjurar animales (o un conjuro de compendio que invoque un familiar o una montura) se ofrece
// elegir la bestia y aparece en el mapa.
import { BESTIAS } from "./companeros.js?v=0.39.0";
import { META_M, BURBUJAS, vidaDe } from "./mapa.js?v=0.39.0";
const META_C = "rodeo.mesaderol.hojas/companero"; // { de: id del jugador, c: id del compañero }
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const md = (v) => Math.floor((v - 10) / 2);
let OBR = null, avisar = () => {}, yo = "";
const base = (id) => BESTIAS.find((b) => b[0] === id);
const lista = () => window.__extra?.datos("companeros") || [];
const poner = (l) => window.__extra.ponerDatos("companeros", l);
const pgDe = (c) => { const b = base(c.base), mx = +c.pgMax || b[4]; return { pg: Math.max(0, mx - (+c.dano || 0)), pgMax: mx }; };
const sdk = async () => { try { const m = await import("https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm"); return m.buildImage ? m : null; } catch { return null; } };

const poniendo = new Set(); // evita dos fichas si se pulsa dos veces seguidas
async function alMapa(c) {
  if (poniendo.has(c.id)) return; poniendo.add(c.id);
  try { await ponerEnMapa(c); } finally { poniendo.delete(c.id); }
}
async function ponerEnMapa(c) {
  const b = base(c.base); if (!b || !OBR) return;
  if (OBR.scene?.isReady && !(await OBR.scene.isReady())) return avisar("Abre una escena para poner la ficha.", "WARNING");
  const items = await OBR.scene.items.getItems();
  const ya = items.find((i) => i.metadata?.[META_C]?.c === c.id);
  if (ya) { try { await OBR.player.select([ya.id]); } catch {} return avisar(`${c.nombre || b[1]} ya está en el mapa (la seleccioné).`); }
  const dpi = await OBR.scene.grid.getDpi(), D = window.__hojas.getD(), mio = D.token && items.find((i) => i.id === D.token);
  let pos;
  if (mio) pos = { x: mio.position.x + dpi, y: mio.position.y };
  else { const w = await OBR.viewport.getWidth(), h = await OBR.viewport.getHeight(), p = await OBR.viewport.inverseTransformPoint({ x: w / 2, y: h / 2 }); pos = { x: Math.round(p.x / dpi) * dpi, y: Math.round(p.y / dpi) * dpi }; }
  const { pg, pgMax } = pgDe(c), nombre = c.nombre || b[1];
  const meta = { [META_M]: { id: `comp:${b[0]}`, n: nombre, pg, pgMax, ca: b[3], des: md(b[7][1]), xp: 0 }, [META_C]: { de: yo, c: c.id },
    [BURBUJAS]: { health: pg, "max health": pgMax, "temporary health": 0, "armor class": b[3], hide: false } };
  const s = await sdk();
  let it;
  try {
    const url = new URL("./img/fichas/bestia.png", location.href).href;
    it = s.buildImage({ width: 256, height: 256, url, mime: "image/png" }, { dpi: 256 * (b[0] === "caballo" || b[0] === "caballo-guerra" ? 0.5 : b[2] === "Familiar" ? 2 : 1), offset: { x: 128, y: 128 } })
      .name(nombre).plainText(nombre).layer("CHARACTER").position(pos).metadata(meta).build();
  } catch (e) {
    if (!window.__OBRdemo) throw e;
    it = { id: Math.random().toString(36).slice(2), name: nombre, layer: "CHARACTER", position: pos, metadata: meta }; // modo demo
  }
  await OBR.scene.items.addItems([it]);
  poner(lista().map((x) => (x.id === c.id ? { ...x, token: it.id } : x)));
  avisar(`📍 ${nombre} en el mapa, junto a ${mio ? mio.name : "el centro de la vista"}.`);
}

// Mini hoja → ficha: cuando cambian los PG en la pestaña Compañeros.
async function aFicha() {
  if (!OBR) return;
  const l = lista().filter((c) => c.token); if (!l.length) return;
  try {
    const items = await OBR.scene.items.getItems();
    const cambia = l.filter((c) => { const it = items.find((i) => i.id === c.token); return it && vidaDe(it)?.pg !== pgDe(c).pg; });
    if (!cambia.length) return;
    await OBR.scene.items.updateItems(cambia.map((c) => c.token), (xs) => { for (const x of xs) {
      const c = cambia.find((q) => q.token === x.id), { pg, pgMax } = pgDe(c);
      if (x.metadata[META_M]) Object.assign(x.metadata[META_M], { pg, pgMax });
      if (x.metadata[BURBUJAS]) Object.assign(x.metadata[BURBUJAS], { health: pg, "max health": pgMax });
    } });
  } catch {}
}
// Ficha → mini hoja: daño o curación hechos en el mapa (por el máster, Stat Bubbles o un ataque).
function deFicha(items) {
  const l = lista(); if (!l.some((c) => c.token)) return;
  let cambio = false;
  const nueva = l.map((c) => {
    if (!c.token) return c;
    const it = items.find((i) => i.id === c.token);
    if (!it) { cambio = true; const { token, ...resto } = c; return resto; } // la borraron del mapa
    const v = vidaDe(it); if (!v) return c;
    const { pg, pgMax } = pgDe(c);
    if (v.pg === pg) return c;
    cambio = true; return { ...c, dano: Math.max(0, pgMax - v.pg) };
  });
  if (cambio) poner(nueva);
}

function ofrecer(conjuro) {
  const g = /familiar/i.test(conjuro) ? "Familiar" : /montura|corcel/i.test(conjuro) ? "Montura" : "Animal";
  let c = document.getElementById("mr-inv-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-inv-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  c.innerHTML = `<div class="mr-ventana mr-inv-v" role="dialog" aria-label="Invocar"><div class="mr-pj-cab"><h2>🐾 ${esc(conjuro)}</h2><button type="button" data-mr-inv-cerrar aria-label="Cerrar">✕</button></div>
    <p>¿Qué aparece? Se suma a tus compañeros y su ficha va al mapa junto a la tuya.</p>
    <div class="mr-inv-l">${BESTIAS.filter((b) => b[2] === g).map((b) => `<button type="button" data-mr-inv="${b[0]}"><b>${esc(b[1])}</b><small>CA ${b[3]} · ${b[4]} PG · ${esc(b[6])}</small></button>`).join("")}</div>
    <p class="mr-nota">En 2024, Conjurar animales crea una manada de espíritus (un área): en ese caso usa las plantillas de área.</p></div>`;
  c.hidden = false;
}

export function iniciarInvocaciones(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar;
  window.__invocar = { ofrecer, alMapa };
  document.addEventListener("click", async (ev) => {
    const t = ev.target;
    const m = t.closest("[data-mr-comp-mapa]");
    if (m) { const c = lista().find((x) => x.id === m.dataset.mrCompMapa); if (c) alMapa(c).catch((e) => avisar(e.message, "ERROR")); return; }
    if (t.closest("[data-mr-inv-cerrar]")) { document.getElementById("mr-inv-capa").hidden = true; return; }
    const i = t.closest("[data-mr-inv]");
    if (i) {
      document.getElementById("mr-inv-capa").hidden = true;
      const b = base(i.dataset.mrInv), c = { id: Math.random().toString(36).slice(2, 8), base: b[0], nombre: b[1], dano: 0 };
      poner([...lista(), c]); alMapa(c).catch((e) => avisar(e.message, "ERROR"));
      return;
    }
    if (t.closest("[data-mr-comp-pg]")) setTimeout(aFicha, 50);
  });
  OBR.onReady(async () => {
    try { yo = await OBR.player.getId(); } catch {}
    try { OBR.scene.items.onChange((items) => deFicha(items)); } catch {}
  });
}
