// Tarjeta del héroe y hoja por enlace (0.39).
// - Tarjeta: imagen 1080×1350 del personaje (retrato, clase, nivel, números y una frase) para compartir
//   en Discord o Instagram, con el nombre de la extensión al pie. Estilo cuaderno gratis; pergamino y
//   forja para Héroe y Leyenda.
// - Enlace: una copia de solo lectura de la hoja que se abre en cualquier navegador (también el celular).
//   La hoja viaja comprimida dentro del enlace: no se guarda en ningún servidor y no se actualiza sola.
import { retratoDe } from "./retrato.js?v=0.42.0";
import { personal, REGLAS } from "./premium.js?v=0.42.0";
import { PATREON } from "./config-servidor.js?v=0.42.0";
import { estiloTarjeta } from "./skins.js?v=0.42.0";
import { skinActiva } from "./tema.js?v=0.42.0";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const md = (v) => Math.floor(((+v || 10) - 10) / 2), sg = (n) => (n < 0 ? "−" : "+") + Math.abs(n);
const NOMBRE_CLASE = { barbaro: "Bárbaro", bardo: "Bardo", clerigo: "Clérigo", druida: "Druida", guerrero: "Guerrero", monje: "Monje", paladin: "Paladín", explorador: "Explorador", picaro: "Pícaro", hechicero: "Hechicero", brujo: "Brujo", mago: "Mago" };
const AB = [["fue", "FUE"], ["des", "DES"], ["con", "CON"], ["int", "INT"], ["sab", "SAB"], ["car", "CAR"]];
export const ESTILOS = {
  cuaderno: { n: "Cuaderno", pago: false, fondo: "#f4efe1", tinta: "#1d2a4a", acento: "#c8282f", linea: "rgba(60,110,190,.22)", letra: "'Courier Prime', 'Courier New', monospace", titulo: "'Permanent Marker', 'Comic Sans MS', cursive" },
  pergamino: { n: "Pergamino", pago: true, fondo: "#efdfb6", tinta: "#3b2a14", acento: "#8e1b1b", linea: "rgba(120,80,30,.18)", letra: "Georgia, 'Times New Roman', serif", titulo: "Georgia, serif" },
  forja: { n: "Forja de guerra", pago: true, fondo: "#1d1d21", tinta: "#e6dcc8", acento: "#ff7a1a", linea: "rgba(255,255,255,.05)", letra: "'Courier New', monospace", titulo: "Impact, 'Arial Black', sans-serif" },
};
// La skin artística en uso aparece como un estilo más de la tarjeta (se puede usar si se puede usar la skin).
const estilos = () => { const id = skinActiva(), e = id && estiloTarjeta(id); return e ? { ...ESTILOS, skin: e } : ESTILOS; };
let estilo = "cuaderno", frase = null, frasePj = null, msg = "";
const puedeEstilo = (k) => (k === "skin" ? !!estilos().skin : !!ESTILOS[k] && (!ESTILOS[k].pago || personal(REGLAS.estilosExtra)));

