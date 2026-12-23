// Variantes de monstruo (0.45, de pago): la misma criatura en versión débil, de élite o jefe.
// Son ajustes propios y orientativos (regla de la casa, no del SRD). La variante se nombra con el id
// de la criatura más «~clave» («goblin~jefe»), así el mapa, el plan y las campañas la guardan igual.
export const VARIANTES = [
  ["debil", "Débil", { pg: 0.5, ca: -1, at: -1, dano: -1, xp: 0.5 }, "La mitad de PG y un punto menos en todo: para oleadas o grupos chicos."],
  ["elite", "Élite", { pg: 1.5, ca: 1, at: 1, dano: 2, xp: 1.5 }, "Más PG, golpea mejor y más fuerte: el capitán de la patrulla."],
  ["jefe", "Jefe", { pg: 2.5, ca: 2, at: 2, dano: 4, xp: 3 }, "Aguanta y pega como para enfrentarse solo a todo el grupo."],
];
export const partirId = (id) => { const [base, v] = String(id ?? "").split("~"); return { base, v: VARIANTES.some(([k]) => k === v) ? v : "" }; };

const XP_VD = [["0", 10], ["1/8", 25], ["1/4", 50], ["1/2", 100], ["1", 200], ["2", 450], ["3", 700], ["4", 1100], ["5", 1800], ["6", 2300], ["7", 2900], ["8", 3900], ["9", 5000], ["10", 5900], ["11", 7200], ["12", 8400], ["13", 10000], ["14", 11500], ["15", 13000], ["16", 15000], ["17", 18000], ["18", 20000], ["19", 22000], ["20", 25000]];
const vdPorXp = (xp) => XP_VD.reduce((m, x) => (Math.abs(x[1] - xp) < Math.abs(m[1] - xp) ? x : m))[0];
// «1d6+1» con +2 → «1d6+3»; «7» con −1 → «6». Deja los dados como están y no baja de 0 un daño fijo.
export function sumarFijo(n, k) {
  const m = /^(.*?d\d+)?\s*([+\-−]?\s*\d+)?$/i.exec(String(n).trim()); if (!m) return n;
  const f = (m[2] ? +m[2].replace(/\s/g, "").replace("−", "-") : 0) + k;
  return m[1] ? m[1] + (f ? (f > 0 ? "+" : "") + f : "") : String(Math.max(0, f));
}
const conCd = (t, k) => String(t || "").replace(/\bCD (\d+)/g, (_, n) => `CD ${+n + k}`);
const conSalv = (t, k) => String(t || "").replace(/([+\-−])\s*(\d+)/g, (_, s, n) => { const v = (s === "+" ? +n : -n) + k; return (v < 0 ? "−" : "+") + Math.abs(v); });

export function variante(m, clave) {
  const v = VARIANTES.find(([k]) => k === clave); if (!m || !v) return m || null;
  const [k, nombre, a] = v, xp = Math.round((m.xp || 0) * a.xp);
  const rasgos = (m.rasgos || []).map(([n, t]) => [n, conCd(t, a.at)]);
  if (k === "jefe") rasgos.push(["Voluntad de jefe (2/día)", "Si falla una salvación, puede decidir que la supera."], ["Golpe de jefe", "Una vez por ronda, al terminar el turno de otra criatura, hace uno de sus ataques."]);
  return { ...m, id: `${m.id}~${k}`, base: m.id, variante: k, n: `${m.n} (${nombre.toLowerCase()})`, ca: (+m.ca || 10) + a.ca, pg: Math.max(1, Math.round(m.pg * a.pg)), dg: "", dgBase: m.dg || "", pgPor: a.pg,
    salv: conSalv(m.salv, a.at), xp, vd: xp ? vdPorXp(xp) : m.vd, rasgos,
    acc: (m.acc || []).map((x) => ({ ...x, ...(x.at != null ? { at: x.at + a.at } : {}), ...(x.x ? { x: conCd(x.x, a.at) } : {}),
      ...(x.dano?.length ? { dano: x.dano.map(([d, t], i) => [i ? d : sumarFijo(d, a.dano), t]) } : {}) })) };
}
