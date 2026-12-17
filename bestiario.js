// Bestiario y encuentro del máster.
// - Bestiario: criaturas del SRD 5.1 (bestiario-datos.js) más las de los compendios activos.
//   Ficha con tiradas (características, ataque + daño, daño de alientos) y «Poner en el mapa».
// - Encuentro: las fichas de monstruo que hay en la escena, con PG, iniciativa para todos y XP.
// Las fichas llevan metadata propia y la de «Stat Bubbles for D&D» (barra de PG oculta a jugadores)
// y la del «Initiative Tracker» oficial, así que funcionan con esas extensiones si el máster las usa.
import { MONSTRUOS } from "./bestiario-datos.js?v=0.35.1";
import { paquetes } from "./biblioteca.js?v=0.35.1";
import { ataqueCompleto } from "./combate.js?v=0.35.1";
import { aplicarDano, condDe, textoIconos } from "./mapa.js?v=0.35.1";

export const META_M = "rodeo.mesaderol.hojas/monstruo";
const BURBUJAS = "com.owlbear-rodeo-bubbles-extension/metadata";
const INICIATIVA = "rodeo.owlbear.initiative-tracker/metadata";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const md = (v) => Math.floor(((+v || 10) - 10) / 2), sg = (n) => (n < 0 ? "−" : "+") + Math.abs(n);
const AB = ["FUE", "DES", "CON", "INT", "SAB", "CAR"], ABK = ["fue", "des", "con", "int", "sab", "car"];
const nota = (base, n) => `${base}${n ? (n > 0 ? "+" : "") + n : ""}`;
const VD_NUM = (v) => (String(v).includes("/") ? +v.split("/")[0] / +v.split("/")[1] : +v || 0);
const FICHA = { "Humanoide": "humanoide", "No muerto": "no-muerto", "Bestia": "bestia", "Monstruosidad": "monstruosidad", "Gigante": "gigante", "Dragón": "dragon", "Infernal": "infernal", "Cieno": "cieno", "Elemental": "elemental", "Enjambre de bestias diminutas": "enjambre" };
const XP_VD = { 0: 10, 0.125: 25, 0.25: 50, 0.5: 100, 1: 200, 2: 450, 3: 700, 4: 1100, 5: 1800, 6: 2300, 7: 2900, 8: 3900, 9: 5000, 10: 5900, 11: 7200, 12: 8400, 13: 10000, 14: 11500, 15: 13000 };

let OBR = null, avisar = () => {};
const filtro = { q: "", vd: "", tipo: "" };
let abierto = null, enEscena = [], salida = "";

// Monstruos de los compendios activos, llevados al mismo formato que los del SRD.
function deCompendios() {
  let ps = []; try { ps = paquetes().filter((p) => p.activo !== false); } catch {}
  return ps.flatMap((p) => (p.monstruos || []).map((m, i) => {
    const pg = /(\d+)/.exec(m.pg || "")?.[1], dg = /(\d+d\d+(?:\s*[+-]\s*\d+)?)/i.exec(m.pg || "")?.[1]?.replace(/\s+/g, "");
    return { id: `paq-${p.id || p.nombre}-${i}`, n: m.n, tipo: m.tipo || "Criatura", tam: "", celdas: 1, ca: m.ca, pg: +pg || 10, dg: dg || "", vel: m.vel, ab: ABK.map((k) => m.ab?.[k] ?? 10),
      vd: m.vd || "?", xp: XP_VD[VD_NUM(m.vd)] || 0, rasgos: m.rasgos || [], desc: m.d, paquete: p.nombre,
      acc: (m.acciones || []).map((a) => ({ n: a.n, at: a.ataque, dano: a.dano ? [[a.dano, ""]] : [], x: a.d, cac: 1 })) };
  }));
}
export const todos = () => [...MONSTRUOS, ...deCompendios()];
const buscar = (id) => todos().find((m) => m.id === id);

