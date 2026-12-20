// Retrato del personaje: se reduce a 192 px (JPEG) y se guarda solo en este navegador.
// Para la ficha del mapa Owlbear necesita una URL de imagen: se acepta un enlace y se pone en la
// ficha seleccionada, manteniendo su tamaño en la cuadrícula.
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const local = (() => { try { localStorage.setItem("mr-t", "1"); localStorage.removeItem("mr-t"); return true; } catch { return false; } })();
const mem = {};
const st = { get: (k) => (local ? localStorage.getItem(k) : mem[k] ?? null), set: (k, v) => { if (local) { try { localStorage.setItem(k, v); } catch {} } else mem[k] = v; } };
const id = () => window.__almacen?.getItem("mr-activo") || "hoja";
export const retratoDe = (pid = id()) => st.get(`mr-retrato-${pid}`) || "";
export const ponerRetrato = (url, pid = id()) => st.set(`mr-retrato-${pid}`, url || "");
const enlaceDe = () => st.get(`mr-token-url-${id()}`) || "";
let OBR = null, msg = "";

async function reducir(file) {
  const img = await createImageBitmap(file);
  const lado = 192, c = document.createElement("canvas"); c.width = lado; c.height = lado;
  const r = Math.min(img.width, img.height), x = (img.width - r) / 2, y = (img.height - r) / 2.6; // recorte cuadrado, algo arriba (cara)
  c.getContext("2d").drawImage(img, x, Math.max(0, y), r, r, 0, 0, lado, lado);
  return c.toDataURL("image/jpeg", 0.8);
}

// Retrato en la cabecera de la hoja (lo llama pestanas.js; solo escribe si cambió).
export function retratoCabecera(w) {
  if (!w) return;
  let b = w.querySelector(":scope > .mr-retrato");
  if (!b) { b = document.createElement("button"); b.type = "button"; b.className = "mr-retrato"; b.dataset.mrRetrato = ""; b.title = "Retrato del personaje"; w.prepend(b); }
  const src = retratoDe(), html = src ? `<img src="${src}" alt="">` : `<svg class="mr-ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 9.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM4 17c.6-3.2 3-5 6-5s5.4 1.8 6 5"/></svg>`;
  if (b.dataset.html !== html) { b.innerHTML = html; b.dataset.html = html; }
}

function capa() {
  let c = document.getElementById("mr-retrato-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-retrato-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
function pintar() {
  const c = capa(); if (c.hidden) return;
  const src = retratoDe(), u = enlaceDe();
  c.innerHTML = `<div class="mr-ventana" role="dialog" aria-label="Retrato"><div class="mr-pj-cab"><h2>🖼 Retrato</h2><button type="button" data-mr-ret-cerrar aria-label="Cerrar">✕</button></div>
    <div class="mr-ret-prev">${src ? `<img src="${src}" alt="Retrato">` : `<span>Sin retrato</span>`}</div>
    <div class="mr-fila"><label class="mr-pj-imp">Subir imagen<input type="file" accept="image/*" data-mr-ret-archivo hidden></label>${src ? `<button type="button" data-mr-ret-quitar>Quitar</button>` : ""}</div>
    <p class="mr-nota">Se reduce a una imagen pequeña y se guarda solo en este navegador (no ocupa espacio en la sala). También va dentro del .json del personaje.</p>
    <h3>Imagen para tu ficha del mapa</h3>
    <p class="mr-nota">Owlbear necesita un enlace a una imagen (por ejemplo, de Imgur o Discord). Pégalo, selecciona tu ficha en el mapa y pulsa el botón.</p>
    <label class="mr-campo"><span>Enlace de la imagen</span><input data-mr-ret-url value="${esc(u)}" placeholder="https://…/retrato.png"></label>
    <div class="mr-fila"><button type="button" class="mr-dc-ok" data-mr-ret-token>Poner en mi ficha seleccionada</button><button type="button" data-mr-ret-usar-url>Usar también como retrato</button></div>
    ${msg ? `<p class="mr-cta-msg">${esc(msg)}</p>` : ""}</div>`;
}

async function ponerEnFicha(url) {
  if (!/^https:\/\/\S+$/i.test(url)) throw new Error("Pega un enlace que empiece por https://");
  const sel = (await OBR.player.getSelection()) || [];
  if (!sel.length) throw new Error("Selecciona tu ficha en el mapa primero.");
  const img = await new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => mal(new Error("No se pudo abrir esa imagen: revisa el enlace.")); i.src = url; });
  const mime = /\.png(\?|$)/i.test(url) ? "image/png" : /\.webp(\?|$)/i.test(url) ? "image/webp" : /\.gif(\?|$)/i.test(url) ? "image/gif" : "image/jpeg";
  await OBR.scene.items.updateItems(sel.slice(0, 1), (items) => {
    for (const it of items) {
      if (!it.image) continue;
      // Mantener el tamaño en el mapa: los píxeles por casilla escalan con el ancho nuevo.
      const dpi = it.grid?.dpi && it.image.width ? it.grid.dpi * (img.naturalWidth / it.image.width) : it.grid?.dpi;
      it.image = { ...it.image, url, mime, width: img.naturalWidth, height: img.naturalHeight };
      if (it.grid && dpi) it.grid = { ...it.grid, dpi };
    }
  });
}

export function iniciarRetrato(obr, { avisar = () => {} } = {}) {
  OBR = obr;
  window.__retratoCab = retratoCabecera;
  document.addEventListener("click", async (ev) => {
    const t = ev.target;
    if (t.closest("[data-mr-retrato]")) { msg = ""; capa().hidden = false; pintar(); return; }
    if (!t.closest("#mr-retrato-capa")) return;
    if (t.id === "mr-retrato-capa" || t.closest("[data-mr-ret-cerrar]")) { capa().hidden = true; return; }
    if (t.closest("[data-mr-ret-quitar]")) { ponerRetrato(""); msg = ""; pintar(); window.__pintarRetrato?.(); return; }
    const url = capa().querySelector("[data-mr-ret-url]")?.value.trim() || "";
    if (t.closest("[data-mr-ret-usar-url]")) { if (/^https:\/\//i.test(url)) { ponerRetrato(url); msg = "Retrato actualizado."; } else msg = "Pega un enlace que empiece por https://"; pintar(); window.__pintarRetrato?.(); return; }
    if (t.closest("[data-mr-ret-token]")) {
      st.set(`mr-token-url-${id()}`, url);
      try { await ponerEnFicha(url); msg = "Imagen puesta en tu ficha del mapa."; avisar(msg); } catch (e) { msg = e.message || String(e); }
      pintar();
    }
  });
  document.addEventListener("change", async (ev) => {
    const el = ev.target; if (!el.matches?.("[data-mr-ret-archivo]") || !el.files?.[0]) return;
    try { ponerRetrato(await reducir(el.files[0])); msg = "Retrato guardado."; } catch { msg = "No se pudo leer esa imagen."; }
    pintar(); window.__pintarRetrato?.();
  });
}
