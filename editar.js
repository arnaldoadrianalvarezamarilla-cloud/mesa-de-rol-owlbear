// «Editar personaje» al estilo Nivel20: una página completa con secciones y un botón
// «Actualizar personaje» al final. Nada se guarda hasta pulsarlo; «Cancelar» lo descarta.
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const md = (v) => Math.floor(((+v || 10) - 10) / 2), sg = (n) => (n < 0 ? "−" : "+") + Math.abs(n);
const AB = [["fue", "Fuerza", "Potencia física y capacidades deportivas"], ["des", "Destreza", "Agilidad y reflejos"], ["con", "Constitución", "Resistencia y salud"], ["int", "Inteligencia", "Razonamiento y memoria"], ["sab", "Sabiduría", "Percepción e intuición"], ["car", "Carisma", "Fuerza de personalidad y presencia"]];
const ALIN = ["", "Legal bueno", "Neutral bueno", "Caótico bueno", "Legal neutral", "Neutral", "Caótico neutral", "Legal malvado", "Neutral malvado", "Caótico malvado"];
const ESTADOS = [["activo", "En activo", "Aparece en tu lista de personajes, listo para la aventura."], ["pausa", "En pausa", "Lo guardas para otra campaña."], ["retirado", "Retirado", "Colgó la espada; queda como recuerdo."], ["caido", "Caído", "Murió en la aventura. Que descanse."]];
const NOMBRE_CLASE = { barbaro: "Bárbaro", bardo: "Bardo", clerigo: "Clérigo", druida: "Druida", guerrero: "Guerrero", monje: "Monje", paladin: "Paladín", explorador: "Explorador", picaro: "Pícaro", hechicero: "Hechicero", brujo: "Brujo", mago: "Mago" };
const H = () => window.__hojas;
let B = null; // borrador

