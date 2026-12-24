// Discord (0.39): el máster pega el webhook de un canal de su servidor y la extensión manda ahí las tiradas
// públicas de la mesa (todas o solo críticos y pifias) y, al terminar, el resumen de la sesión.
// Mandar solo es de pago desde la 0.47 (premium.js); copiar el resumen y pegarlo a mano es gratis.
// El enlace queda SOLO en el navegador del máster (un webhook permite escribir en el canal: no se comparte
// por la sala) y solo su hoja publica, así no se repiten los mensajes.
import { estrenado } from "./estrenos.js?v=0.48.1";
import { maestroLibre, bloqueoPremium } from "./premium.js?v=0.48.1";
const REG = "rodeo.mesaderol.hojas/registro";
const LOCAL = "mr-discord", TALLY = "mr-discord-tally";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let OBR = null, avisar = () => {}, rol = "PLAYER", vistos = null, cola = [], enviando = false, msg = "";

const cfg = () => { try { return { url: "", modo: "criticos", ...JSON.parse(localStorage.getItem(LOCAL) || "{}") }; } catch { return { url: "", modo: "criticos" }; } };
const guardarCfg = (c) => { try { localStorage.setItem(LOCAL, JSON.stringify(c)); } catch {} };
const urlOk = (u) => /^https:\/\/(?:(?:canary|ptb)\.)?discord(?:app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/.test(u || "");
const tally = () => { try { return { desde: Date.now(), j: {}, ...JSON.parse(localStorage.getItem(TALLY) || "{}") }; } catch { return { desde: Date.now(), j: {} }; } };
const guardarTally = (t) => { try { localStorage.setItem(TALLY, JSON.stringify(t)); } catch {} };
const libre = () => estrenado("discord") && maestroLibre("discord");
const esCrit = (e) => /20 natural|crítico/i.test(`${e.t} ${e.x}`);
const esPifia = (e) => /(^|[^0-9])1 natural|pifia/i.test(`${e.t} ${e.x}`);

// Envío: multipart (payload_json) en modo no-cors. Discord lo acepta sin permisos CORS; no se lee la respuesta.
export async function mandar(texto, url = cfg().url) {
  if (!libre() || !urlOk(url)) return false;
  cola.push([url, String(texto).slice(0, 1900)]);
  if (!enviando) vaciar();
  return true;
}
async function vaciar() {
  enviando = true;
  while (cola.length) {
    const [url, content] = cola.shift();
    const f = new FormData(); f.append("payload_json", JSON.stringify({ content, username: "Rolario", allowed_mentions: { parse: [] } }));
    try { await fetch(url, { method: "POST", body: f, mode: "no-cors" }); } catch (e) { console.warn("Discord", e); }
    await new Promise((r) => setTimeout(r, 1200)); // límite de Discord: ~30 mensajes por minuto
  }
  enviando = false;
}

function anotar(e) {
  const t = tally(), j = (t.j[e.q] ||= { n: 0, c20: 0, c1: 0 });
  j.n++; if (esCrit(e)) j.c20++; if (esPifia(e)) j.c1++;
  guardarTally(t);
}
function nuevas(m) {
  const l = Array.isArray(m?.[REG]) ? m[REG] : [];
  if (!vistos) { vistos = new Set(l.map((e) => e.id)); return; } // al abrir no se reenvía lo viejo
  const c = cfg(), frescas = l.filter((e) => !vistos.has(e.id) && !e.oculto).reverse();
  for (const e of l) vistos.add(e.id);
  for (const e of frescas) {
    anotar(e);
    if (!libre() || !urlOk(c.url) || c.modo === "nada") continue;
    if (c.modo === "criticos" && !esCrit(e) && !esPifia(e)) continue;
    const marca = esCrit(e) ? "💥 " : esPifia(e) ? "💀 " : "🎲 ";
    mandar(`${marca}**${e.pj || e.q}** — ${e.t}: **${e.n ?? "?"}**${e.x ? `\n\`${String(e.x).replace(/`/g, "'").slice(0, 150)}\`` : ""}`);
  }
}
export async function resumen() {
  const t = tally(), filas = Object.entries(t.j).sort((a, b) => b[1].n - a[1].n);
  const desde = new Date(t.desde).toLocaleString("es", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
  let s = `📜 **Resumen de la sesión** (desde el ${desde})\n`;
  s += filas.length ? filas.map(([q, j]) => `• **${q}**: ${j.n} tiradas · ${j.c20} críticos · ${j.c1} pifias`).join("\n") : "Sin tiradas públicas registradas.";
  try { const d = (await OBR.room.getMetadata())["rodeo.mesaderol.hojas/diario"]; const ult = (d?.e || []).slice(-6);
    if (ult.length) s += `\n\n📖 **Del diario**\n${ult.map((e) => `• ${e.t}${e.a ? ` — _${e.a}_` : ""}`).join("\n").slice(0, 1000)}`; } catch {}
  return s;
}

function capa() {
  let c = document.getElementById("mr-dc-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-dc-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
async function pintar() {
  const c = cfg(), res = await resumen();
  capa().innerHTML = `<div class="mr-ventana mr-dc-v" role="dialog" aria-label="Discord"><div class="mr-pj-cab"><h2>Discord</h2><button type="button" data-mr-dc-cerrar aria-label="Cerrar">✕</button></div>
    ${!libre() ? `${bloqueoPremium("Mandar avisos solos a Discord")}
      <p class="mr-nota">Las tiradas, el resumen y la fecha de la próxima sesión llegan solos a tu canal. Gratis: copia el resumen y pégalo tú.</p>
      ${c.url ? `<div class="mr-fila"><small>Tu webhook sigue guardado en este navegador, sin usarse.</small><button type="button" class="ghost" data-mr-dc-olvidar>Quitar webhook</button></div>` : ""}` : `<form data-mr-dc-form>
      <label class="mr-campo"><span>Webhook del canal</span><input name="url" type="password" autocomplete="off" value="${esc(c.url)}" placeholder="https://discord.com/api/webhooks/…"></label>
      <label class="mr-campo"><span>Qué tiradas mandar</span><select name="modo">${[["todas", "Todas las públicas"], ["criticos", "Solo críticos y pifias"], ["nada", "Ninguna (solo el resumen)"]].map(([k, n]) => `<option value="${k}" ${c.modo === k ? "selected" : ""}>${n}</option>`).join("")}</select></label>
      <div class="mr-fila"><button class="mr-dc-ok">Guardar</button><button type="button" data-mr-dc-probar>Probar</button></div>
    </form>`}
    <h3>Resumen de la sesión</h3><pre class="mr-dc-res">${esc(res)}</pre>
    <div class="mr-fila">${libre() ? `<button type="button" data-mr-dc-resumen>Mandar el resumen</button>` : ""}<button type="button" data-mr-dc-copiar>Copiar el resumen</button><button type="button" class="ghost" data-mr-dc-reiniciar>Empezar sesión nueva</button></div>
    ${msg ? `<p class="mr-cta-msg">${esc(msg)}</p>` : ""}
    ${!libre() ? "</div>" : `<p class="mr-nota">En Discord: Ajustes del canal → Integraciones → Webhooks → Nuevo webhook → Copiar URL. El enlace se guarda solo en este navegador y nunca se comparte con la mesa. Las tiradas ocultas del máster no se mandan.</p></div>`}`;
  capa().hidden = false;
}

export function iniciarDiscord(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar;
  window.__discord = { mandar, resumen, activo: () => rol === "GM" && libre() && urlOk(cfg().url) };
  document.addEventListener("click", async (ev) => {
    if (ev.target.closest("[data-mr-discord]")) { document.getElementById("mr-menu")?.setAttribute("hidden", ""); if (rol !== "GM") return avisar("El Discord lo configura el máster.", "WARNING"); msg = ""; pintar(); return; }
    if (ev.target.closest("[data-mr-dc-cerrar]")) { capa().hidden = true; return; }
    if (ev.target.closest("[data-mr-dc-copiar]")) { try { await navigator.clipboard.writeText(await resumen()); msg = "Resumen copiado: pégalo en Discord."; } catch { msg = "No pude copiar: selecciona el texto y cópialo a mano."; } pintar(); return; }
    if (ev.target.closest("[data-mr-dc-olvidar]")) { guardarCfg({ ...cfg(), url: "" }); msg = "Webhook quitado."; pintar(); return; }
    if (ev.target.closest("[data-mr-dc-probar],[data-mr-dc-resumen]") && !libre()) return pintar();
    if (ev.target.closest("[data-mr-dc-probar]")) { const u = capa().querySelector("[name=url]").value.trim(); msg = urlOk(u) ? (await mandar("Rolario está conectado a este canal.", u), "Mensaje de prueba mandado. Si en unos segundos no aparece en el canal, revisa el enlace del webhook.") : "Ese enlace no parece un webhook de Discord."; pintar(); return; }
    if (ev.target.closest("[data-mr-dc-resumen]")) { msg = (await mandar(await resumen())) ? "Resumen enviado." : "Primero guarda el webhook."; pintar(); return; }
    if (ev.target.closest("[data-mr-dc-reiniciar]")) { guardarTally({ desde: Date.now(), j: {} }); msg = "Cuenta reiniciada: empieza una sesión nueva."; pintar(); }
  });
  document.addEventListener("submit", (ev) => {
    const f = ev.target.closest("[data-mr-dc-form]"); if (!f) return; ev.preventDefault(); if (!libre()) return pintar();
    const url = f.url.value.trim();
    if (url && !urlOk(url)) { msg = "Ese enlace no parece un webhook de Discord (https://discord.com/api/webhooks/…)."; pintar(); return; }
    guardarCfg({ url, modo: f.modo.value }); msg = url ? "Guardado. Las tiradas irán al canal." : "Webhook quitado."; pintar();
  });
  OBR.onReady(async () => {
    try { rol = await OBR.player.getRole(); } catch {}
    OBR.player.onChange?.((p) => { if (p?.role) rol = p.role; });
    try { nuevas(await OBR.room.getMetadata()); } catch {}
    OBR.room.onMetadataChange?.((m) => { if (rol === "GM") nuevas(m); });
  });
}
