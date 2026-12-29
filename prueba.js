// Mesa de prueba (0.42): un botón que arma una sala de ejemplo para enseñar la extensión (por ejemplo,
// en un grupo de Discord). Crea cuatro personajes pregenerados de nivel 3, pone goblins y un lobo en el
// mapa, y deja una misión, un contacto y algo en el cofre del grupo. Nada se borra: los personajes quedan
// en «Mis personajes» (se reparten con un código de invitación) y las fichas se borran como cualquier otra.
// Fuera de Owlbear, hojas.html?demo&prueba la arma sola para probar sin instalar nada.
import { ponerMonstruo } from "./bestiario.js?v=0.48.3";
const FORMATO = "mesa-de-rol.personaje", GRUPO = "rodeo.mesaderol.hojas/grupo", META_M = "rodeo.mesaderol.hojas/monstruo";
const HECHO = "mr-prueba-hecha";
const uid = () => Math.random().toString(36).slice(2, 8);
const obj = (nombre, equipado = true, cant = 1) => ({ id: uid(), nombre, cant, nota: "", equipado });

// Personajes pregenerados (reglas SRD 5.2.1). Puntuaciones con la serie estándar + bonus de trasfondo.
// prep: 3 trucos y los 6 conjuros que preparan a nivel 3 (nombres de conjuros.js). La lista queda abierta para cambiarla.
export const PREGENERADOS = [
  { hoja: { nombre: "Brisa Escarcha", especie: "Humana", clase: "guerrero", nivel: 3, edicion: "2024", ab: { fue: 17, des: 13, con: 15, int: 8, sab: 12, car: 10 }, sk: ["atle", "inti", "perc", "supe"] },
    tf: { apariencia: "Alta, trenza rubia, cota de mallas abollada.", personalidad: "Habla poco y siempre se pone delante.", ideales: "Nadie se queda atrás.", vinculos: "Su hermano pequeño, que la espera en el pueblo.", defectos: "No sabe retirarse de una pelea." },
    eq: [obj("Cota de malla"), obj("Escudo"), obj("Espada larga"), obj("Jabalina", true, 4), obj("Raciones", false, 5)] },
  { hoja: { nombre: "Teo Pergamino", especie: "Elfo", clase: "mago", nivel: 3, edicion: "2024", ab: { fue: 8, des: 14, con: 13, int: 17, sab: 12, car: 10 }, sk: ["arca", "hist", "inve", "perc"] },
    tf: { apariencia: "Túnica azul llena de manchas de tinta.", personalidad: "Lo apunta todo en un cuaderno.", ideales: "El saber tiene que ser de todos.", vinculos: "Su libro de conjuros, herencia de su maestra.", defectos: "Curiosa hasta la imprudencia." },
    prep: ["Descarga de fuego", "Rayo de escarcha", "Mano de mago", "Proyectil mágico", "Escudo", "Armadura de mago", "Manos ardientes", "Rayo abrasador", "Paso brumoso"],
    eq: [obj("Bastón"), obj("Daga"), obj("Libro de conjuros", false), obj("Raciones", false, 5)] },
  { hoja: { nombre: "Dorna Yunque", especie: "Enana", clase: "clerigo", nivel: 3, edicion: "2024", ab: { fue: 14, des: 10, con: 15, int: 8, sab: 17, car: 12 }, sk: ["medi", "reli", "insi", "pers"] },
    tf: { apariencia: "Barba trenzada con anillos de cobre y un martillo sagrado.", personalidad: "Cuenta historias de su clan en cada descanso.", ideales: "Proteger a los que no pueden hacerlo solos.", vinculos: "El templo de la forja de su montaña.", defectos: "Desconfía de los magos." },
    prep: ["Llama sagrada", "Guía", "Luz", "Curar heridas", "Palabra curativa", "Escudo de fe", "Rayo guía", "Arma espiritual", "Ayuda"],
    eq: [obj("Cota de escamas"), obj("Escudo"), obj("Maza"), obj("Símbolo sagrado", false), obj("Raciones", false, 5)] },
  { hoja: { nombre: "Pip Zarzamora", especie: "Mediano", clase: "picaro", nivel: 3, edicion: "2024", ab: { fue: 8, des: 17, con: 14, int: 12, sab: 10, car: 13 }, sk: ["acro", "enga", "mano", "sigi", "perc", "inve"] },
    tf: { apariencia: "Pequeño, sonriente, con los bolsillos siempre llenos.", personalidad: "Hace chistes en el peor momento.", ideales: "La libertad vale más que el oro.", vinculos: "Le debe la vida a la guerrera del grupo.", defectos: "No resiste una cerradura cerrada." },
    eq: [obj("Armadura de cuero"), obj("Espada corta"), obj("Arco corto"), obj("Herramientas de ladrón", false), obj("Raciones", false, 5)] },
];
const comoJson = (p) => ({ formato: FORMATO, version: 1, sistema: "5e-srd", edicion: "2024", tipo: "pj",
  hoja: { dano: 0, usados: [0, 0, 0], rec: [], log: [], ...p.hoja }, extra: { ...(p.prep ? { prep: [...p.prep], prepNivel: p.hoja.nivel, prepAbierto: true, soloPrep: true } : {}), trasfondo: p.tf, inventario: { equipo: p.eq.map((o) => ({ ...o, id: uid() })), otras: "" }, armas: [], grupos: [] } });

