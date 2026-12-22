// Música y ambiente por escena (0.36, de pago para el máster): el máster elige un ambiente y suena
// para toda la mesa. Los sonidos se generan en el navegador (sin archivos ni licencias de música).
// El navegador exige un clic antes de reproducir: cada jugador ve «🔈 Activar sonido» la primera vez.
// Suena mientras la hoja está abierta.
import { esPremium, salaDesbloqueada, etiquetaPremium } from "./premium.js?v=0.43.3";

const CLAVE = "rodeo.mesaderol.hojas/ambiente";
const AMB = [
  ["lluvia", "🌧 Lluvia"], ["viento", "🌬 Viento"], ["fuego", "🔥 Hoguera"], ["cueva", "🕳 Cueva"], ["mar", "🌊 Mar"],
  ["taberna", "🍺 Taberna"], ["misterio", "🕯 Misterio"], ["tension", "⚔ Tensión de combate"],
];
let OBR = null, avisar = () => {}, rol = "PLAYER", actual = { s: "", v: 0.6 }, ctx = null, salida = null, nodos = [], timers = [];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const silencio = () => { try { return localStorage.getItem("mr-amb-mute") === "1"; } catch { return false; } };
const volLocal = () => { try { return +(localStorage.getItem("mr-amb-vol") ?? 1); } catch { return 1; } };

function ruido(tipo = "rosa", seg = 4) {
  const n = ctx.sampleRate * seg, buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, ult = 0;
  for (let i = 0; i < n; i++) {
    const w = Math.random() * 2 - 1;
    if (tipo === "blanco") d[i] = w;
    else if (tipo === "marron") { ult = (ult + 0.02 * w) / 1.02; d[i] = ult * 3.5; }
    else { b0 = 0.99765 * b0 + w * 0.099; b1 = 0.963 * b1 + w * 0.2965; b2 = 0.57 * b2 + w * 1.0527; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.2; }
  }
  const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(); nodos.push(s); return s;
}
const filtro = (tipo, f, q = 0.7) => { const x = ctx.createBiquadFilter(); x.type = tipo; x.frequency.value = f; x.Q.value = q; nodos.push(x); return x; };
const ganancia = (g) => { const x = ctx.createGain(); x.gain.value = g; nodos.push(x); return x; };
function lfo(param, hz, prof, base) { const o = ctx.createOscillator(), g = ganancia(prof); o.frequency.value = hz; o.connect(g).connect(param); param.value = base; o.start(); nodos.push(o); }
const cadena = (...xs) => { for (let i = 0; i < xs.length - 1; i++) xs[i].connect(xs[i + 1]); return xs[xs.length - 1]; };
// Sonido corto repetido al azar (gotas, chasquidos, copas).
function aveces(minMs, maxMs, f) { const t = () => { timers.push(setTimeout(() => { if (ctx) { try { f(); } catch {} t(); } }, minMs + Math.random() * (maxMs - minMs))); }; t(); }
function tono(freq, dur, vol, tipo = "sine", baja = 0) {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
  o.type = tipo; o.frequency.setValueAtTime(freq, t); if (baja) o.frequency.exponentialRampToValueAtTime(freq * baja, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(salida); o.start(t); o.stop(t + dur + 0.05);
}
function chasquido(vol, f = 2500) {
  const n = Math.floor(ctx.sampleRate * 0.03), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
  const s = ctx.createBufferSource(), h = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; h.type = "highpass"; h.frequency.value = f; g.gain.value = vol;
  s.connect(h).connect(g).connect(salida); s.start();
}
function dron(notas, tipo, vol, corte) {
  const lp = filtro("lowpass", corte, 1), g = ganancia(vol); lp.connect(g).connect(salida);
  for (const n of notas) for (const det of [-6, 6]) { const o = ctx.createOscillator(); o.type = tipo; o.frequency.value = n; o.detune.value = det; o.connect(lp); o.start(); nodos.push(o); }
  lfo(lp.frequency, 0.07, corte * 0.4, corte);
}
const SONIDOS = {
  lluvia() { cadena(ruido("rosa"), filtro("highpass", 600), filtro("lowpass", 7000), ganancia(0.55), salida); aveces(80, 400, () => tono(1800 + Math.random() * 2500, 0.05, 0.03, "sine", 0.5)); },
  viento() { const bp = filtro("bandpass", 400, 1.2), g = ganancia(0.9); cadena(ruido("marron"), bp, g, salida); lfo(bp.frequency, 0.11, 250, 450); lfo(g.gain, 0.07, 0.4, 0.7); },
  fuego() { cadena(ruido("marron"), filtro("lowpass", 350), ganancia(0.9), salida); aveces(40, 350, () => chasquido(0.15 + Math.random() * 0.25, 1500 + Math.random() * 3000)); },
  cueva() { cadena(ruido("marron"), filtro("lowpass", 140), ganancia(0.8), salida); aveces(900, 3500, () => tono(1200 + Math.random() * 900, 0.35, 0.12, "sine", 0.55)); },
  mar() { const g = ganancia(0.6); cadena(ruido("rosa"), filtro("lowpass", 1200), g, salida); lfo(g.gain, 0.12, 0.45, 0.5); },
  taberna() { const bp = filtro("bandpass", 700, 0.9), g = ganancia(0.45); cadena(ruido("rosa"), bp, g, salida); lfo(bp.frequency, 0.5, 300, 750); lfo(g.gain, 0.3, 0.15, 0.4); aveces(1500, 5000, () => tono(2400 + Math.random() * 1500, 0.4, 0.06, "triangle")); },
  misterio() { dron([110, 130.8, 164.8], "triangle", 0.12, 500); aveces(4000, 9000, () => tono([440, 523, 587, 659][Math.floor(Math.random() * 4)], 2.5, 0.05, "sine")); },
  tension() { dron([55, 82.4], "sawtooth", 0.08, 300); aveces(700, 760, () => { tono(60, 0.18, 0.5, "sine", 0.5); timers.push(setTimeout(() => ctx && tono(55, 0.2, 0.4, "sine", 0.5), 220)); }); },
};

function parar() { for (const t of timers) clearTimeout(t); timers = []; for (const n of nodos) { try { n.stop?.(); } catch {} try { n.disconnect(); } catch {} } nodos = []; }
function sonar() {
  parar();
  if (!ctx || !actual.s || silencio() || !SONIDOS[actual.s]) { boton(); return; }
  if (!salida) { salida = ctx.createGain(); salida.connect(ctx.destination); }
  salida.gain.value = Math.max(0, Math.min(1, actual.v)) * volLocal();
  SONIDOS[actual.s](); boton();
}
async function activar() {
  try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== "running") await ctx.resume(); } catch {}
  sonar();
}
// Botoncito flotante para los jugadores (y el máster): activar o silenciar.
function boton() {
  let b = document.getElementById("mr-amb-bt");
  if (!actual.s) { if (b) b.hidden = true; return; }
  if (!b) { b = document.createElement("button"); b.id = "mr-amb-bt"; b.type = "button"; document.body.appendChild(b); }
  const nom = (AMB.find(([k]) => k === actual.s) || [, actual.s])[1];
  const suena = ctx && ctx.state === "running" && !silencio();
  const txt = suena ? `🔊 ${nom}` : `🔈 Activar sonido · ${nom}`;
  if (b.dataset.l !== txt) { b.dataset.l = txt; b.textContent = txt; }
  b.hidden = false; b.dataset.mrAmbBt = suena ? "callar" : "activar";
}

