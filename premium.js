// ¿Puede usar funciones premium? Héroe o Leyenda en Patreon (o período de prueba abierto).
import { PREMIUM_ABIERTO, PATREON } from "./config-servidor.js?v=0.32.0";
export const esPremium = () => PREMIUM_ABIERTO || ["heroe", "leyenda"].includes(window.__cuentaNivel?.());
export const etiquetaPremium = () => `<span class="mr-premium">★ Premium${PREMIUM_ABIERTO ? " · gratis durante la prueba" : ""}</span>`;
export const bloqueoPremium = (que) => `<div class="mr-premium-bloq"><p>⭐ ${que} es una función para quienes apoyan el proyecto (Héroe o Leyenda).</p><p><a href="${PATREON}" target="_blank" rel="noopener">Apoyar en Patreon</a> y luego inicia sesión en ☰ → Cuenta.</p></div>`;
