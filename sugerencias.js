// Errores y sugerencias desde la extensión (0.29).
// Se mandan al servidor del proyecto (POST /sugerencias). Si todavía no está activo, se ofrece
// abrirlo como «issue» en GitHub o copiar el texto.
import { SERVIDOR } from "./config-servidor.js?v=0.43.2";
const REPO = "https://github.com/arnaldoadrianalvarezamarilla-cloud/mesa-de-rol-owlbear/issues/new";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let estado = "", plan = null;
// La versión sale de la URL del propio módulo (?v=…), que pone tools/versionar.py; el texto del menú puede cambiar.
const version = () => new URL(import.meta.url).searchParams.get("v") || "";
function capa() {
  let c = document.getElementById("mr-sug-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-sug-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
function pintar(guardado = {}) {
  capa().innerHTML = `<div class="mr-ventana mr-sug" role="dialog" aria-label="Errores y sugerencias"><div class="mr-pj-cab"><h2>Errores y sugerencias</h2><button type="button" data-mr-sug-cerrar aria-label="Cerrar">✕</button></div>
    <p class="mr-nota">Cuéntanos qué falló o qué te gustaría. Lo lee quien hace la extensión.</p>
    <form data-mr-sug-f>
      <div class="mr-fila"><label class="mr-check-l"><input type="radio" name="mr-sug-t" value="error" ${guardado.tipo !== "sugerencia" ? "checked" : ""}> Algo falló</label><label class="mr-check-l"><input type="radio" name="mr-sug-t" value="sugerencia" ${guardado.tipo === "sugerencia" ? "checked" : ""}> Sugerencia</label></div>
      <textarea data-mr-sug-tx rows="6" maxlength="3000" placeholder="¿Qué pasó? ¿Qué estabas haciendo? Si es una idea, ¿cómo te imaginas que funcione?" style="width:100%">${esc(guardado.texto || "")}</textarea>
      <input data-mr-sug-c maxlength="120" placeholder="Contacto opcional (Discord, correo…)" value="${esc(guardado.contacto || "")}" style="width:100%;min-height:32px;margin:6px 0">
      <div class="mr-fila"><small>Se envía también la versión (${esc(version())}) y el navegador.</small><button class="mr-dc-ok">Enviar</button></div>
    </form>
    ${estado ? `<p class="mr-cta-msg">${estado}</p>` : ""}
    ${plan ? `<div class="mr-fila"><a href="${esc(plan.url)}" target="_blank" rel="noopener">Abrir en GitHub</a><button data-mr-sug-copiar>Copiar el texto</button></div>` : ""}</div>`;
}
export function iniciarSugerencias(o = {}) {
  const avisar = o.avisar || (() => {});
  document.addEventListener("click", async (ev) => {
    const t = ev.target;
    if (t.closest("[data-mr-sug]")) { const m = document.getElementById("mr-menu"); if (m) m.hidden = true; estado = ""; plan = null; pintar(); capa().hidden = false; return; }
    if (t.id === "mr-sug-capa" || t.closest("[data-mr-sug-cerrar]")) { capa().hidden = true; return; }
    if (t.closest("[data-mr-sug-copiar]") && plan) { try { await navigator.clipboard.writeText(plan.txt); avisar("Texto copiado."); } catch {} }
  });
  document.addEventListener("submit", async (ev) => {
    if (!ev.target.matches("[data-mr-sug-f]")) return; ev.preventDefault();
    const f = ev.target, datos = { tipo: f.querySelector("[name=mr-sug-t]:checked")?.value || "otro", texto: f.querySelector("[data-mr-sug-tx]").value.trim(), contacto: f.querySelector("[data-mr-sug-c]").value.trim(), version: version(), detalles: navigator.userAgent.slice(0, 300) };
    if (datos.texto.length < 5) { estado = "Escribe un poco más, por favor."; pintar(datos); return; }
    estado = "Enviando…"; plan = null; pintar(datos);
    try {
      if (!SERVIDOR) throw new Error("sin servidor");
      const r = await fetch(`${SERVIDOR}/sugerencias`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(datos) });
      if (!r.ok) throw new Error(String(r.status));
      estado = "¡Gracias! Lo recibimos."; pintar(); avisar("Gracias por tu mensaje.");
    } catch {
      const txt = `${datos.tipo === "error" ? "Error" : "Sugerencia"} (versión ${datos.version})\n\n${datos.texto}${datos.contacto ? `\n\nContacto: ${datos.contacto}` : ""}`;
      plan = { txt, url: `${REPO}?title=${encodeURIComponent((datos.tipo === "error" ? "Error: " : "Sugerencia: ") + datos.texto.slice(0, 60))}&body=${encodeURIComponent(txt)}` };
      estado = "No pude enviarlo directamente. Puedes abrirlo en GitHub (necesita cuenta) o copiar el texto y mandarlo por Discord."; pintar(datos);
    }
  });
}
