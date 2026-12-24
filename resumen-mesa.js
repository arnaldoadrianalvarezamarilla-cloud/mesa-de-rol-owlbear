// Resumen de la mesa (0.42): al terminar la sesión, el máster junta lo que pasó en TODAS las hojas
// (tiradas, críticos, pifias, daño hecho y recibido, curación, inspiración y XP de cada personaje),
// el botín del grupo, el cofre, las misiones cumplidas y los momentos de rol premiados, y lo deja en un
// texto listo para pegar en Discord (o mandarlo al canal si configuró el webhook).
// De pago desde la 0.46 (premium.js); el resumen de la sesión de cada personaje (sesion.js) sigue gratis.
// Cada hoja abierta responde con su propio resumen (sesion.js); al cerrar, también hace su copia en la nube.
import { estrenado } from "./estrenos.js?v=0.48.0";
import { maestroLibre, bloqueoPremium } from "./premium.js?v=0.48.0";
const PIDE = "rodeo.mesaderol.hojas/resumen-pide", RESP = "rodeo.mesaderol.hojas/resumen-r";
const BOTIN = "rodeo.mesaderol.hojas/botin", GRUPO = "rodeo.mesaderol.hojas/grupo";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const MON = [["ppt", "pp"], ["po", "po"], ["pe", "pe"], ["pp", "pp"], ["pc", "pc"]];
let OBR = null, avisar = () => {}, respuestas = {}, texto = "", esperando = false, pedido = "", meta = {};

const H = () => window.__hojas;
function miResumen() {
  if (document.body.dataset.sys !== "d20" || !H()) return null;
  const D = H().getD(), s = window.__sesion?.datos?.() || {};
  const desde = (s.inicio || Date.now() - 6 * 3600e3) - 10 * 60e3; // margen: el premio pudo abrir la sesión
  const momentos = (D.momentos || []).filter((m) => m.f >= desde).map((m) => m.m).slice(-5);
  return { pj: D.nombre || "Sin nombre", s: { tiradas: s.tiradas || 0, n20: s.n20 || 0, n1: s.n1 || 0, danoHecho: s.danoHecho || 0, criticos: s.criticos || 0, recibido: s.recibido || 0, curado: s.curado || 0, insp: s.insp || 0, xp: s.xp || 0, niveles: s.niveles || 0, derrotas: s.derrotas || 0, mejor: s.mejor || null, inicio: s.inicio || 0 }, momentos };
}

function armar(meta = {}) {
  const filas = Object.values(respuestas).filter((r) => r?.pj);
  const fecha = new Date().toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" });
  const l = [`📜 **Resumen de la sesión** · ${fecha}`];
  if (filas.length) {
    l.push("", "**Los héroes**");
    for (const r of filas) {
      const s = r.s, extra = [s.insp && `✨ ${s.insp} inspiración`, s.xp && `⭐ ${s.xp} XP`, s.niveles && `⬆ subió ${s.niveles} nivel${s.niveles > 1 ? "es" : ""}`, s.derrotas && `💀 ${s.derrotas} enemigos derribados`].filter(Boolean);
      l.push(`• **${r.pj}**${r.jugador ? ` (${r.jugador})` : ""}: ${s.tiradas} tiradas · ${s.n20} críticos · ${s.n1} pifias · ${s.danoHecho} de daño hecho · ${s.recibido} recibido · ${s.curado} curado${extra.length ? ` · ${extra.join(" · ")}` : ""}${s.mejor ? ` · mejor tirada: ${s.mejor.n} (${s.mejor.t})` : ""}`);
    }
    const top = (k) => filas.slice().sort((a, b) => (b.s[k] || 0) - (a.s[k] || 0))[0];
    const dest = [];
    const m1 = top("danoHecho"); if (m1?.s.danoHecho) dest.push(`🗡 Más daño: ${m1.pj} (${m1.s.danoHecho})`);
    const m2 = top("n20"); if (m2?.s.n20) dest.push(`🎯 Más críticos: ${m2.pj} (${m2.s.n20})`);
    const m3 = top("n1"); if (m3?.s.n1) dest.push(`🙈 Más pifias: ${m3.pj} (${m3.s.n1})`);
    const m4 = top("recibido"); if (m4?.s.recibido) dest.push(`🛡 Aguantó más golpes: ${m4.pj} (${m4.s.recibido})`);
    if (dest.length) l.push("", "**Destacados**", ...dest.map((x) => `• ${x}`));
    const mom = filas.flatMap((r) => r.momentos.map((m) => `• ${r.pj}: ${m}`));
    if (mom.length) l.push("", "**Momentos de rol premiados**", ...mom);
  } else l.push("", "Ninguna hoja respondió: los jugadores deben tener la hoja abierta.");
  const b = meta?.[BOTIN];
  if (b && (Object.values(b.mon || {}).some((v) => +v > 0) || (b.obj || []).length)) {
    const mon = MON.filter(([k]) => +b.mon?.[k] > 0).map(([k, a]) => `${b.mon[k]} ${a}`).join(", ");
    l.push("", "**Botín del grupo**", `${mon ? `• Monedas: ${mon}` : ""}`, ...(b.obj || []).slice(0, 12).map((o) => `• ${o.c > 1 ? `${o.c} × ` : ""}${o.n}`));
  }
  const g = meta?.[GRUPO];
  if (g) {
    const hechas = (g.m || []).filter((m) => m.e === "hecha"), activas = (g.m || []).filter((m) => m.e === "activa");
    if (hechas.length) l.push("", "**Misiones cumplidas**", ...hechas.slice(-5).map((m) => `• ✅ ${m.t}`));
    if (activas.length) l.push("", "**Sigue pendiente**", ...activas.slice(0, 5).map((m) => `• ${m.t}`));
    const co = g.co?.mo || {}, monCo = MON.filter(([k]) => +co[k] > 0).map(([k, a]) => `${co[k]} ${a}`).join(", ");
    if (monCo || (g.co?.o || []).length) l.push("", `**Cofre común**: ${[monCo, ...(g.co?.o || []).slice(0, 8).map((o) => `${o.c} × ${o.n}`)].filter(Boolean).join(", ")}`);
  }
  return l.filter((x, i, a) => !(x === "" && a[i - 1] === "")).join("\n").slice(0, 1900);
}

