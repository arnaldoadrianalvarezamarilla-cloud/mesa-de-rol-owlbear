// Torre de dados del máster: tiradas secretas con animación (los dados caen por la torre y
// quedan en la bandeja), historial de la sesión y «Revelar» para mostrar una tirada a la mesa.
// Las tiradas son locales (nadie más las ve); revelar manda un aviso a los jugadores.
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const REVELAR = "rodeo.mesaderol.hojas/revelar";
const CLAVE = "mr-torre";
const DADOS = [4, 6, 8, 10, 12, 20, 100];
let OBR = null, avisar = () => {}, pedido = { dados: {}, mod: 0, v: 0, et: "" }, cayendo = null;

const leer = () => { try { const h = JSON.parse(sessionStorage.getItem(CLAVE) || "[]"); return Array.isArray(h) ? h : []; } catch { return []; } };
const guardar = (h) => { try { sessionStorage.setItem(CLAVE, JSON.stringify(h.slice(0, 40))); } catch {} };
const d = (n) => 1 + Math.floor(Math.random() * n);

export function notacionTorre(p = pedido) {
  const t = Object.entries(p.dados).filter(([, c]) => c > 0).map(([n, c]) => `${c}d${n}`);
  if (!t.length) return "";
  return t.join("+") + (p.mod ? (p.mod > 0 ? "+" : "") + p.mod : "");
}
// Tira una notación simple (2d6+1d8+3). Con ventaja/desventaja, el primer d20 se tira dos veces.
export function tirarTorre(notacion, v = 0) {
  const caras = [], partes = [];
  let total = 0, v20 = false;
  for (const x of notacion.replace(/\s+/g, "").match(/[+-]?[^+-]+/g) || []) {
    const m = /^([+-]?)(\d*)d(\d+)$/i.exec(x);
    if (!m) { const n = +x || 0; total += n; partes.push(n); continue; }
    const s = m[1] === "-" ? -1 : 1, lados = +m[3], vs = [];
    for (let i = 0; i < (+m[2] || 1); i++) {
      let a = d(lados), otro = null;
      if (lados === 20 && v && !v20) { v20 = true; otro = d(20); const k = v > 0 ? Math.max(a, otro) : Math.min(a, otro); caras.push({ n: 20, v: k, x: a === k ? otro : a }); a = k; }
      else caras.push({ n: lados, v: a });
      vs.push(a);
    }
    total += s * vs.reduce((q, w) => q + w, 0); partes.push(`[${vs.join(", ")}]`);
  }
  return { total, caras, texto: `${partes.join(" + ")} = ${total}` };
}

function tiradaHtml(t, i) {
  return `<li><span class="mr-torre-h-t"><b>${esc(t.total)}</b> ${esc(t.et || "Tirada")} <small>${esc(t.n)}${t.v ? (t.v > 0 ? " · ventaja" : " · desventaja") : ""} · ${esc(t.hora)}</small></span>
    <button type="button" data-mr-torre-rev="${i}" ${t.rev ? "disabled" : ""} title="Mostrar a la mesa">${t.rev ? "👁 Revelada" : "👁 Revelar"}</button></li>`;
}
export function torreHtml() {
  const h = leer(), n = notacionTorre();
  return `<div class="mr-torre">
    <div class="mr-torre-izq">
      <div class="mr-torre-dibujo" aria-hidden="true"><div class="mr-torre-almena"></div><div class="mr-torre-cuerpo"><i></i><i></i><i></i></div><div class="mr-torre-bandeja" id="mr-torre-bandeja">${cayendo || (h[0] ? h[0].caras.map((c) => `<span class="mr-dado d${c.n}" data-x="${c.x ?? ""}">${c.v}</span>`).join("") + `<em class="mr-torre-total">${h[0].total}</em>` : "")}</div></div>
    </div>
    <div class="mr-torre-der">
      <div class="mr-torre-dados">${DADOS.map((x) => `<button type="button" data-mr-torre-d="${x}" class="${pedido.dados[x] ? "on" : ""}">d${x}${pedido.dados[x] ? `<b>${pedido.dados[x]}</b>` : ""}</button>`).join("")}</div>
      <div class="mr-fila"><label>Mod. <input type="number" data-mr-torre-mod value="${pedido.mod}" style="width:56px"></label>
        <select data-mr-torre-v aria-label="Ventaja"><option value="0">Normal</option><option value="1" ${pedido.v > 0 ? "selected" : ""}>Ventaja</option><option value="-1" ${pedido.v < 0 ? "selected" : ""}>Desventaja</option></select></div>
      <input data-mr-torre-et placeholder="¿Para qué? (Sigilo del ogro…)" value="${esc(pedido.et)}" aria-label="Etiqueta">
      <div class="mr-fila"><button type="button" class="mr-prim" data-mr-torre-tirar ${n ? "" : "disabled"}>🗼 Tirar ${esc(n || "")}</button><button type="button" data-mr-torre-limpiar>Limpiar</button></div>
      <p class="mr-nota">Solo tú ves estas tiradas. «Revelar» la muestra a toda la mesa.</p>
    </div></div>
    <h3>Historial de la sesión</h3>${h.length ? `<ul class="mr-torre-h">${h.map(tiradaHtml).join("")}</ul><button type="button" class="mr-bes-volver" data-mr-torre-borrar>Borrar historial</button>` : `<p class="mr-vacio">Aún no tiraste nada en la torre.</p>`}`;
}