function capa() {
  let c = document.getElementById("mr-editor");
  if (!c) { c = document.createElement("div"); c.id = "mr-editor"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
const area = (k, n, ph, filas = 3) => `<label class="mr-campo"><span>${n}</span><textarea rows="${filas}" data-mr-ed-t="${k}" placeholder="${esc(ph)}">${esc(B.t[k])}</textarea></label>`;
function pintar() {
  const D = B.D, t = B.t, cls = Array.isArray(D.mcNiv) && D.mcNiv.length ? D.mcNiv : Array(D.nivel || 1).fill(D.clase);
  const n = {}; for (const k of cls) n[k] = (n[k] || 0) + 1;
  const xp = (window.__mesa || {}).avance !== "hitos";
  capa().innerHTML = `<div class="mr-ed-cab"><h2>✎ Editar personaje</h2><span><button data-mr-ed-cancelar>Cancelar</button><button class="mr-pri" data-mr-ed-ok>Actualizar personaje</button></span></div>
  <div class="mr-ed-cuerpo">
    <section><h3>Detalles</h3>
      <label class="mr-campo"><span>Nombre *</span><input data-mr-ed-d="nombre" value="${esc(D.nombre)}" maxlength="60"></label>
      <label class="mr-campo"><span>Especie (y linaje)</span><input data-mr-ed-d="especie" value="${esc(D.especie)}" maxlength="60"></label>
      <p class="mr-ed-info"><b>${Object.entries(n).map(([k, v]) => `${NOMBRE_CLASE[k] || k} ${v}`).join(" / ")}</b> · Nivel ${D.nivel || 1} · Reglas ${D.edicion === "2014" ? "2014" : "2024"}</p>
      <p class="mr-nota">La clase y el nivel se cambian con «Subir de nivel» y «Quitar nivel», para que los rasgos, los PG y los conjuros sigan cuadrando.</p>
      <div class="mr-fila"><button data-mr-ed-retrato>🖼 Retrato e imagen de la ficha</button></div></section>
    <section><h3>Estado</h3><p class="mr-nota">Para ordenar y encontrar tus personajes.</p>
      <select data-mr-ed-d="estado">${ESTADOS.map(([k, nm]) => `<option value="${k}" ${(D.estado || "activo") === k ? "selected" : ""}>${nm}</option>`).join("")}</select>
      <p class="mr-nota">${esc(ESTADOS.find(([k]) => k === (D.estado || "activo"))[2])}</p></section>
    <section><h3>Trasfondo</h3>
      ${area("trasfondo", "Trasfondo", "Oficio o vida anterior y lo que te dejó.", 3)}
      <details ${t.personalidad || t.ideales || t.vinculos || t.defectos ? "open" : ""}><summary>Personalizar trasfondo</summary>
      ${area("personalidad", "Rasgos de personalidad", "Cómo se comporta, manías, forma de hablar.")}${area("ideales", "Ideales", "Qué busca, en qué cree.")}${area("vinculos", "Vínculos", "Personas, lugares u objetos que le importan.")}${area("defectos", "Defectos", "Lo que puede meterle en problemas.")}</details></section>
    <section><h3>Características</h3><p class="mr-nota">Puntuación final (con los bonus de especie o trasfondo ya sumados). Ajusta solo si tu máster lo permite.</p>
      <table class="mr-tabla mr-ed-ab"><thead><tr><th></th><th>Puntuación</th><th>Mod.</th></tr></thead><tbody>
      ${AB.map(([k, nm, d]) => `<tr><td><b>${nm}</b><small>${d}</small></td><td><span class="mr-ed-num"><button data-mr-ed-ab="${k}" data-n="-1" aria-label="Bajar ${nm}">−</button><b>${D.ab?.[k] ?? 10}</b><button data-mr-ed-ab="${k}" data-n="1" aria-label="Subir ${nm}">+</button></span></td><td><b>${sg(md(D.ab?.[k]))}</b></td></tr>`).join("")}</tbody></table></section>
    <section><h3>Experiencia</h3>
      ${xp ? `<label class="mr-campo"><span>Puntos de experiencia (XP)</span><input type="number" min="0" data-mr-ed-d="xp" value="${+D.xp || 0}"></label>` : `<p class="mr-nota">Tu mesa sube de nivel por hitos: el máster avisa cuándo.</p>`}
      <label class="mr-campo"><span>Inspiración heroica</span><input type="number" min="0" data-mr-ed-d="insp" value="${+D.insp || 0}"></label></section>
    <section><h3>Información</h3><p class="mr-nota">Deja en blanco lo que no vayas a usar.</p>
      <label class="mr-campo"><span>Alineamiento</span><select data-mr-ed-t="alineamiento">${ALIN.map((a) => `<option ${t.alineamiento === a ? "selected" : ""} value="${a}">${a || "—"}</option>`).join("")}</select></label>
      ${area("apariencia", "Apariencia", "Describe el aspecto físico de tu personaje.", 2)}
      <label class="mr-campo"><span>Edad</span><input data-mr-ed-t="edad" value="${esc(t.edad)}" placeholder="Años" maxlength="20"></label>
      ${area("historia", "Historia", "Una breve introducción al trasfondo de tu personaje.", 6)}
      <label class="mr-campo"><span>Idiomas</span><input data-mr-ed-t="idiomas" value="${esc(t.idiomas)}" placeholder="Común, élfico…" maxlength="200"></label>
      ${area("competencias", "Otras competencias", "Armaduras, armas, herramientas.", 2)}${area("aliados", "Aliados, enemigos y organizaciones", "", 2)}${area("notas", "Notas", "Cualquier apunte sobre el personaje.", 4)}</section>
    <div class="mr-ed-pie"><button data-mr-ed-cancelar>Cancelar</button><button class="mr-pri" data-mr-ed-ok>Actualizar personaje</button></div>
  </div>`;
}
function abrir() {
  if (!H()) return;
  B = { D: H().getD(), t: { ...(window.__extra?.datos("trasfondo") || {}) } };
  pintar(); capa().hidden = false; capa().scrollTop = 0;
}
function guardar() {
  if (!(B.D.nombre || "").trim()) { window.__avisar?.("Ponle un nombre al personaje.", "WARNING"); return; }
  H().setD(B.D); window.__extra.ponerDatos("trasfondo", B.t);
  window.__personajes?.guardarActual?.(); window.__avisar?.("Personaje actualizado.", "SUCCESS");
  capa().hidden = true; B = null;
}
export function iniciarEditar() {
  window.__abrirEditor = abrir;
  document.addEventListener("click", (ev) => {
    const t = ev.target; if (!t.closest("#mr-editor") || !B) return;
    if (t.closest("[data-mr-ed-cancelar]")) { capa().hidden = true; B = null; return; }
    if (t.closest("[data-mr-ed-ok]")) return guardar();
    if (t.closest("[data-mr-ed-retrato]")) { document.querySelector(".mr-retrato")?.click(); return; }
    const a = t.closest("[data-mr-ed-ab]");
    if (a) { const k = a.dataset.mrEdAb; B.D.ab = { ...B.D.ab, [k]: Math.min(30, Math.max(1, (+B.D.ab?.[k] || 10) + +a.dataset.n)) }; const y = capa().scrollTop; pintar(); capa().scrollTop = y; }
  });
  const leer = (ev) => {
    const el = ev.target; if (!B || !el.closest?.("#mr-editor")) return;
    if (el.dataset.mrEdD) { const k = el.dataset.mrEdD; B.D[k] = el.type === "number" ? Math.max(0, +el.value || 0) : el.value; if (k === "estado") { const y = capa().scrollTop; pintar(); capa().scrollTop = y; } }
    if (el.dataset.mrEdT) B.t[el.dataset.mrEdT] = el.value;
  };
  document.addEventListener("input", leer); document.addEventListener("change", leer);
}
