// Dados de Dice+ según el sistema elegido.
// Dice+ no deja que otra extensión cambie su bolsa de dados, pero su notación acepta
// el nombre de un dado: "2d6{Red}" tira el d6 llamado "Red" de la bolsa de quien tira.
// Si ese nombre no existe, Dice+ usa los dados activos, así que nunca rompe la tirada.
// Aquí guardamos un nombre de dado por sistema y lo añadimos a cada tirada.

const CLAVE = "dados-dice-plus";

// Nombres sin tildes para que coincidan fácil con lo que se escribe en Dice+.
export const DADOS_POR_DEFECTO = {
  d20: "Heroico",
  pf: "Tactico",
  vamp: "Sangre",
  lobo: "Luna",
  apoc: "PbtA",
  editor: "Editor",
  fate: "Fate",
  terror: "Terror",
};

const almacen = () => window.__almacen || localStorage;

export function leerAjustes() {
  let guardado = {};
  try { guardado = JSON.parse(almacen().getItem(CLAVE) || "{}") || {}; } catch { guardado = {}; }
  return { activo: guardado.activo !== false, nombres: { ...DADOS_POR_DEFECTO, ...(guardado.nombres || {}) } };
}

function guardarAjustes(a) {
  try { almacen().setItem(CLAVE, JSON.stringify(a)); } catch (e) { console.warn("No se pudieron guardar los dados", e); }
}

// Sistema que se ve ahora (lo marca el prototipo en <body data-sys>).
export const sistemaActual = () => (document.body.dataset.sys === "print" ? "" : document.body.dataset.sys || "");

export function dadoActual() {
  const a = leerAjustes();
  if (!a.activo) return "";
  return limpiar(a.nombres[sistemaActual()] || "");
}

// Las llaves y los signos de la notación romperían la tirada: se quitan del nombre.
const limpiar = (n) => String(n).replace(/[{}#,+\-*/()<>=!]/g, "").trim().slice(0, 30);

// "1d20+2d6+3" con "Heroico" → "1d20{Heroico}+2d6{Heroico}+3".
// Respeta los grupos que ya traen nombre propio.
export function conDado(notacion, nombre) {
  const n = limpiar(nombre || "");
  if (!n) return notacion;
  return notacion.replace(/(\d*d(?:\d+|F))(?![\dF]|\s*\{)/gi, `$1{${n}}`);
}

// ---------- Panel en la barra ----------
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function iniciarDadosSistema({ probar, alCambiar } = {}) {
  const barra = document.getElementById("mr-barra");
  if (!barra || document.getElementById("mr-dados")) return;

  const boton = document.createElement("button");
  boton.id = "mr-dados";
  boton.type = "button";
  boton.title = "Dados de Dice+ de este sistema";
  const panel = document.createElement("div");
  panel.id = "mr-dados-panel";
  panel.hidden = true;
  const estado = document.getElementById("mr-estado");
  barra.insertBefore(boton, estado ? estado.nextSibling : null);
  barra.appendChild(panel);

  const nombreSistema = (k) => {
    const b = document.querySelector(`#nav [data-go="${k}"]`);
    return b ? b.textContent : k;
  };

  function pintarBoton() {
    const d = dadoActual();
    boton.innerHTML = `<svg class="mr-ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.8 16.5 6.5v7L10 17.2 3.5 13.5v-7zM3.5 6.5 10 10l6.5-3.5M10 10v7.2"/></svg>${d ? `<span>${esc(d)}</span>` : ""}`;
    boton.classList.toggle("on", !!d);
    alCambiar && alCambiar(d);
  }

  function pintarPanel() {
    const a = leerAjustes(), cur = sistemaActual();
    panel.innerHTML = `
      <label class="mr-dados-activo"><input type="checkbox" data-activo ${a.activo ? "checked" : ""}> Usar un dado de Dice+ por sistema</label>
      <p class="mr-dados-ayuda">En Dice+ abre la bolsa de dados, crea o edita un dado de cada tipo (d20, d6…) y ponle
      el nombre del sistema. Al cambiar de sistema aquí, Dice+ tira con ese dado. Si no encuentra el nombre, usa tus dados de siempre.</p>
      <div class="mr-dados-lista">
        ${Object.keys(a.nombres).filter((k) => (!["fate", "terror"].includes(k) || window.__sistemas?.[k]) && !window.__retiradas?.has(k)).map((k) => `
          <label ${k === cur ? 'class="cur"' : ""}><span>${esc(nombreSistema(k))}</span>
          <input data-sis="${esc(k)}" value="${esc(a.nombres[k])}" maxlength="30" ${a.activo ? "" : "disabled"}></label>`).join("")}
      </div>
      <div class="mr-dados-pie">
        <button type="button" data-probar ${a.activo && dadoActual() ? "" : "disabled"}>Probar dado de este sistema</button>
        <button type="button" data-cerrar>Listo</button>
      </div>`;
  }

  boton.addEventListener("click", () => { panel.hidden = !panel.hidden; if (!panel.hidden) pintarPanel(); });
  document.addEventListener("click", (ev) => {
    if (!panel.hidden && !ev.target.closest("#mr-dados, #mr-dados-panel")) panel.hidden = true;
  });
  panel.addEventListener("click", (ev) => {
    if (ev.target.closest("[data-cerrar]")) panel.hidden = true;
    if (ev.target.closest("[data-probar]") && probar) probar(dadoActual());
  });
  panel.addEventListener("change", (ev) => {
    const a = leerAjustes();
    if (ev.target.matches("[data-activo]")) a.activo = ev.target.checked;
    if (ev.target.matches("[data-sis]")) a.nombres[ev.target.dataset.sis] = limpiar(ev.target.value);
    guardarAjustes(a);
    pintarPanel(); pintarBoton();
  });

  // Al elegir otro sistema (menú ☰ o enlaces de la hoja) se actualiza el dado.
  new MutationObserver(() => { pintarBoton(); if (!panel.hidden) pintarPanel(); })
    .observe(document.body, { attributes: true, attributeFilter: ["data-sys"] });
  pintarBoton();
}