let OBR = null, avisar = () => {};
const gm = () => window.__rol === "GM";

async function personajes() {
  const P = window.__personajes; if (!P) return [];
  const ya = new Set([...P.lista().map((p) => p.nombre), window.__hojas?.getD?.().nombre]);
  const nuevos = PREGENERADOS.filter((p) => !ya.has(p.hoja.nombre)).map(comoJson);
  if (!nuevos.length) return [];
  return P.importarVarios(nuevos).nombres;
}
async function fichas() {
  if (!gm()) return 0;
  try { if (OBR.scene?.isReady && !(await OBR.scene.isReady())) return -1; } catch { return -1; }
  const contar = async () => (await OBR.scene.items.getItems()).filter((i) => i.metadata?.[META_M]).length;
  const antes = await contar();
  await ponerMonstruo("goblin", 3); await ponerMonstruo("wolf", 1);
  return (await contar()) - antes;
}
async function grupo() {
  const m = await OBR.room.getMetadata(), g = m[GRUPO] && typeof m[GRUPO] === "object" ? m[GRUPO] : { m: [], c: [], co: { mo: {}, o: [], h: [] }, s: { l: [], v: [] } };
  if ((g.m || []).length || (g.c || []).length) return false; // la mesa ya tiene lo suyo: no se toca
  g.m = [{ id: uid(), t: "Rescatar al herrero de la mina", d: "Los goblins se lo llevaron anoche. Su hija ofrece 50 po.", e: "activa" }];
  g.c = [{ id: uid(), n: "Marta la herrera", r: "aliado", d: "Hija del herrero. Paga si vuelve su padre." }];
  const co = g.co || {};
  if (!(co.o || []).length && !Object.values(co.mo || {}).some((v) => +v > 0)) g.co = { mo: { po: 25 }, o: [{ id: uid(), n: "Antorcha", c: 6, de: "Máster" }, { id: uid(), n: "Poción de curación", c: 1, de: "Máster" }], h: ["Mesa de prueba: 25 po, antorchas y una poción."] };
  await OBR.room.setMetadata({ [GRUPO]: g });
  return true;
}

export async function montarPrueba() {
  const hecho = [];
  try {
    const ns = await personajes();
    if (ns.length) hecho.push(`${ns.length} personajes pregenerados (${ns.join(", ")}) en «Mis personajes»`);
    const f = await fichas().catch(() => 0);
    if (f > 0) hecho.push(`${f} monstruos en el centro del mapa`);
    else if (f === -1) hecho.push("los monstruos no: abre una escena primero");
    if (await grupo().catch(() => false)) hecho.push("una misión, un contacto y el cofre del grupo");
    try { localStorage.setItem(HECHO, "1"); } catch {}
  } catch (e) { avisar(String(e.message || e), "WARNING"); return; }
  avisar(hecho.length ? `Mesa de prueba lista: ${hecho.join("; ")}.` : "La mesa de prueba ya estaba armada.", "SUCCESS");
  window.__repintarMaestro?.();
  return hecho;
}
export function iniciarPrueba(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar;
  window.__prueba = { montar: montarPrueba };
  (window.__menuExtra ||= []).push(() => (gm() ? `<button data-mr-prueba>Mesa de prueba (personajes y monstruos de ejemplo)</button>` : ""));
  document.addEventListener("click", (ev) => {
    const t = ev.target;
    if (t.closest("[data-mr-prueba]")) { const m = document.getElementById("mr-menu"); if (m) m.hidden = true; montarPrueba(); }
  });
  // ?demo&prueba (botón «Probar sin instalar» de la página): la arma sola, una vez por navegador.
  const q = new URLSearchParams(location.search);
  if (q.has("prueba")) setTimeout(() => { let ya = null; try { ya = localStorage.getItem(HECHO); } catch {} if (!ya) montarPrueba(); }, 1200);
}
