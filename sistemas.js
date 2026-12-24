// Sistemas de juego además de la 5.ª edición. Cada uno es un módulo propio con su hoja y sus reglas;
// hojas.html los monta sin conocerlos. Para sumar uno: crear su archivo, ponerlo en TODOS y listo.
//
// Lo que exporta cada sistema:
//   id, nombre, corto (hoja imprimible), dado (nombre del dado en Dice+), credito (HTML de la licencia)
//   inicial()                 estado nuevo; se guarda en «hoja-<id>» del mismo almacén que las demás hojas
//   dibujar(S)                HTML de la hoja
//   accion(a, datos, S, r)    botones data-a="x-…"; r(n) tira un dado de n caras (pasa por Dice+)
//   cambiar(S, ruta, valor)   campos data-sxf="ruta"
//   ultimo(S)                 última tirada {pj, t, x, n, publicar}; publicar = va al registro aunque no tire dados
//   imprimir(S)               modelo de la hoja imprimible (mismo formato que mApoc en hojas.html)
import { estrenado } from "./estrenos.js?v=0.48.2";
import { FATE } from "./fate.js?v=0.48.2";
import { TERROR } from "./terror.js?v=0.48.2";

const TODOS = [FATE, TERROR];

// Mientras la tanda «sistemas» no se estrene, solo los ve el grupo de prueba.
export const sistemasActivos = () => (estrenado("sistemas") ? Object.fromEntries(TODOS.map((s) => [s.id, s])) : {});
export const creditosSistemas = () => Object.values(sistemasActivos()).map((s) => s.credito).join("");
