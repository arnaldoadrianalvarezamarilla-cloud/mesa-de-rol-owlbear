// Prueba la unión de guiones y campañas entre dispositivos (sincronia.js). Uso: node tools/probar-sincronia.mjs
import assert from "node:assert/strict";
import { unir, huellas, huella } from "../sincronia.js";
const a = { id: "a", n: "Uno", esc: [1] }, a2 = { ...a, esc: [1, 2] }, a3 = { ...a, esc: [3] }, b = { id: "b", n: "Dos", esc: [] };
const u = (x, y, base = []) => unir(x, y, huellas(base), { nuevoId: () => "nuevo" });
assert.equal(huella({ x: 1, y: { a: 1, b: 2 } }), huella({ y: { b: 2, a: 1 }, x: 1 }));
assert.notEqual(huella(a), huella(a2));
for (const [n, x, y, base, sale] of [
  ["primera vez, solo aquí", [a], [], [], [a]],
  ["dispositivo nuevo", [], [a, b], [], [a, b]],
  ["primera vez con cosas distintas en cada lado", [a], [b], [], [a, b]],
  ["cambió aquí", [a2], [a], [a], [a2]],
  ["cambió en la nube", [a], [a2], [a], [a2]],
  ["borrado aquí", [b], [a, b], [a, b], [b]],
  ["borrado en la nube", [a, b], [b], [a, b], [b]],
  ["borrado aquí, pero cambió en la nube", [], [a2], [a], [a2]],
  ["borrado en la nube, pero cambió aquí", [a2], [], [a], [a2]],
  ["mismo cambio en los dos", [a2], [a2], [a], [a2]],
]) { const r = u(x, y, base); assert.deepEqual(r.lista, sale, n); assert.equal(r.copias, 0, n); }
const c = u([a2], [a3], [a]);
assert.equal(c.copias, 1); assert.deepEqual(c.lista[0], a3); assert.deepEqual(c.lista[1].esc, a2.esc); assert.equal(c.lista[1].id, "nuevo");
console.log("Bien: sincronía.");
