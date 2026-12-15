// Capa de presentación para las hojas por sistema dentro de Owlbear:
// - menú retráctil para elegir sistema (sustituye la cabecera y el catálogo del prototipo),
// - pestañas: solo se ve la sección activa (principal, habilidades, magia, acciones…),
// - páginas propias de la extensión: Rasgos (al estilo Nivel20) y Trasfondo.
// No toca el código del prototipo: reordena lo que él dibuja cada vez que redibuja.

const $ = (q, el = document) => el.querySelector(q);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Math.random().toString(36).slice(2, 9);

// Qué bloques tiene cada hoja y cómo se agrupan. El título de un bloque es su primer h2/h3.
// Bloques sin grupo y con título forman su propia pestaña; "siempre" se ve en todas.
const CONF = {
  d20: { sec: "#d20", bloques: ".dg > .abs, .dg > .col > *",
    grupos: [["Principal", ["", "Puntos de golpe", "Tiradas de salvación"]], ["Habilidades", ["Habilidades"]], ["Conjuros y acciones", ["Conjuros y acciones"]]],
    siempre: ["Registro de tiradas"] },
  pf: { sec: "#pf", bloques: ".pg > .col > *",
    grupos: [["Principal", ["Modificadores de atributo", "Puntos de golpe", "Salvaciones"]], ["Habilidades", ["Habilidades"]], ["Acciones", ["Acciones"]]],
    siempre: ["Resultados"] },
  got: { sec: "#got", bloques: ".gg > div > section, .gg > aside",
    grupos: [["Atributos", ["Atributos"]], ["Habilidades", ["Habilidades"]], ["Estado", [""]]],
    siempre: ["Reserva de dados"] },
  apoc: { sec: "#apoc", bloques: ".zg > .zm, .zg > .zside > *",
    grupos: [["Movimientos", ["Movimientos"]], ["Estado", ["Daño", "Experiencia", "Adelante"]]],
    siempre: [""] },
};
const EXTRAS = ["Rasgos", "Trasfondo"];

const sistema = () => document.body.dataset.sys;
const confDe = (s) => CONF[s === "vamp" || s === "lobo" ? "got" : s];
const tituloDe = (el) => ((el.querySelector("h2, h3") || el.querySelector(".hpt") || {}).textContent || "").trim();

// ---------- Datos propios (rasgos y trasfondo), guardados con el resto ----------
const KEY = "mr-extra";
let datos = null;
function D() {
  if (!datos) { try { datos = JSON.parse(window.__almacen.getItem(KEY)) || {}; } catch { datos = {}; } }
  const s = sistema();
  return (datos[s] ||= { trasfondo: {}, rasgos: [] });
}
const guardar = () => window.__almacen.setItem(KEY, JSON.stringify(datos));

const CAMPOS_TRASFONDO = [
  ["historia", "Historia", "¿De dónde viene tu personaje? ¿Qué le pasó antes de la aventura?", 8],
  ["apariencia", "Apariencia", "Edad, altura, rasgos, ropa, marcas.", 3],
  ["personalidad", "Personalidad", "Cómo se comporta, manías, forma de hablar.", 3],
  ["ideales", "Ideales y motivaciones", "Qué busca, en qué cree.", 3],
  ["vinculos", "Vínculos", "Personas, lugares u objetos que le importan.", 3],
  ["defectos", "Defectos y miedos", "Lo que puede meterle en problemas.", 3],
  ["aliados", "Aliados, enemigos y organizaciones", "", 3],
  ["notas", "Notas", "", 3],
];
const ORIGENES = ["Especie / linaje", "Clase / rol", "Trasfondo", "Dote / don", "Objeto", "Otro"];
const RECARGAS = ["—", "Descanso corto", "Descanso largo", "Escena", "Sesión", "Día"];

function pantallaTrasfondo() {
  const t = D().trasfondo;
  return `<div class="mr-pag"><h2>Trasfondo</h2>${CAMPOS_TRASFONDO.map(([k, n, ph, filas]) =>
    `<label class="mr-campo"><span>${n}</span><textarea rows="${filas}" data-mr-tf="${k}" placeholder="${esc(ph)}">${esc(t[k])}</textarea></label>`).join("")}</div>`;
}

