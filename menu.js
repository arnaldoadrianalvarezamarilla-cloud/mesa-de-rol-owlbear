// Menú ☰ ordenado por secciones, con iconos de trazo propios en vez de emojis.
// Recibe el HTML plano que arma pestanas.js (más lo que añaden otros módulos con
// window.__menuExtra) y lo reparte en grupos según el atributo data-mr-… de cada botón.
// Si un módulo nuevo añade un botón que no está en la tabla, cae en «Más».

// Iconos 20×20, trazo de 1.6 px, dibujados para la extensión.
const P = {
  nuevo: "M10 4v12M4 10h12",
  subir: "M10 16V5M5.5 9.5 10 5l4.5 4.5",
  bajar: "M10 4v11M5.5 10.5 10 15l4.5-4.5",
  gente: "M7.5 9.5a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2ZM2.8 16c.5-2.6 2.4-4.1 4.7-4.1s4.2 1.5 4.7 4.1M13.2 9.2a2.2 2.2 0 1 0-.6-4.3M14.3 11.8c1.6.4 2.7 1.8 3 4.2",
  importar: "M10 3.5v8.5M6.5 8.5 10 12l3.5-3.5M4 13.5v2.5h12v-2.5",
  imprimir: "M6 7V3.5h8V7M5.5 14H3.5V8.5a1.5 1.5 0 0 1 1.5-1.5h10a1.5 1.5 0 0 1 1.5 1.5V14h-2M6 11.5h8V17H6z",
  reloj: "M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM10 6v4.2l2.8 1.8",
  ojo: "M2.5 10s2.8-5 7.5-5 7.5 5 7.5 5-2.8 5-7.5 5-7.5-5-7.5-5ZM10 12.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4Z",
  bolsa: "M6.5 7c0-2.2 1.5-3.5 3.5-3.5S13.5 4.8 13.5 7M4.5 7h11l-1 9.5h-9z",
  libro: "M10 5.5C8.5 4.3 6.3 4 3.5 4.3v11c2.8-.3 5 0 6.5 1.2 1.5-1.2 3.7-1.5 6.5-1.2v-11c-2.8-.3-5 0-6.5 1.2Zm0 0v11",
  pergamino: "M5.5 4h9v10.5a2 2 0 0 1-2 2h-9a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2M8 8h4.5M8 11h4.5",
  grafico: "M3.5 16.5h13M6 13.5V10M10 13.5V6M14 13.5V8.5",
  medalla: "M7 3.5 10 9l3-5.5M10 17a3.8 3.8 0 1 0 0-7.6 3.8 3.8 0 0 0 0 7.6Z",
  cartel: "M4 8.5 14.5 4v12L4 11.5zM4 8.5v3M7 12.5 8 16.5",
  area: "M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM10 13.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM10 10.6a.6.6 0 1 0 0-1.2.6.6 0 0 0 0 1.2Z",
  pantalla: "M2.5 5.5 7.5 4l5 1.5 5-1.5v10.5l-5 1.5-5-1.5-5 1.5zM7.5 4v10.5M12.5 5.5V16",
  caja: "M3.5 6.5 10 3.5l6.5 3v7.5L10 17l-6.5-3zM3.5 6.5 10 9.5l6.5-3M10 9.5V17",
  copa: "M6.5 3.5h7v3.5a3.5 3.5 0 0 1-7 0zM6.5 5H4v1a2.5 2.5 0 0 0 2.7 2.5M13.5 5H16v1a2.5 2.5 0 0 1-2.7 2.5M10 10.5V14M7 16.5h6",
  regla: "M3 13.5 13.5 3l3.5 3.5L6.5 17zM6 10.5l1.5 1.5M8.5 8l1.5 1.5M11 5.5l1.5 1.5",
  musica: "M7.5 14.5V4.5l9-1.5v10M7.5 14.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM16.5 13a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  mascara: "M3.5 5h13v4a6.5 6.5 0 0 1-13 0zM7 8.5h1.5M11.5 8.5H13M7.5 12c1.5 1 3.5 1 5 0",
  dado: "M10 2.5 17 7v6.5L10 17.5 3 13.5V7zM10 2.5 6 11h8zM3 7l3 4M17 7l-3 4M6 11l4 6.5 4-6.5",
  fogata: "M4 16.5l12-3M4 13.5l12 3M10 3.5c2.2 2.2 3 3.8 3 5.5a3 3 0 0 1-6 0c0-1.2.6-2.2 1.4-3 0 1.1.4 1.8 1.1 2.1.3-1.6.1-3-.5-4.6Z",
  chispa: "M10 3v3.5M10 13.5V17M3 10h3.5M13.5 10H17M5.2 5.2l2.3 2.3M12.5 12.5l2.3 2.3M14.8 5.2l-2.3 2.3M7.5 12.5l-2.3 2.3",
  pincel: "M12.5 3.5 16.5 7.5 9 15H5v-4zM10.5 5.5l4 4",
  birrete: "M2.5 8 10 4.5 17.5 8 10 11.5zM5.5 9.5v3.8c1.3 1.2 2.8 1.7 4.5 1.7s3.2-.5 4.5-1.7V9.5M17.5 8v4.5",
  estante: "M4 3.5h3v13H4zM8 3.5h3v13H8zM12 4.6l2.9-.8 2.6 12-2.9.8z",
  nube: "M6 15.5a3.5 3.5 0 0 1-.4-7A4.6 4.6 0 0 1 14.4 7a3.3 3.3 0 0 1 .3 6.6V15.5zM10 10v3.5M8.3 11.7 10 10l1.7 1.7",
  movil: "M6.5 2.5h7a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1ZM9 15h2",
  bombilla: "M7.5 13.5c0-2-2.5-3-2.5-6a5 5 0 0 1 10 0c0 3-2.5 4-2.5 6zM8 16.5h4",
  sobre: "M3 5.5h14v9H3zM3 5.5l7 5.5 7-5.5",
  info: "M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM10 9v4.5M10 6.6v.1",
  mapa: "M10 17s-5-4.6-5-8.5a5 5 0 0 1 10 0c0 3.9-5 8.5-5 8.5ZM10 10.2a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4Z",
  lapiz: "M12.5 4 16 7.5 7.5 16H4v-3.5zM11 5.5l3.5 3.5",
  listo: "M4 10.5 8 14.5 16 5.5",
  retrato: "M3.5 4h13v12h-13zM3.5 13.5l4-4 3 3 2-2 4 4M13 8a1.3 1.3 0 1 0 0-.1Z",
  calendario: "M3.5 5h13v11.5h-13zM3.5 8.5h13M7 3v3.5M13 3v3.5M7 12h1.5M11.5 12H13",
  bandera: "M5 17V3.5M5 4h9.5l-2 3.2 2 3.3H5",
  escudo: "M10 3 16 5.5V10c0 3.6-2.6 6-6 7-3.4-1-6-3.4-6-7V5.5z",
  silla: "M6 3.5v13M14 10.5v6M6 10.5h8M6 7.5h8",
  enlace: "M8.5 11.5a3 3 0 0 0 4.2 0l2.6-2.6a3 3 0 0 0-4.2-4.2l-.9.9M11.5 8.5a3 3 0 0 0-4.2 0l-2.6 2.6a3 3 0 0 0 4.2 4.2l.9-.9",
  acc: "M10 5.2a1.3 1.3 0 1 0 0-2.6 1.3 1.3 0 0 0 0 2.6ZM4.5 7l5.5 1 5.5-1M10 8v4l-2.5 5M10 12l2.5 5",
  brujula: "M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM12.8 7.2l-1.6 4-4 1.6 1.6-4z",
  tablero: "M3.5 3.5h13v13h-13zM3.5 8h13M3.5 12.5h13M8 3.5v13M12.5 3.5v13",
  texto: "M4 4.5h12M4 8h12M4 11.5h8M4 15h10",
  globo: "M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM3 10h14M10 3c-2 2-2.8 4.4-2.8 7s.8 5 2.8 7M10 3c2 2 2.8 4.4 2.8 7s-.8 5-2.8 7",
  punto: "M10 11a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z",
};
export const icono = (n) => `<svg class="mr-ic" viewBox="0 0 20 20" aria-hidden="true"><path d="${P[n] || P.punto}"/></svg>`;

