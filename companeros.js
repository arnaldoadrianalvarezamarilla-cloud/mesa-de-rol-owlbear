// Compañeros: familiares, monturas y animales con mini hoja (bloques de estadísticas del SRD 5.1,
// CC-BY-4.0; descripciones con palabras propias). PG propios, ataque y daño con un toque.
import { ataqueCompleto } from "./combate.js?v=0.39.0";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const md = (v) => Math.floor((v - 10) / 2), sg = (n) => (n < 0 ? "−" : "+") + Math.abs(n);
// [id, nombre, grupo, CA, PG, dado PG, velocidad, [FUE,DES,CON,INT,SAB,CAR], habilidades/sentidos, rasgos, ataques [[nombre, bonif, daño, tipo, nota]]]
export const BESTIAS = [
  ["gato", "Gato", "Familiar", 12, 2, "1d4", "12 m, trepar 9 m", [3, 15, 10, 3, 12, 7], "Percepción +3, Sigilo +4", "Olfato agudo: ventaja en Percepción por olor.", [["Garras", 0, "1", "cortante"]]],
  ["buho", "Búho", "Familiar", 11, 1, "1d4−1", "1,5 m, volar 18 m", [3, 13, 8, 2, 12, 7], "Percepción +3, Sigilo +3; visión en la oscuridad 36 m", "Vuela sin provocar ataques de oportunidad al salir del alcance. Oído y vista agudos.", [["Garras", 3, "1", "cortante"]]],
  ["cuervo", "Cuervo", "Familiar", 12, 1, "1d4−1", "3 m, volar 15 m", [2, 14, 8, 2, 12, 6], "Percepción +3", "Imita sonidos y voces que haya oído; se nota con Perspicacia CD 10.", [["Pico", 4, "1", "perforante"]]],
  ["halcon", "Halcón", "Familiar", 13, 1, "1d4−1", "3 m, volar 18 m", [5, 16, 8, 2, 14, 6], "Percepción +4", "Vista aguda: ventaja en Percepción con la vista.", [["Garras", 5, "1", "cortante"]]],
  ["murcielago", "Murciélago", "Familiar", 12, 1, "1d4−1", "1,5 m, volar 9 m", [2, 15, 8, 2, 12, 4], "Vista ciega 18 m", "Ecolocalización (no funciona si está ensordecido). Oído agudo.", [["Mordisco", 0, "1", "perforante"]]],
  ["rata", "Rata", "Familiar", 10, 1, "1d4−1", "6 m", [2, 11, 9, 2, 10, 4], "Visión en la oscuridad 9 m", "Olfato agudo.", [["Mordisco", 0, "1", "perforante"]]],
  ["arana", "Araña", "Familiar", 12, 1, "1d4−1", "6 m, trepar 6 m", [2, 14, 8, 1, 10, 2], "Sigilo +4; visión en la oscuridad 9 m", "Trepa por paredes y techos. Siente las vibraciones de su telaraña.", [["Mordisco", 4, "1", "perforante", "y salvación de CON CD 9 o 1d4 de veneno"]]],
  ["rana", "Rana", "Familiar", 11, 1, "1d4−1", "6 m, nadar 6 m", [1, 13, 8, 1, 8, 3], "Percepción +1, Sigilo +3; visión en la oscuridad 9 m", "Anfibia. Salta 3 m de largo o 1,5 m de alto sin carrerilla. No ataca.", []],
  ["serpiente", "Serpiente venenosa", "Familiar", 13, 2, "1d4", "9 m, nadar 9 m", [2, 16, 11, 1, 10, 3], "Vista ciega 3 m", "", [["Mordisco", 5, "1", "perforante", "y salvación de CON CD 10 o 2d4 de veneno (mitad si la supera)"]]],
  ["mastin", "Mastín", "Animal", 12, 5, "1d8+1", "12 m", [13, 14, 12, 3, 12, 7], "Percepción +3", "Oído y olfato agudos.", [["Mordisco", 3, "1d6+1", "perforante", "si es una criatura, FUE CD 11 o cae derribada"]]],
  ["lobo", "Lobo", "Animal", 13, 11, "2d8+2", "12 m", [12, 15, 12, 3, 12, 6], "Percepción +3, Sigilo +4", "Táctica de manada: ventaja si un aliado está junto al objetivo.", [["Mordisco", 4, "2d4+2", "perforante", "si es una criatura, FUE CD 11 o cae derribada"]]],
  ["poni", "Poni", "Montura", 10, 11, "2d8+2", "12 m", [15, 10, 13, 2, 11, 7], "", "Lleva hasta 225 kg.", [["Coces", 4, "2d4+2", "contundente"]]],
  ["caballo", "Caballo de monta", "Montura", 10, 13, "2d10+2", "18 m", [16, 10, 12, 2, 11, 7], "", "Lleva hasta 240 kg.", [["Coces", 2, "2d4+3", "contundente"]]],
  ["caballo-guerra", "Caballo de guerra", "Montura", 11, 19, "3d10+3", "18 m", [18, 12, 13, 2, 12, 7], "", "Carga arrolladora: si corre 6 m en línea recta y golpea, FUE CD 14 o el objetivo cae derribado y puede volver a patearlo como acción adicional.", [["Coces", 6, "2d6+4", "contundente"]]],
  ["mula", "Mula", "Montura", 10, 11, "2d8+2", "12 m", [14, 10, 13, 2, 10, 5], "", "Bestia de carga: cuenta como Grande para cargar. Pie firme contra derribos.", [["Coces", 2, "1d4+2", "contundente"]]],
];
const AB = ["FUE", "DES", "CON", "INT", "SAB", "CAR"];
const base = (id) => BESTIAS.find((b) => b[0] === id);
const lista = () => window.__extra?.datos("companeros") || [];
const poner = (l) => window.__extra.ponerDatos("companeros", l);