let filtro = "Todos";
function pantallaRasgos() {
  const rs = D().rasgos;
  const visibles = rs.map((r, i) => [r, i]).filter(([r]) => filtro === "Todos" || r.origen === filtro);
  const porOrigen = ORIGENES.map((o) => [o, visibles.filter(([r]) => r.origen === o)]).filter(([, l]) => l.length);
  const chips = ["Todos", ...ORIGENES].map((o) => `<button class="mr-chip ${o === filtro ? "on" : ""}" data-mr-filtro="${esc(o)}">${esc(o)}${o === "Todos" ? ` (${rs.length})` : ""}</button>`).join("");
  const tarjeta = ([r, i]) => {
    const usos = +r.usos || 0, gast = Math.min(usos, +r.gastados || 0);
    return `<details class="mr-rasgo" ${r.abierto ? "open" : ""} data-mr-i="${i}">
      <summary><b>${esc(r.nombre || "Rasgo sin nombre")}</b>${usos ? `<span class="mr-usos">${Array.from({ length: usos }, (_, k) =>
        `<button class="${k < gast ? "on" : ""}" data-mr-uso="${i}" data-n="${k + 1}" aria-label="Uso ${k + 1}"></button>`).join("")}</span>` : ""}
        ${r.recarga && r.recarga !== "—" ? `<small>${esc(r.recarga)}</small>` : ""}</summary>
      <div class="mr-rcuerpo">
        <label class="mr-campo"><span>Nombre</span><input data-mr-r="${i}" data-k="nombre" value="${esc(r.nombre)}"></label>
        <div class="mr-fila">
          <label class="mr-campo"><span>Origen</span><select data-mr-r="${i}" data-k="origen">${ORIGENES.map((o) => `<option ${o === r.origen ? "selected" : ""}>${esc(o)}</option>`).join("")}</select></label>
          <label class="mr-campo"><span>Usos</span><input type="number" min="0" max="12" data-mr-r="${i}" data-k="usos" value="${usos}"></label>
          <label class="mr-campo"><span>Se recupera</span><select data-mr-r="${i}" data-k="recarga">${RECARGAS.map((o) => `<option ${o === (r.recarga || "—") ? "selected" : ""}>${esc(o)}</option>`).join("")}</select></label>
        </div>
        <label class="mr-campo"><span>Descripción</span><textarea rows="4" data-mr-r="${i}" data-k="desc">${esc(r.desc)}</textarea></label>
        <button class="mr-quitar" data-mr-quitar="${i}">Quitar rasgo</button>
      </div></details>`;
  };
  return `<div class="mr-pag"><h2>Rasgos</h2>
    <div class="mr-chips">${chips}</div>
    ${porOrigen.length ? porOrigen.map(([o, l]) => `<h3 class="mr-origen">${esc(o)}</h3>${l.map(tarjeta).join("")}`).join("")
      : `<p class="mr-vacio">Aún no hay rasgos${filtro !== "Todos" ? " de este origen" : ""}. Añade los de tu especie, clase, trasfondo o dotes.</p>`}
    <div class="mr-fila"><button class="mr-pri" data-mr-nuevo>+ Añadir rasgo</button>
    <button data-mr-descanso="Descanso corto">Descanso corto</button><button data-mr-descanso="Descanso largo">Descanso largo</button></div></div>`;
}

// ---------- Pestañas ----------
const activa = {};
function aplicar() {
  const s = sistema(), conf = confDe(s);
  document.querySelectorAll(".mr-tabs, .mr-extra").forEach((el) => { if (!conf || !el.closest(conf.sec)) el.remove(); });
  if (!conf) return;
  const sec = $(conf.sec);
  if (!sec || sec.hidden) return;
  const bloques = [...sec.querySelectorAll(conf.bloques)];
  if (!bloques.length) return;
  const grid = bloques[0].closest(".w") || bloques[0].parentElement;

  // Agrupar bloques en pestañas.
  const tabs = [], deBloque = new Map();
  const tab = (n) => { if (!tabs.includes(n)) tabs.push(n); return n; };
  for (const [n] of conf.grupos) tab(n);
  for (const b of bloques) {
    const t = tituloDe(b);
    if (conf.siempre.includes(t)) { deBloque.set(b, null); continue; }
    const g = conf.grupos.find(([, ts]) => ts.includes(t));
    deBloque.set(b, g ? g[0] : t ? tab(t) : tabs[0]);
  }
  const usados = new Set(deBloque.values());
  const lista = [...tabs.filter((t) => usados.has(t)), ...EXTRAS];
  if (!lista.includes(activa[s])) activa[s] = lista[0];
  const act = activa[s], extra = EXTRAS.includes(act);

  let barra = $(".mr-tabs", sec);
  const html = lista.map((t) => `<button role="tab" aria-selected="${t === act}" data-mr-tab="${esc(t)}">${esc(t)}</button>`).join("");
  if (!barra) { barra = document.createElement("div"); barra.className = "mr-tabs"; barra.setAttribute("role", "tablist"); grid.before(barra); }
  if (barra.dataset.html !== html) { barra.innerHTML = html; barra.dataset.html = html; }

  for (const [b, t] of deBloque) b.classList.toggle("mr-oculto", extra || (t !== null && t !== act));
  grid.querySelectorAll(":scope > .col, :scope > div, :scope > aside").forEach((c) => {
    if (deBloque.has(c)) return;
    const hijos = [...c.children].filter((h) => deBloque.has(h));
    if (hijos.length) c.classList.toggle("mr-oculto", hijos.every((h) => h.classList.contains("mr-oculto")));
  });
  grid.classList.toggle("mr-unacol", true);

  let panel = $(".mr-extra", sec);
  if (extra) {
    if (!panel || panel.dataset.pag !== act + s) {
      panel?.remove();
      panel = document.createElement("div");
      panel.className = "mr-extra w"; panel.dataset.pag = act + s;
      panel.innerHTML = act === "Rasgos" ? pantallaRasgos() : pantallaTrasfondo();
      grid.after(panel);
    }
  } else panel?.remove();
}
const redibujarExtra = () => { $(".mr-extra")?.remove(); aplicar(); };

