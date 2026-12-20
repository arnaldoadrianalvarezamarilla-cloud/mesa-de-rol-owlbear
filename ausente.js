// Jugador ausente (0.39): si alguien falta, otro (normalmente el máster) maneja su hoja esa sesión
// y después se la devuelve con los cambios (PG, recursos, objetos, XP).
// El dueño deja antes una copia comprimida en la sala (room metadata, opcional y con tope de tamaño).
const CLAVE = "rodeo.mesaderol.hojas/prestamo";
const TOPE = 5200, MAX = 3;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let OBR = null, avisar = () => {}, yo = "", miNombre = "", sala = {}, msg = "";

async function gz(txt) {
  const s = new Blob([txt]).stream().pipeThrough(new CompressionStream("gzip"));
  const buf = new Uint8Array(await new Response(s).arrayBuffer()); let b = ""; for (const x of buf) b += String.fromCharCode(x); return btoa(b);
}
async function gunz(b64) {
  const s = new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream("gzip"));
  return await new Response(s).text();
}
const al = () => window.__almacen;
const activo = () => al()?.getItem("mr-activo") || "";
const dejando = () => al()?.getItem("mr-prestamo-on") === "1";
function extra() { try { return (JSON.parse(al().getItem("mr-extra")) || {}).d20 || {}; } catch { return {}; } }
function foto() { const D = window.__hojas?.getD?.(); if (!D || document.body.dataset.sys !== "d20") return null; const h = { ...D }; delete h.__prestamo; return { hoja: h, extra: extra() }; }

async function escribir(cambio) {
  const m = await OBR.room.getMetadata(), p = { ...(m[CLAVE] || {}) };
  cambio(p);
  const ks = Object.keys(p).sort((a, b) => (p[a].t || 0) - (p[b].t || 0));
  while (ks.length > MAX) delete p[ks.shift()];
  const total = JSON.stringify({ ...m, [CLAVE]: p }).length;
  if (total > 15500) throw new Error("La sala está casi llena (16 kB para todas las extensiones): no cabe la copia de la hoja.");
  await OBR.room.setMetadata({ [CLAVE]: p }); sala = p;
}
let ultimaSubida = "";
async function subir(forzar) {
  if (!dejando() && !forzar) return;
  const f = foto(); if (!f) return;
  const txt = JSON.stringify(f); if (txt === ultimaSubida && !forzar) return;
  const z = await gz(txt);
  if (z.length > TOPE) throw new Error("La hoja es demasiado grande para dejarla en la sala. Pásale tu .json al máster.");
  await escribir((p) => { const ant = p[yo] || {}; p[yo] = { n: f.hoja.nombre || "Sin nombre", jug: miNombre, z, t: Date.now(), aid: activo(), ...(ant.dev ? { dev: ant.dev, tdev: ant.tdev, por: ant.por } : {}), ...(ant.por && !ant.dev ? { por: ant.por } : {}) }; });
  ultimaSubida = txt;
}

