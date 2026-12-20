// Recursos de clase, puntos de golpe (anillo de vida y PG temporales), descansos y dados de golpe.
// Reglas: SRD 5.1 (2014) y SRD 5.2.1 (2024), CC-BY-4.0. Textos propios.
// Los contadores se guardan en la hoja (D.recursos = { id: gastados }, D.dgGastados = { caras: n }).

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const md = (v) => Math.floor(((+v || 10) - 10) / 2);
const DG = { barbaro: 12, guerrero: 10, paladin: 10, explorador: 10, bardo: 8, clerigo: 8, druida: 8, monje: 8, picaro: 8, brujo: 8, hechicero: 6, mago: 6 };

// rec: "largo" (todo con descanso largo), "corto" (todo con corto o largo),
//      "uno" (todo con largo y uno con corto). tipo "reserva": un número de puntos, no casillas.
// usar: botón opcional que tira y aplica (cura propia).
const dadoBardo = (nv) => (nv >= 15 ? "d12" : nv >= 10 ? "d10" : nv >= 5 ? "d8" : "d6");
const nivelDe = (D, k) => { const mc = D.mcNiv; return Array.isArray(mc) && mc.length ? mc.filter((x) => x === k).length : D.nivel || 1; };
const R = {
  barbaro: () => [{ id: "furia", n: "Furia", desde: 1, max: (nv, e) => (e === "2014" && nv >= 20 ? 99 : nv >= 17 ? 6 : nv >= 12 ? 5 : nv >= 6 ? 4 : nv >= 3 ? 3 : 2), rec: (e) => (e === "2014" ? "largo" : "uno"), ayuda: "Acción adicional. Dura hasta 10 minutos." }],
  bardo: (D) => [{ id: "inspiracion", n: `Inspiración bárdica (${dadoBardo(nivelDe(D, "bardo"))})`, desde: 1, max: () => Math.max(1, md(D.ab?.car)), rec: (e, nv) => (nv >= 5 ? "corto" : "largo"), dar: "inspiracion", ayuda: `Acción adicional: un aliado a 18 m suma 1${dadoBardo(nivelDe(D, "bardo"))} a una prueba.` }],
  clerigo: () => [{ id: "canalizar", n: "Canalizar divinidad", desde: 2, max: (nv, e) => (e === "2014" ? (nv >= 18 ? 3 : nv >= 6 ? 2 : 1) : nv >= 18 ? 4 : nv >= 6 ? 3 : 2), rec: (e) => (e === "2014" ? "corto" : "uno") }],
  druida: () => [{ id: "forma", n: "Forma salvaje", desde: 2, max: (nv, e) => (e === "2014" ? (nv >= 20 ? 99 : 2) : nv >= 17 ? 4 : nv >= 6 ? 3 : 2), rec: (e) => (e === "2014" ? "corto" : "uno") }],
  guerrero: () => [
    { id: "aliento", n: "Segundo aliento", desde: 1, max: (nv, e) => (e === "2014" ? 1 : nv >= 10 ? 4 : nv >= 4 ? 3 : 2), rec: (e) => (e === "2014" ? "corto" : "uno"), cura: (nv) => `1d10+${nv}`, ayuda: "Acción adicional: recuperas 1d10 + nivel de guerrero PG." },
    { id: "oleada", n: "Oleada de acción", desde: 2, max: (nv) => (nv >= 17 ? 2 : 1), rec: () => "corto", ayuda: "Una acción extra en tu turno (solo una por turno)." },
    { id: "indomable", n: "Indomable", desde: 9, max: (nv) => (nv >= 17 ? 3 : nv >= 13 ? 2 : 1), rec: () => "largo", ayuda: "Repites una salvación fallida." },
  ],
  monje: (D) => [{ id: "ki", n: D.edicion === "2014" ? "Puntos de ki" : "Puntos de concentración", desde: 2, max: (nv) => nv, rec: () => "corto", ayuda: "Ráfaga de golpes, Defensa paciente, Paso del viento (1 punto cada uno)." }],
  paladin: () => [
    { id: "manos", n: "Imposición de manos", tipo: "reserva", desde: 1, max: (nv) => 5 * nv, rec: () => "largo", ayuda: "Acción (adicional en 2024): tocas a una criatura y le das PG de esta reserva." },
    { id: "canalizar", n: "Canalizar divinidad", desde: 3, max: (nv, e) => (e === "2014" ? 1 : nv >= 11 ? 3 : 2), rec: (e) => (e === "2014" ? "corto" : "uno") },
  ],
  explorador: () => [{ id: "marca", n: "Marca del cazador sin espacio", desde: 1, solo: "2024", max: (nv) => (nv >= 17 ? 6 : nv >= 13 ? 5 : nv >= 9 ? 4 : nv >= 5 ? 3 : 2), rec: () => "largo", ayuda: "Enemigo predilecto: lanzas Marca del cazador sin gastar espacio." }],
  hechicero: () => [
    { id: "innata", n: "Hechicería innata", desde: 1, solo: "2024", max: () => 2, rec: () => "largo", ayuda: "Acción adicional: 1 minuto con +1 a la CD de tus conjuros y ventaja al atacar con conjuros." },
    { id: "hechiceria", n: "Puntos de hechicería", desde: 2, max: (nv) => nv, rec: () => "largo", ayuda: "Crea espacios de conjuro o usa Metamagia." },
  ],
  brujo: () => [{ id: "astucia", n: "Astucia mágica", desde: 2, solo: "2024", max: () => 1, rec: () => "largo", ayuda: "1 minuto de ritual: recuperas la mitad de tus espacios de pacto." }],
  mago: () => [{ id: "arcana", n: "Recuperación arcana", desde: 1, max: () => 1, rec: () => "largo", ayuda: "Tras un descanso corto recuperas espacios de conjuro (niveles sumados ≤ mitad de tu nivel de mago, redondeando arriba)." }],
};
const REC_TXT = { largo: "se recupera con descanso largo", corto: "se recupera con descanso corto o largo", uno: "1 vuelve con descanso corto; todo con largo" };

