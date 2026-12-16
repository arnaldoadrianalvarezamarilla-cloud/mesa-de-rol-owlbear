// Recursos de clase, puntos de golpe (anillo de vida y PG temporales), descansos y dados de golpe.
// Reglas: SRD 5.1 (2014) y SRD 5.2.1 (2024), CC-BY-4.0. Textos propios.
// Los contadores se guardan en la hoja (D.recursos = { id: gastados }, D.dgGastados = { caras: n }).

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const md = (v) => Math.floor(((+v || 10) - 10) / 2);
const DG = { barbaro: 12, guerrero: 10, paladin: 10, explorador: 10, bardo: 8, clerigo: 8, druida: 8, monje: 8, picaro: 8, brujo: 8, hechicero: 6, mago: 6 };

// rec: "largo" (todo con descanso largo), "corto" (todo con corto o largo),
//      "uno" (todo con largo y uno con corto). tipo "reserva": un número de puntos, no casillas.
// usar: botón opcional que tira y aplica (cura propia).
const R = {
  barbaro: () => [{ id: "furia", n: "Furia", desde: 1, max: (nv) => (nv >= 3 ? 3 : 2), rec: (e) => (e === "2014" ? "largo" : "uno"), ayuda: "Acción adicional. Dura hasta 10 minutos." }],
  bardo: (D) => [{ id: "inspiracion", n: "Inspiración bárdica (d6)", desde: 1, max: () => Math.max(1, md(D.ab?.car)), rec: () => "largo", ayuda: "Acción adicional: un aliado a 18 m suma 1d6 a una prueba." }],
  clerigo: () => [{ id: "canalizar", n: "Canalizar divinidad", desde: 2, max: (nv, e) => (e === "2014" ? 1 : 2), rec: (e) => (e === "2014" ? "corto" : "uno") }],
  druida: () => [{ id: "forma", n: "Forma salvaje", desde: 2, max: () => 2, rec: (e) => (e === "2014" ? "corto" : "uno") }],
  guerrero: () => [
    { id: "aliento", n: "Segundo aliento", desde: 1, max: (nv, e) => (e === "2014" ? 1 : 2), rec: (e) => (e === "2014" ? "corto" : "uno"), cura: (nv) => `1d10+${nv}`, ayuda: "Acción adicional: recuperas 1d10 + nivel de guerrero PG." },
    { id: "oleada", n: "Oleada de acción", desde: 2, max: () => 1, rec: () => "corto", ayuda: "Una acción extra en tu turno." },
  ],
  monje: (D) => [{ id: "ki", n: D.edicion === "2014" ? "Puntos de ki" : "Puntos de concentración", desde: 2, max: (nv) => nv, rec: () => "corto", ayuda: "Ráfaga de golpes, Defensa paciente, Paso del viento (1 punto cada uno)." }],
  paladin: () => [
    { id: "manos", n: "Imposición de manos", tipo: "reserva", desde: 1, max: (nv) => 5 * nv, rec: () => "largo", ayuda: "Acción (adicional en 2024): tocas a una criatura y le das PG de esta reserva." },
    { id: "canalizar", n: "Canalizar divinidad", desde: 3, max: (nv, e) => (e === "2014" ? 1 : 2), rec: (e) => (e === "2014" ? "corto" : "uno") },
  ],
  explorador: () => [{ id: "marca", n: "Marca del cazador sin espacio", desde: 1, solo: "2024", max: () => 2, rec: () => "largo", ayuda: "Enemigo predilecto: lanzas Marca del cazador sin gastar espacio." }],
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
      out.push({ ...r, id, clase: k, nv, max: r.max(nv, e), rec: r.rec(e) });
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
    <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="${R1}" class="fondo"/><circle cx="50" cy="50" r="${R1}" stroke="${col}" stroke-dasharray="${(f * C1).toFixed(1)} ${C1.toFixed(1)}" class="pg"/>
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
    const v = r.tipo === "reserva"
      ? `<span class="mr-reserva"><b>${quedan}</b>/${r.max}</span><button type="button" data-mr-rec-menos="${r.id}" data-n="1">−1</button><button type="button" data-mr-rec-menos="${r.id}" data-n="5">−5</button>`
      : `<span class="mr-usos">${Array.from({ length: r.max }, (_, k) => `<button type="button" class="${k < gast ? "on" : ""}" data-mr-rec="${r.id}" data-n="${k + 1}" aria-label="Uso ${k + 1} de ${esc(r.n)}"></button>`).join("")}</span>`
        + (r.cura ? `<button type="button" class="mr-rec-usar" data-mr-rec-cura="${r.id}" ${quedan ? "" : "disabled"}>Usar (${r.cura(r.nv)})</button>` : "");
    return `<div class="mr-rec"><div class="mr-rec-n"><b>${esc(r.n)}</b><small>${r.tipo === "reserva" ? "" : `${quedan} de ${r.max} · `}${REC_TXT[r.rec]}${r.ayuda ? ` · ${esc(r.ayuda)}` : ""}</small></div><div class="mr-rec-v">${v}</div></div>`;
  }).join("")}${filaDG}</div>`;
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
  return { dano: 0, tmp: 0, usados: (D.usados || []).map(() => 0), rec: [], recursos: {}, dgGastados: dgG };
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
  const H = () => window.__hojas;
  const mc = () => H().info().mcNiv;
  document.addEventListener("click", async (ev) => {
    const b = ev.target.closest("[data-mr-rec],[data-mr-rec-menos],[data-mr-rec-cura],[data-mr-dcorto],[data-mr-dlargo],[data-mr-dg],[data-mr-dc-fin],[data-mr-dc-cancelar]");
    if (!b) { if (ev.target.id === "mr-descanso-capa") capa().hidden = true; return; }
    const d = b.dataset, D = H().getD(), g = { ...(D.recursos || {}) };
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
