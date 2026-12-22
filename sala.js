// Desbloqueo de la mesa por su máster (modelo Foundry): el máster con Héroe o Leyenda pide al servidor un
// permiso FIRMADO para esta sala y lo deja en los datos de la sala; todos los jugadores lo comprueban con la
// clave pública del servidor. Sin firma válida (o caducada, o de otra sala) la mesa sigue siendo gratuita.

import { SERVIDOR } from "./config-servidor.js?v=0.43.0";

export const CLAVE_SALA = "rodeo.mesaderol.hojas/premium";
const CLAVE_PUB = "mr-clave-publica";
const rapido = (t) => Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(t.length / 4) * 4, "=")), (c) => c.charCodeAt(0));

// Comprueba un permiso. Devuelve el nivel del máster ("heroe" | "leyenda") o null.
export async function verificarPermiso(permiso, publica, sala, ahora = Date.now()) {
  try {
    if (!permiso?.t || !permiso?.f || !publica || !sala) return null;
    const clave = await crypto.subtle.importKey("jwk", publica, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
    const ok = await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, clave, rapido(permiso.f), new TextEncoder().encode(permiso.t));
    if (!ok) return null;
    const c = JSON.parse(new TextDecoder().decode(rapido(permiso.t)));
    if (c.s !== sala || c.e * 1000 < ahora || !["heroe", "leyenda"].includes(c.n)) return null;
    return c.n;
  } catch { return null; }
}

async function clavePublica() {
  try { const t = localStorage.getItem(CLAVE_PUB); if (t) return JSON.parse(t); } catch {}
  if (!SERVIDOR) return null;
  try {
    const r = await fetch(`${SERVIDOR}/clave`);
    const { publica } = await r.json();
    try { localStorage.setItem(CLAVE_PUB, JSON.stringify(publica)); } catch {}
    return publica;
  } catch { return null; }
}

let nivelSala = null;
window.__salaNivel = () => nivelSala;

// OBR: el SDK de Owlbear. cuenta: { token(), api(ruta, opciones) } de cuenta.js.
export async function iniciarSala(OBR, cuenta, { cambio = () => {} } = {}) {
  let sala = null;
  try { sala = OBR.room.id; } catch {}
  const leer = async (meta) => {
    const nuevo = await verificarPermiso(meta?.[CLAVE_SALA], await clavePublica(), sala);
    if (nuevo !== nivelSala) { nivelSala = nuevo; cambio(nivelSala); }
  };
  try { await leer(await OBR.room.getMetadata()); OBR.room.onMetadataChange((m) => leer(m)); } catch (e) { console.warn("Sala premium", e); }

  // El máster que apoya renueva el permiso al abrir la sala (dura 7 días).
  const renovar = async () => {
    try {
      if ((await OBR.player.getRole()) !== "GM" || !cuenta.sesion() || !sala) return;
      if (!["heroe", "leyenda"].includes(window.__cuentaNivel?.())) return;
      const meta = await OBR.room.getMetadata();
      const actual = meta?.[CLAVE_SALA];
      if (actual) { try { const c = JSON.parse(atob(actual.t.replace(/-/g, "+").replace(/_/g, "/"))); if (c.s === sala && c.e * 1000 - Date.now() > 2 * 86400e3) return; } catch {} }
      const p = await cuenta.api("sala", { metodo: "POST", cuerpo: { sala } });
      await OBR.room.setMetadata({ [CLAVE_SALA]: { t: p.t, f: p.f } });
    } catch (e) { console.warn("No se pudo renovar el permiso de sala", e); }
  };
  window.__renovarSala = renovar;
  return renovar;
}