// atributo → [grupo, icono]
const MAPA = {
  "mr-crear": ["pj", "nuevo"], "mr-subir": ["pj", "subir"], "mr-quitar-nivel": ["pj", "bajar"], "mr-pj": ["pj", "gente"],
  "mr-importar": ["pj", "importar"], "mr-imprimir": ["pj", "imprimir"], "mr-versiones": ["pj", "reloj"],
  "mr-mesa": ["mesa", "ojo"], "mr-botin": ["mesa", "bolsa"], "mr-diario": ["mesa", "libro"], "mr-handouts": ["mesa", "pergamino"],
  "mr-sesion": ["mesa", "grafico"], "mr-logros": ["mesa", "medalla"], "mr-plantillas": ["mesa", "area"], "mr-partidas": ["mesa", "cartel"], "mr-agenda": ["mesa", "calendario"], "mr-stats": ["mesa", "dado"],
  "mr-maestro": ["gm", "pantalla"], "mr-oneshot": ["gm", "caja"], "mr-premios": ["gm", "copa"], "mr-reglas": ["gm", "regla"],
  "mr-amb": ["gm", "musica"], "mr-gen": ["gm", "mascara"], "mr-desc-grupo": ["gm", "fogata"],
  "mr-tema": ["ajustes", "pincel"], "mr-novato": ["ajustes", "birrete"], "mr-efectos": ["ajustes", "chispa"], "mr-biblioteca": ["ajustes", "estante"],
  "mr-cuenta": ["ajustes", "nube"], "mr-despierto": ["ajustes", "bombilla"], "mr-instalar": ["ajustes", "movil"], "mr-celular": ["ajustes", "movil"],
  "mr-grupo": ["mesa", "bandera"], "mr-seguridad": ["mesa", "escudo"], "mr-nota": ["mesa", "lapiz"], "mr-duraciones": ["mesa", "reloj"],
  "mr-ausente": ["pj", "silla"], "mr-tarjeta": ["pj", "retrato"], "mr-enlace": ["pj", "enlace"], "mr-accesible": ["ajustes", "acc"],
  "mr-guia": ["ajustes", "brujula"], "mr-idioma": ["ajustes", "globo"], "mr-unidad": ["ajustes", "regla"], "mr-guion": ["gm", "pergamino"], "mr-cartas": ["pj", "imprimir"], "mr-prueba": ["gm", "tablero"], "mr-rmesa": ["gm", "texto"],
  "mr-sug": ["pie", "sobre"], "mr-creditos": ["pie", "info"],
};
// Nombres cortos para que cada opción entre en una línea (el texto largo queda como «title»).
const CORTO = {
  "mr-cartas": "Imprimir cartas", "mr-prueba": "Mesa de prueba", "mr-rmesa": "Resumen de la mesa",
  "mr-mesa": "Hojas de la mesa", "mr-efectos": "Efectos en el mapa", "mr-celular": "Abrir en el celular",
  "mr-importar": "Importar personaje", "mr-versiones": "Historial", "mr-cuenta": "Cuenta y nube", "mr-partidas": "Buscar grupo",
  "mr-biblioteca": "Compendios", "mr-grupo": "Grupo: misiones y cofre", "mr-seguridad": "Seguridad (carta X)", "mr-nota": "Nota secreta al máster",
  "mr-ausente": "Jugador ausente", "mr-tarjeta": "Tarjeta del héroe", "mr-enlace": "Hoja por enlace", "mr-accesible": "Accesibilidad y atajos", "mr-instalar": "Instalar en el teléfono", "mr-despierto": "Pantalla encendida",
};
const ICONO_GEN = { tesoro: "dado", pnj: "mascara" };
const GRUPOS = [["pj", "Personaje"], ["mesa", "En la mesa"], ["gm", "Máster"], ["ajustes", "Ajustes"], ["mas", "Más"]];

