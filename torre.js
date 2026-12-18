// Torre de dados del máster: tiradas secretas con animación (los dados caen por la torre y
// quedan en la bandeja), historial de la sesión y «Revelar» para mostrar una tirada a la mesa.
// Las tiradas son locales (nadie más las ve); revelar manda un aviso a los jugadores.
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const REVELAR = "rodeo.mesaderol.hojas/revelar";
const CLAVE = "mr-torre";
const DADOS = [4, 6, 8, 10, 12, 20, 100];
let OBR = null, avisar = () => {}, pedido = { dados: {}, mod: 0, v: 0, et: "" }, cayendo = null;

// Formas de los dados (SVG) y dibujo de la torre.
const FORMA = {
  4: '<polygon points="20,3 37,35 3,35"/><path d="M20 3 20 35M20 35 3 35" class="l"/>',
  6: '<rect x="5" y="5" width="30" height="30" rx="5"/>',
  8: '<polygon points="20,2 38,20 20,38 2,20"/><path d="M2 20H38" class="l"/>',
  10: '<polygon points="20,2 37,16 32,36 8,36 3,16"/><path d="M3 16 20 24 37 16M20 24V36" class="l"/>',
  12: '<polygon points="20,2 37,14 31,36 9,36 3,14"/><polygon points="20,10 29,17 26,28 14,28 11,17" class="l"/>',
  20: '<polygon points="20,1 37,10 37,30 20,39 3,30 3,10"/><path d="M20 1 9 27H31ZM3 10 9 27 3 30M37 10 31 27 37 30M9 27 20 39 31 27" class="l"/>',
  100: '<polygon points="20,2 37,16 32,36 8,36 3,16"/><path d="M3 16 20 24 37 16M20 24V36" class="l"/>',
};
const dadoHtml = (c, i, cae) => `<span class="mr-dado t${c.n}${cae ? " cae" : ""}" style="--i:${i};--dx:${(i % 2 ? 1 : -1) * (8 + 10 * (i % 3))}px"${c.x != null ? ` title="El otro d20 sacó ${c.x}"` : ""}><svg viewBox="0 0 40 40">${FORMA[c.n] || FORMA[6]}</svg><b>${c.v}</b></span>`;
const TORRE_SVG = `<svg class="mr-torre-svg" viewBox="0 0 160 210" aria-hidden="true">
  <defs>
    <linearGradient id="mrtp" x1="0" x2="1"><stop offset="0" stop-color="#4b443d"/><stop offset=".45" stop-color="#8a7f72"/><stop offset=".7" stop-color="#6e655b"/><stop offset="1" stop-color="#3d3731"/></linearGradient>
    <pattern id="mrtl" width="24" height="14" patternUnits="userSpaceOnUse"><path d="M0 13.5H24M12 0V7M0 7H24M0 7V14M24 7V14" stroke="#2c2621" stroke-width="1.2" fill="none" opacity=".55"/></pattern>
    <radialGradient id="mrtv" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#ffcf6b"/><stop offset=".5" stop-color="#e08a1e"/><stop offset="1" stop-color="#5a2a08"/></radialGradient>
  </defs>
  <path d="M30 34h100v170H30z" fill="url(#mrtp)"/><path d="M30 34h100v170H30z" fill="url(#mrtl)"/>
  <path d="M22 14h18v10h12V14h18v10h12V14h18v10h12V14h18v26H22z" fill="url(#mrtp)" stroke="#2c2621" stroke-width="1.5"/>
  <path d="M22 40h116v6H22z" fill="#2c2621" opacity=".6"/>
  <path d="M68 64a12 12 0 0 1 24 0v26H68z" fill="url(#mrtv)" stroke="#2c2621" stroke-width="2"/><path d="M80 52v38M68 74h24" stroke="#2c2621" stroke-width="2"/>
  <path d="M30 34v160M130 34v160" stroke="#2c2621" stroke-width="2"/>
  <path d="M2 210 22 184H138L158 210Z" fill="url(#mrtp)"/><path d="M2 210 22 184H138L158 210Z" fill="url(#mrtl)"/><path d="M2 210 22 184H138L158 210ZM14 194H146" fill="none" stroke="#2c2621" stroke-width="2"/>
  <path d="M52 210v-26a28 28 0 0 1 56 0v26z" fill="#140f0b" stroke="#2c2621" stroke-width="2"/><path d="M56 210l6-14h36l6 14z" fill="#173222" opacity=".8"/>
  <path d="M140 14v-12l14 5-14 5" fill="#c8282f" stroke="#2c2621"/><path d="M140 2v12" stroke="#2c2621" stroke-width="2"/>
</svg>`;
// Torre del skin «Pergamino»: torre del archimago (tejado cónico con estrellas, runas que brillan).
const TORRE_MAGO = `<svg class="mr-torre-svg" viewBox="0 0 160 210" aria-hidden="true">
  <defs>
    <linearGradient id="mrmp" x1="0" x2="1"><stop offset="0" stop-color="#2d2a4a"/><stop offset=".45" stop-color="#5b5690"/><stop offset=".75" stop-color="#3f3b6b"/><stop offset="1" stop-color="#211f38"/></linearGradient>
    <linearGradient id="mrmt" x1="0" x2="1"><stop offset="0" stop-color="#1c2a6b"/><stop offset=".5" stop-color="#3550b8"/><stop offset="1" stop-color="#16205a"/></linearGradient>
    <pattern id="mrml" width="20" height="12" patternUnits="userSpaceOnUse"><path d="M0 11.5H20M10 0V6M0 6H20M0 6V12M20 6V12" stroke="#17152b" stroke-width="1" fill="none" opacity=".5"/></pattern>
    <radialGradient id="mrmv" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#e9f3ff"/><stop offset=".5" stop-color="#8fd0ff"/><stop offset="1" stop-color="#2a5bb8"/></radialGradient>
  </defs>
  <path d="M42 70h76v136H42z" fill="url(#mrmp)"/><path d="M42 70h76v136H42z" fill="url(#mrml)"/>
  <path d="M80 2 128 72H32z" fill="url(#mrmt)" stroke="#0f163d" stroke-width="2"/>
  <g fill="#ffe9a3" class="mr-mago-est"><circle cx="66" cy="50" r="1.8"/><circle cx="92" cy="40" r="1.4"/><circle cx="80" cy="60" r="1.6"/><circle cx="104" cy="62" r="1.3"/><circle cx="74" cy="30" r="1.2"/></g>
  <path d="M86 22a7 7 0 1 0 6 10 6 6 0 1 1-6-10z" fill="#ffe9a3"/>
  <circle cx="80" cy="98" r="12" fill="url(#mrmv)" stroke="#17152b" stroke-width="2" class="mr-mago-ojo"/><path d="M80 86v24M68 98h24" stroke="#17152b" stroke-width="1.5"/>
  <g class="mr-mago-runas" fill="none" stroke="#9fe0ff" stroke-width="1.6" stroke-linecap="round"><path d="M56 130l6-8 6 8M60 140h8"/><path d="M94 128v12M90 134h8"/><path d="M58 160l8 6-8 6"/><path d="M96 158a4 4 0 1 1 0 8"/></g>
  <path d="M42 70v120M118 70v120" stroke="#17152b" stroke-width="2"/>
  <path d="M2 210 30 188H130L158 210Z" fill="url(#mrmp)"/><path d="M2 210 30 188H130L158 210Z" fill="url(#mrml)"/><path d="M2 210 30 188H130L158 210ZM17 199H143" fill="none" stroke="#17152b" stroke-width="2"/>
  <g class="mr-mago-runas" fill="none" stroke="#9fe0ff" stroke-width="1.4" stroke-linecap="round"><path d="M28 204l4-6 4 6M124 198v8M120 202h8"/></g>
  <path d="M60 210v-24a20 20 0 0 1 40 0v24z" fill="#0b0a18" stroke="#17152b" stroke-width="2"/><path d="M63 210l5-12h24l5 12z" fill="#dcc69a" opacity=".55"/>
</svg>`;
// Torre del skin «Forja de guerra»: horno de hierro con chimenea humeante y boca encendida.
const TORRE_FORJA = `<svg class="mr-torre-svg" viewBox="0 0 160 210" aria-hidden="true">
  <defs>
    <linearGradient id="mrfp" x1="0" x2="1"><stop offset="0" stop-color="#1e1e22"/><stop offset=".4" stop-color="#5d5d66"/><stop offset=".6" stop-color="#46464e"/><stop offset="1" stop-color="#18181b"/></linearGradient>
    <radialGradient id="mrff" cx=".5" cy=".75" r=".75"><stop offset="0" stop-color="#fff3b0"/><stop offset=".35" stop-color="#ffb02e"/><stop offset=".7" stop-color="#e2470f"/><stop offset="1" stop-color="#3a0d02"/></radialGradient>
  </defs>
  <g class="mr-forja-humo" fill="#8d8d95" opacity=".55"><circle cx="118" cy="10" r="6"/><circle cx="124" cy="4" r="4"/><circle cx="112" cy="2" r="3"/></g>
  <path d="M108 16h20v30h-20z" fill="url(#mrfp)" stroke="#0c0c0e" stroke-width="2"/>
  <path d="M28 46h104l-6 160H34z" fill="url(#mrfp)" stroke="#0c0c0e" stroke-width="2"/>
  <path d="M24 40h112v12H24zM30 110h100v8H30z" fill="#2b2b30" stroke="#0c0c0e" stroke-width="2"/>
  <g fill="#9a9aa3" stroke="#0c0c0e" stroke-width=".8"><circle cx="32" cy="46" r="3"/><circle cx="128" cy="46" r="3"/><circle cx="36" cy="114" r="2.5"/><circle cx="124" cy="114" r="2.5"/><circle cx="56" cy="46" r="2.5"/><circle cx="80" cy="46" r="2.5"/><circle cx="104" cy="46" r="2.5"/></g>
  <path d="M52 64h56v36H52z" fill="#141416" stroke="#0c0c0e" stroke-width="2"/><path d="M60 64v36M70 64v36M80 64v36M90 64v36M100 64v36" stroke="#5d5d66" stroke-width="3"/>
  <path d="M2 210 20 190H140L158 210Z" fill="url(#mrfp)" stroke="#0c0c0e" stroke-width="2"/><path d="M12 200H148" stroke="#0c0c0e" stroke-width="2"/><g fill="#9a9aa3" stroke="#0c0c0e" stroke-width=".8"><circle cx="22" cy="204" r="2.5"/><circle cx="138" cy="204" r="2.5"/><circle cx="30" cy="195" r="2"/><circle cx="130" cy="195" r="2"/></g>
  <path d="M50 210v-44a30 30 0 0 1 60 0v44z" fill="url(#mrff)" stroke="#0c0c0e" stroke-width="3" class="mr-forja-boca"/>
  <path d="M58 150l-4 6h52l-4-6z" fill="#2b2b30" stroke="#0c0c0e" stroke-width="2"/>
</svg>`;
const TORRES = { "": TORRE_SVG, pergamino: TORRE_MAGO, forja: TORRE_FORJA };
const skinTorre = () => { const k = window.__skinFichas?.() || ""; return TORRES[k] ? k : ""; };
// Partículas al caer: brillos (archimago) o chispas (forja).
const particulas = (k, n) => (k === "forja" ? Array.from({ length: 10 }, (_, i) => `<i class="mr-chispa" style="--a:${i * 36 + Math.random() * 20}deg;--d:${900 + Math.random() * 300}ms"></i>`).join("")
  : k === "pergamino" ? Array.from({ length: 8 }, (_, i) => `<i class="mr-brillo" style="--x:${10 + Math.random() * 80}%;--y:${10 + Math.random() * 70}%;--d:${300 + i * 140}ms"></i>`).join("") : "");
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
      <div class="mr-torre-dibujo${cayendo ? " tirando" : ""}" data-torre="${skinTorre() || "piedra"}" aria-hidden="true">${TORRES[skinTorre()]}<div class="mr-torre-bandeja" id="mr-torre-bandeja">${cayendo || (h[0] ? h[0].caras.map((c, i) => dadoHtml(c, i, false)).join("") + `<em class="mr-torre-total">${h[0].total}</em>` : "")}</div></div>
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
      const fin = 1100 + r.caras.length * 120;
      cayendo = particulas(skinTorre()) + r.caras.map((c, i) => dadoHtml(c, i, true)).join("") + `<em class="mr-torre-total cae" style="animation-delay:${fin}ms">${r.total}</em>`;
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
.mr-torre{display:grid;grid-template-columns:170px 1fr;gap:14px;align-items:start}
.mr-torre-dibujo{position:relative;width:170px;padding-top:4px}
.mr-torre-svg{position:relative;z-index:2;display:block;width:170px;height:223px;margin:0 auto -14px;filter:drop-shadow(0 6px 6px rgb(0 0 0/.35))}
.mr-torre-dibujo.tirando .mr-torre-svg{animation:mr-temblor .9s ease-in-out}
@keyframes mr-temblor{0%,100%{transform:none}15%{transform:translateX(-2px) rotate(-.6deg)}35%{transform:translateX(2px) rotate(.6deg)}55%{transform:translateX(-1px)}75%{transform:translateX(1px)}}
.mr-torre-bandeja{position:relative;z-index:1;min-height:74px;display:flex;flex-wrap:wrap;gap:5px;align-content:center;justify-content:center;padding:16px 8px 8px;
  background:linear-gradient(#6b4423,#4a2c15);border:3px solid #2c1a0c;border-radius:6px 6px 14px 14px;box-shadow:inset 0 6px 10px rgb(0 0 0/.55),0 3px 0 #2c1a0c}
.mr-torre-bandeja::before{content:"";position:absolute;inset:8px 6px 6px;border-radius:4px 4px 10px 10px;background:radial-gradient(ellipse at 50% 30%,#2f5a3a,#173222);box-shadow:inset 0 2px 8px rgb(0 0 0/.6);z-index:-1}
.mr-dado{position:relative;width:38px;height:38px;display:grid;place-items:center}
.mr-dado svg{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 2px 1px rgb(0 0 0/.5))}
.mr-dado svg>*:not(.l){fill:#f2e6c9;stroke:#5b4a2a;stroke-width:1.4;stroke-linejoin:round}
.mr-dado svg .l{fill:none;stroke:#5b4a2a;stroke-width:.9;opacity:.45}
.mr-dado.t20 svg>*:not(.l){fill:#e9b730}.mr-dado.t4 svg>*:not(.l){fill:#e98b6d}.mr-dado.t8 svg>*:not(.l){fill:#9fc6e8}
.mr-dado.t10 svg>*:not(.l),.mr-dado.t100 svg>*:not(.l){fill:#b7a3e0}.mr-dado.t12 svg>*:not(.l){fill:#9ad3a8}
.mr-dado b{position:relative;font:800 14px/1 system-ui;color:#1d1a17;text-shadow:0 1px 0 rgb(255 255 255/.5)}
.mr-dado.t4 b{margin-top:10px}
.mr-dado.cae{animation:mr-sale .95s cubic-bezier(.25,.8,.35,1) both;animation-delay:calc(var(--i) * 120ms)}
.mr-dado.cae b{animation:mr-ver .25s ease-out both;animation-delay:calc(1000ms + var(--i) * 120ms)}
@keyframes mr-sale{0%{transform:translate(0,-120px) rotate(0) scale(.7);opacity:0}30%{transform:translate(0,-60px) rotate(240deg) scale(.8);opacity:0}
  45%{transform:translate(calc(var(--dx) * -1),-8px) rotate(400deg);opacity:1}65%{transform:translate(var(--dx),-18px) rotate(560deg)}
  82%{transform:translate(calc(var(--dx) * .4),0) rotate(680deg)}92%{transform:translate(0,-4px) rotate(710deg)}100%{transform:none}}
@keyframes mr-ver{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:none}}
.mr-torre-total{position:absolute;right:-8px;bottom:-14px;z-index:3;font:800 22px system-ui;font-style:normal;color:#fff;background:#c8282f;border:2px solid #fff;border-radius:999px;padding:1px 11px;box-shadow:0 3px 8px rgb(0 0 0/.4)}
.mr-torre-total.cae{animation:mr-total .35s cubic-bezier(.3,1.6,.5,1) both}
@keyframes mr-total{from{transform:scale(0)}to{transform:none}}
@media(prefers-reduced-motion:reduce){.mr-dado.cae,.mr-dado.cae b,.mr-torre-total.cae,.mr-torre-dibujo.tirando .mr-torre-svg{animation:none}}
.mr-torre-der{display:grid;gap:6px}
.mr-torre-dados{display:flex;flex-wrap:wrap;gap:4px}.mr-torre-dados button{position:relative;padding:5px 8px}
.mr-torre-dados button.on{font-weight:700;background:color-mix(in srgb,currentColor 14%,transparent)}
.mr-torre-dados b{position:absolute;top:-7px;right:-6px;font-size:10px;background:#c8282f;color:#fff;border-radius:999px;padding:0 5px}
.mr-torre-h{list-style:none;padding:0;margin:4px 0;display:grid;gap:4px}
.mr-torre-h li{display:flex;justify-content:space-between;gap:8px;align-items:center;font-size:13px;border-bottom:1px dotted var(--line,#ccc);padding-bottom:3px}
.mr-torre-h small{display:block;opacity:.65;font-size:11px}.mr-torre-h b{font-size:16px;margin-right:4px}
@media(max-width:460px){.mr-torre{grid-template-columns:1fr}.mr-torre-dibujo{margin:0 auto}}

/* Torre del archimago (Pergamino) */
[data-torre=pergamino] .mr-torre-bandeja{background:linear-gradient(#7a5530,#523618);border-color:#2e1d0b}
[data-torre=pergamino] .mr-torre-bandeja::before{background:radial-gradient(ellipse at 50% 35%,#f6ead0,#dcc69a);box-shadow:inset 0 2px 10px rgb(80 50 10/.45)}
[data-torre=pergamino] .mr-dado svg>*:not(.l){fill:#fbf4e3!important;stroke:#3b2a14}
[data-torre=pergamino] .mr-dado b{font-family:"EB Garamond",Georgia,serif;font-size:16px;color:#2a1a5e}
[data-torre=pergamino] .mr-dado.cae{animation-name:mr-flota;animation-duration:1.3s;animation-timing-function:ease-in-out}
[data-torre=pergamino] .mr-dado.cae b{animation-delay:calc(1350ms + var(--i) * 120ms)}
[data-torre=pergamino] .mr-dado.cae svg{animation:mr-aura 1.4s ease-out both;animation-delay:calc(var(--i) * 120ms)}
@keyframes mr-flota{0%{transform:translate(0,-120px) rotate(0) scale(.6);opacity:0}35%{transform:translate(0,-50px) rotate(120deg) scale(.8);opacity:0}
  55%{transform:translate(calc(var(--dx) * -1),-26px) rotate(200deg);opacity:1}80%{transform:translate(var(--dx),-6px) rotate(320deg)}100%{transform:none}}
@keyframes mr-aura{0%,50%{filter:drop-shadow(0 0 0 #8fd0ff)}75%{filter:drop-shadow(0 0 8px #8fd0ff) drop-shadow(0 0 3px #fff)}100%{filter:drop-shadow(0 2px 1px rgb(0 0 0/.4))}}
.mr-mago-runas{animation:mr-runa 2.4s ease-in-out infinite}.mr-mago-est{animation:mr-runa 3s ease-in-out infinite reverse}
[data-torre=pergamino].tirando .mr-mago-runas{animation:mr-runa .35s ease-in-out 4}
@keyframes mr-runa{0%,100%{opacity:.35}50%{opacity:1}}
[data-torre=pergamino].tirando .mr-torre-svg{animation:mr-levita 1.2s ease-in-out}
@keyframes mr-levita{0%,100%{transform:none}40%{transform:translateY(-4px)}}
.mr-brillo{position:absolute;left:var(--x);top:var(--y);width:6px;height:6px;border-radius:50%;background:#fff;box-shadow:0 0 6px 2px #8fd0ff;opacity:0;animation:mr-brilla .9s ease-out both;animation-delay:var(--d);pointer-events:none;z-index:3}
@keyframes mr-brilla{0%{opacity:0;transform:scale(.2)}40%{opacity:1;transform:scale(1.4)}100%{opacity:0;transform:scale(.4) translateY(-14px)}}
/* Torre de la forja (Forja de guerra) */
[data-torre=forja] .mr-torre-bandeja{background:linear-gradient(#3a3a40,#1d1d21);border-color:#0c0c0e;border-radius:4px 4px 8px 8px}
[data-torre=forja] .mr-torre-bandeja::before{background:radial-gradient(ellipse at 50% 80%,#ff7a1a 0,#8a1d06 35%,#2a0c05 70%);box-shadow:inset 0 2px 10px rgb(0 0 0/.8)}
[data-torre=forja] .mr-dado svg>*:not(.l){fill:#3b3b42!important;stroke:#0c0c0e}
[data-torre=forja] .mr-dado svg .l{stroke:#9a9aa3}
[data-torre=forja] .mr-dado b{color:#ffcc66;text-shadow:0 0 6px #ff6a00,0 0 2px #ff6a00;font-family:Impact,"Arial Black",sans-serif;font-weight:400;font-size:16px}
[data-torre=forja] .mr-dado.cae{animation-name:mr-golpe-f;animation-duration:.8s;animation-timing-function:cubic-bezier(.5,0,.6,1)}
[data-torre=forja] .mr-dado.cae b{animation-delay:calc(850ms + var(--i) * 120ms)}
@keyframes mr-golpe-f{0%{transform:translate(0,-120px) rotate(0);opacity:0}40%{transform:translate(0,-40px) rotate(260deg);opacity:0}
  60%{transform:translate(calc(var(--dx) * -.5),0) rotate(420deg) scale(1.08,.9);opacity:1}72%{transform:translate(0,-14px) rotate(470deg)}86%{transform:translate(calc(var(--dx) * .3),0) scale(1.04,.95)}100%{transform:none}}
.mr-forja-boca{animation:mr-fuego 1.6s ease-in-out infinite}
[data-torre=forja].tirando .mr-forja-boca{animation:mr-fuego .2s ease-in-out 6}
@keyframes mr-fuego{0%,100%{filter:brightness(1)}50%{filter:brightness(1.35)}}
.mr-forja-humo{animation:mr-humo 3s ease-out infinite;transform-box:fill-box}
@keyframes mr-humo{0%{transform:translateY(6px);opacity:.1}40%{opacity:.6}100%{transform:translateY(-10px);opacity:0}}
[data-torre=forja].tirando .mr-torre-svg{animation:mr-sacude .6s ease-in-out}
@keyframes mr-sacude{0%,100%{transform:none}20%{transform:translate(-3px,1px)}40%{transform:translate(3px,-1px)}60%{transform:translate(-2px,0)}80%{transform:translate(2px,1px)}}
.mr-chispa{position:absolute;left:50%;top:12px;width:3px;height:8px;border-radius:2px;background:#ffd36b;box-shadow:0 0 5px 1px #ff7a1a;opacity:0;transform-origin:50% 100%;
  animation:mr-chispa .6s ease-out both;animation-delay:var(--d);pointer-events:none;z-index:3}
@keyframes mr-chispa{0%{opacity:1;transform:rotate(var(--a)) translateY(0)}100%{opacity:0;transform:rotate(var(--a)) translateY(-46px) scaleY(.4)}}
[data-torre=forja] .mr-torre-total{background:#8e1b1b;border-color:#ffb02e;box-shadow:0 0 12px #ff6a00}
[data-torre=pergamino] .mr-torre-total{background:#2a1a5e;border-color:#ffe9a3;font-family:"EB Garamond",Georgia,serif}
@media(prefers-reduced-motion:reduce){.mr-chispa,.mr-brillo,.mr-mago-runas,.mr-mago-est,.mr-forja-humo,.mr-forja-boca{animation:none!important}}
`;
