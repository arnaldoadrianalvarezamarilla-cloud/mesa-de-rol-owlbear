// Bestiario y encuentro del máster.
// - Bestiario: criaturas del SRD 5.1 (bestiario-datos.js) más las de los compendios activos.
//   Ficha con tiradas (características, ataque + daño, daño de alientos) y «Poner en el mapa».
// - Encuentro: las fichas de monstruo que hay en la escena, con PG, iniciativa para todos y XP.
// Las fichas llevan metadata propia y la de «Stat Bubbles for D&D» (barra de PG oculta a jugadores)
// y la del «Initiative Tracker» oficial, así que funcionan con esas extensiones si el máster las usa.
import { MONSTRUOS } from "./bestiario-datos.js?v=0.48.1";
import { paquetes } from "./biblioteca.js?v=0.48.1";
import { ataqueCompleto } from "./combate.js?v=0.48.1";
import { aplicarDano, condDe, textoIconos, vidaDe, META_COND, META_PJ, CONDICIONES, defensasDe, salvacionDe, ajustarDano, ponerCondiciones } from "./mapa.js?v=0.48.1";
import { estadoNube } from "./nube-maestro.js?v=0.48.1";
import { estrenado } from "./estrenos.js?v=0.48.1";
import { VARIANTES, variante, partirId } from "./variantes.js?v=0.48.1";

export const META_M = "rodeo.mesaderol.hojas/monstruo";
const BURBUJAS = "com.owlbear-rodeo-bubbles-extension/metadata";
const INICIATIVA = "rodeo.owlbear.initiative-tracker/metadata";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const md = (v) => Math.floor(((+v || 10) - 10) / 2), sg = (n) => (n < 0 ? "−" : "+") + Math.abs(n);
const AB = ["FUE", "DES", "CON", "INT", "SAB", "CAR"], ABK = ["fue", "des", "con", "int", "sab", "car"];
const nota = (base, n) => `${base}${n ? (n > 0 ? "+" : "") + n : ""}`;
const VD_NUM = (v) => (String(v).includes("/") ? +v.split("/")[0] / +v.split("/")[1] : +v || 0);
// Fichas con dibujo propio (img/fichas/[skin/]m/<id>.png, siluetas de Game-icons.net, CC BY 3.0); el resto usa el marco del tipo.
const CON_DIBUJO = new Set(MONSTRUOS.map((m) => m.id));
const imgFicha = (m, sk = "") => `./img/fichas/${sk ? sk + "/" : ""}${CON_DIBUJO.has(m.base || m.id) && !m.paquete ? "m/" + (m.base || m.id) : FICHA[m.tipo] || "otro"}.png`;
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
      vul: m.vul || "", resi: m.resi || "", inm: m.inm || "", salv: m.salv || "",
      acc: (m.acciones || []).map((a) => ({ n: a.n, at: a.ataque, dano: a.dano ? [[a.dano, a.tipo || ""]] : [], x: a.d, cac: 1 })) };
  }));
}
export const todos = () => [...MONSTRUOS, ...deCompendios()];
const buscar = (id) => { const { base, v } = partirId(id), m = todos().find((x) => x.id === base); return m && v ? variante(m, v) : m; };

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
function bloqueVariantes(m) {
  if (!estrenado("monstruos")) return "";
  if (!libre("variantes")) return candado("Variantes débil, élite y jefe");
  const base = m.base || m.id, v = VARIANTES.find(([k]) => k === m.variante);
  return `<div class="mr-bes-var"><div class="mr-mae-sub" role="group" aria-label="Variante">${[["", "Normal"], ...VARIANTES].map(([k, n]) => `<button data-mr-bes-var="${esc(base + (k ? "~" + k : ""))}" aria-pressed="${k === (m.variante || "")}" class="${k === (m.variante || "") ? "on" : ""}">${n}</button>`).join("")}</div>
    ${v ? `<small>${esc(v[3])} Ajuste orientativo de Rolario, no del SRD.</small>` : ""}</div>`;
}
const danoTxt = (a) => a.dano.map(([d, t]) => `${esc(d)}${t ? ` <span>${esc(t)}</span>` : ""}`).join(" + ");
function ficha(m) {
  const fila = (k, v) => (v ? `<p><b>${k}</b> ${esc(v)}</p>` : "");
  const accion = (a) => `<div class="mr-bes-acc"><p><b>${esc(a.n)}.</b> ${a.at != null ? `<i><span>${a.cac === 0 ? "A distancia" : "Cuerpo a cuerpo"}</span> ${sg(a.at)}${a.alc ? `, <span>${esc(a.alc)}</span>` : ""}.</i> ` : ""}${a.dano?.length ? `<span>Impacto:</span> ${danoTxt(a)}. ` : ""}${esc(a.x || "")}</p>
    <div class="mr-bes-bot">${a.at != null ? `<button class="mr-golpe" data-mr-bes-golpe="${esc(m.id)}" data-a="${esc(a.n)}">Atacar</button>` : ""}${a.salv ? `<button data-mr-bes-tirar="${esc(a.salv[0])}" data-l="${esc(m.n + " · " + a.n)}">💥 ${esc(a.salv[0])} ${esc(a.salv[1])}</button>` : ""}</div></div>`;
  const acc = (m.acc || []).filter((a) => !a.reac), reac = (m.acc || []).filter((a) => a.reac);
  return `<div class="mr-bes-ficha"><button data-mr-bes-volver class="mr-bes-volver">← Volver a la lista</button>
    <div class="mr-bes-cab"><img src="${imgFicha(m)}" alt=""><div><h3>${esc(m.n)}</h3><small>${esc(m.tipo)}${m.tam ? " · " + esc(m.tam) : ""} · VD ${esc(m.vd)} (${esc(m.xp)} XP)${m.paquete ? " · 📚 " + esc(m.paquete) : ""}</small></div></div>
    ${bloqueVariantes(m)}
    <div class="mr-bes-st"><span>CA <b>${esc(m.ca)}</b></span><span>PG <b>${esc(m.pg)}</b>${m.dg ? ` <button data-mr-bes-tirar="${esc(m.dg)}" data-l="${esc(m.n)} · PG" title="Tirar los PG">🎲 ${esc(m.dg)}</button>` : ""}</span><span>Vel. <b>${esc(m.vel || "—")}</b></span></div>
    <div class="mr-comp-ab">${m.ab.map((v, i) => `<button data-mr-bes-tirar="${nota("1d20", md(v))}" data-l="${esc(m.n + " · " + AB[i])}"><small>${AB[i]}</small><b>${sg(md(v))}</b><i>${v}</i></button>`).join("")}</div>
    ${fila("Salvaciones", m.salv)}${fila("Habilidades", m.hab)}${fila("Vulnerable a", m.vul)}${fila("Resistente a", m.resi)}${fila("Inmune a", m.inm)}${fila("Inmune a estados", m.inmc)}${fila("Sentidos", m.sen)}${fila("Idiomas", m.idi)}
    ${m.desc ? `<p>${esc(m.desc)}</p>` : ""}${(m.rasgos || []).map(([n, t]) => `<p><b>${esc(n)}.</b> ${esc(t)}</p>`).join("")}
    ${acc.length ? `<h4>Acciones</h4>${acc.map(accion).join("")}` : ""}${reac.length ? `<h4>Reacciones</h4>${reac.map(accion).join("")}` : ""}
    <div class="mr-bes-mapa"><label>Cantidad <input type="number" min="1" max="12" value="1" data-mr-bes-cant></label>
      <label><input type="checkbox" data-mr-bes-tirarpg> PG al azar</label><label><input type="checkbox" data-mr-bes-oculto> Oculta a los jugadores</label>
      <button class="mr-prim" data-mr-bes-poner="${esc(m.id)}">Poner en el mapa</button><button data-mr-plan-add="${esc(m.id)}" title="Sumar al plan del encuentro sin ponerlo en el mapa">Al plan</button></div>
    <div id="mr-bes-salida" class="mr-ultimo" aria-live="polite">${salida}</div></div>`;
}
export const pantallaBestiario = () => (abierto && buscar(abierto) ? fichaEnMapa() + ficha(buscar(abierto)) : lista());

