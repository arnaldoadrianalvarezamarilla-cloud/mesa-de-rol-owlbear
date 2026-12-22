// Resalta la hoja cuando le toca a tu ficha en el Initiative Tracker de Owlbear
// (metadata rodeo.owlbear.initiative-tracker/metadata {count, active}).
// Tu ficha: la que usaste para la iniciativa con este personaje, o una creada por ti.
const META = "rodeo.owlbear.initiative-tracker/metadata";
let OBR = null, yo = "", activoAntes = false, avisar = () => {};
const miToken = () => { try { return window.__almacen.getItem(`mr-token-${window.__almacen.getItem("mr-activo") || "hoja"}`); } catch { return null; } };

function banner(on, nombre) {
  let b = document.getElementById("mr-turno-aviso");
  if (!b) { b = document.createElement("div"); b.id = "mr-turno-aviso"; b.setAttribute("role", "status"); document.body.appendChild(b); }
  b.hidden = !on;
  const tx = on ? `¡Es tu turno${nombre ? `, ${nombre}` : ""}! Acción, acción adicional y movimiento.` : "";
  if (b.dataset.l !== tx) { b.dataset.l = tx; b.textContent = tx; }
  document.body.classList.toggle("mr-mi-turno", on);
}

function revisar(items) {
  const tk = miToken();
  const act = items.find((i) => i.metadata?.[META]?.active && (i.id === tk || (!tk && i.createdUserId === yo)));
  const on = !!act;
  banner(on, act?.text?.plainText || act?.name || "");
  if (on && !activoAntes) {
    avisar(`¡Es tu turno! (${act.name || "tu ficha"})`);
    window.__tactica?.nuevoTurno(true); // acción, adicional, reacción y movimiento de nuevo (tactica.js)
    // lleva a la pestaña Principal, donde está «En tu turno»
    const tab = [...document.querySelectorAll("[data-mr-tab]")].find((b) => b.dataset.mrTab === "Principal");
    if (tab && document.body.dataset.sys === "d20") tab.click();
  }
  activoAntes = on;
}

export function iniciarTurno(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar;
  OBR.player.getId().then((id) => { yo = id; }).catch(() => {});
  const empezar = async () => { try { revisar(await OBR.scene.items.getItems()); } catch {} };
  try {
    OBR.scene.items.onChange?.(revisar);
    OBR.scene.onReadyChange?.((r) => { if (r) empezar(); else banner(false); });
    OBR.scene.isReady().then((r) => r && empezar()).catch(() => {});
  } catch {}
  window.__revisarTurno = empezar;
}