export function pantallaCompaneros() {
  const l = lista();
  const grupos = ["Familiar", "Animal", "Montura"].map((g) => `<optgroup label="${g === "Familiar" ? "Familiares" : g === "Animal" ? "Animales" : "Monturas"}">${BESTIAS.filter((b) => b[2] === g).map((b) => `<option value="${b[0]}">${b[1]}</option>`).join("")}</optgroup>`).join("");
  return `<div class="mr-pag mr-leer"><div class="mr-cab"><h2>Compañeros</h2></div>
    <p class="mr-nota">Familiares, monturas y animales que acompañan a tu personaje, con su propia mini hoja.</p>
    ${l.length ? l.map((c) => { const b = base(c.base); if (!b) return ""; const pgMax = +c.pgMax || b[4], cur = Math.max(0, pgMax - (+c.dano || 0));
      return `<div class="card mr-comp"><div class="mr-comp-cab"><input class="mr-comp-n" data-mr-comp-n="${esc(c.id)}" value="${esc(c.nombre || b[1])}" aria-label="Nombre"><small>${esc(b[1])} · ${esc(b[2])}</small><button type="button" class="ghost" data-mr-comp-mapa="${esc(c.id)}" title="Poner su ficha en el mapa, junto a la tuya">📍 ${c.token ? "En el mapa" : "Al mapa"}</button><button data-mr-comp-quitar="${esc(c.id)}" title="Quitar">✕</button></div>
        <div class="mr-comp-st"><span>CA <b>${b[3]}</b></span><span>PG <b>${cur}</b>/${pgMax}</span><span>Vel. <b>${esc(b[6])}</b></span></div>
        <div class="mr-comp-pg"><button data-mr-comp-pg="${esc(c.id)}" data-n="-1">−1</button><button data-mr-comp-pg="${esc(c.id)}" data-n="-5">−5</button><button data-mr-comp-pg="${esc(c.id)}" data-n="1">+1</button><button data-mr-comp-pg="${esc(c.id)}" data-n="99">Curar todo</button></div>
        <div class="mr-comp-ab">${b[7].map((v, i) => `<button data-mr-comp-tirar="1d20${md(v) ? sg(md(v)).replace("−", "-") : ""}" data-l="${esc((c.nombre || b[1]) + " · " + AB[i])}"><small>${AB[i]}</small><b>${sg(md(v))}</b><i>${v}</i></button>`).join("")}</div>
        ${b[8] ? `<p class="mr-comp-tx">${esc(b[8])}</p>` : ""}${b[9] ? `<p class="mr-comp-tx">${esc(b[9])}</p>` : ""}
        ${b[10].map(([n, bo, d, t, x]) => `<div class="mr-comp-at"><span><b>${esc(n)}</b> ${sg(bo)} · ${esc(d)} ${esc(t)}${x ? ` <small>${esc(x)}</small>` : ""}</span><button class="mr-golpe" data-mr-comp-golpe="1d20${bo ? sg(bo).replace("−", "-") : ""}" data-dano="${/d/.test(d) ? esc(d) : ""}" data-fijo="${/d/.test(d) ? "" : esc(d)}" data-l="${esc((c.nombre || b[1]) + " · " + n)}">⚔ Atacar</button></div>`).join("")}
      </div>`; }).join("") : `<p class="mr-vacio">Aún no tienes compañeros.</p>`}
    <div class="mr-srd-sel"><select data-mr-comp-sel aria-label="Compañero del SRD">${grupos}</select><button data-mr-comp-add>Añadir</button></div>
    <div id="mr-ultimo" class="mr-ultimo" aria-live="polite"></div></div>`;
}