// ---------- Fichas en el mapa ----------
async function sdk() { const m = await import("https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm"); if (!m.buildImage) throw new Error("Poner fichas solo funciona dentro de Owlbear."); return m; }
function tirarLocal(n) { // dados del máster en secreto (PG al azar, iniciativa de monstruos)
  let t = 0; for (const x of n.replace(/\s+/g, "").match(/[+-]?[^+-]+/g) || []) { const d = /^([+-]?)(\d*)d(\d+)$/i.exec(x); if (d) { let s = 0; for (let i = 0; i < (+d[2] || 1); i++) s += 1 + Math.floor(Math.random() * +d[3]); t += d[1] === "-" ? -s : s; } else t += +x || 0; }
  return t;
}
// Ficha de monstruo para el mapa (con el marco del estilo de fichas elegido por el máster).
function fichaItem(s, m, nombre, pg, pos, oculto, dpi) {
  // Criaturas de compendios: sus defensas viajan en la ficha (las del SRD se buscan por id).
  // Las variantes tampoco están en la lista del SRD, así que llevan las suyas.
  const def = m.paquete || m.variante ? { vul: m.vul || "", resi: m.resi || "", inm: m.inm || "", salv: m.salv || "", ab: m.ab } : undefined;
  const meta = { [META_M]: { id: m.id, n: m.n, pg, pgMax: pg, ca: m.ca, des: md(m.ab[1]), xp: m.xp || 0, ...(def ? { def } : {}) },
    [BURBUJAS]: { health: pg, "max health": pg, "temporary health": 0, "armor class": m.ca, hide: true } };
  if (!s) return { id: Math.random().toString(36).slice(2), name: nombre, layer: "CHARACTER", position: pos, visible: !oculto, metadata: meta }; // modo demo
  const sk = window.__skinFichas?.() || "", url = new URL(imgFicha(m, sk), location.href).href;
  return s.buildImage({ width: 256, height: 256, url, mime: "image/png" }, { dpi: 256 / (m.celdas || 1), offset: { x: 128, y: 128 } })
    .name(nombre).plainText(nombre).layer("CHARACTER").position(pos).visible(!oculto).metadata(meta).build();
}
async function poner(m, cant, azar, oculto) {
  if (OBR.scene?.isReady && !(await OBR.scene.isReady())) return avisar("Abre una escena para poner fichas.");
  const s = OBR.isAvailable === false ? null : await sdk(), dpi = await OBR.scene.grid.getDpi();
  const w = await OBR.viewport.getWidth(), h = await OBR.viewport.getHeight(), c = await OBR.viewport.inverseTransformPoint({ x: w / 2, y: h / 2 });
  const existentes = (await OBR.scene.items.getItems()).filter((i) => i.metadata?.[META_M]?.id === m.id).length;
  const paso = dpi * Math.max(1, m.celdas || 1), items = [];
  for (let k = 0; k < cant; k++) {
    const pg = Math.max(1, azar && (m.dg || m.dgBase) ? Math.round(tirarLocal(m.dg || m.dgBase) * (m.pgPor || 1)) : m.pg), nombre = cant + existentes > 1 ? `${m.n} ${existentes + k + 1}` : m.n;
    const pos = { x: Math.round(c.x / dpi) * dpi + (k % 4) * paso, y: Math.round(c.y / dpi) * dpi + Math.floor(k / 4) * paso };
    items.push(fichaItem(s, m, nombre, pg, pos, oculto, dpi));
  }
  await OBR.scene.items.addItems(items);
  avisar(`${cant} × ${m.n} en el mapa${oculto ? " (ocultas: muéstralas desde el menú de la ficha)" : ""}.`);
}

// ---------- Encuentro ----------
// Presupuesto de XP por personaje (aproximado) para el calculador de dificultad: [baja, moderada, alta].
const PRESUPUESTO = [null, [50, 75, 100], [100, 150, 200], [150, 225, 400], [250, 375, 500], [500, 750, 1100], [600, 1000, 1400], [750, 1300, 1700], [1000, 1700, 2100], [1300, 2000, 2600], [1600, 2300, 3100],
  [1900, 2900, 4100], [2200, 3700, 4700], [2600, 4200, 5400], [2900, 4900, 6200], [3300, 5400, 7800], [3800, 6100, 9800], [4500, 7200, 11700], [5000, 8700, 14200], [5500, 10700, 17200], [6400, 13200, 22000]];
