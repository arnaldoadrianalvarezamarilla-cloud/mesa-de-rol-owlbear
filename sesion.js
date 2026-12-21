// Resumen de la sesión: cuenta tiradas, 20 y 1 naturales, daño hecho y recibido, curación,
// espacios de conjuro, inspiración, XP y niveles. Se guarda solo en este navegador, por personaje.
// Si pasan más de 6 horas sin jugar, la siguiente tirada empieza una sesión nueva.
const CLAVE = "mr-sesiones", PAUSA = 6 * 3600e3;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const H = () => window.__hojas;
const almacen = () => { try { localStorage.setItem("mr-t", "1"); localStorage.removeItem("mr-t"); return localStorage; } catch { return window.__almacen; } };
const activo = () => { try { return window.__almacen.getItem("mr-activo") || "pj"; } catch { return "pj"; } };
const nueva = () => ({ inicio: Date.now(), ultimo: Date.now(), tiradas: 0, n20: 0, n1: 0, danoHecho: 0, criticos: 0, fallo: 0, recibido: 0, curado: 0, espacios: 0, insp: 0, xp: 0, niveles: 0, mejor: null });
function todas() { try { return JSON.parse(almacen().getItem(CLAVE)) || {}; } catch { return {}; } }
function guardarTodas(o) { try { almacen().setItem(CLAVE, JSON.stringify(o)); } catch {} }
function actual() {
  const o = todas(), k = activo(); let s = o[k]?.actual;
  if (!s || Date.now() - (s.ultimo || 0) > PAUSA) { o[k] = { anterior: s && s.tiradas ? s : o[k]?.anterior || null, actual: (s = nueva()) }; guardarTodas(o); }
  return s;
}
function anotar(c = {}) {
  if (document.body.dataset.sys !== "d20") return;
  const s = actual(), k = activo();
  for (const [x, v] of Object.entries(c)) if (typeof v === "number") s[x] = (s[x] || 0) + v;
  if (c.mejor && (!s.mejor || c.mejor.n > s.mejor.n)) s.mejor = c.mejor;
  s.ultimo = Date.now();
  const all = todas(), tot = { ...(all[k]?.total || {}) };
  for (const [x, v] of Object.entries(c)) if (typeof v === "number") tot[x] = (tot[x] || 0) + v;
  all[k] = { ...(all[k] || {}), actual: s, total: tot }; guardarTodas(all);
  if (Object.keys(c).length) setTimeout(() => window.__logros?.revisar?.(), 0);
}
export const totales = () => todas()[activo()]?.total || {};
export const sesionActual = () => todas()[activo()]?.actual || {};

let prev = null;
function vigilar() {
  if (document.body.dataset.sys !== "d20" || !H()) return;
  const D = H().getD(), id = activo(), usados = (D.usados || []).reduce((a, b) => a + (+b || 0), 0);
  const ahora = { id, dano: +D.dano || 0, usados, nivel: +D.nivel || 1 };
  if (prev && prev.id === id) {
    const c = {};
    if (ahora.dano > prev.dano) c.recibido = ahora.dano - prev.dano;
    if (ahora.dano < prev.dano) c.curado = prev.dano - ahora.dano;
    if (ahora.usados > prev.usados) c.espacios = ahora.usados - prev.usados;
    if (ahora.nivel > prev.nivel) c.niveles = ahora.nivel - prev.nivel;
    const mx = H().info?.().pgMax || 1;
    if (ahora.dano >= mx && prev.dano < mx) setTimeout(() => window.__logros?.evento?.("cero"), 0);
    if (prev.dano >= mx && ahora.dano < mx) setTimeout(() => window.__logros?.evento?.("vuelta"), 0);
    if (Object.keys(c).length) anotar(c);
  }
  prev = ahora;
}