function capa() {
  let c = document.getElementById("mr-rmesa-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-rmesa-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
function pintar() {
  const c = capa(); if (c.hidden) return;
  if (!maestroLibre("resumenMesa")) {
    c.innerHTML = `<div class="mr-ventana mr-rmesa" role="dialog" aria-label="Resumen de la mesa"><div class="mr-pj-cab"><h2>Resumen de la mesa</h2><button type="button" data-mr-rmesa-x aria-label="Cerrar">✕</button></div>${bloqueoPremium("El resumen de toda la mesa")}
      <p class="mr-nota">Junta las tiradas, el daño, los críticos y el botín de todos para pegarlo en Discord.</p>
      <p>El resumen de cada personaje sigue siendo gratis: cada jugador lo copia en ☰ → Resumen de la sesión.</p></div>`;
    return;
  }
  const n = Object.keys(respuestas).length, dc = window.__discord?.activo?.();
  c.innerHTML = `<div class="mr-ventana mr-rmesa" role="dialog" aria-label="Resumen de la mesa"><div class="mr-pj-cab"><h2>Resumen de la mesa</h2><button type="button" data-mr-rmesa-x aria-label="Cerrar">✕</button></div>
    <p class="mr-nota">${esperando ? "Pidiendo el resumen a cada hoja abierta…" : `Respondieron ${n} hoja${n === 1 ? "" : "s"}. Quien no tenga la hoja abierta no aparece.`}</p>
    <pre class="mr-sesion-t" aria-live="polite">${esc(texto || "…")}</pre>
    <div class="mr-fila"><button type="button" data-mr-rmesa-copiar ${texto ? "" : "disabled"}>Copiar para Discord</button>${dc ? `<button type="button" class="ghost" data-mr-rmesa-discord ${texto ? "" : "disabled"}>Mandar al canal</button>` : ""}<button type="button" class="ghost" data-mr-rmesa-otra>Volver a pedir</button></div>
    <p class="mr-nota">Al pedir el resumen, cada hoja hace también su copia en la nube (si el jugador tiene cuenta).</p></div>`;
}
async function pedir() {
  if (!maestroLibre("resumenMesa")) { capa().hidden = false; return pintar(); }
  respuestas = {}; texto = ""; esperando = true; pedido = Math.random().toString(36).slice(2);
  const yo = miResumen(); if (yo && (yo.s.tiradas || yo.momentos.length)) respuestas.yo = { ...yo, jugador: "máster" }; // la hoja del máster solo si jugó
  capa().hidden = false; pintar();
  try { await OBR.broadcast.sendMessage(PIDE, { id: pedido }, { destination: "REMOTE" }); } catch {}
  dispatchEvent(new Event("mr-fin-sesion"));
  setTimeout(async () => { esperando = false; try { meta = await OBR.room.getMetadata(); } catch { meta = {}; } texto = armar(meta); pintar(); }, 2500);
}

// Quién manda cada mensaje: solo se acepta el pedido de un máster y las respuestas de gente de la sala
// (cada conexión responde una vez). Los textos se recortan y se les quitan menciones de Discord.
async function jugadores() { try { return await OBR.party.getPlayers(); } catch { return []; } }
async function esDeMaster(cid) { if (!cid) return OBR.isAvailable === false; /* demo sin Owlbear */ return (await jugadores()).some((p) => p.connectionId === cid && p.role === "GM"); }
async function enLaSala(cid) { if (!cid) return OBR.isAvailable === false; return (await jugadores()).some((p) => p.connectionId === cid); }
const corto = (t, n = 60) => String(t ?? "").replace(/[@`*_~|<>]/g, "").replace(/\s+/g, " ").trim().slice(0, n);
const num = (x) => Math.max(0, Math.min(99999, Math.round(+x || 0)));
function limpiar(d) {
  const s = d.s || {};
  return { pj: corto(d.pj, 40) || "Sin nombre", jugador: corto(d.jugador, 40),
    s: { tiradas: num(s.tiradas), n20: num(s.n20), n1: num(s.n1), danoHecho: num(s.danoHecho), criticos: num(s.criticos), recibido: num(s.recibido), curado: num(s.curado), insp: num(s.insp), xp: num(s.xp), niveles: num(s.niveles), derrotas: num(s.derrotas),
      mejor: s.mejor ? { n: num(s.mejor.n), t: corto(s.mejor.t, 50) } : null },
    momentos: (Array.isArray(d.momentos) ? d.momentos : []).slice(0, 5).map((m) => corto(m, 80)) };
}

export function iniciarResumenMesa(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar;
  window.__resumenMesa = { pedir };
  (window.__menuExtra ||= []).push(() => (window.__rol === "GM" && estrenado("discord") ? `<button data-mr-rmesa>Resumen de la mesa (para Discord) ★</button>` : ""));
  OBR.onReady?.(() => {
    try {
      OBR.broadcast.onMessage(PIDE, async ({ data, connectionId }) => {
        if (!(await esDeMaster(connectionId))) return; // solo el máster puede pedir el resumen
        const r = miResumen(); dispatchEvent(new Event("mr-fin-sesion")); // fin de la sesión: copia en la nube
        if (!r) return;
        let jugador = ""; try { jugador = await OBR.player.getName(); } catch {}
        OBR.broadcast.sendMessage(RESP, { id: data?.id, ...r, jugador }, { destination: "REMOTE" }).catch(() => {});
      });
      OBR.broadcast.onMessage(RESP, async ({ data, connectionId }) => { if (window.__rol !== "GM" || !data?.pj || data.id !== pedido || !(await enLaSala(connectionId)) || data.id !== pedido) return; respuestas[connectionId || data.pj] = limpiar(data); if (!esperando) { texto = armar(meta); pintar(); } });
    } catch {}
  });
  document.addEventListener("click", async (ev) => {
    const t = ev.target;
    if (t.closest("[data-mr-rmesa]")) { const m = document.getElementById("mr-menu"); if (m) m.hidden = true; if (window.__rol === "GM") pedir(); return; }
    if (!t.closest("#mr-rmesa-capa")) return;
    if (t.id === "mr-rmesa-capa" || t.closest("[data-mr-rmesa-x]")) { capa().hidden = true; return; }
    if (t.closest("[data-mr-rmesa-otra]")) return pedir();
    if (t.closest("[data-mr-rmesa-copiar]")) { try { await navigator.clipboard.writeText(texto); avisar("Resumen copiado: pégalo en Discord."); } catch { avisar("No pude copiar: selecciona el texto y cópialo a mano.", "WARNING"); } return; }
    if (t.closest("[data-mr-rmesa-discord]")) { avisar((await window.__discord?.mandar?.(texto)) ? "Resumen mandado al canal de Discord." : "Primero guarda el webhook (pantalla del máster → Discord).", "INFO"); }
  });
}