const CAMP = "mr-campanas";
let escena = [], grupoSel = new Set(), grupoModo = "cac", grupoObj = "", grupoRes = "", activoPrevio = null, fichaMapa = null;
const libre = (k) => (window.__maestroLibre ? window.__maestroLibre(k) : true);
const candado = (que) => `<p class="mr-mae-candado">${que}: función para quienes apoyan el proyecto (Héroe o Leyenda).</p>`;
const leerCamp = () => { try { const c = JSON.parse(localStorage.getItem(CAMP) || "null"); return c && Array.isArray(c.lista) ? c : { activa: "", lista: [] }; } catch { return { activa: "", lista: [] }; } };
const guardarCamp = (c) => { try { localStorage.setItem(CAMP, JSON.stringify(c)); dispatchEvent(new Event("mr-prep-cambio")); } catch {} };

async function leerEscena() {
  try {
    if (OBR.scene?.isReady && !(await OBR.scene.isReady())) { enEscena = []; escena = []; return; }
    escena = await OBR.scene.items.getItems(); enEscena = escena.filter((i) => i.metadata?.[META_M]);
  } catch { enEscena = []; escena = []; }
}
// Orden de turnos (Initiative Tracker): de mayor a menor, con quién está activo.
function orden() {
  return escena.filter((i) => i.metadata?.[INICIATIVA]).map((i) => ({ i, n: +i.metadata[INICIATIVA].count || 0, act: !!i.metadata[INICIATIVA].active }))
    .sort((a, b) => b.n - a.n || a.i.name.localeCompare(b.i.name));
}
export function turnoHtml() {
  const o = orden(); if (!o.length) return "";
  const k = o.findIndex((x) => x.act), act = o[k], sig = k >= 0 ? o[(k + 1) % o.length] : null;
  const vida = (it) => { const v = vidaDe(it); return v ? ` <small>${v.pg}/${v.pgMax} PG</small>` : ""; };
  return `<div class="mr-turno">${act ? `<span>▶ Turno de <b>${esc(act.i.name)}</b>${vida(act.i)}</span>${sig && sig !== act ? `<span>Después: <b>${esc(sig.i.name)}</b></span>` : ""}` : `<span>Orden listo (${o.length}). Marca el turno activo en el Initiative Tracker.</span>`}
    <details><summary>Orden</summary><ol>${o.map((x) => `<li class="${x.act ? "on" : ""}">${esc(x.n)} · ${esc(x.i.name)}</li>`).join("")}</ol></details></div>`;
}
// Niveles del grupo (0.38): escritos a mano por el máster > hojas compartidas > fichas unidas a una hoja.
const NIV_MANUAL = "mr-enc-niveles";
const nivelesManual = () => { try { return (localStorage.getItem(NIV_MANUAL) || "").match(/\d+/g)?.map(Number).filter((n) => n >= 1 && n <= 20) || []; } catch { return []; } };
function nivelGrupo() {
  const man = nivelesManual(); if (man.length) return { nv: man, de: "escritos a mano" };
  const hojas = (window.__grupoMaestro?.() || []).map((r) => (String(r.clases || "").match(/\d+/g) || ["1"]).reduce((a, b) => a + +b, 0));
  if (hojas.length) return { nv: hojas, de: "hojas compartidas" };
  const fichas = escena.filter((i) => i.metadata?.[META_PJ]).map((i) => +i.metadata[META_PJ].nv || 1);
  return { nv: fichas, de: fichas.length ? "fichas del mapa" : "" };
}
// Presupuesto de XP por personaje del SRD 5.2.1 (baja, moderada, alta).
export function dificultadDe(xp, nv) {
  const b = nv.reduce((q, n) => { const p = PRESUPUESTO[Math.max(1, Math.min(20, n))]; return [q[0] + p[0], q[1] + p[1], q[2] + p[2]]; }, [0, 0, 0]);
  const txt = xp < b[0] / 2 ? "Trivial" : xp <= b[0] ? "Baja" : xp <= b[1] ? "Moderada" : xp <= b[2] ? "Alta" : "Mortal";
  return { txt, b };
}
function dificultad(xp) {
  const { nv, de } = nivelGrupo(), man = nivelesManual().join(", ");
  const campo = `<label class="mr-enc-nv">Niveles del grupo <input data-mr-enc-niveles value="${esc(man)}" placeholder="${nv.length && !man ? esc(nv.join(", ")) : "3, 3, 2, 4"}" size="12" aria-label="Niveles de los personajes, separados por comas"></label>`;
  if (!nv.length) return `${campo}<small>Escribe los niveles de los personajes (o pide que compartan sus hojas) para calcular la dificultad.</small>`;
  const { txt, b } = dificultadDe(xp, nv), tope = Math.max(b[2] * 1.25, xp, 1), pc = (x) => Math.min(100, (x / tope) * 100).toFixed(1);
  const aviso = { Trivial: "apenas un trámite", Baja: "pocos riesgos", Moderada: "gasta recursos, algún susto", Alta: "puede caer alguien", Mortal: "pasa el presupuesto alto: puede morir el grupo" }[txt];
  return `<div class="mr-dif-caja"><span class="mr-dif mr-dif-${txt.toLowerCase()}">Dificultad: <b>${txt}</b> <small>· ${aviso}</small></span>
    <div class="mr-dif-barra" role="img" aria-label="${xp} XP; baja ${b[0]}, moderada ${b[1]}, alta ${b[2]}"><i style="width:${pc(xp)}%"></i><b style="left:${pc(b[0])}%" title="Baja ${b[0]}"></b><b style="left:${pc(b[1])}%" title="Moderada ${b[1]}"></b><b style="left:${pc(b[2])}%" title="Alta ${b[2]}"></b></div>
    <small>${xp} XP contra ${nv.length} PJ (nivel ${nv.join(", ")}, ${de}). Presupuesto: baja ${b[0]} · moderada ${b[1]} · alta ${b[2]} (SRD 5.2.1).</small> ${campo}</div>`;
}
// Plan del encuentro: monstruos elegidos sin ponerlos aún en el mapa (para medir la dificultad antes).
const PLAN = "mr-enc-plan";
const leerPlan = () => { try { const p = JSON.parse(localStorage.getItem(PLAN) || "[]"); return Array.isArray(p) ? p : []; } catch { return []; } };
const guardarPlan = (p) => { try { localStorage.setItem(PLAN, JSON.stringify(p)); } catch {} };
function bloquePlan() {
  const p = leerPlan().map((x) => ({ ...x, m: buscar(x.id) })).filter((x) => x.m);
  const xp = p.reduce((q, x) => q + (x.m.xp || 0) * x.c, 0), { nv } = nivelGrupo();
  return `<div class="mr-enc-bloque"><h4>Planear el encuentro</h4>
    ${p.length ? `<ul class="mr-camp-l">${p.map((x) => `<li><span><b>${x.c} × ${esc(x.m.n)}</b><small>VD ${esc(x.m.vd)} · ${(x.m.xp || 0) * x.c} XP</small></span><span><button data-mr-plan-mas="${esc(x.id)}" aria-label="Uno más">+</button><button data-mr-plan-menos="${esc(x.id)}" aria-label="Uno menos">−</button></span></li>`).join("")}</ul>
      <p>${nv.length ? (() => { const d = dificultadDe(xp, nv); return `<span class="mr-dif mr-dif-${d.txt.toLowerCase()}">Con el plan: <b>${d.txt}</b></span> <small>${xp} XP</small>`; })() : `<small>${xp} XP. Escribe los niveles del grupo arriba para ver la dificultad.</small>`}</p>
      <div class="mr-fila"><button class="mr-prim" data-mr-plan-poner>Poner todo en el mapa</button><button data-mr-plan-vaciar>Vaciar plan</button></div>`
    : `<small>En el Bestiario, «🧮 Al plan» suma criaturas aquí para ver la dificultad antes de ponerlas en el mapa.</small>`}</div>`;
}
function bloqueGrupo() {
  if (!libre("grupo")) return candado(estrenado("monstruos") ? "Ataque y salvación en grupo" : "Ataque en grupo");
  const objs = escena.filter((i) => !i.metadata?.[META_M] && vidaDe(i));
  return `<div class="mr-enc-bloque"><h4>Ataque en grupo ★</h4>
    <div class="mr-fila"><select data-mr-grupo-obj aria-label="Objetivo"><option value="">Objetivo…</option>${objs.map((i) => `<option value="${esc(i.id)}" ${grupoObj === i.id ? "selected" : ""}>${esc(i.name)} (CA ${esc(vidaDe(i).ca ?? "?")})</option>`).join("")}</select>
    <select data-mr-grupo-modo aria-label="Tipo de ataque"><option value="cac">Cuerpo a cuerpo</option><option value="dist" ${grupoModo === "dist" ? "selected" : ""}>A distancia</option></select>
    <button class="mr-prim" data-mr-grupo-atacar ${grupoSel.size && grupoObj ? "" : "disabled"}>Atacar con ${grupoSel.size}</button></div>
    ${objs.length ? "" : `<small>Para elegir objetivo, la ficha del jugador debe tener PG (unida a su hoja o con Stat Bubbles).</small>`}
    ${grupoRes ? `<div class="mr-ultimo">${grupoRes}</div>` : ""}</div>${estrenado("monstruos") ? bloqueSalvacion() : ""}`;
}
// Salvación en grupo (0.45): los monstruos marcados tiran juntos; daño con sus defensas y condición a quien falle.
const ABN = ["Fuerza", "Destreza", "Constitución", "Inteligencia", "Sabiduría", "Carisma"];
const TIPOS_DANO = ["ácido", "contundente", "cortante", "frío", "fuego", "fuerza", "necrótico", "perforante", "psíquico", "radiante", "relámpago", "trueno", "veneno"];
const salvG = { k: "des", cd: 13, dano: "", tipo: "", mitad: true, cond: "" };
let salvRes = "";
function bloqueSalvacion() {
  const op = (xs, v) => xs.map(([k, n]) => `<option value="${esc(k)}" ${k === v ? "selected" : ""}>${esc(n)}</option>`).join("");
  return `<form class="mr-enc-bloque" data-mr-salvg><h4>Salvación en grupo ★</h4>
    <div class="mr-fila"><select name="k" aria-label="Característica">${op(ABK.map((k, i) => [k, ABN[i]]), salvG.k)}</select>
      <label>CD <input name="cd" type="number" min="1" max="40" value="${esc(salvG.cd)}" style="width:56px"></label>
      <label>Daño <input name="dano" value="${esc(salvG.dano)}" placeholder="8d6" maxlength="20" autocomplete="off" style="width:72px"></label>
      <select name="tipo" aria-label="Tipo de daño"><option value="">Tipo de daño…</option>${op(TIPOS_DANO.map((x) => [x, x]), salvG.tipo)}</select></div>
    <div class="mr-fila"><label><input type="checkbox" name="mitad" ${salvG.mitad ? "checked" : ""}> Mitad si la supera</label>
      <select name="cond" aria-label="Condición si falla"><option value="">Sin condición si falla</option>${op(CONDICIONES.map(([k, n]) => [k, n]), salvG.cond)}</select>
      <button class="mr-prim" ${grupoSel.size ? "" : "disabled"}>Tirar por ${grupoSel.size}</button></div>
    <small>Marca en la lista de arriba a los monstruos afectados. Se tiene en cuenta si resisten o son inmunes a ese daño.</small>
    ${salvRes ? `<div class="mr-ultimo" aria-live="polite">${salvRes}</div>` : ""}</form>`;
}
async function salvacionEnGrupo() {
  const s = salvG, dano = s.dano.replace(/\s+/g, "");
  if (dano && !/^(\d*d\d+|\d+)([+-](\d*d\d+|\d+))*$/i.test(dano)) { salvRes = "Escribe el daño como 8d6, 2d8+3 o un número."; return; }
  const total = dano ? Math.max(0, tirarLocal(dano)) : 0, lineas = [], fallan = []; let caen = 0;
  for (const id of grupoSel) {
    const it = enEscena.find((i) => i.id === id); if (!it || it.metadata[META_M].pg <= 0) continue;
    const def = defensasDe(it), bon = salvacionDe(def, s.k) ?? 0, d20 = tirarLocal("1d20"), tot = d20 + bon, supera = tot >= s.cd;
    const aj = ajustarDano(def, s.tipo, supera ? (s.mitad ? Math.floor(total / 2) : 0) : total);
    const r = aj.n > 0 ? await aplicarDano(OBR, id, aj.n) : null, cae = r?.pg === 0;
    if (cae) caen++; if (!supera && !cae) fallan.push(id);
    lineas.push(`<span>${esc(it.name)}</span>: <span>${tot} → ${supera ? "supera" : "<b>falla</b>"}</span>${total ? `, <span>${aj.n} de daño</span>${aj.nota ? ` <span>(${esc(aj.nota)})</span>` : ""}` : ""}${cae ? " · cae a 0 PG" : r ? ` · ${r.pg}/${r.pgMax} PG` : ""}`);
  }
  const cond = CONDICIONES.find(([k]) => k === s.cond);
  // Los iconos sobre la ficha pueden fallar sin que falle la condición: solo se avisa si no quedó guardada.
  let sinCond = false;
  if (cond && fallan.length) try { await ponerCondiciones(OBR, fallan, (c) => ({ ...c, l: [...new Set([...(c.l || []), cond[0]])] })); }
    catch (e) { console.warn("Condición en grupo", e); sinCond = !(await OBR.scene.items.getItems(fallan)).every((i) => condDe(i).l?.includes(cond[0])); }
  salvRes = `<b>Salvación de ${ABN[ABK.indexOf(s.k)]} CD ${s.cd}</b>${total ? ` · <span>${total} de daño</span>` : ""}${cond ? ` · <span>quien falla queda:</span> <span>${esc(cond[1])}</span>${sinCond ? " (no pude marcarlo: ponlo a mano)" : ""}` : ""}.<br>${lineas.join("<br>")}`;
  avisar(`Salvación en grupo: ${lineas.length} tiradas${caen ? `, ${caen} a 0 PG` : ""}.`);
}
function bloqueCampanas() {
  if (!libre("campanas")) return candado("Campañas y encuentros guardados");
  const c = leerCamp(), a = c.lista.find((x) => x.id === c.activa);
  return `<div class="mr-enc-bloque"><h4>Campañas ★</h4>
    <div class="mr-fila"><select data-mr-camp-sel aria-label="Campaña"><option value="">Elige una campaña…</option>${c.lista.map((x) => `<option value="${esc(x.id)}" ${x.id === c.activa ? "selected" : ""}>${esc(x.n)} (${x.enc.length})</option>`).join("")}</select>
      <input data-mr-camp-nueva placeholder="Nueva campaña" style="width:130px"><button data-mr-camp-crear>Crear</button></div>
    ${a ? `<div class="mr-fila"><input data-mr-camp-enc placeholder="Nombre del encuentro (La cripta…)" style="flex:1"><button data-mr-camp-guardar ${enEscena.length ? "" : "disabled"}>Guardar el del mapa</button></div>
      ${a.enc.length ? `<ul class="mr-camp-l">${a.enc.map((e, k) => `<li><span><b>${esc(e.n)}</b><small>${e.m.length} monstruos · ${e.m.reduce((q, x) => q + (+x.xp || 0), 0)} XP · ${esc(e.f)}</small></span><span><button data-mr-camp-poner="${k}">Poner</button><button data-mr-camp-borrar="${k}" title="Borrar">✕</button></span></li>`).join("")}</ul>` : `<small>Esta campaña aún no tiene encuentros guardados.</small>`}` : `<small>Crea una campaña para guardar sus encuentros y ponerlos con un toque en cada sesión.</small>`}
    <small data-mr-prep-estado>${esc(estadoNube())}</small></div>`;
}
export function pantallaEncuentro() {
  const xp = enEscena.reduce((s, i) => s + (+i.metadata[META_M].xp || 0), 0), vivos = enEscena.filter((i) => i.metadata[META_M].pg > 0).length;
  const grupo = libre("grupo");
  const tabla = !enEscena.length ? `<p class="mr-vacio">No hay monstruos en el mapa. Ponlos desde la pestaña Bestiario con «📍 Poner en el mapa» o carga un encuentro guardado.</p>` : `<div class="mr-fila"><button class="mr-prim" data-mr-enc-ini>Iniciativa para todos</button><small>${enEscena.length} en el mapa · ${vivos} en pie · ${xp} XP</small></div>
    <div class="mr-enc-dif">${dificultad(xp)}</div>
    <div class="mr-mae-tabla-w"><table class="mr-tabla mr-enc"><thead><tr>${grupo ? `<th title="Elegir para el ataque en grupo"><input type="checkbox" data-mr-grupo-todos ${grupoSel.size && grupoSel.size === enEscena.length ? "checked" : ""} aria-label="Todos"></th>` : ""}<th>Monstruo</th><th>CA</th><th>PG</th><th>Inic.</th><th></th></tr></thead><tbody>
    ${enEscena.map((i) => { const d = i.metadata[META_M], ini = i.metadata[INICIATIVA]?.count ?? "—", caido = d.pg <= 0, act = i.metadata[INICIATIVA]?.active;
      return `<tr class="${caido ? "mr-enc-caido" : d.pg <= d.pgMax / 4 ? "mr-mae-bajo" : ""}${act ? " mr-enc-act" : ""}">${grupo ? `<td><input type="checkbox" data-mr-grupo="${esc(i.id)}" ${grupoSel.has(i.id) ? "checked" : ""} ${caido ? "disabled" : ""} aria-label="Elegir"></td>` : ""}<td><b>${act ? "▶ " : ""}${caido ? "💀 " : ""}${esc(i.name)}</b>${textoIconos(condDe(i)) ? `<small>${esc(textoIconos(condDe(i)))}</small>` : ""}${i.visible === false ? "<small>oculto</small>" : ""}</td><td>${esc(d.ca)}</td>
        <td class="mr-enc-pg"><b>${esc(d.pg)}</b>/${esc(d.pgMax)}<span><input type="number" min="0" data-mr-enc-n="${esc(i.id)}" placeholder="0" aria-label="Cantidad"><button data-mr-enc-dano="${esc(i.id)}" title="Daño">−</button><button data-mr-enc-cura="${esc(i.id)}" title="Curar">+</button></span></td>
        <td>${esc(ini)}</td><td><button data-mr-enc-sel="${esc(i.id)}" title="Seleccionar en el mapa">🎯</button><button data-mr-enc-quitar="${esc(i.id)}" title="Quitar del mapa">✕</button></td></tr>`; }).join("")}
    </tbody></table></div>`;
  const extras = `<div class="mr-fila mr-enc-op">${libre("turnoFicha") ? `<label><input type="checkbox" data-mr-turno-ficha ${localStorage.getItem("mr-turno-ficha") === "1" ? "checked" : ""}> Abrir la ficha del monstruo en su turno ★</label>` : `<small>Abrir la ficha sola en su turno: Héroe o Leyenda.</small>`}
    ${enEscena.length ? `<button data-mr-enc-botin title="Botín según los monstruos del mapa">Botín del combate ★</button>` : ""}</div>`;
  return (enEscena.length ? "" : `<div class="mr-enc-dif">${dificultad(0)}</div>`) + tabla + bloquePlan() + (enEscena.length ? bloqueGrupo() : "") + extras + bloqueCampanas()
    + `<p class="mr-nota">Los PG viven en la ficha del mapa: si usas «Stat Bubbles for D&D», su barra se mueve sola (oculta a los jugadores). La iniciativa va al orden de turnos de Owlbear.</p>`;
}
export const fichaEnMapa = () => { const it = fichaMapa && enEscena.find((i) => i.id === fichaMapa); if (!it) return ""; const d = it.metadata[META_M]; return `<p class="mr-turno-ficha">▶ En su turno: <b>${esc(it.name)}</b> · PG ${d.pg}/${d.pgMax} · CA ${d.ca}</p>`; };
async function cambiarPg(id, n) { await aplicarDano(OBR, id, -n); } // mapa.js: mismo cálculo que el menú «Condiciones y PG»
async function iniciativaTodos() {
  const ids = enEscena.map((i) => i.id), txt = [];
  await OBR.scene.items.updateItems(ids, (its) => { for (const it of its) { const v = tirarLocal("1d20") + (+it.metadata[META_M].des || 0); txt.push(`${it.name} ${v}`); it.metadata[INICIATIVA] = { count: String(v), active: !!it.metadata[INICIATIVA]?.active }; } });
  avisar(`Iniciativa: ${txt.join(", ")}.`);
}
// Tirada secreta del máster con los valores de cada dado (para saber si el d20 fue 1 o 20).
function tirarSecreto(n) {
  const valores = []; let total = 0;
  for (const x of n.replace(/\s+/g, "").match(/[+-]?[^+-]+/g) || []) { const d = /^([+-]?)(\d*)d(\d+)$/i.exec(x); if (d) { let s = 0; for (let i = 0; i < (+d[2] || 1); i++) { const v = 1 + Math.floor(Math.random() * +d[3]); valores.push(v); s += v; } total += d[1] === "-" ? -s : s; } else total += +x || 0; }
  return { total, valores, texto: String(total) };
}
async function atacarEnGrupo() {
  const obj = escena.find((i) => i.id === grupoObj), ca = obj ? vidaDe(obj)?.ca : null; if (!obj) return;
  let dano = 0; const lineas = [];
  for (const id of grupoSel) {
    const it = enEscena.find((i) => i.id === id); if (!it || it.metadata[META_M].pg <= 0) continue;
    const m = buscar(it.metadata[META_M].id); const as = (m?.acc || []).filter((a) => a.at != null);
    const a = as.find((x) => (grupoModo === "dist" ? x.cac === 0 : x.cac !== 0)) || as[0]; if (!a) { lineas.push(`${esc(it.name)}: sin ataque.`); continue; }
    const x = await ataqueCompleto(nota("1d20", a.at), a.dano.map(([d]) => d).join("+"), `${it.name} · ${a.n}`, { tirar: async (n) => tirarSecreto(n), sinObjetivo: true });
    const nat1 = /1 natural/.test(x.texto), pega = !nat1 && (x.critico || ca == null || x.ataque >= ca);
    if (pega) dano += x.dano || 0;
    lineas.push(`${esc(it.name)} (${esc(a.n)}): ${x.ataque}${nat1 ? " · 1 natural" : ""}${x.critico ? " · ¡crítico!" : ""} → ${pega ? `<b>impacta, ${x.dano || 0}</b>` : "falla"}`);
  }
  if (dano && ca != null) await aplicarDano(OBR, obj.id, dano);
  grupoRes = `<b>Contra ${esc(obj.name)} (CA ${esc(ca ?? "?")})</b>: ${dano} de daño en total${ca == null ? " (sin CA conocida: no se resta solo)" : ""}.<br>${lineas.join("<br>")}`;
  avisar(`Ataque en grupo contra ${obj.name}: ${dano} de daño.`);
}
async function guardarEncuentro(nombre) {
  const c = leerCamp(), a = c.lista.find((x) => x.id === c.activa); if (!a || !enEscena.length) return;
  const dpi = (await OBR.scene.grid.getDpi?.()) || 150, o = enEscena[0].position || { x: 0, y: 0 };
  a.enc.push({ n: nombre || `Encuentro ${a.enc.length + 1}`, f: new Date().toLocaleDateString("es"), m: enEscena.map((i) => { const d = i.metadata[META_M]; return { id: d.id, nombre: i.name, pgMax: d.pgMax, xp: d.xp, oculto: i.visible === false, dx: ((i.position?.x || 0) - o.x) / dpi, dy: ((i.position?.y || 0) - o.y) / dpi }; }) });
  guardarCamp(c);
}
async function ponerEncuentro(e) {
  if (OBR.scene?.isReady && !(await OBR.scene.isReady())) return avisar("Abre una escena para poner el encuentro.");
  const s = OBR.isAvailable === false ? null : await sdk(), dpi = await OBR.scene.grid.getDpi();
  const w = await OBR.viewport.getWidth(), h = await OBR.viewport.getHeight(), c = await OBR.viewport.inverseTransformPoint({ x: w / 2, y: h / 2 });
  const items = [];
  for (const x of e.m) {
    const m = buscar(x.id); if (!m) continue;
    const pos = { x: Math.round(c.x / dpi) * dpi + x.dx * dpi, y: Math.round(c.y / dpi) * dpi + x.dy * dpi };
    items.push(fichaItem(s, m, x.nombre, x.pgMax || m.pg, pos, x.oculto, dpi));
  }
  await OBR.scene.items.addItems(items);
  avisar(`Encuentro «${e.n}» en el mapa.`);
}
// Turno activo: si es un monstruo y el máster lo pidió, abre su ficha.
function revisarTurno(abrirFicha) {
  const act = orden().find((x) => x.act)?.i || null, id = act?.id || null;
  if (id === activoPrevio) return; activoPrevio = id;
  if (!act?.metadata?.[META_M] || localStorage.getItem("mr-turno-ficha") !== "1" || !libre("turnoFicha")) return;
  fichaMapa = act.id; abierto = act.metadata[META_M].id; salida = ""; abrirFicha?.();
}