const dur = (ms) => { const m = Math.round(ms / 60000); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; };
export function textoResumen(s, pj) {
  if (!s) return "";
  const l = [`Resumen de la sesión — ${pj || "personaje"}`, `${new Date(s.inicio).toLocaleDateString()} · ${dur((s.ultimo || s.inicio) - s.inicio)} de juego`,
    `🎲 ${s.tiradas} tiradas · ${s.n20} veces 20 natural · ${s.n1} veces 1 natural`,
    `${s.danoHecho} de daño hecho (si todos impactaron) · ${s.criticos} críticos`,
    `${s.recibido} de daño recibido · 💚 ${s.curado} PG curados`];
  if (s.espacios) l.push(`${s.espacios} espacios de conjuro gastados`);
  if (s.insp || s.xp || s.niveles) l.push(`${[s.insp && `${s.insp} inspiración`, s.xp && `${s.xp} XP`, s.niveles && `${s.niveles} nivel${s.niveles > 1 ? "es" : ""} subido${s.niveles > 1 ? "s" : ""}`].filter(Boolean).join(" · ")}`);
  if (s.mejor) l.push(`Mejor tirada: ${s.mejor.n} en ${s.mejor.t}`);
  return l.join("\n");
}

function capa() {
  let c = document.getElementById("mr-sesion-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-sesion-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
function pintar() {
  const o = todas()[activo()] || {}, s = actual(), pj = H()?.getD()?.nombre || "";
  const tx = textoResumen(s, pj), ant = o.anterior ? textoResumen(o.anterior, pj) : "";
  capa().innerHTML = `<div class="mr-ventana mr-sesion" role="dialog" aria-label="Resumen de la sesión"><div class="mr-pj-cab"><h2>Resumen de la sesión</h2><button type="button" data-mr-sesion-cerrar aria-label="Cerrar">✕</button></div>
    <pre class="mr-sesion-t">${esc(tx)}</pre>
    <div class="mr-fila"><button data-mr-sesion-copiar>Copiar (para Discord)</button><button data-mr-sesion-nueva>Empezar sesión nueva</button></div>
    ${ant ? `<details><summary>Sesión anterior</summary><pre class="mr-sesion-t">${esc(ant)}</pre></details>` : ""}
    <p class="mr-nota">Se guarda solo en este navegador. Tras 6 horas sin jugar empieza una sesión nueva sola.</p></div>`;
}

export function iniciarSesion(o = {}) {
  const avisar = o.avisar || (() => {});
  window.__sesion = { anotar, texto: () => textoResumen(actual(), H()?.getD()?.nombre), datos: () => actual() };
  setInterval(() => {
    vigilar();
    const f = window.__tirarNotacion;
    if (f && !f.__sesion) {
      const g = async (n, l) => {
        const r = await f(n, l);
        if (document.body.dataset.sys === "d20") {
          const d20 = /^1d20/i.test(String(n).replace(/\s+/g, "")) ? r.valores?.[0] : null;
          anotar({ tiradas: 1, n20: d20 === 20 ? 1 : 0, n1: d20 === 1 ? 1 : 0, mejor: { n: r.total, t: l } });
        }
        return r;
      };
      g.__sesion = true; window.__tirarNotacion = g;
    }
  }, 1500);
  document.addEventListener("click", async (ev) => {
    const t = ev.target;
    if (t.closest("[data-mr-sesion]")) { const m = document.getElementById("mr-menu"); if (m) m.hidden = true; pintar(); capa().hidden = false; return; }
    if (t.id === "mr-sesion-capa" || t.closest("[data-mr-sesion-cerrar]")) { capa().hidden = true; return; }
    if (t.closest("[data-mr-sesion-nueva]")) { const b = t.closest("button"); if (!b.dataset.armado) { b.dataset.armado = 1; b.textContent = "¿Seguro? Pulsa otra vez"; return; } const all = todas(), k = activo(); all[k] = { anterior: actual(), actual: nueva() }; guardarTodas(all); pintar(); return; }
    if (t.closest("[data-mr-sesion-copiar]")) { try { await navigator.clipboard.writeText(textoResumen(actual(), H()?.getD()?.nombre)); avisar("Resumen copiado."); } catch { avisar("No pude copiar: selecciona el texto y cópialo a mano.", "WARNING"); } }
  });
}