// Niveles por clase según la clase tomada en cada nivel (multiclase).
function nivelesPorClase(D, mcNiv) {
  const n = {};
  for (const k of mcNiv || Array(D.nivel || 1).fill(D.clase)) n[k] = (n[k] || 0) + 1;
  return n;
}

export function recursosDe(D, mcNiv) {
  const e = D.edicion === "2014" ? "2014" : "2024", out = [];
  for (const [k, nv] of Object.entries(nivelesPorClase(D, mcNiv))) {
    for (const r of (R[k] ? R[k](D) : [])) {
      if (nv < r.desde || (r.solo && r.solo !== e)) continue;
      const id = `${k}:${r.id}`;
      out.push({ ...r, id, clase: k, nv, max: r.max(nv, e), rec: r.rec(e, nv) });
    }
  }
  return out;
}

export function dadosDeGolpe(D, mcNiv) {
  const pool = {};
  for (const k of mcNiv || Array(D.nivel || 1).fill(D.clase)) { const c = DG[k] || 8; pool[c] = (pool[c] || 0) + 1; }
  return Object.entries(pool).map(([c, total]) => ({ c: +c, total, gast: Math.min(total, (D.dgGastados || {})[c] || 0) })).sort((a, b) => b.c - a.c);
}

// ---------- HTML (lo pinta el prototipo dentro de la pestaña Principal) ----------
export function anilloHtml(cur, max, tmp) {
  const R1 = 40, C1 = 2 * Math.PI * R1, R2 = 47, C2 = 2 * Math.PI * R2;
  const f = max ? Math.max(0, Math.min(1, cur / max)) : 0, ft = max ? Math.min(1, tmp / max) : 0;
  const col = f <= 0.25 ? "#c0392b" : f <= 0.5 ? "#d68910" : "#2e8b57";
  return `<div class="mr-anillo" role="img" aria-label="${cur} de ${max} PG${tmp ? `, ${tmp} temporales` : ""}">
    <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="${R1}" class="fondo"/>${f > 0 ? `<circle cx="50" cy="50" r="${R1}" stroke="${col}" stroke-dasharray="${(f * C1).toFixed(1)} ${C1.toFixed(1)}" class="pg"/>` : ""}
    ${tmp ? `<circle cx="50" cy="50" r="${R2}" class="tmp" stroke-dasharray="${(ft * C2).toFixed(1)} ${C2.toFixed(1)}"/>` : ""}</svg>
    <div class="mr-anillo-t"><b>${cur}</b><small>/ ${max}</small>${tmp ? `<em>+${tmp} temp.</em>` : ""}</div></div>`;
}