export function iniciarBestiario(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar; const repintar = o.repintar || (() => {});
  const pintarSalida = (l, t) => { salida = `<b>${esc(l)}</b>: ${esc(t)}`; const c = document.getElementById("mr-bes-salida"); if (c) c.innerHTML = salida; };
  addEventListener("mr-prep-llego", () => repintar("Encuentro"));
  window.__encuentro = { leer: async () => { await leerEscena(); return enEscena; } };
  try { OBR.scene?.items?.onChange?.((its) => {
    const firma = (xs) => JSON.stringify(xs.filter((i) => i.metadata?.[META_M] || i.metadata?.[INICIATIVA]).map((i) => [i.id, i.name, i.visible, i.metadata?.[META_M], i.metadata?.[INICIATIVA], i.metadata?.[META_COND]]));
    const cambio = firma(its) !== firma(escena); escena = its; enEscena = its.filter((i) => i.metadata?.[META_M]);
    revisarTurno(o.abrirFicha); if (cambio) repintar();
  }); } catch {}
  document.addEventListener("input", (ev) => {
    if (ev.target.matches?.("[data-mr-bes-q]")) { filtro.q = ev.target.value; const pos = ev.target.selectionStart; repintar("Bestiario"); const q = document.querySelector("[data-mr-bes-q]"); if (q) { q.focus(); q.setSelectionRange(pos, pos); } }
  });
  document.addEventListener("change", (ev) => {
    const el = ev.target;
    if (el.matches?.("[data-mr-enc-niveles]")) { try { localStorage.setItem(NIV_MANUAL, el.value); } catch {} setTimeout(() => repintar("Encuentro"), 0); }
    if (el.matches?.("[data-mr-bes-vd]")) { filtro.vd = el.value; repintar("Bestiario"); }
    if (el.matches?.("[data-mr-bes-tipo]")) { filtro.tipo = el.value; repintar("Bestiario"); }
    if (el.matches?.("[data-mr-grupo]")) { el.checked ? grupoSel.add(el.dataset.mrGrupo) : grupoSel.delete(el.dataset.mrGrupo); repintar("Encuentro"); }
    if (el.matches?.("[data-mr-grupo-todos]")) { grupoSel = new Set(el.checked ? enEscena.filter((i) => i.metadata[META_M].pg > 0).map((i) => i.id) : []); repintar("Encuentro"); }
    if (el.matches?.("[data-mr-grupo-obj]")) { grupoObj = el.value; repintar("Encuentro"); }
    if (el.matches?.("[data-mr-grupo-modo]")) grupoModo = el.value;
    if (el.matches?.("[data-mr-turno-ficha]")) { try { localStorage.setItem("mr-turno-ficha", el.checked ? "1" : "0"); } catch {} }
    if (el.matches?.("[data-mr-camp-sel]")) { const c = leerCamp(); c.activa = el.value; guardarCamp(c); repintar("Encuentro"); }
  });
  // Lo escrito en la salvación en grupo se conserva al redibujar.
  const leerSalv = (f) => { const d = new FormData(f); Object.assign(salvG, { k: d.get("k"), cd: Math.max(1, Math.min(40, +d.get("cd") || 10)), dano: String(d.get("dano") || "").trim(), tipo: d.get("tipo"), mitad: d.has("mitad"), cond: d.get("cond") }); };
  document.addEventListener("input", (ev) => { const f = ev.target.closest?.("[data-mr-salvg]"); if (f) leerSalv(f); });
  document.addEventListener("submit", async (ev) => {
    if (!ev.target.matches?.("[data-mr-salvg]")) return; ev.preventDefault();
    if (!libre("grupo") || !grupoSel.size) return;
    leerSalv(ev.target); ev.target.querySelector("button").disabled = true;
    try { await leerEscena(); await salvacionEnGrupo(); } catch (e) { salvRes = esc(e.message || String(e)); }
    await leerEscena(); repintar("Encuentro");
  });
  const abrir = (id) => { abierto = id; fichaMapa = null; salida = ""; repintar("Bestiario"); document.querySelector(".mr-maestro")?.scrollTo?.(0, 0); };
  document.addEventListener("keydown", (ev) => { const r = ev.target.closest?.("[data-mr-bes-ver]"); if (r && ev.key === "Enter") abrir(r.dataset.mrBesVer); });
  document.addEventListener("click", async (ev) => {
    const t = ev.target;
    const v = t.closest("[data-mr-bes-ver]"); if (v) return abrir(v.dataset.mrBesVer);
    const va = t.closest("[data-mr-bes-var]"); if (va) { if (!libre("variantes") || !estrenado("monstruos")) return; abierto = va.dataset.mrBesVar; fichaMapa = null; salida = ""; repintar("Bestiario"); document.querySelector(`[data-mr-bes-var="${CSS.escape(abierto)}"]`)?.focus(); return; }
    if (t.closest("[data-mr-bes-volver]")) { abierto = null; fichaMapa = null; return repintar("Bestiario"); }
    const r = t.closest("[data-mr-bes-tirar]");
    if (r) { const x = await window.__tirarNotacion(r.dataset.mrBesTirar, r.dataset.l); return pintarSalida(r.dataset.l, x.texto); }
    const g = t.closest("[data-mr-bes-golpe]");
    if (g) { const m = buscar(g.dataset.mrBesGolpe), a = m?.acc.find((x) => x.n === g.dataset.a); if (!a) return;
      const x = await ataqueCompleto(nota("1d20", a.at), a.dano.map(([d]) => d).join("+"), `${m.n} · ${a.n}`, { tipo: a.dano[0]?.[1] || "", tactica: false }); return pintarSalida(`${m.n} · ${a.n}`, x.texto + (a.dano.length > 1 ? ` (${a.dano.map(([d, tp]) => `${d} ${tp}`).join(" + ")})` : a.dano[0]?.[1] ? ` de ${a.dano[0][1]}` : "")); }
    const p = t.closest("[data-mr-bes-poner]");
    if (p) { const m = buscar(p.dataset.mrBesPoner); if (!m) return;
      const cant = Math.max(1, Math.min(12, +document.querySelector("[data-mr-bes-cant]")?.value || 1));
      try { await poner(m, cant, document.querySelector("[data-mr-bes-tirarpg]")?.checked, document.querySelector("[data-mr-bes-oculto]")?.checked); await leerEscena(); pintarSalida("Mapa", `${cant} × ${m.n} colocad${cant > 1 ? "as" : "a"} en el centro de tu vista.`); }
      catch (e) { pintarSalida("Mapa", e.message || String(e)); }
      return; }
    const pa = t.closest("[data-mr-plan-add],[data-mr-plan-mas],[data-mr-plan-menos]");
    if (pa) { const id = pa.dataset.mrPlanAdd || pa.dataset.mrPlanMas || pa.dataset.mrPlanMenos, p = leerPlan(), x = p.find((y) => y.id === id);
      const d = pa.dataset.mrPlanMenos ? -1 : 1; if (x) x.c = Math.max(0, x.c + d); else if (d > 0) p.push({ id, c: 1 });
      guardarPlan(p.filter((y) => y.c > 0));
      if (pa.dataset.mrPlanAdd) { const m = buscar(id); pintarSalida("Plan", `${m?.n || "Criatura"} sumada al plan (pestaña Encuentro).`); return; }
      return repintar("Encuentro"); }
    if (t.closest("[data-mr-plan-vaciar]")) { guardarPlan([]); return repintar("Encuentro"); }
    if (t.closest("[data-mr-plan-poner]")) { const p = leerPlan(); try { for (const x of p) { const m = buscar(x.id); if (m) await poner(m, x.c, false, false); } guardarPlan([]); } catch (e) { avisar(e.message || String(e)); } await leerEscena(); return repintar("Encuentro"); }
    if (t.closest("[data-mr-enc-ini]")) { await leerEscena(); await iniciativaTodos(); await leerEscena(); return repintar("Encuentro"); }
    const dn = t.closest("[data-mr-enc-dano],[data-mr-enc-cura]");
    if (dn) { const id = dn.dataset.mrEncDano || dn.dataset.mrEncCura, n = +document.querySelector(`[data-mr-enc-n="${CSS.escape(id)}"]`)?.value || 0; if (!n) return;
      await cambiarPg(id, dn.dataset.mrEncDano ? -n : n); await leerEscena(); return repintar("Encuentro"); }
    const s = t.closest("[data-mr-enc-sel]"); if (s) { try { await OBR.player.select([s.dataset.mrEncSel]); } catch {} return; }
    const q = t.closest("[data-mr-enc-quitar]");
    if (q) { if (!q.dataset.armado) { q.dataset.armado = 1; q.textContent = "¿Quitar?"; return; } await OBR.scene.items.deleteItems([q.dataset.mrEncQuitar]); grupoSel.delete(q.dataset.mrEncQuitar); await leerEscena(); return repintar("Encuentro"); }
    if (t.closest("[data-mr-grupo-atacar]")) { if (!libre("grupo")) return; await leerEscena(); await atacarEnGrupo(); await leerEscena(); return repintar("Encuentro"); }
    if (t.closest("[data-mr-enc-botin]")) { // el generador muestra su propio aviso si no es premium
      const vd = Math.max(0, ...enEscena.map((i) => VD_NUM(buscar(i.metadata[META_M].id)?.vd || 0)));
      const { abrirTesoro } = await import("./generadores.js?v=0.48.1"); o.cerrar?.(); return abrirTesoro(vd <= 4 ? 1 : vd <= 10 ? 2 : vd <= 16 ? 3 : 4); }
    if (t.closest("[data-mr-camp-crear]")) { const n = document.querySelector("[data-mr-camp-nueva]")?.value.trim(); if (!n) return; const c = leerCamp(), id = Math.random().toString(36).slice(2, 8); c.lista.push({ id, n: n.slice(0, 50), enc: [] }); c.activa = id; guardarCamp(c); return repintar("Encuentro"); }
    if (t.closest("[data-mr-camp-guardar]")) { await leerEscena(); await guardarEncuentro(document.querySelector("[data-mr-camp-enc]")?.value.trim().slice(0, 60)); avisar("Encuentro guardado en la campaña."); return repintar("Encuentro"); }
    const cp = t.closest("[data-mr-camp-poner]"); if (cp) { const c = leerCamp(), e = c.lista.find((x) => x.id === c.activa)?.enc[+cp.dataset.mrCampPoner]; if (e) { await ponerEncuentro(e); await leerEscena(); repintar("Encuentro"); } return; }
    const cb = t.closest("[data-mr-camp-borrar]"); if (cb) { if (!cb.dataset.armado) { cb.dataset.armado = 1; cb.textContent = "¿Borrar?"; return; } const c = leerCamp(), a = c.lista.find((x) => x.id === c.activa); a?.enc.splice(+cb.dataset.mrCampBorrar, 1); guardarCamp(c); return repintar("Encuentro"); }
  });
}
export { leerEscena };
// Guion de la sesión (guion.js): encuentros guardados en las campañas y ponerlos en el mapa.
export const encuentrosGuardados = () => leerCamp().lista.flatMap((c) => c.enc.map((e) => ({ camp: c.id, campana: c.n, n: e.n, cuantos: e.m.length })));
export async function ponerGuardado(camp, n) { const e = leerCamp().lista.find((c) => c.id === camp)?.enc.find((x) => x.n === n); if (!e) throw new Error("Ese encuentro ya no está en la campaña."); await ponerEncuentro(e); }
// Cartas para imprimir (cartas.js): criaturas del plan y del mapa, sin repetir.
export async function monstruosParaCartas() { await leerEscena(); return [...new Set([...enEscena.map((i) => i.metadata[META_M].id), ...leerPlan().map((x) => x.id)])].map(buscar).filter(Boolean); }
// Mesa de prueba (prueba.js): pone monstruos del bestiario por id.
export async function ponerMonstruo(id, cant = 1) { const m = buscar(id); if (!m || !OBR) return false; await poner(m, cant, false, false); return true; }
