// Prueba la conversión de metros y pies (unidades.js). Uso: node tools/probar-unidades.mjs
import assert from "node:assert/strict";
import { aPies, aMetros, leerEnMetros } from "../unidades.js";

const casos = [
  [aPies, "Bola de fuego: 6 m de radio a 45 m.", "Bola de fuego: 20 pies de radio a 150 pies."],
  [aPies, "Munición (24/96 m), recarga", "Munición (80/320 pies), recarga"],
  [aPies, "4,5 / 9 m", "15 / 30 pies"],
  [aPies, "9 m, volar 18 m, nadar 9 m", "30 pies, volar 60 pies, nadar 30 pies"],
  [aPies, "lo alejas 1,5 m (5 pies) o lo derribas", "lo alejas 5 pies o lo derribas"],
  [aPies, "−1,5 m", "−5 pies"],
  [aPies, "0 m", "0 pies"],
  [aPies, "1,5 km", "1 milla"],
  [aPies, "36 km al día", "24 millas al día"],
  [aPies, "huecos de 2,5 cm", "huecos de 1 pulgada"],
  [aPies, "10 minutos, 3 más, 2 monstruos, 5 mágicas", "10 minutos, 3 más, 2 monstruos, 5 mágicas"],
  [(s) => aPies(s, "en"), "1,5 km · 9 m", "1 mile · 30 ft"],
  [aMetros, "Ammunition (80/320 ft), 15-ft cone, push 5 feet, 1-inch gaps", "Ammunition (24/96 m), 4.5-m cone, push 1.5 m, 2.5-cm gaps"],
  [aMetros, "within 1,000 ft", "within 300 m"],
  [aMetros, "24 miles per day", "36 km per day"],
  [leerEnMetros, "alcance 10 pies", "alcance 3 m"],
  [leerEnMetros, "80/320 ft", "24/96 m"],
  [leerEnMetros, "alcance 3 m", "alcance 3 m"],
];
for (const [f, entra, sale] of casos) assert.equal(f(entra), sale);
console.log(`Bien: ${casos.length} casos.`);