export function recursosHtml(D, mcNiv) {
  const rs = recursosDe(D, mcNiv), g = D.recursos || {};
  const dg = dadosDeGolpe(D, mcNiv);
  const filaDG = `<div class="mr-rec"><div class="mr-rec-n"><b>Dados de golpe</b><small>se gastan en descanso corto; ${D.edicion === "2014" ? "vuelve la mitad" : "vuelven todos"} con descanso largo</small></div>
    <div class="mr-rec-v">${dg.map((d) => `<span class="mr-dg">d${d.c} <b>${d.total - d.gast}</b>/${d.total}</span>`).join(" ")}</div></div>`;
  if (!rs.length) return `<div class="card mr-recursos"><h3>Recursos de clase</h3>${filaDG}</div>`;
  return `<div class="card mr-recursos"><h3>Recursos de clase</h3>${rs.map((r) => {
    const gast = Math.min(r.max, +g[r.id] || 0), quedan = r.max - gast;
    const v = r.max >= 99 ? `<span class="mr-reserva"><b>Sin límite</b></span>`
      : r.tipo === "reserva"
      ? `<span class="mr-reserva"><b>${quedan}</b>/${r.max}</span><button type="button" data-mr-rec-menos="${r.id}" data-n="1">−1</button><button type="button" data-mr-rec-menos="${r.id}" data-n="5">−5</button>`
      : `<span class="mr-usos">${Array.from({ length: r.max }, (_, k) => `<button type="button" class="${k < gast ? "on" : ""}" data-mr-rec="${r.id}" data-n="${k + 1}" aria-label="Uso ${k + 1} de ${esc(r.n)}"></button>`).join("")}</span>`
        + (r.dar ? `<button type="button" class="mr-rec-usar" data-mr-apoyo-dar="${r.dar}" data-rec="${r.id}" data-max="${r.max}" ${quedan ? "" : "disabled"}>Dar a…</button>` : "")
        + (r.cura ? `<button type="button" class="mr-rec-usar" data-mr-rec-cura="${r.id}" ${quedan ? "" : "disabled"}>Usar (${r.cura(r.nv)})</button>` : "");
    return `<div class="mr-rec"><div class="mr-rec-n"><b>${esc(r.n)}</b><small>${r.tipo === "reserva" ? "" : `${quedan} de ${r.max} · `}${REC_TXT[r.rec]}${r.ayuda ? ` · ${esc(r.ayuda)}` : ""}</small></div><div class="mr-rec-v">${v}</div></div>`;
  }).join("")}${filaDG}</div>`;
}

