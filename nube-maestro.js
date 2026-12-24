// Guiones y campañas del máster en su cuenta (0.45, solo Leyenda): se copian solos y aparecen en cualquier
// dispositivo donde inicie sesión. Lo del navegador sigue siendo lo que se usa; la nube es la copia.
// Ruta del servidor: /preparacion. La unión de cambios de dos dispositivos está en sincronia.js.
import { api, sesion } from "./cuenta.js?v=0.48.1";
import { unir, huellas, huella } from "./sincronia.js?v=0.48.1";
const PARTES = { guion: "mr-guion", campanas: "mr-campanas" }, BASE = "mr-prep-base", MAX = 480_000;
let avisar = () => {}, enCurso = false, otraVez = false, espera = null, falla = "";
const leyenda = () => window.__cuentaNivel?.() === "leyenda" && sesion();
const leer = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } };
const parte = (k) => { const o = leer(k, null); return o && Array.isArray(o.lista) ? o : { activa: "", lista: [] }; };
const lista = (d, p) => (Array.isArray(d?.[p]) ? d[p] : []).filter((x) => x && typeof x.id === "string");

export function estadoNube() {
  if (!leyenda()) return "Se guarda en este navegador. Con Leyenda, también en tu cuenta.";
  if (falla) return falla;
  const b = leer(BASE, null); if (!b?.t) return "Se guarda en este navegador y en tu cuenta.";
  return `Copiado en tu cuenta: ${new Date(b.t).toLocaleString("es", { dateStyle: "short", timeStyle: "short" })}`;
}
const pintarEstado = () => document.querySelectorAll("[data-mr-prep-estado]").forEach((e) => { const t = estadoNube(); if (e.dataset.t !== t) { e.dataset.t = t; e.textContent = t; } });

async function sincronizar() {
  if (!leyenda()) return;
  if (enCurso) { otraVez = true; return; }
  if (window.__guionEditando?.()) return; // al guardar la escena se vuelve a pedir
  enCurso = true;
  try {
    for (let intento = 0; intento < 3; intento++) {
      const nube = await api("preparacion"); // { version, datos }
      if (window.__guionEditando?.()) return;
      const g = leer(BASE, {}), base = nube.cuenta && g.cuenta === nube.cuenta ? g : {}; // otra cuenta: se empieza de cero
      let copias = 0, llego = false; const unido = {};
      for (const [p, k] of Object.entries(PARTES)) {
        const o = parte(k), r = unir(o.lista, lista(nube.datos, p), base[p] || {});
        copias += r.copias; unido[p] = r.lista;
        if (huella(r.lista) !== huella(o.lista)) { llego = true; localStorage.setItem(k, JSON.stringify({ ...o, activa: r.lista.some((x) => x.id === o.activa) ? o.activa : r.lista[0]?.id || "", lista: r.lista })); }
      }
      if (llego) window.dispatchEvent(new Event("mr-prep-llego"));
      if (huella(unido) !== huella({ guion: lista(nube.datos, "guion"), campanas: lista(nube.datos, "campanas") })) {
        if (JSON.stringify(unido).length > MAX) { falla = "Tus guiones y campañas ya no entran en la copia de la nube: borra alguno viejo."; return; }
        try { await api("preparacion", { metodo: "PUT", cuerpo: { version: nube.version, datos: unido } }); }
        catch (e) { if (e.status === 409) continue; throw e; } // otro dispositivo guardó en medio: se vuelve a unir
      }
      localStorage.setItem(BASE, JSON.stringify({ cuenta: nube.cuenta, t: Date.now(), guion: huellas(unido.guion), campanas: huellas(unido.campanas) }));
      falla = "";
      if (copias) avisar("Cambiaste lo mismo en dos dispositivos: guardé las dos versiones.");
      return;
    }
    falla = "La copia en tu cuenta quedó pendiente: se reintenta sola.";
  } catch (e) { console.warn("Copia del máster", e); falla = "La copia en tu cuenta quedó pendiente: se reintenta sola."; }
  finally { enCurso = false; pintarEstado(); if (otraVez) { otraVez = false; pedir(500); } }
}
function pedir(ms = 4000) { clearTimeout(espera); espera = setTimeout(sincronizar, ms); }

export function iniciarNubeMaestro(o = {}) {
  avisar = o.avisar || avisar;
  if (new URLSearchParams(location.search).has("p")) return; // copias de solo lectura o para imprimir
  addEventListener("mr-cuenta", () => { pintarEstado(); pedir(300); });
  addEventListener("mr-prep-cambio", () => pedir());
  addEventListener("online", () => pedir(500));
  // Al ocultar la hoja se manda ya lo pendiente; al volver, se trae lo que cambió en otro dispositivo.
  document.addEventListener("visibilitychange", () => pedir(document.visibilityState === "hidden" ? 0 : 500));
  setInterval(() => { if (falla) pedir(0); }, 60_000);
}
