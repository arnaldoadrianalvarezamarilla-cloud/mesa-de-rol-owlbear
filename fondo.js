// Segundo plano de la extensión (corre aunque la hoja esté cerrada).
// Avisa al máster cuando un jugador pide quitar un nivel, y al jugador cuando el máster responde,
// y pone un número en el icono de la extensión con las solicitudes pendientes.
import OBR from "https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm";
import { iniciarIdioma, traducirAvisos, t } from "./idioma.js?v=0.43.4";

await iniciarIdioma();

const CLAVE_SOL = "rodeo.mesaderol.hojas/solicitudes";
const vistas = new Set();
let yo = "", rol = "PLAYER", primera = true;

function revisar(m) {
  const sol = m?.[CLAVE_SOL] || {};
  const pend = Object.values(sol).filter((s) => s && s.estado === "pendiente");
  if (rol === "GM") {
    for (const s of pend) if (!vistas.has(s.id)) { vistas.add(s.id); OBR.notification.show(`${s.jugador} pide quitar un nivel: ${s.texto}. Abre «Hojas de personaje» para aprobar o rechazar.`.slice(0, 200), "INFO"); }
    try { OBR.action.setBadgeText(pend.length ? String(pend.length) : undefined); } catch {}
  } else {
    const mia = sol[yo];
    if (mia && mia.estado !== "pendiente" && !vistas.has(mia.id + mia.estado)) {
      vistas.add(mia.id + mia.estado);
      if (!primera) OBR.notification.show(mia.estado === "aprobada" ? "El máster aprobó quitar el nivel. Abre tu hoja para aplicarlo." : "El máster rechazó quitar el nivel.", mia.estado === "aprobada" ? "SUCCESS" : "WARNING");
    }
    try { OBR.action.setBadgeText(mia && mia.estado === "aprobada" ? "1" : undefined); } catch {}
  }
  primera = false;
}

OBR.onReady(async () => {
  traducirAvisos(OBR);
  // Menú contextual de las fichas: condiciones con iconos, cansancio y daño/curación.
  try {
    OBR.contextMenu.create({ id: "rodeo.mesaderol.hojas/condiciones",
      icons: [{ icon: "/mesa-de-rol-owlbear/img/condiciones.svg", label: t("Condiciones y PG"), filter: { every: [{ key: "layer", value: "CHARACTER" }] } }],
      embed: { url: "/mesa-de-rol-owlbear/condiciones.html?v=0.43.4", height: 250 } });
  } catch {}
  yo = await OBR.player.getId();
  rol = await OBR.player.getRole();
  OBR.player.onChange((p) => { if (p?.role && p.role !== rol) { rol = p.role; OBR.room.getMetadata().then(revisar); } });
  revisar(await OBR.room.getMetadata());
  OBR.room.onMetadataChange(revisar);
});
