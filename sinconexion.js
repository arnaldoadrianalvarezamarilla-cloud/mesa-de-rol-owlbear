// Modo sin conexión (0.42), lado de la página: registra sw.js y muestra en la barra cuando no hay internet.
// Sin conexión la hoja sigue igual (los datos se guardan en este navegador); lo que necesita la red
// (Dice+, la sala de Owlbear, la nube) vuelve solo al reconectar, y la copia en la nube pendiente se hace entonces.
export function iniciarSinConexion(o = {}) {
  const avisar = o.avisar || (() => {});
  // Solo en https (GitHub Pages) o en localhost; en copias de solo lectura (?p=) no hace falta.
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost") && !new URLSearchParams(location.search).has("p")) {
    navigator.serviceWorker.register(new URL("./sw.js", import.meta.url).href, { scope: new URL("./", import.meta.url).href }).catch(() => {});
  }
  const pill = () => {
    let p = document.getElementById("mr-offline");
    if (!p) {
      p = document.createElement("span"); p.id = "mr-offline"; p.className = "mr-offline"; p.setAttribute("role", "status");
      p.title = "Sin internet: la hoja sigue funcionando y se guarda en este navegador. Los dados de Dice+, la sala y la nube vuelven al reconectar.";
      p.textContent = "Sin conexión";
      document.getElementById("mr-barra")?.append(p);
    }
    return p;
  };
  const poner = () => { const p = pill(); p.hidden = navigator.onLine; document.documentElement.toggleAttribute("data-sin-red", !navigator.onLine); };
  addEventListener("offline", () => { poner(); avisar("Sin conexión: la hoja sigue funcionando y guarda en este navegador.", "WARNING"); });
  addEventListener("online", () => { poner(); avisar("Conexión recuperada.", "SUCCESS"); });
  poner();
}
