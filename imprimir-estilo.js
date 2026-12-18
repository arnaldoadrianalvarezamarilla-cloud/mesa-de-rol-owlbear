// Estilos medievales para la hoja imprimible (0.36, de pago): «Pergamino» y «Grabado».
// Se suma un selector a la barra de la vista para imprimir; el estilo se guarda en el navegador.
// El retrato a color de la ficha viaja con la hoja (lo pone puente.js) si no se subió otro.
const ESTILOS = [["clasico", "Clásico"], ["pergamino", "Pergamino ★"], ["grabado", "Grabado medieval ★"]];
const CLAVE = "mr-pr-estilo";
const leer = () => { try { return localStorage.getItem(CLAVE) || "clasico"; } catch { return "clasico"; } };
const guardar = (v) => { try { localStorage.setItem(CLAVE, v); } catch {} };

export function iniciarEstiloImpresion({ premium = () => false } = {}) {
  const pr = document.getElementById("print"); if (!pr) return;
  const aplicar = () => {
    const tool = pr.querySelector(".ptr2"), hoja = pr.querySelector(".psheet"); if (!tool || !hoja) return;
    let est = leer(); if (est !== "clasico" && !premium()) est = "clasico";
    if (!tool.querySelector("#mr-pr-estilo")) {
      const l = document.createElement("label");
      l.innerHTML = `<span>Estilo</span><select id="mr-pr-estilo">${ESTILOS.map(([k, n]) => `<option value="${k}">${n}</option>`).join("")}</select>`;
      tool.insertBefore(l, tool.querySelector(".emode")?.nextSibling || null);
      const s = l.querySelector("select"); s.value = est;
      s.addEventListener("change", () => {
        const msg = pr.querySelector("#pr-msg");
        if (s.value !== "clasico" && !premium()) { s.value = "clasico"; if (msg) msg.textContent = "Los estilos medievales son de pago (★ Héroe o Leyenda)."; return; }
        guardar(s.value); if (msg) msg.textContent = ""; aplicar();
      });
    }
    for (const [k] of ESTILOS) { const on = k === est && k !== "clasico"; if (hoja.classList.contains(`mr-pr-${k}`) !== on) hoja.classList.toggle(`mr-pr-${k}`, on); }
  };
  // render() del prototipo reescribe #print entero: se vuelve a poner el selector (sin bucle: solo toca lo que falta).
  new MutationObserver(aplicar).observe(pr, { childList: true });
  aplicar();
}