// Quita el emoji del principio y convierte «★» en una etiqueta de plan.
function limpiar(b) {
  const t = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
  const textos = []; while (t.nextNode()) textos.push(t.currentNode);
  if (textos[0]) textos[0].nodeValue = textos[0].nodeValue.replace(/^\s*[^\p{L}\p{N}(«"¿¡★]+\s*/u, "");
  let premium = false;
  for (const n of textos) if (/\s*★\s*/.test(n.nodeValue)) { premium = true; n.nodeValue = n.nodeValue.replace(/\s*★\s*/g, " ").trimEnd(); }
  // Emojis sueltos al final (📌, ✔): fuera.
  if (textos.length) { const u = textos[textos.length - 1]; u.nodeValue = u.nodeValue.replace(/\s*[\p{Extended_Pictographic}\u2714\uFE0F]+\s*$/u, ""); }
  // «… (máster)» sobra dentro de la sección Máster.
  if (textos.length) { const u = textos[textos.length - 1]; u.nodeValue = u.nodeValue.replace(/\s*\(máster\)\s*$/, ""); }
  // «Modo novato: activado» / «Efectos…: sí» → interruptor visual.
  const txt = b.textContent;
  const m = /^(.*?):\s*(activado|desactivado|sí|no)\s*$/i.exec(txt);
  const span = document.createElement("span"); span.className = "mr-m-tx";
  if (m) { span.textContent = m[1]; b.textContent = ""; b.append(span); const s = document.createElement("i"); s.className = "mr-m-sw" + (/^(activado|sí)$/i.test(m[2]) ? " on" : ""); s.title = m[2]; b.append(s); }
  else { span.append(...b.childNodes); b.append(span); }
  if (premium) { const e = document.createElement("small"); e.className = "mr-m-plan"; e.textContent = "Héroe"; e.title = "Para quienes apoyan el proyecto (Héroe o Leyenda)"; b.append(e); }
}

export function agruparMenu(html) {
  const t = document.createElement("template"); t.innerHTML = html;
  const f = t.content, grupos = Object.fromEntries(GRUPOS.map(([g]) => [g, []])), pie = [];
  const cabezas = [];
  for (const el of [...f.children]) {
    if (el.tagName === "HR") { el.remove(); continue; }
    if (el.tagName === "DETAILS") continue;
    if (el.matches("[data-go]")) { cabezas.push(el); el.remove(); continue; }
    const attr = [...el.attributes].map((a) => a.name.replace(/^data-/, "")).find((a) => MAPA[a] || a.startsWith("mr-"));
    let [g, ic] = MAPA[attr] || ["mas", "punto"];
    if (attr === "mr-gen") ic = ICONO_GEN[el.dataset.mrGen] || ic;
    if (CORTO[attr]) {
      const largo = el.textContent.replace(/^\s*[^\p{L}\p{N}(«"¿¡★]+\s*/u, "").replace(/\s*★\s*/g, " ").trim();
      if (!el.title) el.title = largo;
      const t = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const n = t.nextNode();
      if (n) n.nodeValue = n.nodeValue.replace(/^(\s*[^\p{L}\p{N}(«"¿¡★]*\s*)(.*?)((?::\s*(?:activado|desactivado|sí|no))?\s*(?:★|✔|\(\d+\))?\s*)$/u, (m, a, b, c) => a + CORTO[attr] + c);
    }
    if (attr === "mr-creditos") el.textContent = el.textContent.replace(/·\s*versión\s*/, "· v");
    limpiar(el);
    el.insertAdjacentHTML("afterbegin", icono(ic));
    el.remove();
    (g === "pie" ? pie : grupos[g]).push(el);
  }
  const det = f.querySelector("details");
  const out = document.createElement("div");
  for (const cabeza of cabezas) {
    // Sigue siendo un botón con data-go: desde otro sistema, tocarlo vuelve a la hoja de 5.ª edición.
    const c = document.createElement("button"); c.type = "button"; c.className = cabezas.length > 1 ? "mr-m-cab mr-m-cambio" : "mr-m-cab"; c.dataset.go = cabeza.dataset.go;
    if (cabeza.getAttribute("aria-current")) c.setAttribute("aria-current", cabeza.getAttribute("aria-current"));
    const s1 = document.createElement("small"), s2 = document.createElement("span");
    s1.textContent = cabeza.getAttribute("aria-current") || cabezas.length === 1 ? "Sistema" : "Cambiar a"; s2.textContent = cabeza.textContent.replace(/\s*\(hoja[^)]*\)/, "");
    c.append(s1, s2);
    out.append(c);
  }
  const cuerpo = document.createElement("div"); cuerpo.className = "mr-m-cuerpo";
  for (const [g, nombre] of GRUPOS) {
    if (!grupos[g].length) continue;
    const s = document.createElement("section"); s.className = "mr-m-grupo"; s.dataset.grupo = g;
    s.innerHTML = `<h4>${nombre}</h4>`; s.append(...grupos[g]); cuerpo.append(s);
  }
  out.append(cuerpo);
  if (det) { det.className = "mr-m-otros"; out.append(det); }
  if (pie.length) { const p = document.createElement("footer"); p.className = "mr-m-pie"; p.append(...pie); out.append(p); }
  return out.innerHTML;
}
