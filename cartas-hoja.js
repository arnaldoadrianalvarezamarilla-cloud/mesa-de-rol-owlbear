// Página de cartas para imprimir (cartas.html): lee las cartas de la dirección y las reparte en hojas.
import { iniciarIdioma } from "./idioma.js?v=0.46.0";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const sg = (n) => (n < 0 ? "−" : "+") + Math.abs(n);
const AB = ["FUE", "DES", "CON", "INT", "SAB", "CAR"];

async function leer() {
  const bytes = Uint8Array.from(atob(decodeURIComponent(location.hash.slice(1))), (c) => c.charCodeAt(0));
  return JSON.parse(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).text());
}
const conjuro = (c, pj) => `<article class="carta n${Math.max(0, Math.min(9, +c.lv || 0))}"><div class="marco"><header><b>${esc(c.n)}</b><span>${+c.lv ? `Nivel ${+c.lv}` : "Truco"}</span></header>
  <div class="meta">${[["Tiempo", c.t], ["Alcance", c.al], ["Duración", c.du]].filter(([, x]) => x).map(([k, x]) => `<div><b>${k}:</b> <span>${esc(x)}</span></div>`).join("")}</div>
  <div class="cuerpo"><p>${esc(c.desc)}</p>${c.sup ? `<p><i>A niveles superiores: ${esc(c.sup)}</i></p>` : ""}</div>
  ${c.dados || pj ? `<div class="pie">${c.dados ? `<div>${esc(c.dados)}</div>` : ""}${pj ? `<small>${esc(pj)}</small>` : ""}</div>` : ""}</div></article>`;
function monstruo(m) {
  const fila = (k, v) => (v ? `<p><b>${k}</b> <span>${esc(v)}</span></p>` : "");
  const accion = (a) => `<p><b>${esc(a.n)}.</b> ${a.at != null ? `<i><span>${a.cac === 0 ? "A distancia" : "Cuerpo a cuerpo"}</span> ${sg(a.at)}${a.alc ? `, <span>${esc(a.alc)}</span>` : ""}.</i> ` : ""}${a.dano?.length ? `<span>Impacto:</span> ${a.dano.map(([d, t]) => `${esc(d)}${t ? ` <span>${esc(t)}</span>` : ""}`).join(" + ")}. ` : ""}<span>${esc(a.x || "")}</span></p>`;
  const acc = (m.acc || []).filter((a) => !a.reac), reac = (m.acc || []).filter((a) => a.reac);
  return `<article class="carta"><div class="marco"><header><b>${esc(m.n)}</b><span>VD ${esc(m.vd)} (${esc(m.xp)} XP)</span></header>
    <div class="meta"><span>${esc(m.tipo)}${m.tam ? " · " + esc(m.tam) : ""}</span><div><b>CA ${esc(m.ca)} · PG ${esc(m.pg)}</b> · <span>${esc(m.vel || "—")}</span></div></div>
    <div class="ab">${(m.ab || []).map((v, i) => `<div>${AB[i]}<b>${sg(Math.floor((+v - 10) / 2))}</b></div>`).join("")}</div>
    <div class="cuerpo">${fila("Salvaciones", m.salv)}${fila("Habilidades", m.hab)}${fila("Vulnerable a", m.vul)}${fila("Resistente a", m.resi)}${fila("Inmune a", m.inm)}${fila("Inmune a estados", m.inmc)}${fila("Sentidos", m.sen)}
      ${m.desc ? `<p>${esc(m.desc)}</p>` : ""}${(m.rasgos || []).map(([n, t]) => `<p><b>${esc(n)}.</b> <span>${esc(t)}</span></p>`).join("")}
      ${acc.length ? `<h3>Acciones</h3>${acc.map(accion).join("")}` : ""}${reac.length ? `<h3>Reacciones</h3>${reac.map(accion).join("")}` : ""}</div></div></article>`;
}
// Los textos largos se achican hasta entrar en su carta.
function ajustar() {
  for (const c of document.querySelectorAll(".cuerpo")) { c.style.fontSize = ""; let pt = 10.5; c.style.fontSize = pt + "pt"; while (c.scrollHeight > c.clientHeight + 1 && pt > 4.5) { pt -= 0.25; c.style.fontSize = pt + "pt"; } }
}

const cont = document.getElementById("hojas");
document.getElementById("imprimir").addEventListener("click", () => window.print());
await iniciarIdioma();
try {
  const d = await leer(), mon = d.modo === "monstruos", por = mon ? 4 : 9, cs = Array.isArray(d.cartas) ? d.cartas.slice(0, 400) : [];
  let h = ""; for (let i = 0; i < cs.length; i += por) h += `<section class="hoja ${mon ? "monstruos" : ""}">${cs.slice(i, i + por).map((c) => (mon ? monstruo(c) : conjuro(c, d.pj))).join("")}</section>`;
  cont.innerHTML = h;
} catch { cont.innerHTML = `<p>No encontré cartas en esta dirección. Vuelve a abrirla desde ☰ → Cartas para imprimir.</p>`; }
// Tras la traducción (MutationObserver) y la carga de letras, que cambian el largo del texto.
await document.fonts?.ready; requestAnimationFrame(() => setTimeout(() => { ajustar(); document.body.dataset.listo = "1"; }, 50));