// ---------- A 0 PG: salvaciones de muerte ----------
export function muerteHtml(D) {
  const m = D.muerte || { e: 0, f: 0 }, e = Math.min(3, m.e || 0), f = Math.min(3, m.f || 0);
  const est = f >= 3 ? "💀 Tres fallos: tu personaje ha muerto (salvo magia o reglas especiales)." : e >= 3 ? "Estable: sigues inconsciente a 0 PG, pero ya no tiras. Recuperas 1 PG en 1d4 horas." : "Inconsciente a 0 PG. Al inicio de cada turno tira 1d20: 10 o más es un éxito; 1 cuenta como dos fallos; 20 te devuelve 1 PG.";
  const pips = (n, cls) => Array.from({ length: 3 }, (_, i) => `<i class="${cls}${i < n ? " on" : ""}"></i>`).join("");
  return `<div class="mr-muerte"><div class="mr-muerte-cab"><b>Salvaciones de muerte</b>
    <span class="mr-muerte-p">Éxitos ${pips(e, "ok")}</span><span class="mr-muerte-p">Fallos ${pips(f, "ko")}</span></div>
    <p>${est}</p>${e < 3 && f < 3 ? `<button type="button" data-mr-muerte>🎲 Tirar salvación de muerte</button>` : `<button type="button" data-mr-muerte-reset>Reiniciar</button>`}</div>`;
}
export function concHtml(D) {
  return `<div class="mr-conc"><span>🔮 Concentrado en <b>${esc(D.conc)}</b></span><button type="button" data-mr-conc-fin>Terminar</button>
    <small>Si recibes daño, se tira solo una salvación de Constitución (CD 10 o la mitad del daño, la mayor).</small></div>`;
}

// ---------- Descansos ----------
function descansoCorto(D, mcNiv) {
  const g = { ...(D.recursos || {}) };
  for (const r of recursosDe(D, mcNiv)) {
    if (r.rec === "corto") delete g[r.id];
    else if (r.rec === "uno" && g[r.id]) g[r.id] = g[r.id] - 1;
  }
  const cambios = { recursos: g };
  // Brujo de una sola clase: los espacios de pacto vuelven con descanso corto.
  if ((mcNiv || []).every((k) => k === "brujo") && D.clase === "brujo") cambios.usados = (D.usados || []).map(() => 0);
  return cambios;
}
function descansoLargo(D, mcNiv) {
  let dgG = {};
  if (D.edicion === "2014") {
    // 2014: recuperas dados de golpe gastados hasta la mitad de tu nivel (mínimo 1).
    let k = Math.max(1, Math.floor((D.nivel || 1) / 2));
    dgG = { ...(D.dgGastados || {}) };
    for (const c of Object.keys(dgG).sort((a, b) => b - a)) { const q = Math.min(k, dgG[c]); dgG[c] -= q; k -= q; }
  }
  return { dano: 0, tmp: 0, usados: (D.usados || []).map(() => 0), rec: [], recursos: {}, dgGastados: dgG, muerte: { e: 0, f: 0 }, conc: "", concPend: 0 };
}