function capa() {
  let c = document.getElementById("mr-amb-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-amb-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
function pintar() {
  const ok = esPremium() || salaDesbloqueada();
  capa().innerHTML = `<div class="mr-ventana mr-amb">
    <div class="mr-pj-cab"><h2>🎵 Música y ambiente ${etiquetaPremium()}</h2><button type="button" data-mr-amb-x aria-label="Cerrar">✕</button></div>
    <p class="mr-ayuda-txt">Elige el ambiente de la escena: suena para toda la mesa (cada jugador pulsa «Activar sonido» una vez).</p>
    ${ok ? `<div class="mr-amb-g">${AMB.map(([k, n]) => `<button type="button" class="${k === actual.s ? "on" : "ghost"}" data-mr-amb-poner="${k}">${n}</button>`).join("")}</div>
    <div class="mr-fila"><button type="button" class="ghost" data-mr-amb-poner="">⏹ Silencio para todos</button>
    <label class="mr-campo"><span>Volumen de la mesa</span><input type="range" min="0" max="1" step="0.05" value="${actual.v}" data-mr-amb-vol></label></div>`
      : `<p>Es una función de pago: el máster con ★ Héroe o Leyenda (o una mesa desbloqueada) elige el ambiente para todos.</p>`}
  </div>`;
}
async function poner(s, v = actual.v) {
  if (!(esPremium() || salaDesbloqueada())) return avisar("La música y el ambiente son de pago (★ Héroe o Leyenda).");
  await OBR.room.setMetadata({ [CLAVE]: { s, v, t: Date.now() } });
}
function recibir(md) {
  const x = md?.[CLAVE] || { s: "", v: 0.6 };
  const cambio = x.s !== actual.s, vol = x.v !== actual.v;
  actual = { s: x.s || "", v: x.v ?? 0.6 };
  if (cambio) sonar(); else if (vol && salida) salida.gain.value = actual.v * volLocal();
  if (!capa().hidden) pintar();
  boton();
}

export function iniciarAmbiente(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar;
  (window.__menuExtra ||= []).push(() => (window.__rol === "GM" ? `<button data-mr-amb>🎵 Música y ambiente ★</button>` : ""));
  document.addEventListener("click", async (ev) => {
    const b = ev.target.closest("[data-mr-amb],[data-mr-amb-x],[data-mr-amb-poner],[data-mr-amb-bt]");
    if (!b) { if (ev.target.id === "mr-amb-capa") capa().hidden = true; return; }
    const d = b.dataset;
    if (d.mrAmb !== undefined) { const mn = document.getElementById("mr-menu"); if (mn) mn.hidden = true; pintar(); capa().hidden = false; }
    else if (d.mrAmbX !== undefined) capa().hidden = true;
    else if (d.mrAmbPoner !== undefined) { await activar(); try { await poner(d.mrAmbPoner); } catch (e) { avisar(`No se pudo: ${e.message || e}`); } }
    else if (d.mrAmbBt === "activar") { try { localStorage.setItem("mr-amb-mute", "0"); } catch {} await activar(); }
    else if (d.mrAmbBt === "callar") { try { localStorage.setItem("mr-amb-mute", "1"); } catch {} parar(); boton(); }
  });
  document.addEventListener("change", (ev) => { if (ev.target.matches?.("[data-mr-amb-vol]")) poner(actual.s, +ev.target.value).catch(() => {}); });
  OBR.onReady(async () => {
    try { rol = await OBR.player.getRole(); } catch {}
    try { recibir(await OBR.room.getMetadata()); } catch {}
    OBR.room.onMetadataChange(recibir);
  });
}
