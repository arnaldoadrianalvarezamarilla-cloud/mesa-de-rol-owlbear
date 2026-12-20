// Ataque y daño con un solo toque. Si el d20 sale 20 es crítico y el daño sigue la regla
// de crítico que eligió el máster (Reglas de la mesa):
//   srd   → se tiran el doble de dados (regla del SRD)
//   doble → se tira normal y el daño total se duplica
//   max   → el máximo de los dados más una tirada normal
export const REGLAS_CRITICO = [
  ["srd", "Doble de dados (regla del SRD)"],
  ["doble", "Doble del daño total"],
  ["max", "Daño máximo más una tirada normal"],
];
export const reglaCritico = () => { const r = (window.__mesa || {}).critico; return REGLAS_CRITICO.some(([k]) => k === r) ? r : "srd"; };

const terminos = (n) => n.replace(/\s+/g, "").match(/[+-]?[^+-]+/g) || [];
const esDado = (t) => /^[+-]?\d*d\d+$/i.test(t);
// 1d8+3 → 2d8+3
export function dadosDobles(n) {
  return terminos(n).map((t, i) => { const m = /^([+-]?)(\d*)d(\d+)$/i.exec(t); const s = m ? `${m[1]}${2 * (+m[2] || 1)}d${m[3]}` : t; return i && !/^[+-]/.test(s) ? "+" + s : s; }).join("");
}
// máximo de los dados de la tirada (sin contar los números fijos)
export function maximoDados(n) {
  return terminos(n).filter(esDado).reduce((q, t) => { const m = /^([+-]?)(\d*)d(\d+)$/i.exec(t); return q + (m[1] === "-" ? -1 : 1) * (+m[2] || 1) * +m[3]; }, 0);
}

// Tira ataque y daño. Devuelve un texto listo para mostrar y anota en el registro por __tirarNotacion.
export async function ataqueCompleto(ataque, dano, nombre, opts = {}) {
  const tirar = opts.tirar || window.__tirarNotacion;
  // Táctica (tactica.js): condiciones → ventaja/desventaja, alcance y crítico automático; marca la acción.
  const tac = !opts.sinObjetivo && opts.tactica !== false && window.__tactica ? await window.__tactica.antesDeAtacar({ nombre, arma: opts.arma ?? nombre, props: opts.props, tiempo: opts.tiempo }) : null;
  if (tac && !tac.ok) return { texto: "No atacas: el objetivo está fuera de alcance.", ataque: 0, dano: 0, critico: false, cancelado: true };
  const notaT = tac?.nota ? ` (${tac.nota})` : "";
  const a = await tirar(ataque, `${nombre} · ataque`);
  const d20 = /^1d20/i.test(ataque.replace(/\s+/g, "")) ? a.valores?.[0] : null;
  // Objetivo elegido en la hoja (token.js): se compara con su CA y, si falla, no se tira el daño.
  const obj = opts.sinObjetivo ? null : window.__objetivo?.resolver?.(a.total, d20), contra = obj ? ` contra CA ${obj.ca} de ${obj.nombre}` : "";
  const fin = (r) => { r.texto += notaT; if (obj) window.__objetivo.mostrar({ titulo: nombre, texto: r.texto, dano: r.dano || 0, tipo: opts.tipo || "" }); return r; };
  if (d20 === 1) { window.__sesion?.anotar?.({ fallo: 1 }); return fin({ texto: `Ataque ${a.total}${contra}: 1 natural, falla.`, ataque: a.total, dano: 0, critico: false }); }
  if (obj && !obj.impacta) return fin({ texto: `Ataque ${a.total}${contra}: falla.`, ataque: a.total, dano: 0, critico: false, falla: true });
  const crit = d20 === 20 || !!(tac?.critAuto && obj?.impacta), regla = reglaCritico();
  if (!dano) return fin({ texto: `Ataque ${a.total}${contra}${obj ? ": ¡impacta!" : ""}${crit ? " · ¡crítico!" : ""}.`, ataque: a.total, critico: crit });
  let total, extra = "";
  if (!crit) total = (await tirar(dano, `${nombre} · daño`)).total;
  else if (regla === "srd") { total = (await tirar(dadosDobles(dano), `${nombre} · daño crítico`)).total; extra = " (dados dobles)"; }
  else if (regla === "doble") { total = 2 * (await tirar(dano, `${nombre} · daño crítico`)).total; extra = " (daño doble)"; }
  else { const mx = maximoDados(dano); total = mx + (await tirar(dano, `${nombre} · daño crítico`)).total; extra = ` (${mx} del máximo + la tirada)`; }
  total = Math.max(crit ? 1 : 0, total);
  window.__sesion?.anotar?.({ danoHecho: total, criticos: crit ? 1 : 0 });
  if (obj) return fin({ texto: `Ataque ${a.total}${contra}: ¡impacta${crit ? " con CRÍTICO" : ""}! ${total} de daño${extra}.`, ataque: a.total, dano: total, critico: crit });
  return { texto: `Ataque ${a.total}${crit ? " · ¡CRÍTICO!" : ""} → si impacta, ${total} de daño${extra}.${notaT}`, ataque: a.total, dano: total, critico: crit };
}
