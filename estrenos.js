// Estrenos (0.48): funciones ya hechas que se publican de a una tanda por mes después del lanzamiento.
// Para estrenar una tanda: pasarla a true, subir la versión del manifest y correr tools/versionar.py.
// Mientras está en false no aparece en ningún menú ni en la página, pero no se borra nada de lo guardado.
// El grupo de prueba las ve todas escribiendo el código en ☰ → Créditos. No es un secreto: la web es pública.
export const ESTRENOS = {
  monstruos: false,  // 1: variantes débil, élite y jefe, y salvación en grupo (bestiario.js)
  guion: false,      // 2: guion de la sesión y cartas para imprimir (guion.js, cartas.js)
  mundo: false,      // 3: encuentros al azar, trampas, viaje y clima (mundo.js)
  discord: false,    // 4: envíos a Discord y resumen de la mesa (discord.js, resumen-mesa.js)
  comunidad: false,  // 5: cartelera «Buscar grupo» e invitar amigos (partidas.js, cuenta.js)
  sistemas: false,   // aparte: otros sistemas de juego además de la 5.ª edición (sistemas.js)
};
const CODIGO = "MESA-PILOTO", CLAVE = "mr-pruebas";
let enMemoria = false; // si el navegador no deja guardar, vale hasta cerrar la hoja

export const modoPruebas = () => { try { return enMemoria || localStorage.getItem(CLAVE) === "1"; } catch { return enMemoria; } };
export const estrenado = (tanda) => ESTRENOS[tanda] === true || modoPruebas();
export function activarPruebas(codigo) {
  if (String(codigo).trim().toUpperCase() !== CODIGO) return false;
  enMemoria = true; try { localStorage.setItem(CLAVE, "1"); } catch {}
  return true;
}
export function apagarPruebas() { enMemoria = false; try { localStorage.removeItem(CLAVE); } catch {} }

// Enlace directo para el grupo de prueba: hojas.html?pruebas=mesa-piloto#terror
try { const q = new URLSearchParams(location.search).get("pruebas"); if (q) activarPruebas(q); } catch {}

// Bloque de ☰ → Créditos para el grupo de prueba.
export const pruebasHtml = (error = "") => `<div data-mr-pruebas><h3>Grupo de prueba</h3>${modoPruebas()
  ? `<p>Modo de pruebas activado: ves también las funciones que todavía no se estrenaron.</p><p class="mr-fila"><button type="button" data-mr-abrir-sis="fate">Abrir Fate</button><button type="button" data-mr-abrir-sis="terror">Abrir Terror</button></p><button type="button" data-mr-pruebas-no>Apagar modo de pruebas</button>`
  : `<form class="mr-fila" data-mr-pruebas-si><input name="c" maxlength="20" autocomplete="off" placeholder="Código de prueba" aria-label="Código de prueba"><button>Activar</button></form>${error ? `<p role="status">${error}</p>` : ""}`}</div>`;
export function iniciarEstrenos() {
  const cambiar = (error) => { const c = document.querySelector("[data-mr-pruebas]"); if (c) c.outerHTML = pruebasHtml(error); };
  document.addEventListener("submit", (ev) => {
    if (!ev.target.matches?.("[data-mr-pruebas-si]")) return;
    ev.preventDefault(); cambiar(activarPruebas(ev.target.c.value) ? "" : "Ese código no es correcto.");
  });
  document.addEventListener("click", (ev) => {
    // Las hojas de otros sistemas se preparan al cargar la página: por eso se abre recargando.
    const s = ev.target.closest("[data-mr-abrir-sis]"); if (s) { location.hash = s.dataset.mrAbrirSis; setTimeout(() => location.reload(), 60); return; }
    if (ev.target.closest("[data-mr-pruebas-no]")) { apagarPruebas(); cambiar(); }
  });
}
