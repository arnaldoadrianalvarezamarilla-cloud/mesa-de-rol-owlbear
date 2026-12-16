// Munición y consumibles que se descuentan solos (0.28).
// - Atacar con arco, ballesta u honda gasta una flecha, virote o bala del inventario.
// - Las pociones de curación se beben desde el inventario: tiran, curan y se descuentan.
// - Otros consumibles (raciones, antorchas, aceite, componentes…) tienen un botón «−1».
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const sin = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const POCIONES = [[/suprema/, "10d4+20", "suprema"], [/superior/, "8d4+8", "superior"], [/mayor/, "4d4+4", "mayor"], [/./, "2d4+2", ""]];
export const curaPocion = (nombre) => { const n = sin(nombre); if (!/pocion(es)? de curacion/.test(n)) return null; return POCIONES.find(([r]) => r.test(n))[1]; };
const CONSUMIBLE = /flecha|virote|bala|aguja|dardo|racion|antorcha|aceite|agua bendita|acido|fuego de alquimista|componente|vela|pergamino|municion|pocion|antidoto|abrojo|bolas? de acero/;
export const esConsumible = (nombre) => CONSUMIBLE.test(sin(nombre));
const MUNICION = [[/arco/, /flecha/, "flechas"], [/ballesta/, /virote/, "virotes"], [/honda/, /bala/, "balas de honda"], [/cerbatana/, /aguja/, "agujas"]];
export const municionDe = (arma) => MUNICION.find(([r]) => r.test(sin(arma))) || null;

export function botonesConsumible(o, i) {
  if (curaPocion(o.nombre)) { const aa = (window.__mesa || {}).casa?.pocionAA; return `<button class="mr-consumo" data-mr-beber="${i}" title="Tira ${curaPocion(o.nombre)} y cura tu hoja">🧪 Beber (${aa ? "acción adicional" : "acción"})</button>`; }
  if (esConsumible(o.nombre)) return `<button class="mr-consumo" data-mr-gastar="${i}" ${+o.cant > 0 ? "" : "disabled"} title="Gastar uno">−1</button>`;
  return "";
}

// Devuelve false si el arma usa munición y no queda (no se ataca).
export function gastarMunicion(arma, avisar) {
  const m = municionDe(arma); if (!m) return true;
  const inv = window.__extra.inventario(), i = inv.equipo.findIndex((o) => m[1].test(sin(o.nombre)));
  if (i < 0) { avisar?.(`No tienes ${m[2]} en el inventario: añádelas para que se descuenten solas.`, "INFO"); return true; }
  const n = +inv.equipo[i].cant || 0;
  if (n <= 0) { avisar?.(`¡No te quedan ${m[2]}!`, "WARNING"); return false; }
  window.__extra.ponerCantidad(i, n - 1);
  if (n - 1 === 0) window.__logros?.evento?.("sinflechas");
  if (n - 1 <= 3) avisar?.(`Te quedan ${n - 1} ${m[2]}.`, n - 1 ? "INFO" : "WARNING");
  return true;
}

export async function beber(i, avisar) {
  const inv = window.__extra.inventario(), o = inv.equipo[i]; if (!o) return;
  const cura = curaPocion(o.nombre); if (!cura) return;
  const r = await window.__tirarNotacion(cura, o.nombre);
  const H = window.__hojas, D = H.getD(), antes = +D.dano || 0;
  H.setD({ ...D, dano: Math.max(0, antes - r.total), ...(antes > 0 && r.total > 0 && D.muerte ? { muerte: { e: 0, f: 0 } } : {}) });
  const n = (+o.cant || 1) - 1;
  if (n <= 0) window.__extra.quitarObjeto(i); else window.__extra.ponerCantidad(i, n);
  window.__sesion?.anotar?.({ pociones: 1 });
  avisar?.(`🧪 ${o.nombre}: recuperas ${r.total} PG.`);
}