// ---------- Bestiario ----------
function lista() {
  const q = filtro.q.trim().toLowerCase();
  const ms = todos().filter((m) => (!q || m.n.toLowerCase().includes(q) || m.tipo.toLowerCase().includes(q))
    && (!filtro.tipo || m.tipo === filtro.tipo)
    && (!filtro.vd || ((v) => (filtro.vd === "0" ? v <= 0.5 : filtro.vd === "1" ? v >= 1 && v <= 2 : filtro.vd === "3" ? v >= 3 && v <= 5 : v >= 6))(VD_NUM(m.vd))))
    .sort((a, b) => VD_NUM(a.vd) - VD_NUM(b.vd) || a.n.localeCompare(b.n));
  const tipos = [...new Set(todos().map((m) => m.tipo))].sort();
  return `<div class="mr-mae-filtros"><input type="search" data-mr-bes-q placeholder="Buscar (goblin, no muerto…)" value="${esc(filtro.q)}" aria-label="Buscar criatura">
    <select data-mr-bes-vd aria-label="Valor de desafío"><option value="">Todo VD</option>${[["0", "VD 0 a 1/2"], ["1", "VD 1 a 2"], ["3", "VD 3 a 5"], ["6", "VD 6 o más"]].map(([v, n]) => `<option value="${v}" ${filtro.vd === v ? "selected" : ""}>${n}</option>`).join("")}</select>
    <select data-mr-bes-tipo aria-label="Tipo"><option value="">Todo tipo</option>${tipos.map((t) => `<option ${filtro.tipo === t ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></div>
    <div class="mr-mae-tabla-w"><table class="mr-tabla mr-bes-l"><thead><tr><th>Criatura</th><th>VD</th><th>CA</th><th>PG</th></tr></thead><tbody>
    ${ms.map((m) => `<tr data-mr-bes-ver="${esc(m.id)}" tabindex="0"><td><b>${esc(m.n)}</b><small>${esc(m.tipo)}${m.tam ? " · " + esc(m.tam) : ""}${m.paquete ? " · 📚 " + esc(m.paquete) : ""}</small></td><td>${esc(m.vd)}</td><td>${esc(m.ca)}</td><td>${esc(m.pg)}</td></tr>`).join("") || `<tr><td colspan="4">Nada coincide con la búsqueda.</td></tr>`}
    </tbody></table></div><p class="mr-nota">${MONSTRUOS.length} criaturas del SRD 5.1. Puedes sumar las tuyas con un compendio (☰ → Biblioteca de compendios).</p>`;
}
const danoTxt = (a) => a.dano.map(([d, t]) => `${esc(d)}${t ? " " + esc(t) : ""}`).join(" + ");
function ficha(m) {
  const fila = (k, v) => (v ? `<p><b>${k}</b> ${esc(v)}</p>` : "");
  const accion = (a) => `<div class="mr-bes-acc"><p><b>${esc(a.n)}.</b> ${a.at != null ? `<i>${a.cac === 0 ? "A distancia" : "Cuerpo a cuerpo"} ${sg(a.at)}${a.alc ? ", " + esc(a.alc) : ""}.</i> ` : ""}${a.dano?.length ? `Impacto: ${danoTxt(a)}. ` : ""}${esc(a.x || "")}</p>
    <div class="mr-bes-bot">${a.at != null ? `<button class="mr-golpe" data-mr-bes-golpe="${esc(m.id)}" data-a="${esc(a.n)}">⚔ Atacar</button>` : ""}${a.salv ? `<button data-mr-bes-tirar="${esc(a.salv[0])}" data-l="${esc(m.n + " · " + a.n)}">💥 ${esc(a.salv[0])} ${esc(a.salv[1])}</button>` : ""}</div></div>`;
  const acc = (m.acc || []).filter((a) => !a.reac), reac = (m.acc || []).filter((a) => a.reac);
  return `<div class="mr-bes-ficha"><button data-mr-bes-volver class="mr-bes-volver">← Volver a la lista</button>
    <div class="mr-bes-cab"><img src="./img/fichas/${FICHA[m.tipo] || "otro"}.png" alt=""><div><h3>${esc(m.n)}</h3><small>${esc(m.tipo)}${m.tam ? " · " + esc(m.tam) : ""} · VD ${esc(m.vd)} (${esc(m.xp)} XP)${m.paquete ? " · 📚 " + esc(m.paquete) : ""}</small></div></div>
    <div class="mr-bes-st"><span>CA <b>${esc(m.ca)}</b></span><span>PG <b>${esc(m.pg)}</b>${m.dg ? ` <button data-mr-bes-tirar="${esc(m.dg)}" data-l="${esc(m.n)} · PG" title="Tirar los PG">🎲 ${esc(m.dg)}</button>` : ""}</span><span>Vel. <b>${esc(m.vel || "—")}</b></span></div>
    <div class="mr-comp-ab">${m.ab.map((v, i) => `<button data-mr-bes-tirar="${nota("1d20", md(v))}" data-l="${esc(m.n + " · " + AB[i])}"><small>${AB[i]}</small><b>${sg(md(v))}</b><i>${v}</i></button>`).join("")}</div>
    ${fila("Salvaciones", m.salv)}${fila("Habilidades", m.hab)}${fila("Vulnerable a", m.vul)}${fila("Resistente a", m.resi)}${fila("Inmune a", m.inm)}${fila("Inmune a estados", m.inmc)}${fila("Sentidos", m.sen)}${fila("Idiomas", m.idi)}
    ${m.desc ? `<p>${esc(m.desc)}</p>` : ""}${(m.rasgos || []).map(([n, t]) => `<p><b>${esc(n)}.</b> ${esc(t)}</p>`).join("")}
    ${acc.length ? `<h4>Acciones</h4>${acc.map(accion).join("")}` : ""}${reac.length ? `<h4>Reacciones</h4>${reac.map(accion).join("")}` : ""}
    <div class="mr-bes-mapa"><label>Cantidad <input type="number" min="1" max="12" value="1" data-mr-bes-cant></label>
      <label><input type="checkbox" data-mr-bes-tirarpg> PG al azar</label><label><input type="checkbox" data-mr-bes-oculto> Oculta a los jugadores</label>
      <button class="mr-prim" data-mr-bes-poner="${esc(m.id)}">📍 Poner en el mapa</button></div>
    <div id="mr-bes-salida" class="mr-ultimo" aria-live="polite">${salida}</div></div>`;
}
export const pantallaBestiario = () => (abierto && buscar(abierto) ? ficha(buscar(abierto)) : lista());

// ---------- Fichas en el mapa ----------
async function sdk() { const m = await import("https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm"); if (!m.buildImage) throw new Error("Poner fichas solo funciona dentro de Owlbear."); return m; }
function tirarLocal(n) { // dados del máster en secreto (PG al azar, iniciativa de monstruos)
  let t = 0; for (const x of n.replace(/\s+/g, "").match(/[+-]?[^+-]+/g) || []) { const d = /^([+-]?)(\d*)d(\d+)$/i.exec(x); if (d) { let s = 0; for (let i = 0; i < (+d[2] || 1); i++) s += 1 + Math.floor(Math.random() * +d[3]); t += d[1] === "-" ? -s : s; } else t += +x || 0; }
  return t;
}
async function poner(m, cant, azar, oculto) {
  if (OBR.scene?.isReady && !(await OBR.scene.isReady())) return avisar("Abre una escena para poner fichas.");
  const s = OBR.isAvailable === false ? null : await sdk(), dpi = await OBR.scene.grid.getDpi();
  const w = await OBR.viewport.getWidth(), h = await OBR.viewport.getHeight(), c = await OBR.viewport.inverseTransformPoint({ x: w / 2, y: h / 2 });
  const existentes = (await OBR.scene.items.getItems()).filter((i) => i.metadata?.[META_M]?.id === m.id).length;
  const url = new URL(`./img/fichas/${FICHA[m.tipo] || "otro"}.png`, location.href).href, paso = dpi * Math.max(1, m.celdas || 1);
  const items = [];
  for (let k = 0; k < cant; k++) {
    const pg = Math.max(1, azar && m.dg ? tirarLocal(m.dg) : m.pg), nombre = cant + existentes > 1 ? `${m.n} ${existentes + k + 1}` : m.n;
    const pos = { x: Math.round(c.x / dpi) * dpi + (k % 4) * paso, y: Math.round(c.y / dpi) * dpi + Math.floor(k / 4) * paso };
    const meta = { [META_M]: { id: m.id, n: m.n, pg, pgMax: pg, ca: m.ca, des: md(m.ab[1]), xp: m.xp || 0 },
      [BURBUJAS]: { health: pg, "max health": pg, "temporary health": 0, "armor class": m.ca, hide: true } };
    if (!s) { items.push({ id: Math.random().toString(36).slice(2), name: nombre, layer: "CHARACTER", position: pos, visible: !oculto, metadata: meta }); continue; } // modo demo
    items.push(s.buildImage({ width: 256, height: 256, url, mime: "image/png" }, { dpi: 256 / (m.celdas || 1), offset: { x: 128, y: 128 } })
      .name(nombre).plainText(nombre).layer("CHARACTER").position(pos).visible(!oculto)
      .metadata(meta).build());
  }
  await OBR.scene.items.addItems(items);
  avisar(`${cant} × ${m.n} en el mapa${oculto ? " (ocultas: muéstralas desde el menú de la ficha)" : ""}.`);
}

// ---------- Encuentro ----------
async function leerEscena() {
  try { if (OBR.scene?.isReady && !(await OBR.scene.isReady())) { enEscena = []; return; } enEscena = (await OBR.scene.items.getItems()).filter((i) => i.metadata?.[META_M]); } catch { enEscena = []; }
}
export function pantallaEncuentro() {
  if (!enEscena.length) return `<p class="mr-vacio">No hay monstruos en el mapa. Ponlos desde la pestaña Bestiario con «📍 Poner en el mapa».</p>`;
  const xp = enEscena.reduce((s, i) => s + (+i.metadata[META_M].xp || 0), 0), vivos = enEscena.filter((i) => i.metadata[META_M].pg > 0).length;
  return `<div class="mr-fila"><button class="mr-prim" data-mr-enc-ini>🎲 Iniciativa para todos</button><small>${enEscena.length} en el mapa · ${vivos} en pie · ${xp} XP en total</small></div>
    <div class="mr-mae-tabla-w"><table class="mr-tabla mr-enc"><thead><tr><th>Monstruo</th><th>CA</th><th>PG</th><th>Inic.</th><th></th></tr></thead><tbody>
    ${enEscena.map((i) => { const d = i.metadata[META_M], ini = i.metadata[INICIATIVA]?.count ?? "—", caido = d.pg <= 0;
      return `<tr class="${caido ? "mr-enc-caido" : d.pg <= d.pgMax / 4 ? "mr-mae-bajo" : ""}"><td><b>${caido ? "💀 " : ""}${esc(i.name)}</b>${textoIconos(condDe(i)) ? `<small>${esc(textoIconos(condDe(i)))}</small>` : ""}${i.visible === false ? "<small>🙈 oculto</small>" : ""}</td><td>${esc(d.ca)}</td>
        <td class="mr-enc-pg"><b>${esc(d.pg)}</b>/${esc(d.pgMax)}<span><input type="number" min="0" data-mr-enc-n="${esc(i.id)}" placeholder="0" aria-label="Cantidad"><button data-mr-enc-dano="${esc(i.id)}" title="Daño">−</button><button data-mr-enc-cura="${esc(i.id)}" title="Curar">+</button></span></td>
        <td>${esc(ini)}</td><td><button data-mr-enc-sel="${esc(i.id)}" title="Seleccionar en el mapa">🎯</button><button data-mr-enc-quitar="${esc(i.id)}" title="Quitar del mapa">✕</button></td></tr>`; }).join("")}
    </tbody></table></div><p class="mr-nota">Los PG viven en la ficha del mapa: si usas «Stat Bubbles for D&D», su barra se mueve sola (oculta a los jugadores). La iniciativa va al orden de turnos de Owlbear.</p>`;
}
async function cambiarPg(id, n) { await aplicarDano(OBR, id, -n); } // mapa.js: mismo cálculo que el menú «Condiciones y PG»
async function iniciativaTodos() {
  const ids = enEscena.map((i) => i.id), txt = [];
  await OBR.scene.items.updateItems(ids, (its) => { for (const it of its) { const v = tirarLocal("1d20") + (+it.metadata[META_M].des || 0); txt.push(`${it.name} ${v}`); it.metadata[INICIATIVA] = { count: String(v), active: !!it.metadata[INICIATIVA]?.active }; } });
  avisar(`Iniciativa: ${txt.join(", ")}.`);
}

export function iniciarBestiario(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar; const repintar = o.repintar || (() => {});
  const pintarSalida = (l, t) => { salida = `<b>${esc(l)}</b>: ${esc(t)}`; const c = document.getElementById("mr-bes-salida"); if (c) c.innerHTML = salida; };
  window.__encuentro = { leer: async () => { await leerEscena(); return enEscena; } };
  try { OBR.scene?.items?.onChange?.((its) => { const n = its.filter((i) => i.metadata?.[META_M]); const cambio = JSON.stringify(n.map((i) => [i.id, i.name, i.visible, i.metadata])) !== JSON.stringify(enEscena.map((i) => [i.id, i.name, i.visible, i.metadata])); enEscena = n; if (cambio) repintar("Encuentro"); }); } catch {}
  document.addEventListener("input", (ev) => {
    if (ev.target.matches?.("[data-mr-bes-q]")) { filtro.q = ev.target.value; const pos = ev.target.selectionStart; repintar("Bestiario"); const q = document.querySelector("[data-mr-bes-q]"); if (q) { q.focus(); q.setSelectionRange(pos, pos); } }
  });
  document.addEventListener("change", (ev) => {
    if (ev.target.matches?.("[data-mr-bes-vd]")) { filtro.vd = ev.target.value; repintar("Bestiario"); }
    if (ev.target.matches?.("[data-mr-bes-tipo]")) { filtro.tipo = ev.target.value; repintar("Bestiario"); }
  });
  const abrir = (id) => { abierto = id; salida = ""; repintar("Bestiario"); document.querySelector(".mr-maestro")?.scrollTo?.(0, 0); };
  document.addEventListener("keydown", (ev) => { const r = ev.target.closest?.("[data-mr-bes-ver]"); if (r && ev.key === "Enter") abrir(r.dataset.mrBesVer); });
  document.addEventListener("click", async (ev) => {
    const t = ev.target;
    const v = t.closest("[data-mr-bes-ver]"); if (v) return abrir(v.dataset.mrBesVer);
    if (t.closest("[data-mr-bes-volver]")) { abierto = null; return repintar("Bestiario"); }
    const r = t.closest("[data-mr-bes-tirar]");
    if (r) { const x = await window.__tirarNotacion(r.dataset.mrBesTirar, r.dataset.l); return pintarSalida(r.dataset.l, x.texto); }
    const g = t.closest("[data-mr-bes-golpe]");
    if (g) { const m = buscar(g.dataset.mrBesGolpe), a = m?.acc.find((x) => x.n === g.dataset.a); if (!a) return;
      const x = await ataqueCompleto(nota("1d20", a.at), a.dano.map(([d]) => d).join("+"), `${m.n} · ${a.n}`); return pintarSalida(`${m.n} · ${a.n}`, x.texto + (a.dano.length > 1 ? ` (${a.dano.map(([d, tp]) => `${d} ${tp}`).join(" + ")})` : a.dano[0]?.[1] ? ` de ${a.dano[0][1]}` : "")); }
    const p = t.closest("[data-mr-bes-poner]");
    if (p) { const m = buscar(p.dataset.mrBesPoner); if (!m) return;
      const cant = Math.max(1, Math.min(12, +document.querySelector("[data-mr-bes-cant]")?.value || 1));
      try { await poner(m, cant, document.querySelector("[data-mr-bes-tirarpg]")?.checked, document.querySelector("[data-mr-bes-oculto]")?.checked); await leerEscena(); pintarSalida("Mapa", `${cant} × ${m.n} colocad${cant > 1 ? "as" : "a"} en el centro de tu vista.`); }
      catch (e) { pintarSalida("Mapa", e.message || String(e)); }
      return; }
    if (t.closest("[data-mr-enc-ini]")) { await leerEscena(); await iniciativaTodos(); await leerEscena(); return repintar("Encuentro"); }
    const dn = t.closest("[data-mr-enc-dano],[data-mr-enc-cura]");
    if (dn) { const id = dn.dataset.mrEncDano || dn.dataset.mrEncCura, n = +document.querySelector(`[data-mr-enc-n="${CSS.escape(id)}"]`)?.value || 0; if (!n) return;
      await cambiarPg(id, dn.dataset.mrEncDano ? -n : n); await leerEscena(); return repintar("Encuentro"); }
    const s = t.closest("[data-mr-enc-sel]"); if (s) { try { await OBR.player.select([s.dataset.mrEncSel]); } catch {} return; }
    const q = t.closest("[data-mr-enc-quitar]");
    if (q) { if (!q.dataset.armado) { q.dataset.armado = 1; q.textContent = "¿Quitar?"; return; } await OBR.scene.items.deleteItems([q.dataset.mrEncQuitar]); await leerEscena(); return repintar("Encuentro"); }
  });
}
export { leerEscena };
