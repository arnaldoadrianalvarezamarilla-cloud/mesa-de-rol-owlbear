// Vista para el celular (0.38, idea de Demiplane): para jugar en la mesa física con el teléfono como hoja.
//  · En pantallas angostas la hoja pasa a una columna, botones más grandes y las pestañas abajo, al alcance del pulgar.
//  · hojas.html?demo&rol=jugador&movil abre la hoja sin Owlbear (se guarda en el teléfono) y se puede instalar
//    como app («Añadir a pantalla de inicio»).
//  · «Mantener la pantalla encendida» evita que el teléfono se apague a mitad de la sesión.
let bloqueo = null, instalar = null;
const raiz = document.documentElement;

async function despierto(on) {
  try {
    if (on) { bloqueo = await navigator.wakeLock.request("screen"); bloqueo.addEventListener("release", () => { bloqueo = null; }); }
    else { await bloqueo?.release(); bloqueo = null; }
  } catch { bloqueo = null; }
}

export function iniciarMovil(o = {}) {
  const avisar = o.avisar || (() => {});
  const q = new URLSearchParams(location.search), solo = q.has("movil");
  const mm = matchMedia("(max-width: 520px)");
  const poner = () => raiz.classList.toggle("mr-movil", mm.matches || solo);
  poner(); mm.addEventListener?.("change", poner);
  if (solo) {
    raiz.classList.add("mr-solo");
    const l = document.createElement("link"); l.rel = "manifest"; l.href = "./app.webmanifest"; document.head.append(l);
    const t = document.createElement("meta"); t.name = "theme-color"; t.content = "#1b1d24"; document.head.append(t);
    document.title = "Mesa de rol · Hoja";
  }
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); instalar = e; });
  // Al cambiar de pestaña en el celular, volver arriba de la página.
  document.addEventListener("click", (ev) => {
    if (ev.target.closest(".mr-movil .mr-tabs [data-mr-tab]")) setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 30);
    if (ev.target.closest("[data-mr-despierto]")) { document.getElementById("mr-menu")?.setAttribute("hidden", ""); despierto(!bloqueo).then(() => avisar(bloqueo ? "La pantalla queda encendida mientras la hoja esté abierta." : "La pantalla vuelve a apagarse sola.")); }
    if (ev.target.closest("[data-mr-instalar]") && instalar) { document.getElementById("mr-menu")?.setAttribute("hidden", ""); instalar.prompt(); instalar = null; }
    if (ev.target.closest("[data-mr-celular]")) {
      document.getElementById("mr-menu")?.setAttribute("hidden", "");
      const url = new URL("hojas.html?demo&rol=jugador&movil", location.href).href;
      navigator.clipboard?.writeText(url).then(() => avisar("Enlace copiado: ábrelo en el celular. La hoja se guarda en ese teléfono; pásale tu personaje con un código de invitación o un .json."), () => avisar(url));
    }
  });
  // El bloqueo se pierde al cambiar de app; se recupera al volver.
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && raiz.dataset.despierto === "1" && !bloqueo) despierto(true); });
  window.__menuExtra = window.__menuExtra || [];
  window.__menuExtra.push(() => {
    const movil = raiz.classList.contains("mr-movil");
    raiz.dataset.despierto = bloqueo ? "1" : "0";
    return (movil && "wakeLock" in navigator ? `<button data-mr-despierto>${bloqueo ? "💡 Pantalla siempre encendida ✔" : "💡 Mantener la pantalla encendida"}</button>` : "")
      + (instalar ? `<button data-mr-instalar>📲 Instalar la hoja en este teléfono</button>` : "")
      + (!solo ? `<button data-mr-celular>📱 Usar la hoja en el celular (copiar enlace)</button>` : "");
  });
}
