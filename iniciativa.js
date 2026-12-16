// Iniciativa desde la hoja hacia el orden de turnos de Owlbear.
// Escribe el resultado en la ficha (token) del mapa con el mismo formato que usa el
// «Initiative Tracker» oficial de Owlbear Rodeo: metadata["rodeo.owlbear.initiative-tracker/metadata"] = { count, active }.
// La ficha es la que tengas seleccionada; se recuerda para el personaje y se reutiliza después.

const META = "rodeo.owlbear.initiative-tracker/metadata";
const clave = () => `mr-token-${window.__almacen.getItem("mr-activo") || "hoja"}`;

async function fichaDestino(OBR) {
  const sel = (await OBR.player.getSelection()) || [];
  if (sel.length) {
    const items = await OBR.scene.items.getItems(sel);
    const t = items.find((i) => i.layer === "CHARACTER") || items[0];
    if (t) { window.__almacen.setItem(clave(), t.id); return t; }
  }
  const id = window.__almacen.getItem(clave());
  if (id) { const [t] = await OBR.scene.items.getItems([id]); if (t) return t; }
  return null;
}

export async function ponerIniciativa(OBR, total, avisar) {
  if (total == null || !OBR.scene) return;
  try {
    if (OBR.scene.isReady && !(await OBR.scene.isReady())) return avisar("Abre una escena para usar el orden de turnos.", "WARNING");
    const t = await fichaDestino(OBR);
    if (!t) return avisar(`Iniciativa ${total}. Selecciona tu ficha en el mapa y vuelve a tirar para ponerla en el orden de turnos.`, "WARNING");
    await OBR.scene.items.updateItems([t.id], (items) => {
      for (const it of items) it.metadata[META] = { count: String(total), active: !!it.metadata[META]?.active };
    });
    avisar(`Iniciativa ${total} para «${t.name || "tu ficha"}» en el orden de turnos (Initiative Tracker).`, "SUCCESS");
  } catch (e) {
    avisar(`No pude poner la iniciativa en la ficha: ${e.message || e}`, "WARNING");
  }
}