// ---------- Menú de sistemas ----------
function menu() {
  const nav = [...document.querySelectorAll("#nav [data-go]")];
  const cur = nav.find((b) => b.getAttribute("aria-current") === "true");
  $("#mr-sis-nombre").textContent = cur ? cur.textContent : "Catálogo";
  $("#mr-menu").innerHTML = nav.map((b) => `<button data-go="${esc(b.dataset.go)}" ${b === cur ? 'aria-current="true"' : ""}>${esc(b.textContent)}</button>`).join("")
    + `<hr><button data-go="inicio">Catálogo de sistemas</button><a href="./index.html">Mis hojas simples</a>`;
}

export function iniciarPestanas() {
  if (!location.hash || location.hash === "#inicio") {
    let ultimo = null; try { ultimo = window.__almacen.getItem("mr-ultimo"); } catch {}
    location.hash = ultimo || "d20";
  }
  let pendiente = false;
  const programar = () => { if (pendiente) return; pendiente = true; requestAnimationFrame(() => { pendiente = false; aplicar(); menu(); }); };
  new MutationObserver(programar).observe($("main"), { childList: true, subtree: true });
  addEventListener("hashchange", () => {
    const h = location.hash.slice(1);
    if (h && h !== "inicio" && !h.startsWith("imprimir")) window.__almacen.setItem("mr-ultimo", h);
    $("#mr-menu").hidden = true; programar();
  });

  $("#mr-sis").addEventListener("click", () => { $("#mr-menu").hidden = !$("#mr-menu").hidden; });
  document.addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-mr-tab],[data-mr-filtro],[data-mr-nuevo],[data-mr-quitar],[data-mr-uso],[data-mr-descanso]");
    if (!ev.target.closest("#mr-menu, #mr-sis")) $("#mr-menu").hidden = true;
    if (!el) return;
    const d = el.dataset, s = sistema();
    if (d.mrTab) { activa[s] = d.mrTab; aplicar(); scrollTo(0, 0); return; }
    const rs = D().rasgos;
    if (d.mrFiltro) filtro = d.mrFiltro;
    else if (d.mrNuevo !== undefined) rs.push({ id: uid(), nombre: "", origen: filtro !== "Todos" ? filtro : ORIGENES[1], usos: 0, gastados: 0, recarga: "—", desc: "", abierto: true });
    else if (d.mrQuitar) { if (!el.dataset.armado) { el.dataset.armado = 1; el.textContent = "¿Seguro? Pulsa otra vez"; return; } rs.splice(+d.mrQuitar, 1); }
    else if (d.mrUso) { ev.preventDefault(); const r = rs[+d.mrUso], n = +d.n; r.gastados = (r.gastados || 0) === n ? n - 1 : n; }
    else if (d.mrDescanso) { const cubre = d.mrDescanso === "Descanso largo" ? ["Descanso corto", "Descanso largo", "Escena", "Día"] : ["Descanso corto", "Escena"]; rs.forEach((r) => { if (cubre.includes(r.recarga)) r.gastados = 0; }); }
    guardar(); redibujarExtra();
  });
  document.addEventListener("toggle", (ev) => {
    const det = ev.target.closest?.("details[data-mr-i]"); if (!det) return;
    const r = D().rasgos[+det.dataset.mrI]; if (r) { r.abierto = det.open; guardar(); }
  }, true);
  document.addEventListener("input", (ev) => {
    const el = ev.target, d = el.dataset;
    if (d.mrTf) { D().trasfondo[d.mrTf] = el.value; guardar(); }
    else if (d.mrR) {
      const r = D().rasgos[+d.mrR]; r[d.k] = el.type === "number" ? +el.value : el.value; guardar();
      if (d.k === "nombre") el.closest("details").querySelector("summary b").textContent = el.value || "Rasgo sin nombre";
    }
  });
  document.addEventListener("change", (ev) => {
    const d = ev.target.dataset;
    if (d.mrR && (d.k === "origen" || d.k === "usos" || d.k === "recarga")) redibujarExtra();
  });
  programar();
}