function capa() {
  let c = document.getElementById("mr-aus-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-aus-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
async function pintar() {
  const c = capa(); if (c.hidden) return;
  let conectados = []; try { conectados = (await OBR.party.getPlayers()).map((p) => p.id); } catch {}
  const D = window.__hojas?.getD?.() || {}, prest = D.__prestamo;
  const otros = Object.entries(sala).filter(([id]) => id !== yo);
  const mia = sala[yo];
  c.innerHTML = `<div class="mr-ventana" role="dialog" aria-label="Jugador ausente"><div class="mr-pj-cab"><h2>Jugador ausente</h2><button type="button" data-mr-aus-x aria-label="Cerrar">✕</button></div>
    ${msg ? `<p class="mr-cta-msg">${esc(msg)}</p>` : ""}
    ${prest ? `<div class="mr-enc-bloque"><h4>Estás manejando la hoja de ${esc(prest.jug)}</h4><p>Cuando termine la sesión, devuélvesela: le llegan los cambios (PG, recursos, objetos, XP) la próxima vez que abra la extensión.</p><button class="mr-prim" data-mr-aus-devolver>Devolver la hoja a ${esc(prest.jug)}</button></div>` : ""}
    <h3>Si falto yo</h3><label class="mr-check-l"><input type="checkbox" data-mr-aus-on ${dejando() ? "checked" : ""}> Dejar una copia de mi hoja en la sala para que la manejen si no vengo</label>
    <p class="mr-nota">Se actualiza sola mientras juegas. ${mia ? `Última copia: ${new Date(mia.t).toLocaleString("es", { dateStyle: "short", timeStyle: "short" })}${mia.por ? ` · la tiene ${esc(mia.por)}` : ""}.` : "Todavía no hay copia."}</p>
    ${mia?.dev ? `<div class="mr-enc-bloque"><h4>${esc(mia.por || "Alguien")} te devolvió tu hoja</h4><p>Se usó mientras faltabas. ¿Pasar esos cambios a tu personaje «${esc(mia.n)}»?</p><div class="mr-fila"><button class="mr-prim" data-mr-aus-aplicar>Aplicar los cambios</button><button class="ghost" data-mr-aus-ignorar>Quedarme con mi versión</button></div></div>` : ""}
    <h3>Hojas de quien falta</h3>
    ${otros.length ? `<ul class="mr-grupo-l">${otros.map(([id, e]) => `<li><div><b>${esc(e.n)}</b> <small>de ${esc(e.jug)}${conectados.includes(id) ? " · 🟢 conectado" : " · ausente"}${e.por ? ` · la tiene ${esc(e.por)}` : ""}${e.dev ? " · devuelta" : ""}</small></div>
      ${e.dev ? "" : `<button data-mr-aus-tomar="${esc(id)}" ${conectados.includes(id) ? "title=\"Está conectado: pregúntale antes\"" : ""}>Manejar esta hoja</button>`}</li>`).join("")}</ul>` : `<p class="mr-vacio">Nadie dejó su hoja en la sala.</p>`}
    <p class="mr-nota">Quién maneja la hoja de un ausente lo decide el máster. La hoja prestada aparece en «Mis personajes»; al devolverla puedes borrarla de ahí.</p></div>`;
}

async function tomar(id) {
  const e = sala[id]; if (!e) return;
  const f = JSON.parse(await gunz(e.z));
  await escribir((p) => { if (p[id]) p[id].por = miNombre; }); // si falla, no se carga nada
  window.__personajes?.importarHoja?.({ ...f.hoja, nombre: f.hoja.nombre, __prestamo: { de: id, jug: e.jug } }, f.extra || {});
  msg = `Ahora manejas a «${e.n}». Devuélvela desde aquí al terminar.`; avisar(msg);
}
async function devolver() {
  const D = window.__hojas.getD(), pr = D.__prestamo; if (!pr) return;
  const f = foto(), z = await gz(JSON.stringify(f));
  if (z.length > TOPE) throw new Error("La hoja quedó demasiado grande para devolverla por la sala: descarga su .json y pásaselo.");
  await escribir((p) => { if (!p[pr.de]) p[pr.de] = { n: f.hoja.nombre, jug: pr.jug, t: Date.now() }; Object.assign(p[pr.de], { dev: z, tdev: Date.now(), por: miNombre }); });
  window.__hojas.setD({ ...D, __prestamo: null, nombre: `${D.nombre} (devuelta)` });
  msg = `Hoja devuelta a ${pr.jug}. Puedes borrar «${D.nombre} (devuelta)» de Mis personajes.`; avisar(msg);
}
async function aplicar() {
  const e = sala[yo]; if (!e?.dev) return;
  if (e.aid && activo() !== e.aid && window.__hojas.getD().nombre !== e.n) { msg = `Abre primero a «${e.n}» en Mis personajes y vuelve a pulsar «Aplicar».`; return; }
  const f = JSON.parse(await gunz(e.dev));
  window.__hojas.setD({ ...f.hoja, __prestamo: null }); window.__extra?.reemplazar?.("d20", f.extra || {});
  await escribir((p) => { if (p[yo]) { delete p[yo].dev; delete p[yo].tdev; delete p[yo].por; } });
  ultimaSubida = ""; msg = "Cambios aplicados a tu hoja."; avisar(msg);
}

export function iniciarAusente(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar;
  (window.__menuExtra ||= []).push(() => (document.body.dataset.sys === "d20" ? `<button data-mr-ausente>Jugador ausente (prestar hojas)</button>` : ""));
  OBR.onReady(async () => {
    try { yo = await OBR.player.getId(); miNombre = await OBR.player.getName(); } catch {}
    const leer = (m) => { const n = m?.[CLAVE] || {}; const avisarDev = n[yo]?.dev && n[yo].tdev !== sala[yo]?.tdev; sala = n; if (avisarDev) avisar(`📬 ${n[yo].por || "Alguien"} te devolvió tu hoja: ☰ → Jugador ausente para aplicar los cambios.`, "WARNING"); if (!capa().hidden) pintar(); };
    try { leer(await OBR.room.getMetadata()); OBR.room.onMetadataChange(leer); } catch {}
    setInterval(() => subir().catch(() => {}), 180000);
    addEventListener("pagehide", () => { subir().catch(() => {}); });
  });
  document.addEventListener("change", async (ev) => {
    if (!ev.target.matches?.("[data-mr-aus-on]")) return;
    al().setItem("mr-prestamo-on", ev.target.checked ? "1" : "0");
    try { if (ev.target.checked) { await subir(true); msg = "Copia dejada en la sala."; } else { await escribir((p) => { if (p[yo]?.dev) delete p[yo].z; else delete p[yo]; }); msg = sala[yo]?.dev ? "Copia quitada (la hoja que te devolvieron sigue esperando)." : "Copia quitada de la sala."; } }
    catch (e) { msg = e.message; al().setItem("mr-prestamo-on", "0"); }
    pintar();
  });
  document.addEventListener("click", async (ev) => {
    const t = ev.target;
    if (t.closest("[data-mr-ausente]")) { const m = document.getElementById("mr-menu"); if (m) m.hidden = true; msg = ""; capa().hidden = false; return pintar(); }
    if (!t.closest("#mr-aus-capa")) return;
    if (t.id === "mr-aus-capa" || t.closest("[data-mr-aus-x]")) { capa().hidden = true; return; }
    try {
      const tm = t.closest("[data-mr-aus-tomar]");
      if (tm) { if (!tm.dataset.armado) { tm.dataset.armado = 1; tm.textContent = "¿Manejarla? Tu personaje actual queda guardado"; return; } await tomar(tm.dataset.mrAusTomar); }
      else if (t.closest("[data-mr-aus-devolver]")) await devolver();
      else if (t.closest("[data-mr-aus-aplicar]")) await aplicar();
      else if (t.closest("[data-mr-aus-ignorar]")) { await escribir((p) => { if (p[yo]) { delete p[yo].dev; delete p[yo].tdev; delete p[yo].por; } }); msg = "Te quedas con tu versión."; }
      else return;
    } catch (e) { msg = e.message || String(e); }
    pintar();
  });
}