export function iniciarCompaneros() {
  const salida = (l, t) => { const c = document.getElementById("mr-ultimo"); if (c) c.innerHTML = `<b>${esc(l)}</b>: ${esc(t)}`; };
  document.addEventListener("change", (ev) => {
    const n = ev.target.closest?.("[data-mr-comp-n]"); if (!n) return;
    poner(lista().map((c) => (c.id === n.dataset.mrCompN ? { ...c, nombre: n.value.slice(0, 40) } : c)));
  });
  document.addEventListener("click", async (ev) => {
    const t = ev.target;
    if (t.closest("[data-mr-comp-add]")) { const id = document.querySelector("[data-mr-comp-sel]").value, b = base(id); if (!b) return; poner([...lista(), { id: Math.random().toString(36).slice(2, 8), base: id, nombre: b[1], dano: 0 }]); window.__logros?.evento?.("companero"); return; }
    const q = t.closest("[data-mr-comp-quitar]");
    if (q) { if (!q.dataset.armado) { q.dataset.armado = 1; q.textContent = "¿Quitar?"; return; } poner(lista().filter((c) => c.id !== q.dataset.mrCompQuitar)); return; }
    const p = t.closest("[data-mr-comp-pg]");
    if (p) { poner(lista().map((c) => { if (c.id !== p.dataset.mrCompPg) return c; const mx = +c.pgMax || base(c.base)[4]; return { ...c, dano: Math.min(mx, Math.max(0, (+c.dano || 0) - +p.dataset.n)) }; })); return; }
    const r = t.closest("[data-mr-comp-tirar]");
    if (r) { const x = await window.__tirarNotacion(r.dataset.mrCompTirar, r.dataset.l); salida(r.dataset.l, x.texto); return; }
    const g = t.closest("[data-mr-comp-golpe]");
    if (g) { const x = await ataqueCompleto(g.dataset.mrCompGolpe, g.dataset.dano, g.dataset.l, { tactica: false }); salida(g.dataset.l, x.texto + (g.dataset.fijo ? ` Daño fijo: ${g.dataset.fijo}${x.critico ? " (crítico: el doble)" : ""}.` : "")); }
  });
}
