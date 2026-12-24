// Reglas premium en un solo lugar: qué es gratis, qué lo desbloquea y cuánto.
// Modelo (como Foundry): la mesa se desbloquea cuando su MÁSTER apoya (Héroe o Leyenda);
// lo personal (espacio de personajes, descargar .json, estilos, logros extra) depende del nivel de cada quien.
// Es una barrera de honor: la extensión es una web pública. Lo que protege de verdad el servidor
// es la nube (límite de personajes) y la firma del permiso de sala.
import { PREMIUM_ABIERTO, PATREON } from "./config-servidor.js?v=0.48.1";

export const REGLAS = {
  nivelGratis: 10,                                   // hasta aquí, todas las mesas
  nivelContenido: 20,                                // hasta dónde hay reglas cargadas hoy (subir al añadir contenido)
  personajes: { aventurero: 3, heroe: 25, leyenda: 200 },
  descargarJson: ["heroe", "leyenda"],               // personal
  estilosExtra: ["heroe", "leyenda"],                // personal
  logrosExtra: ["heroe", "leyenda"],                 // personal
  cartas: ["heroe", "leyenda"],                      // personal: cartas de conjuros para imprimir
  // Pestañas o funciones de la pantalla del máster que pasan a pago (vacío = todo gratis).
  // Claves de pestañas: "bestiario", "mapa", "encuentro", "reglas", "herramientas", "jugadores", "torre" (la torre de piedra es gratis).
  maestro: ["grupo", "turnoFicha", "campanas", "botinCombate", "skins", "variantes", "guion", "cartas",
    "encuentrosAzar", "trampas", "viaje", "resumenMesa",
    "duracionesAuto", "discord", "premiosTodos"], // 0.46 y 0.47: se cobra lo automático; la forma manual sigue gratis
};

const nivelCuenta = () => window.__cuentaNivel?.() || "aventurero";
const nivelSala = () => window.__salaNivel?.() || null; // nivel del máster que desbloqueó esta sala (permiso firmado)
const pago = (n) => n === "heroe" || n === "leyenda";

// ¿Tiene este nivel de cuenta una ventaja personal? (o período de prueba abierto)
export const personal = (lista) => PREMIUM_ABIERTO || lista.includes(nivelCuenta());
// Funciones de máster (oneshot, plantillas, botín): las usa el máster, así que cuenta su propio nivel.
export const esPremium = () => PREMIUM_ABIERTO || pago(nivelCuenta());
// ¿Está desbloqueada esta mesa? Su máster apoya, o tú mismo apoyas.
export const salaDesbloqueada = () => PREMIUM_ABIERTO || pago(nivelSala()) || pago(nivelCuenta());

// ¿Puede el máster usar esta parte de su pantalla?
export const maestroLibre = (clave) => !REGLAS.maestro.includes(clave) || esPremium();

export const nivelMaximo = () => Math.min(REGLAS.nivelContenido, salaDesbloqueada() ? 20 : REGLAS.nivelGratis);
export const limitePersonajes = () => (PREMIUM_ABIERTO ? REGLAS.personajes.leyenda : REGLAS.personajes[nivelCuenta()] ?? REGLAS.personajes.aventurero);
export const puedeDescargarJson = () => personal(REGLAS.descargarJson);

export const etiquetaPremium = () => `<span class="mr-premium">Héroe y Leyenda${PREMIUM_ABIERTO ? " · gratis durante la prueba" : ""}</span>`;
export const bloqueoPremium = (que) => `<div class="mr-premium-bloq"><p>${que} es una función para quienes apoyan el proyecto (Héroe o Leyenda).</p><p><a href="${PATREON}" target="_blank" rel="noopener">Apoyar en Patreon</a> y luego inicia sesión en ☰ → Cuenta.</p></div>`;
export const avisoNivelMax = () => `Pasar del nivel ${REGLAS.nivelGratis} se desbloquea cuando el máster de la mesa apoya el proyecto (Héroe o Leyenda).`;
