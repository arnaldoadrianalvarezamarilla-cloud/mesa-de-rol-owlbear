// Menú contextual «Condiciones» de cualquier ficha del mapa (lo registra fondo.js).
// Marca condiciones (con iconos sobre la ficha), cansancio y, si la ficha tiene PG, daño o curación.
import OBRreal from "https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm";
import { OBRdemo } from "./obr-demo.js?v=0.43.3";
import { CONDICIONES, condDe, vidaDe, ponerCondiciones, aplicarDano } from "./mapa.js?v=0.43.3";
const OBR = new URLSearchParams(location.search).has("demo") ? OBRdemo : OBRreal;
import { iniciarIdioma, traducirAvisos } from "./idioma.js?v=0.43.3";
await iniciarIdioma();
traducirAvisos(OBR);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const app = document.getElementById("app");
let ids = [], rol = "PLAYER";

async function pintar() {
  const its = ids.length ? await OBR.scene.items.getItems(ids) : [];
  if (!its.length) { app.textContent = "Selecciona una ficha."; return; }
  const cs = its.map(condDe), todas = (k) => cs.every((c) => (c.l || []).includes(k));
  const agot = Math.max(...cs.map((c) => +c.agot || 0));
  const v = its.length === 1 ? vidaDe(its[0]) : null, ocultos = v && v.tipo === "monstruo" && rol !== "GM";
  app.innerHTML = `<h1>${its.length === 1 ? esc(its[0].name) : `${its.length} fichas`}</h1>
    <div class="l">${CONDICIONES.map(([k, n, i, t]) => `<button class="${todas(k) ? "on" : ""}" data-c="${k}" title="${esc(t)}">${i} ${esc(n)}</button>`).join("")}</div>
    <div class="ag">😩 Cansancio <button data-ag="-1">−</button><b>${agot}</b><button data-ag="1">+</button></div>
    ${its.every((i) => vidaDe(i)) ? `<div class="vida">${v && !ocultos ? `<span>PG <b>${v.pg}</b>/${v.pgMax}</span>` : "<span>PG</span>"}<input type="number" min="1" value="5" id="n"><button data-d="1">Daño</button><button data-d="-1">Curar</button></div>` : ""}
    <div class="n">Los iconos se ven sobre la ficha. Si es la ficha de un jugador unida a su hoja, su hoja se actualiza.</div>`;
}
app.addEventListener("click", async (e) => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.c) { const k = b.dataset.c, on = !b.classList.contains("on"); await ponerCondiciones(OBR, ids, (c) => ({ ...c, l: on ? [...new Set([...(c.l || []), k])] : (c.l || []).filter((x) => x !== k) })); }
  else if (b.dataset.ag) await ponerCondiciones(OBR, ids, (c) => ({ ...c, agot: Math.max(0, Math.min(6, (+c.agot || 0) + +b.dataset.ag)) }));
  else if (b.dataset.d) { const n = Math.max(0, +document.getElementById("n").value || 0) * +b.dataset.d; for (const id of ids) await aplicarDano(OBR, id, n); }
  pintar();
});
OBR.onReady(async () => {
  try { rol = await OBR.player.getRole(); } catch {}
  ids = (await OBR.player.getSelection()) || [];
  pintar();
  try { OBR.player.onChange(async () => { ids = (await OBR.player.getSelection()) || []; pintar(); }); } catch {}
});