// ---------- Ventana de descanso corto (fuera de <main>, para no despertar el redibujo) ----------
function capa() {
  let c = document.getElementById("mr-descanso-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-descanso-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
function pintarCorto(info) {
  const H = window.__hojas, D = H.getD(), mc = H.info().mcNiv;
  const max = info.pgMax, cur = Math.max(0, max - (D.dano || 0)), con = md(D.ab?.con);
  const dg = dadosDeGolpe(D, mc);
  capa().innerHTML = `<div class="mr-ventana" role="dialog" aria-label="Descanso corto">
    <h2>☕ Descanso corto</h2>
    <p>Al menos una hora de descanso. Puedes gastar dados de golpe: cada uno cura su tirada + tu Constitución (${con >= 0 ? "+" : ""}${con}).</p>
    <p class="mr-dc-pg">PG: <b>${cur}</b> / ${max}</p>
    ${dg.map((d) => `<div class="mr-fila"><span>d${d.c}: quedan <b>${d.total - d.gast}</b> de ${d.total}</span><button type="button" data-mr-dg="${d.c}" ${d.total - d.gast && cur < max ? "" : "disabled"}>Tirar 1d${d.c}${con ? (con > 0 ? "+" : "") + con : ""}</button></div>`).join("")}
    <p id="mr-dc-res" class="mr-nota"></p>
    <div class="mr-fila"><button type="button" class="mr-dc-ok" data-mr-dc-fin>Terminar descanso</button><button type="button" data-mr-dc-cancelar>Cancelar</button></div>
    <p class="mr-nota">Al terminar recuperas los recursos que vuelven con descanso corto${D.clase === "brujo" ? " y tus espacios de pacto" : ""}.</p></div>`;
  capa().hidden = false;
}

export function iniciarRecursos({ avisar = () => {} } = {}) {
  window.__recursosHtml = recursosHtml;
  window.__anillo = anilloHtml;
  window.__muerteHtml = muerteHtml;
  window.__concHtml = concHtml;
  // Tras recibir daño concentrado: salvación de Constitución automática.
  window.__trasAccion = async () => {
    const D = H().getD(), q = D.concPend || 0;
    if (!q) return;
    H().setD({ ...D, concPend: 0 });
    if (!D.conc) return;
    const cd = D.edicion === "2014" ? Math.max(10, Math.floor(q / 2)) : Math.min(30, Math.max(10, Math.floor(q / 2)));
    const m = H().info().sv?.con ?? md(D.ab?.con);
    const t = await window.__tirarNotacion(`1d20${m ? (m > 0 ? "+" : "") + m : ""}`, `Concentración (CD ${cd})`);
    if (t.total >= cd) avisar(`Concentración: ${t.total} contra CD ${cd}. Mantienes ${D.conc}.`);
    else { H().setD({ ...H().getD(), conc: "" }); avisar(`Concentración: ${t.total} contra CD ${cd}. Pierdes ${D.conc}.`); }
  };
  // Tirada libre desde la barra.
  const libre = document.getElementById("mr-libre"), btnL = document.getElementById("mr-libre-btn");
  btnL?.addEventListener("click", () => { libre.hidden = !libre.hidden; if (!libre.hidden) document.getElementById("mr-libre-n").focus(); });
  libre?.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const inp = document.getElementById("mr-libre-n"), n = inp.value.replace(/\s+/g, "").toLowerCase();
    if (!/^(\d*d\d+|\d+)([+-](\d*d\d+|\d+))*$/.test(n) || !/d/.test(n)) { avisar("Escribe una tirada como 1d20+5, 2d6+3 o 1d8+1d6.", "WARNING"); return; }
    libre.hidden = true;
    await window.__tirarNotacion(n, "Tirada libre");
  });
  const H = () => window.__hojas;
  const mc = () => H().info().mcNiv;
  // Descanso pedido por el máster para toda la mesa (descanso-grupo.js).
  window.__descanso = {
    largo() { const D = H().getD(); H().setD({ ...D, ...descansoLargo(D, mc()) }); window.__extra?.descanso?.("Descanso largo"); avisar("Descanso largo: PG, espacios de conjuro, recursos y rasgos recuperados."); },
    corto() { pintarCorto(H().info()); },
  };
  document.addEventListener("click", async (ev) => {
    const b = ev.target.closest("[data-mr-rec],[data-mr-rec-menos],[data-mr-rec-cura],[data-mr-dcorto],[data-mr-dlargo],[data-mr-dg],[data-mr-dc-fin],[data-mr-dc-cancelar],[data-mr-muerte],[data-mr-muerte-reset],[data-mr-conc-fin]");
    if (!b) { if (ev.target.id === "mr-descanso-capa") capa().hidden = true; return; }
    const d = b.dataset, D = H().getD(), g = { ...(D.recursos || {}) };
    if (d.mrConcFin !== undefined) { H().setD({ ...D, conc: "" }); avisar(`Terminas la concentración en ${D.conc}.`); return; }
    if (d.mrMuerteReset !== undefined) { H().setD({ ...D, muerte: { e: 0, f: 0 } }); return; }
    if (d.mrMuerte !== undefined) {
      b.disabled = true;
      const t = await window.__tirarNotacion("1d20", "Salvación de muerte"), v = t.valores?.[0] ?? t.total;
      const D2 = H().getD(), m = { e: 0, f: 0, ...(D2.muerte || {}) };
      if (v === 20) { H().setD({ ...D2, dano: Math.max(0, H().info().pgMax - 1), muerte: { e: 0, f: 0 } }); avisar("¡20 natural! Recuperas 1 PG y despiertas."); return; }
      if (v === 1) m.f += 2; else if (t.total >= 10) m.e += 1; else m.f += 1;
      m.e = Math.min(3, m.e); m.f = Math.min(3, m.f);
      H().setD({ ...D2, muerte: m });
      avisar(m.f >= 3 ? "Tercer fallo: tu personaje muere." : m.e >= 3 ? "Tercer éxito: quedas estable." : `Salvación de muerte: ${v} (${m.e} éxitos, ${m.f} fallos).`);
      return;
    }
    if (d.mrRec) { const n = +d.n; g[d.mrRec] = (g[d.mrRec] || 0) === n ? n - 1 : n; H().setD({ ...D, recursos: g }); return; }
    if (d.mrRecMenos) {
      const r = recursosDe(D, mc()).find((x) => x.id === d.mrRecMenos); if (!r) return;
      g[r.id] = Math.min(r.max, (g[r.id] || 0) + +d.n); H().setD({ ...D, recursos: g }); return;
    }
    if (d.mrRecCura) {
      const r = recursosDe(D, mc()).find((x) => x.id === d.mrRecCura); if (!r || (g[r.id] || 0) >= r.max) return;
      b.disabled = true;
      const t = await window.__tirarNotacion(r.cura(r.nv), r.n);
      const D2 = H().getD(), g2 = { ...(D2.recursos || {}) }; g2[r.id] = (g2[r.id] || 0) + 1;
      H().setD({ ...D2, recursos: g2, dano: Math.max(0, (D2.dano || 0) - t.total) });
      avisar(`${r.n}: recuperas ${t.total} PG.`); return;
    }
    if (d.mrDlargo !== undefined) {
      if (!b.dataset.armado) { b.dataset.armado = 1; b.textContent = "¿Descanso largo? Pulsa otra vez"; setTimeout(() => { if (b.isConnected) { delete b.dataset.armado; b.textContent = "🌙 Descanso largo"; } }, 4000); return; }
      H().setD({ ...D, ...descansoLargo(D, mc()) });
      window.__extra?.descanso?.("Descanso largo");
      avisar("Descanso largo: PG, espacios de conjuro, recursos y rasgos recuperados."); return;
    }
    if (d.mrDcorto !== undefined) { pintarCorto(H().info()); return; }
    if (d.mrDcCancelar !== undefined) { capa().hidden = true; return; }
    if (d.mrDg) {
      const c = +d.mrDg, con = md(D.ab?.con); b.disabled = true;
      const t = await window.__tirarNotacion(`1d${c}${con ? (con > 0 ? "+" : "") + con : ""}`, "Dado de golpe");
      const D2 = H().getD(), cura = Math.max(0, t.total), dg = { ...(D2.dgGastados || {}) }; dg[c] = (dg[c] || 0) + 1;
      H().setD({ ...D2, dano: Math.max(0, (D2.dano || 0) - cura), dgGastados: dg });
      pintarCorto(H().info());
      const res = document.getElementById("mr-dc-res"); if (res) res.textContent = `Dado de golpe: +${cura} PG.`;
      return;
    }
    if (d.mrDcFin !== undefined) {
      H().setD({ ...D, ...descansoCorto(D, mc()) });
      window.__extra?.descanso?.("Descanso corto");
      capa().hidden = true; avisar("Descanso corto terminado: recursos recuperados."); return;
    }
  });
}
