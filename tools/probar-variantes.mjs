// Prueba las variantes de monstruo (variantes.js). Uso: node tools/probar-variantes.mjs
import assert from "node:assert/strict";
import { variante, sumarFijo, partirId, VARIANTES } from "../variantes.js";
import { MONSTRUOS } from "../bestiario-datos.js";

for (const [n, k, r] of [["1d6+1", 2, "1d6+3"], ["1d6+1", -1, "1d6"], ["1d6", -1, "1d6-1"], ["2d8", 4, "2d8+4"], ["1d4-1", 1, "1d4"], ["1", -1, "0"], ["7", 2, "9"]]) assert.equal(sumarFijo(n, k), r);
assert.deepEqual(partirId("goblin~jefe"), { base: "goblin", v: "jefe" });
assert.deepEqual(partirId("goblin~otra"), { base: "goblin", v: "" });
let n = 0;
for (const m of MONSTRUOS) for (const [k] of VARIANTES) {
  const copia = JSON.stringify(m), v = variante(m, k), mas = k !== "debil";
  assert.equal(JSON.stringify(m), copia, "no debe tocar la criatura original");
  assert.ok(v.pg >= 1 && Number.isFinite(v.ca) && (mas ? v.pg > m.pg : v.pg <= m.pg), v.n);
  assert.ok(mas ? v.xp >= m.xp : v.xp <= m.xp, v.n);
  for (const a of v.acc || []) for (const [d] of a.dano || []) assert.match(d, /^(\d*d\d+([+-]\d+)?|\d+)$/, `${v.n} · ${a.n}: ${d}`);
  n++;
}
console.log(`Bien: ${n} variantes.`);
