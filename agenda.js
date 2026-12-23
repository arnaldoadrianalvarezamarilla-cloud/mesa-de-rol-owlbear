// Próxima sesión (0.39): el máster propone hasta 4 fechas, cada jugador vota sí / quizás / no desde su hoja
// y el máster confirma el día. Al confirmar: aviso a la mesa, enlace para Google Calendar, mensaje en el
// Discord de la mesa (si está conectado) y la fecha queda lista para «Buscar grupo».
// Se guarda en la sala (es poco: fechas y votos).
const CLAVE = "rodeo.mesaderol.hojas/agenda";
const CANAL = "rodeo.mesaderol.hojas/agenda-aviso";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Math.random().toString(36).slice(2, 8);
const VOTOS = [["si", "Sí"], ["quizas", "Quizás"], ["no", "No"]];
let OBR = null, avisar = () => {}, rol = "PLAYER", yo = "", miNombre = "", datos = null, msg = "";

export const fechaTexto = (iso) => { const d = new Date(iso); return isNaN(d) ? iso : d.toLocaleString("es", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }); };
const utc = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
export function enlaceCalendario(titulo, iso, horas = 3) {
  const a = new Date(iso); if (isNaN(a)) return "";
  const b = new Date(a.getTime() + horas * 3600000);
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(titulo || "Sesión de rol")}&dates=${utc(a)}/${utc(b)}&details=${encodeURIComponent("Partida en Owlbear Rodeo")}`;
}

function capa() {
  let c = document.getElementById("mr-ag-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-ag-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
const cuenta = (o) => { const v = Object.values(o.v || {}); return VOTOS.map(([k]) => v.filter((x) => x.r === k).length); };
function pintar() {
  const d = datos || { t: "", op: [], conf: null, dur: 3 }, conf = d.op.find((o) => o.id === d.conf);
  const filas = d.op.map((o) => {
    const [si, qz, no] = cuenta(o), mio = o.v?.[yo]?.r;
    const quienes = Object.values(o.v || {}).map((x) => `${esc(x.n)} ${x.r === "si" ? "✅" : x.r === "quizas" ? "🤔" : "❌"}`).join(" · ");
    return `<li class="${o.id === d.conf ? "conf" : ""}"><div><b>${esc(fechaTexto(o.f))}</b>${o.id === d.conf ? " · <b>confirmada</b>" : ""}<small>${si} · 🤔 ${qz} · ❌ ${no}${quienes ? ` — ${quienes}` : ""}</small></div>
      <div class="mr-ag-bt">${VOTOS.map(([k, n]) => `<button type="button" class="${mio === k ? "on" : "ghost"}" data-mr-ag-votar="${o.id}" data-r="${k}">${n}</button>`).join("")}
      ${rol === "GM" ? `<button type="button" class="ghost" data-mr-ag-conf="${o.id}">Confirmar</button>` : ""}</div></li>`;
  }).join("");
  const formGM = rol === "GM" ? `<details ${d.op.length ? "" : "open"}><summary>${d.op.length ? "Cambiar las fechas propuestas" : "Proponer fechas"}</summary><form data-mr-ag-form>
      <label class="mr-campo"><span>Título</span><input name="t" maxlength="60" value="${esc(d.t)}" placeholder="Sesión 4: la cripta"></label>
      ${[0, 1, 2, 3].map((i) => `<label class="mr-campo"><span>Opción ${i + 1}</span><input type="datetime-local" name="f${i}" value="${esc(d.op[i]?.f || "")}"></label>`).join("")}
      <label class="mr-campo"><span>Duración (horas)</span><input type="number" name="dur" min="1" max="12" value="${d.dur || 3}"></label>
      <div class="mr-fila"><button class="mr-dc-ok">Publicar fechas</button>${d.op.length ? `<button type="button" class="ghost" data-mr-ag-borrar>Borrar la agenda</button>` : ""}</div></form></details>` : "";
  const cal = conf ? `<p class="mr-ag-conf">📌 <b>${esc(d.t || "Próxima sesión")}</b>: ${esc(fechaTexto(conf.f))}. <a href="${esc(enlaceCalendario(d.t, conf.f, d.dur))}" target="_blank" rel="noopener">Agregar a Google Calendar</a></p>${rol === "GM" ? `<div class="mr-fila"><button type="button" class="ghost" data-mr-ag-copiar>Copiar el aviso para Discord</button></div>` : ""}` : "";
  capa().innerHTML = `<div class="mr-ventana mr-ag-v" role="dialog" aria-label="Próxima sesión"><div class="mr-pj-cab"><h2>${esc(d.t || "Próxima sesión")}</h2><button type="button" data-mr-ag-cerrar aria-label="Cerrar">✕</button></div>
    ${cal}
    ${d.op.length ? `<ul class="mr-ag-l">${filas}</ul>` : `<p class="mr-vacio">${rol === "GM" ? "Propón hasta 4 fechas y la mesa vota desde su hoja." : "El máster todavía no propuso fechas."}</p>`}
    ${formGM}${msg ? `<p class="mr-cta-msg">${esc(msg)}</p>` : ""}
    <p class="mr-nota">Las horas se muestran en la zona horaria de cada uno.</p></div>`;
  capa().hidden = false;
}
const avisoDiscord = (op) => `📅 **${datos.t || "Próxima sesión"}** confirmada: **${fechaTexto(op.f)}**\n${enlaceCalendario(datos.t, op.f, datos.dur)}`;
async function guardar(cambio) {
  const m = await OBR.room.getMetadata(), d = { t: "", op: [], conf: null, dur: 3, ...(m[CLAVE] || {}) };
  cambio(d); datos = d;
  await OBR.room.setMetadata({ [CLAVE]: d });
  if (!capa().hidden) pintar();
}

export function iniciarAgenda(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar;
  window.__menuExtra = window.__menuExtra || [];
  window.__menuExtra.push(() => `<button data-mr-agenda>Próxima sesión${datos?.conf ? " 📌" : datos?.op?.length ? " (votar)" : ""}</button>`);
  document.addEventListener("click", async (ev) => {
    const t = ev.target;
    if (t.closest("[data-mr-agenda]")) { document.getElementById("mr-menu")?.setAttribute("hidden", ""); msg = ""; pintar(); return; }
    if (t.closest("[data-mr-ag-cerrar]")) { capa().hidden = true; return; }
    if (t.closest("[data-mr-ag-copiar]")) { const op = datos?.op?.find((x) => x.id === datos.conf); if (!op) return; try { await navigator.clipboard.writeText(avisoDiscord(op)); msg = "Aviso copiado: pégalo en Discord."; } catch { msg = "No se pudo copiar el aviso."; } pintar(); return; }
    const v = t.closest("[data-mr-ag-votar]");
    if (v) { const id = v.dataset.mrAgVotar, r = v.dataset.r; await guardar((d) => { const op = d.op.find((x) => x.id === id); if (op) { op.v ||= {}; op.v[yo] = { n: (miNombre || "Jugador").slice(0, 24), r }; } }); return; }
    const c = t.closest("[data-mr-ag-conf]");
    if (c && rol === "GM") {
      const id = c.dataset.mrAgConf; await guardar((d) => { d.conf = id; });
      const op = datos.op.find((x) => x.id === id), txt = `${datos.t || "Próxima sesión"}: ${fechaTexto(op.f)}`;
      try { localStorage.setItem("mr-agenda-cuando", fechaTexto(op.f).slice(0, 80)); } catch {}
      try { await OBR.broadcast.sendMessage(CANAL, { txt }, { destination: "REMOTE" }); } catch {}
      if (window.__discord?.activo()) window.__discord.mandar(avisoDiscord(op));
      msg = `Confirmada.${window.__discord?.activo() ? " Avisé en Discord." : ""}`; pintar(); avisar(txt);
      return;
    }
    if (t.closest("[data-mr-ag-borrar]") && rol === "GM") { await guardar((d) => { d.op = []; d.conf = null; }); msg = "Agenda borrada."; pintar(); }
  });
  document.addEventListener("submit", async (ev) => {
    const f = ev.target.closest("[data-mr-ag-form]"); if (!f) return; ev.preventDefault();
    const fechas = [0, 1, 2, 3].map((i) => f[`f${i}`].value).filter(Boolean);
    if (!fechas.length) { msg = "Pon al menos una fecha."; pintar(); return; }
    await guardar((d) => {
      const viejas = d.op; d.t = f.t.value.trim().slice(0, 60); d.dur = Math.max(1, Math.min(12, +f.dur.value || 3));
      d.op = fechas.map((x) => viejas.find((o) => o.f === x) || { id: uid(), f: x, v: {} }); // conserva los votos de las que no cambian
      if (!d.op.some((o) => o.id === d.conf)) d.conf = null;
    });
    msg = "Fechas publicadas: la mesa ya puede votar."; pintar();
    try { await OBR.broadcast.sendMessage(CANAL, { txt: `El máster propuso fechas para ${datos.t || "la próxima sesión"}: vota en ☰ → Próxima sesión.` }, { destination: "REMOTE" }); } catch {}
  });
  OBR.onReady(async () => {
    try { yo = await OBR.player.getId(); miNombre = await OBR.player.getName(); rol = await OBR.player.getRole(); } catch {}
    OBR.player.onChange?.((p) => { if (p?.role) rol = p.role; if (p?.name) miNombre = p.name; });
    try { datos = (await OBR.room.getMetadata())[CLAVE] || null; } catch {}
    OBR.room.onMetadataChange?.((m) => { const n = m[CLAVE] || null; if (JSON.stringify(n) !== JSON.stringify(datos)) { datos = n; if (!capa().hidden) pintar(); } });
    OBR.broadcast.onMessage(CANAL, ({ data }) => { if (data?.txt) avisar(data.txt); });
  });
}