function datos() {
  const H = window.__hojas, D = H.getD(), info = H.info?.() || {};
  if (frasePj !== (D.id ?? D.nombre)) { frase = null; frasePj = D.id ?? D.nombre; } // otro personaje: su propia frase
  const n = {}; for (const k of (Array.isArray(D.mcNiv) && D.mcNiv.length ? D.mcNiv : Array(D.nivel || 1).fill(D.clase))) n[k] = (n[k] || 0) + 1;
  return { nombre: D.nombre || "Sin nombre", especie: D.especie || "", clases: Object.entries(n).map(([k, v]) => `${NOMBRE_CLASE[k] || k} ${v}`).join(" / "), nivel: Object.values(n).reduce((a, b) => a + b, 0) || D.nivel || 1,
    ca: info.ca ?? "—", pg: info.pgMax ?? "—", ab: AB.map(([k, s]) => [s, D.ab?.[k] ?? 10]), frase: frase ?? D.frase ?? "" };
}
const cargarImg = (src) => new Promise((ok) => { if (!src) return ok(null); const i = new Image(); if (/^https:/.test(src)) i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
function envolver(ctx, txt, ancho) {
  const palabras = String(txt).split(/\s+/), lineas = []; let l = "";
  for (const p of palabras) { const t = l ? `${l} ${p}` : p; if (ctx.measureText(t).width > ancho && l) { lineas.push(l); l = p; } else l = t; }
  if (l) lineas.push(l); return lineas;
}
export async function dibujar(canvas, est = estilo) {
  const E = estilos()[est] || ESTILOS.cuaderno, x = datos(), W = 1080, H = 1350; canvas.width = W; canvas.height = H;
  const c = canvas.getContext("2d");
  c.fillStyle = E.fondo; c.fillRect(0, 0, W, H);
  if (est === "skin") {
    try { await Promise.all(E.fuentes.map((f) => document.fonts.load(`40px "${f}"`))); } catch {}
    const svgUrl = (t) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(t);
    const [tile, cab] = await Promise.all([cargarImg(svgUrl(E.fondoSvg)), cargarImg(svgUrl(E.cabSvg))]);
    if (tile) { const pc = document.createElement("canvas"); pc.width = E.fw; pc.height = E.fh; pc.getContext("2d").drawImage(tile, 0, 0); c.fillStyle = c.createPattern(pc, "repeat"); c.fillRect(0, 0, W, H); }
    if (cab) { const h = 600, s = Math.max(W / 1200, h / 300); c.save(); c.beginPath(); c.rect(0, 0, W, h); c.clip(); c.drawImage(cab, (W - 1200 * s) / 2, (h - 300 * s) / 2, 1200 * s, 300 * s); c.restore(); }
    c.fillStyle = E.tarjeta; c.globalAlpha = 0.92; c.beginPath(); c.roundRect ? c.roundRect(60, 640, W - 120, H - 670, 24) : c.rect(60, 640, W - 120, H - 670); c.fill(); c.globalAlpha = 1;
    c.strokeStyle = E.acento; c.lineWidth = 4; c.stroke();
  }
  if (est === "cuaderno") { c.strokeStyle = E.linea; c.lineWidth = 2; for (let y = 108; y < H; y += 60) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } c.strokeStyle = "rgba(200,40,47,.45)"; c.beginPath(); c.moveTo(110, 0); c.lineTo(110, H); c.stroke(); }
  else if (est === "pergamino") { const g = c.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 900); g.addColorStop(0, "rgba(255,255,255,.25)"); g.addColorStop(1, "rgba(110,70,20,.45)"); c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = "#a77b2c"; c.lineWidth = 6; c.strokeRect(30, 30, W - 60, H - 60); c.lineWidth = 2; c.strokeRect(46, 46, W - 92, H - 92); }
  else if (est === "forja") { for (let i = 0; i < W; i += 6) { c.fillStyle = E.linea; c.fillRect(i, 0, 2, H); } c.strokeStyle = "#4a4a52"; c.lineWidth = 14; c.strokeRect(7, 7, W - 14, H - 14); c.fillStyle = "#8e1b1b"; c.fillRect(0, 168, W, 8); for (const [a, b] of [[40, 40], [W - 40, 40], [40, H - 40], [W - 40, H - 40]]) { c.fillStyle = "#6a6a72"; c.beginPath(); c.arc(a, b, 12, 0, 7); c.fill(); } }
  // Retrato
  const img = await cargarImg(retratoDe()), R = 230, cx = W / 2, cy = 420;
  c.save(); c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.closePath(); c.fillStyle = est === "forja" ? "#2b2b30" : est === "skin" ? E.tarjeta : "rgba(0,0,0,.06)"; c.fill(); c.clip();
  if (img) { const s = Math.max((R * 2) / img.width, (R * 2) / img.height); c.drawImage(img, cx - (img.width * s) / 2, cy - (img.height * s) / 2, img.width * s, img.height * s); }
  else { c.fillStyle = E.tinta; c.globalAlpha = 0.35; c.font = `220px ${E.titulo}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText((x.nombre[0] || "?").toUpperCase(), cx, cy + 10); c.globalAlpha = 1; }
  c.restore(); c.lineWidth = 10; c.strokeStyle = E.acento; c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.stroke();
  // Cabecera
  c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillStyle = E.acento; c.font = `bold 40px ${E.letra}`;
  if (est !== "skin") c.fillText(est === "cuaderno" ? "FICHA DE PERSONAJE · CAMPAÑA" : est === "pergamino" ? "❦ Crónica de héroes ❦" : "HOJA DE GUERRA", W / 2, 100);
  // Nombre y clase
  c.fillStyle = E.tinta; let fs = 96; c.font = `${fs}px ${E.titulo}`; while (c.measureText(x.nombre).width > W - 160 && fs > 48) { fs -= 4; c.font = `${fs}px ${E.titulo}`; }
  c.fillText(x.nombre, W / 2, 760);
  c.font = `38px ${E.letra}`; c.fillText([x.especie, x.clases].filter(Boolean).join(" · "), W / 2, 820);
  c.fillStyle = E.acento; c.font = `bold 34px ${E.letra}`; c.fillText(`Nivel ${x.nivel}   ·   CA ${x.ca}   ·   PG ${x.pg}`, W / 2, 880);
  // Características
  const bw = 140, gap = 18, x0 = (W - (bw * 6 + gap * 5)) / 2;
  x.ab.forEach(([s, v], i) => { const bx = x0 + i * (bw + gap), by = 920;
    c.lineWidth = 4; c.strokeStyle = E.tinta; c.fillStyle = est === "forja" ? "#2b2b30" : est === "skin" ? E.fondo : "rgba(255,255,255,.35)"; c.beginPath(); c.roundRect ? c.roundRect(bx, by, bw, 150, 18) : c.rect(bx, by, bw, 150); c.fill(); c.stroke();
    c.fillStyle = E.tinta; c.font = `bold 28px ${E.letra}`; c.fillText(s, bx + bw / 2, by + 40); c.font = `bold 54px ${E.letra}`; c.fillText(sg(md(v)), bx + bw / 2, by + 102); c.font = `24px ${E.letra}`; c.fillText(String(v), bx + bw / 2, by + 136); });
  // Frase
  if (x.frase) { c.fillStyle = E.tinta; c.font = `italic 38px ${E.letra}`; envolver(c, `«${x.frase}»`, W - 200).slice(0, 3).forEach((l, i) => c.fillText(l, W / 2, 1120 + i * 60)); }
  // Pie
  c.fillStyle = E.acento; c.fillRect(W / 2 - 220, H - 110, 440, 3);
  c.fillStyle = E.tinta; c.globalAlpha = 0.8; c.font = `28px ${E.letra}`; c.fillText("Hecho con Mesa de rol · hojas para Owlbear Rodeo", W / 2, H - 50); c.globalAlpha = 1;
  return canvas;
}

function capa(id) {
  let c = document.getElementById(id);
  if (!c) { c = document.createElement("div"); c.id = id; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
async function pintarTarjeta() {
  const c = capa("mr-tarjeta-capa"); if (c.hidden) return;
  if (!puedeEstilo(estilo)) estilo = "cuaderno";
  c.innerHTML = `<div class="mr-ventana mr-tarjeta" role="dialog" aria-label="Tarjeta del héroe"><div class="mr-pj-cab"><h2>Tarjeta del héroe</h2><button type="button" data-mr-tj-x aria-label="Cerrar">✕</button></div>
    <div class="mr-tj-estilos">${Object.entries(estilos()).map(([k, e]) => `<button data-mr-tj-estilo="${k}" aria-pressed="${k === estilo}" class="${k === estilo ? "on" : ""}">${e.n}${e.pago ? (puedeEstilo(k) ? " ★" : " 🔒") : ""}</button>`).join("")}</div>
    <label class="mr-campo"><span>Frase del personaje</span><input data-mr-tj-frase maxlength="120" value="${esc(frase ?? window.__hojas?.getD?.().frase ?? "")}" placeholder="«Nadie se queda atrás.»"></label>
    <canvas id="mr-tj-canvas" aria-label="Vista previa de la tarjeta"></canvas>
    <div class="mr-fila"><button class="mr-prim" data-mr-tj-bajar>Descargar imagen</button><button data-mr-tj-copiar>Copiar imagen</button></div>
    ${msg ? `<p class="mr-cta-msg">${esc(msg)}</p>` : ""}
    <p class="mr-nota">Para el retrato usa el de la ficha (☰ → retrato). Los estilos con ★ son para Héroe y Leyenda${personal(REGLAS.estilosExtra) ? "" : ` (<a href="${esc(PATREON)}" target="_blank" rel="noopener">apoyar en Patreon</a>)`}.</p></div>`;
  await dibujar(document.getElementById("mr-tj-canvas"));
}
const nombreArchivo = () => `${(window.__hojas.getD().nombre || "heroe").normalize("NFD").replace(/[^\w -]/g, "").trim().replace(/\s+/g, "-").toLowerCase() || "heroe"}-tarjeta.png`;
async function blob() { const cv = document.getElementById("mr-tj-canvas"); return await new Promise((ok, mal) => { try { cv.toBlob((b) => (b ? ok(b) : mal(new Error("vacío"))), "image/png"); } catch (e) { mal(e); } }); }

// ---------- Hoja por enlace ----------
async function gz(txt) {
  const s = new Blob([txt]).stream().pipeThrough(new CompressionStream("gzip"));
  const buf = new Uint8Array(await new Response(s).arrayBuffer()); let b = ""; for (const x of buf) b += String.fromCharCode(x); return btoa(b);
}
export async function enlaceHoja() {
  const datos = { "hoja-d20": JSON.stringify(window.__hojas.getD()) };
  try { const ex = JSON.parse(window.__almacen.getItem("mr-extra") || "{}").d20; if (ex) datos["mr-extra"] = JSON.stringify({ d20: ex }); } catch {}
  let z = await gz(JSON.stringify(datos));
  if (z.length > 24000) { delete datos["mr-extra"]; z = await gz(JSON.stringify(datos)); }
  if (z.length > 12000) msg = "La hoja es grande: el enlace es largo y algunas apps (Discord, WhatsApp) pueden cortarlo. Si no abre, usa la hoja imprimible.";
  else msg = "";
  return new URL(`hojas.html?demo&ver=${Date.now().toString(36)}&p=${encodeURIComponent(z)}#d20`, location.href).href;
}
async function pintarEnlace() {
  const c = capa("mr-enlace-capa"); if (c.hidden) return;
  let url = ""; try { url = await enlaceHoja(); } catch (e) { msg = e.message; }
  c.innerHTML = `<div class="mr-ventana" role="dialog" aria-label="Hoja por enlace"><div class="mr-pj-cab"><h2>Hoja por enlace</h2><button type="button" data-mr-en-x aria-label="Cerrar">✕</button></div>
    <p>Un enlace para ver tu hoja fuera de Owlbear, por ejemplo desde el celular o para pasarla por Discord.</p>
    <textarea readonly rows="4" style="width:100%" data-mr-en-url>${esc(url)}</textarea>
    <div class="mr-fila"><button class="mr-prim" data-mr-en-copiar>Copiar enlace</button><a href="${esc(url)}" target="_blank" rel="noopener">Abrir</a></div>
    ${msg ? `<p class="mr-cta-msg">${esc(msg)}</p>` : ""}<p class="mr-nota">Es una foto de la hoja de ahora: si cambias algo, genera un enlace nuevo. Va comprimida dentro del enlace, no se sube a ningún servidor. Quien lo abra puede tocar la copia pero no tu hoja.</p></div>`;
}

export function iniciarTarjeta(o = {}) {
  const avisar = o.avisar || (() => {});
  (window.__menuExtra ||= []).push(() => (document.body.dataset.sys === "d20" ? `<button data-mr-tarjeta>Tarjeta del héroe (para compartir)</button><button data-mr-enlace>Hoja por enlace (solo lectura)</button>` : ""));
  document.addEventListener("input", (ev) => {
    if (!ev.target.matches?.("[data-mr-tj-frase]")) return;
    frase = ev.target.value.slice(0, 120); frasePj = window.__hojas?.getD?.().id ?? window.__hojas?.getD?.().nombre;
    clearTimeout(ev.target._t); ev.target._t = setTimeout(() => dibujar(document.getElementById("mr-tj-canvas")), 250);
  });
  document.addEventListener("click", async (ev) => {
    const t = ev.target, cerrarMenu = () => { const m = document.getElementById("mr-menu"); if (m) m.hidden = true; };
    if (t.closest("[data-mr-tarjeta]")) { cerrarMenu(); msg = ""; capa("mr-tarjeta-capa").hidden = false; return pintarTarjeta(); }
    if (t.closest("[data-mr-enlace]")) { cerrarMenu(); capa("mr-enlace-capa").hidden = false; return pintarEnlace(); }
    if (t.closest("[data-mr-tj-x]") || t.id === "mr-tarjeta-capa") { capa("mr-tarjeta-capa").hidden = true; return; }
    if (t.closest("[data-mr-en-x]") || t.id === "mr-enlace-capa") { capa("mr-enlace-capa").hidden = true; return; }
    const es = t.closest("[data-mr-tj-estilo]");
    if (es) { const k = es.dataset.mrTjEstilo; if (!puedeEstilo(k)) { msg = `El estilo ${(estilos()[k] || {}).n || ""} es para Héroe y Leyenda.`; return pintarTarjeta(); } estilo = k; msg = ""; return pintarTarjeta(); }
    if (t.closest("[data-mr-tj-bajar]")) {
      try { const b = await blob(), a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = nombreArchivo(); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); window.__logros?.evento?.("tarjeta"); }
      catch { msg = "No se pudo crear la imagen (el retrato viene de un sitio que no lo permite). Prueba con otro retrato o usa «Copiar»."; pintarTarjeta(); }
      return;
    }
    if (t.closest("[data-mr-tj-copiar]")) {
      try { const b = await blob(); await navigator.clipboard.write([new ClipboardItem({ "image/png": b })]); avisar("Tarjeta copiada: pégala en Discord."); }
      catch { msg = "Este navegador no deja copiar imágenes desde Owlbear: usa «Descargar imagen»."; pintarTarjeta(); }
      return;
    }
    if (t.closest("[data-mr-en-copiar]")) {
      const ta = document.querySelector("[data-mr-en-url]");
      try { await navigator.clipboard.writeText(ta.value); avisar("Enlace copiado."); } catch { ta.select(); avisar("Selecciona el texto y cópialo a mano."); }
    }
  });
}