export function iniciarTorre(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar; const repintar = o.repintar || (() => {});
  try { OBR.broadcast.onMessage(REVELAR, ({ data }) => { if (data?.texto) OBR.notification.show(String(data.texto).slice(0, 200), "INFO"); }); } catch {}
  document.addEventListener("input", (ev) => {
    if (ev.target.matches?.("[data-mr-torre-mod]")) pedido.mod = Math.max(-99, Math.min(99, Math.trunc(+ev.target.value || 0)));
    if (ev.target.matches?.("[data-mr-torre-et]")) pedido.et = ev.target.value.slice(0, 60);
    if (ev.target.matches?.("[data-mr-torre-mod]")) { const b = document.querySelector("[data-mr-torre-tirar]"); const n = notacionTorre(); if (b) { b.textContent = `🗼 Tirar ${n}`; b.disabled = !n; } }
  });
  document.addEventListener("change", (ev) => { if (ev.target.matches?.("[data-mr-torre-v]")) pedido.v = +ev.target.value; });
  document.addEventListener("contextmenu", (ev) => { // clic derecho en un dado: quitar uno
    const b = ev.target.closest?.("[data-mr-torre-d]"); if (!b) return; ev.preventDefault();
    const n = b.dataset.mrTorreD; pedido.dados[n] = Math.max(0, (pedido.dados[n] || 0) - 1); repintar();
  });
  document.addEventListener("click", async (ev) => {
    const t = ev.target;
    const b = t.closest("[data-mr-torre-d]"); if (b) { const n = b.dataset.mrTorreD; pedido.dados[n] = Math.min(20, (pedido.dados[n] || 0) + 1); return repintar(); }
    if (t.closest("[data-mr-torre-limpiar]")) { pedido = { dados: {}, mod: 0, v: 0, et: "" }; return repintar(); }
    if (t.closest("[data-mr-torre-borrar]")) { guardar([]); return repintar(); }
    if (t.closest("[data-mr-torre-tirar]")) {
      const n = notacionTorre(); if (!n) return;
      const r = tirarTorre(n, pedido.v), h = leer();
      h.unshift({ n, v: pedido.v, et: pedido.et, total: r.total, caras: r.caras, texto: r.texto, hora: new Date().toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" }) });
      guardar(h);
      // animación: los dados caen por la torre y luego aparece el total
      cayendo = r.caras.map((c, i) => `<span class="mr-dado d${c.n} cae" style="animation-delay:${i * 90}ms" data-x="${c.x ?? ""}">${c.v}</span>`).join("") + `<em class="mr-torre-total" style="animation-delay:${600 + r.caras.length * 90}ms">${r.total}</em>`;
      repintar(); cayendo = null;
      return;
    }
    const rv = t.closest("[data-mr-torre-rev]");
    if (rv) {
      const h = leer(), x = h[+rv.dataset.mrTorreRev]; if (!x) return;
      const texto = `🗼 El máster revela: ${x.et || "tirada"} (${x.n}) → ${x.texto}`;
      try { await OBR.broadcast.sendMessage(REVELAR, { texto }, { destination: "ALL" }); } catch {}
      x.rev = 1; guardar(h); avisar("Tirada revelada a la mesa."); repintar();
    }
  });
}

export const CSS_TORRE = `
.mr-torre{display:grid;grid-template-columns:150px 1fr;gap:14px;align-items:start}
.mr-torre-dibujo{position:relative;width:150px}
.mr-torre-almena{height:16px;margin:0 14px;background:repeating-linear-gradient(90deg,#5b5147 0 18px,transparent 18px 26px)}
.mr-torre-cuerpo{height:150px;margin:0 14px;background:linear-gradient(90deg,#4a423a,#6d6257 45%,#4a423a);border-radius:4px 4px 0 0;position:relative;box-shadow:inset 0 0 0 2px #3a332d}
.mr-torre-cuerpo i{position:absolute;left:12px;right:12px;height:6px;background:#2b2520;border-radius:3px;transform:rotate(-12deg)}
.mr-torre-cuerpo i:nth-child(1){top:30px}.mr-torre-cuerpo i:nth-child(2){top:70px;transform:rotate(12deg)}.mr-torre-cuerpo i:nth-child(3){top:110px}
.mr-torre-bandeja{min-height:58px;display:flex;flex-wrap:wrap;gap:4px;align-content:flex-start;justify-content:center;padding:6px;background:#3a2f26;border-radius:0 0 10px 10px;box-shadow:inset 0 3px 6px rgb(0 0 0/.5);position:relative}
.mr-dado{display:grid;place-items:center;min-width:28px;height:28px;padding:0 3px;font:700 13px system-ui;color:#1d1a17;background:#f2e6c9;border-radius:6px;box-shadow:0 2px 0 #b9a77f}
.mr-dado.d20{clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);border-radius:0;min-width:32px;height:32px;background:#e9b730}
.mr-dado.d4{clip-path:polygon(50% 0,100% 100%,0 100%);border-radius:0;padding-top:8px}
.mr-dado.d8,.mr-dado.d10,.mr-dado.d12{background:#cfe0f2}.mr-dado.d100{background:#e2d4f0}
.mr-dado[data-x]:not([data-x=""])::after{content:attr(data-x);position:absolute;transform:translate(15px,-13px);font-size:9px;opacity:.6;color:#fff}
.mr-dado.cae{animation:mr-cae .75s cubic-bezier(.3,.7,.4,1) both}
@keyframes mr-cae{0%{transform:translate(0,-190px) rotate(0);opacity:0}20%{opacity:1}40%{transform:translate(28px,-140px) rotate(200deg)}65%{transform:translate(-24px,-80px) rotate(420deg)}85%{transform:translate(10px,-20px) rotate(620deg)}100%{transform:none}}
.mr-torre-total{position:absolute;right:-6px;top:-22px;font:700 22px system-ui;font-style:normal;color:#fff;background:#c8282f;border-radius:999px;padding:2px 10px;animation:mr-total .3s ease-out both}
@keyframes mr-total{from{transform:scale(0)}to{transform:none}}
@media(prefers-reduced-motion:reduce){.mr-dado.cae,.mr-torre-total{animation:none}}
.mr-torre-der{display:grid;gap:6px}
.mr-torre-dados{display:flex;flex-wrap:wrap;gap:4px}.mr-torre-dados button{position:relative;padding:5px 8px}
.mr-torre-dados button.on{font-weight:700;background:color-mix(in srgb,currentColor 14%,transparent)}
.mr-torre-dados b{position:absolute;top:-7px;right:-6px;font-size:10px;background:#c8282f;color:#fff;border-radius:999px;padding:0 5px}
.mr-torre-h{list-style:none;padding:0;margin:4px 0;display:grid;gap:4px}
.mr-torre-h li{display:flex;justify-content:space-between;gap:8px;align-items:center;font-size:13px;border-bottom:1px dotted var(--line,#ccc);padding-bottom:3px}
.mr-torre-h small{display:block;opacity:.65;font-size:11px}.mr-torre-h b{font-size:16px;margin-right:4px}
@media(max-width:460px){.mr-torre{grid-template-columns:1fr}.mr-torre-dibujo{margin:0 auto}}
`;
