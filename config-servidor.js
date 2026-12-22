// Dirección del servidor (Supabase) y de tu página de Patreon.
// Mientras SERVIDOR esté vacío, la extensión funciona igual que siempre y el menú dice
// «Cuenta (pronto)». Cuando tengas el proyecto de Supabase, pega aquí su dirección
// (ver servidor/LEEME.md, paso 5). No pongas aquí claves secretas: este archivo es público.
export const SERVIDOR = "https://svbylcsvyosfirxunoys.supabase.co/functions/v1/api";
export const PATREON = "https://www.patreon.com/c/Mesaderol";
// Funciones premium (Héroe y Leyenda). Mientras esto esté en true, cualquiera puede usarlas
// (período de prueba). Al lanzarlas, cámbialo a false y solo las tendrán quienes apoyen en Patreon.
export const PREMIUM_ABIERTO = false;
// ¿Corre dentro de la app de Android/iOS (Capacitor)? Las tiendas no dejan enlazar a pagos de afuera
// (Patreon) desde la app, así que ahí se ocultan esos enlaces hasta tener compras dentro de la app.
export const EN_APP = !!globalThis.Capacitor?.isNativePlatform?.() || new URLSearchParams(globalThis.location?.search || "").has("app");
