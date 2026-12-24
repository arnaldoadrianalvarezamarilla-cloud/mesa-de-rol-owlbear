// Hoja de terror con dado de 100. Reglas de «Basic Roleplaying: Universal Game Engine» (licencia ORC),
// resumidas con texto propio. No usa marcas ni ambientación de otros juegos de terror.
// Colocación, regla por regla:
// - Sacas igual o menos que tu número: el número de cada habilidad es lo más grande de su fila.
// - El éxito especial (1/5) y el crítico (1/20) salen de ese número: van al lado, ya calculados y con la dificultad aplicada.
// - La vida y la cordura deciden si puedes seguir: van en la cabecera, a la vista en todas las pestañas.
// - Se investiga mucho más de lo que se pelea: «Jugar» abre con habilidades y sustos; armas y heridas van en «Peligro».
// - Lo que usas con éxito se marca: la casilla está en la fila, como en papel. La tirada de mejora se hace al terminar
//   la aventura, así que vive en «Personaje».
// - Cada arma junta su habilidad, su daño y sus balas. Esquivar está al lado, con el −30 que se acumula en la ronda.
// - La vida perdida se ve sin leer: cada punto suma gotas de sangre (sangre.js). Se puede apagar en «Personaje».
// - Las pistas son la mitad de la partida: tienen pestaña propia y se tachan al resolverlas.
import { esc, copia, btn, op, campo, seg, pestanas, selector, borrarHtml, accionLista, escribir, irAlResultado, activo as P } from "./hoja-base.js?v=0.48.1";
import { sangre } from "./sangre.js?v=0.48.1";

const up = Math.ceil;
// clave, sigla, nombre, tirada ×5
const CAR = [["fue", "FUE", "Fuerza", "Esfuerzo"], ["con", "CON", "Constitución", "Aguante"], ["tam", "TAM", "Tamaño", ""], ["int", "INT", "Inteligencia", "Idea"],
  ["pod", "POD", "Poder", "Suerte"], ["des", "DES", "Destreza", "Agilidad"], ["car", "CAR", "Carisma", "Encanto"], ["edu", "EDU", "Educación", "Cultura"]];
// clave, nombre, base (número o función de las características), grupo
const HAB = [
  ["advertir", "Advertir", 25, "Investigar"], ["escuchar", "Escuchar", 25, "Investigar"], ["documentarse", "Documentarse", 25, "Investigar"], ["intuicion", "Intuición", 5, "Investigar"], ["percibir", "Olfato y tacto", 10, "Investigar"], ["rastrear", "Rastrear", 10, "Investigar"],
  ["persuadir", "Persuadir", 15, "Tratar con gente"], ["labia", "Labia", 5, "Tratar con gente"], ["regatear", "Regatear", 5, "Tratar con gente"], ["mandar", "Mandar", 5, "Tratar con gente"], ["disfraz", "Disfrazarse", 1, "Tratar con gente"], ["posicion", "Posición social", 15, "Tratar con gente"],
  ["esquivar", "Esquivar", (c) => c.des * 2, "Moverse"], ["esconderse", "Esconderse", 10, "Moverse"], ["sigilo", "Sigilo", 10, "Moverse"], ["trepar", "Trepar", 40, "Moverse"], ["saltar", "Saltar", 25, "Moverse"], ["nadar", "Nadar", 25, "Moverse"], ["conducir", "Conducir", 20, "Moverse"],
  ["auxilios", "Primeros auxilios", 30, "Saber"], ["medicina", "Medicina", 5, "Saber"], ["ocultismo", "Ocultismo", 5, "Saber"], ["historia", "Historia", 5, "Saber"], ["leyes", "Leyes", 5, "Saber"], ["ciencia", "Ciencia", 1, "Saber"], ["psicoterapia", "Psicoterapia", 1, "Saber"], ["idioma", "Idioma propio", (c) => Math.max(c.int, c.edu) * 5, "Saber"],
  ["reparar", "Reparar", 15, "Manos"], ["manitas", "Trabajo fino", 5, "Manos"], ["escamotear", "Escamotear", 5, "Manos"], ["orientarse", "Orientarse", 10, "Manos"],
  ["pelea", "Pelea", 25, "Combate"], ["forcejeo", "Forcejeo", 25, "Combate"], ["daga", "Cuchillo", 25, "Combate"], ["garrote", "Garrote", 25, "Combate"], ["pistola", "Pistola", 20, "Combate"], ["revolver", "Revólver", 20, "Combate"], ["rifle", "Rifle", 25, "Combate"], ["escopeta", "Escopeta", 30, "Combate"], ["lanzar", "Lanzar", 25, "Combate"],
];
const NH = Object.fromEntries(HAB.map((h) => [h[0], h[1]])), GRUPOS = [...new Set(HAB.map((h) => h[3]))];
// nombre, habilidad, daño, perfora, suma el modificador de daño, cargador, falla desde
const ARMAS = [["Puños", "pelea", "1D3", 0, 1, 0, 101], ["Garrote", "garrote", "1D6", 0, 1, 0, 101], ["Cuchillo", "daga", "1D3+1", 1, 1, 0, 101], ["Pistola", "pistola", "1D8", 1, 0, 12, 98], ["Revólver", "revolver", "1D8", 1, 0, 6, 100], ["Rifle de caza", "rifle", "2D6", 1, 0, 6, 100], ["Escopeta (de cerca)", "escopeta", "4D6", 1, 0, 2, 100]];
const arma = (i) => { const [n, h, d, per, md, max, mal] = ARMAS[i]; return { n, h, d, per, md, max, mal, mun: max }; };
const NIV = ["Pifia", "Fallo", "Éxito", "Éxito especial", "Éxito crítico"];
const DIF = { facil: ["Fácil: doble", (v) => v * 2], normal: ["Normal", (v) => v], dificil: ["Difícil: mitad", (v) => up(v / 2)] };
// pérdida de cordura: si aciertas / si fallas
const SUSTOS = [["0/1", "Un susto o algo grotesco"], ["0/1D3", "Encontrar un cadáver"], ["1/1D4", "Un cuerpo mutilado"], ["1/1D6", "Ver una muerte horrible"], ["0/1D8", "Una visión que no puede ser real"], ["1D3/1D6", "Sufrir tortura leve"], ["1D2/1D6", "Un monstruo espantoso"], ["1D6/2D10", "Transformarte en algo"], ["1D10/1D100", "Un dios monstruoso"]];

// ---------- Cálculos ----------
const base = (p, k) => { const b = HAB.find((h) => h[0] === k)[2]; return typeof b === "function" ? b(p.car) : b; };
const val = (p, k) => (p.hab[k] == null ? base(p, k) : p.hab[k]);
const pvMax = (p) => up((p.car.con + p.car.tam) / 2);
const pv = (p) => pvMax(p) - p.dano;
const corIni = (p) => Math.min(99, p.car.pod * 5);
const umbral = (p) => (p.umbral === "pod" ? p.car.pod : up(corIni(p) / 2));
function modDano(p) {
  const s = p.car.fue + p.car.tam;
  if (s <= 12) return "−1D6"; if (s <= 16) return "−1D4"; if (s <= 24) return ""; if (s <= 32) return "+1D4"; if (s <= 40) return "+1D6";
  return `+${up((s - 40) / 16) + 1}D6`;
}
// Grado de éxito: crítico 1/20, especial 1/5, pifia el 5 % más alto de los fallos. 96 o más nunca acierta;
// 01 a 05 siempre, salvo en habilidades que parten de menos de 5.
export function gradoDe(d, v, minimo = true) {
  if (d >= Math.min(100, 96 + Math.max(0, Math.floor((v - 1) / 20)))) return 0;
  if (d > 95 || !(d <= v || (minimo && d <= 5))) return 1;
  return d <= up(v / 20) ? 4 : d <= up(v / 5) ? 3 : 2;
}
// «2D6+4», «−1D4», «+1D6»: tira y suma. doble = perforación (dobla dados y suma fija).
function tirarDados(expr, r, doble = 1) {
  let t = 0, max = 0; const caras = [];
  for (const [, s, n, c, f] of String(expr).replace(/−/g, "-").matchAll(/([+-]?)\s*(?:(\d*)[dD](\d+)|(\d+))/g)) {
    const g = s === "-" ? -1 : 1;
    if (f) { t += g * f * doble; max += g * f; continue; }
    const k = Math.min(20, (+n || 1) * doble), lados = Math.min(100, Math.max(2, +c));
    for (let i = 0; i < k; i++) { const x = r(lados); caras.push(x); t += g * x; }
    max += g * (+n || 1) * lados;
  }
  return { t, max, caras };
}

// ---------- Personajes ----------
const vacio = () => ({ nombre: "", prof: "", desc: "", car: { fue: 10, con: 10, tam: 13, int: 13, pod: 10, des: 10, car: 10, edu: 13 }, hab: {}, extra: [], marcas: [], dano: 0, cor: 50, perd: 0, pp: 0, armas: [arma(0)], notas: "", pistas: [], nuevo: 1 });
const EJEMPLOS = [
  { nombre: "Dra. Inés Robledo", prof: "Médica de pueblo", desc: "Firma los certificados de defunción. El último no la deja dormir.", car: { fue: 9, con: 12, tam: 11, int: 15, pod: 13, des: 12, car: 11, edu: 17 },
    hab: { medicina: 60, auxilios: 70, ciencia: 45, psicoterapia: 30, advertir: 55, persuadir: 45, documentarse: 50, conducir: 40, intuicion: 30, ocultismo: 25, historia: 35, escuchar: 50, posicion: 40 }, armas: [arma(0), arma(2)] },
  { nombre: "Tomás Arce", prof: "Periodista de policiales", desc: "Tiene una libreta llena de casos que nadie cerró.", car: { fue: 11, con: 11, tam: 13, int: 14, pod: 11, des: 13, car: 14, edu: 14 },
    hab: { documentarse: 65, labia: 60, persuadir: 50, advertir: 60, escuchar: 45, sigilo: 40, intuicion: 40, conducir: 35, revolver: 35, historia: 45, ocultismo: 30, pelea: 50, trepar: 60 }, armas: [arma(0), arma(4)] },
  { nombre: "Rosa Benavídez", prof: "Farera", desc: "Doce inviernos sola frente al mar. Sabe qué ruidos no son del viento.", car: { fue: 14, con: 15, tam: 13, int: 12, pod: 15, des: 11, car: 9, edu: 11 },
    hab: { escuchar: 65, reparar: 60, nadar: 70, trepar: 60, orientarse: 50, escopeta: 55, advertir: 55, auxilios: 45, ocultismo: 25, historia: 30, sigilo: 35, pelea: 50, conducir: 35 }, armas: [arma(0), arma(6)] },
].map((x) => { const p = { ...vacio(), ...x, nuevo: 0 }; p.cor = corIni(p); return p; });

const puntos = (p) => HAB.reduce((a, [k]) => a + Math.max(0, val(p, k) - base(p, k)), 0) + p.extra.reduce((a, x) => a + (+x.v || 0), 0);
export const presupuesto = (p) => ({ usados: puntos(p), total: 250 + p.car.int * 10 });

// ---------- Dibujo ----------
const num = (n) => (n === 100 ? "00" : String(n).padStart(2, "0"));
function pTirada(S, p) {
  const L = p.last;
  const conf = `<h2 class="ft-oculto">Tirada</h2>${seg("dif", Object.entries(DIF).map(([k, v]) => [k, v[0]]), S.dif, "Dificultad")}`;
  if (!L) return `<section class="ft-tir">${conf}<p class="ft-pista">Toca una habilidad. Tiras el dado de 100 y tienes que sacar igual o menos que tu número.</p></section>`;
  let sigue = "";
  if (L.san) sigue = L.san === "0" ? "" : btn("perder", `Perder ${L.san} de cordura`, "", "ft-ancho ft-pri");
  if (L.arma != null && L.g >= 2 && p.armas[L.arma]) sigue = btn("danar", "Tirar el daño", "", "ft-ancho ft-pri");
  return `<section class="ft-tir" aria-live="polite">${conf}
    <div class="ft-res te-res r${L.g == null ? "n" : L.g < 2 ? 0 : 2}"><b class="te-d">${L.d != null ? num(L.d) : L.n}</b><div><strong data-no-traducir>${esc(L.t)}</strong>${L.v != null ? `<p>Tenías que sacar ${L.v} o menos</p>` : ""}</div>
      ${L.g == null ? "" : `<b class="te-sello">${NIV[L.g]}<span class="ft-oculto">.</span></b>`}${L.y ? `<p class="ft-sal">${L.y}</p>` : ""}</div>${sigue}</section>`;
}
function pCordura(S, p) {
  const [bien, mal] = SUSTOS[S.susto || 0][0].split("/");
  return `<section class="te-miedo"><h2>¿Viste algo horrible?</h2>
    <select data-sxf="$susto" aria-label="Qué viste">${op(SUSTOS.map(([c, t], i) => [i, t]), S.susto || 0)}</select>
    ${btn("cordura", "Tirar cordura", "", "ft-ancho")}<p class="ft-pista">Pierdes ${bien} si aciertas y ${mal} si fallas.</p></section>`;
}
function pVida(S, p) {
  const h = pv(p), max = pvMax(p);
  return `<section class="te-est"><h2>Heridas</h2>
    ${h <= 0 ? `<p class="ft-consejo te-mal">Sin vida: muere al final de la próxima ronda si nadie lo atiende.</p>` : h <= 2 ? `<p class="ft-consejo te-mal">Inconsciente: con 2 puntos o menos no puede actuar.</p>` : ""}
    <div class="ft-golpe"><label><span>Puntos</span><select data-sxf="$n">${op(Array.from({ length: 30 }, (_, i) => [i + 1, i + 1]), S.n || 1)}</select></label>${btn("herir", "Recibir daño", "", "ft-pri")}${btn("curar", "Curar")}${btn("cura3", "Curar 1D3")}</div>
    ${p.aviso ? `<p class="ft-consejo" role="status">${esc(p.aviso)}</p>` : `<p class="ft-pista">Un solo golpe de ${up(max / 2)} o más es una herida grave.</p>`}</section>`;
}
function pDefensa(p) {
  const v = Math.max(0, val(p, "esquivar") - 30 * (p.esq || 0));
  return `<section><h2>Cuando te atacan</h2><div class="te-arma"><span><b>Esquivar ${v}</b><small>${p.esq ? `Ya esquivaste en esta ronda: −${30 * p.esq}.` : "Cada vez que lo repites en la ronda baja 30."}</small></span>${btn("esquivar", "Esquivar", v ? "" : "disabled")}</div>
    ${btn("ronda", "Nueva ronda", p.esq ? "" : "disabled", "ft-ancho")}<p class="ft-pista">Las balas no se esquivan: busca dónde cubrirte.</p></section>`;
}
function pPoder(p) {
  const pm = p.car.pod - p.pp;
  return `<section><h2>Cuando todo se calma</h2><div class="te-arma"><span><b>Poder ${pm} de ${p.car.pod}</b><small>Se gasta en lo sobrenatural. Vuelve al descansar.</small></span>${btn("pp", "−1", `data-d="1" aria-label="Gastar 1 de poder"${pm > 0 ? "" : " disabled"}`)}${btn("pp", "+1", `data-d="-1" aria-label="Recuperar 1 de poder"${p.pp > 0 ? "" : " disabled"}`)}</div>
    <div class="te-arma"><span><b>Cordura ${p.cor} de ${corIni(p)}</b><small>Se recupera con terapia o cuando el máster lo diga.</small></span>${btn("cor1", "+1", `aria-label="Recuperar 1 de cordura"${p.cor < corIni(p) ? "" : " disabled"}`)}</div>
    ${btn("escena", "Terminó la escena", "", "ft-ancho")}</section>`;
}
function pArmas(p) {
  return `<section><h2>Armas</h2>${p.armas.map((a, i) => `<div class="te-arma"><span><b data-no-traducir>${esc(a.n)}</b><small>${NH[a.h]} ${val(p, a.h)} · daño <span data-no-traducir>${esc(a.d)}${a.md ? modDano(p) : ""}</span></small>
      ${a.max ? `<span class="te-balas"><i aria-hidden="true">${Array.from({ length: a.max }, (_, k) => `<u${k < a.mun ? "" : ' class="no"'}></u>`).join("")}</i>${btn("recargar", "Recargar", `data-i="${i}"${a.mun < a.max ? "" : " disabled"}`, "ft-enlace")}</span>` : ""}</span>${btn("atacar", "Atacar", `data-i="${i}"${a.max && !a.mun ? " disabled" : ""}`)}</div>`).join("")}</section>`;
}
function fila(S, p, k, n, v) {
  const f = DIF[S.dif][1](v), si = p.marcas.includes(k);
  return `<li>${btn("tirar", `<i class="te-cas${si ? " si" : ""}" aria-hidden="true"></i><span>${n}${si ? `<small class="ft-oculto">Para mejorar</small>` : ""}</span><b>${f}</b><em>${up(f / 5)}</em><em>${up(f / 20)}</em>`, `data-k="${k}"`)}</li>`;
}
function pHab(S, p) {
  const g = GRUPOS.includes(S.grupo) ? S.grupo : "mejor", todas = [...HAB.map(([k, n, , gr]) => [k, n, val(p, k), gr]), ...p.extra.map((x, i) => [`e${i}`, `<span data-no-traducir>${esc(x.n || "Sin nombre")}</span>`, +x.v || 0, ""])];
  const l = g === "mejor" ? todas.filter((x) => x[2] >= 40 || !x[3]).sort((a, b) => b[2] - a[2]) : todas.filter((x) => x[3] === g);
  return `<section><h2>Habilidades</h2>${seg("grupo", [["mejor", "Lo mejor"], ...GRUPOS.map((x) => [x, x])], g, "Grupo de habilidades")}
    <div class="te-cab" aria-hidden="true"><span></span><span>Normal</span><span>Especial</span><span>Crítico</span></div><ul class="te-hab">${l.map(([k, n, v]) => fila(S, p, k, n, v)).join("")}</ul></section>`;
}
function pCarac(p) {
  return `<section><h2>Características</h2><p class="ft-pista">Para lo que ninguna habilidad cubre: tu característica por 5.</p><div class="te-car">${CAR.map(([k, s, n, t]) => (t ? btn("carac", `<small>${t}</small><b>${p.car[k] * 5}</b><span>${s} ${p.car[k]}</span>`, `data-k="${k}"`) : `<div title="${n}"><small>${n}</small><b>${p.car[k]}</b><span>${s}</span></div>`)).join("")}</div></section>`;
}
function vPistas(p) {
  return `<section><h2>Pistas</h2><ul class="te-pistas">${(p.pistas || []).map((x, i) => `<li class="${x.ok ? "ok" : ""}">${btn("pistaok", "", `data-i="${i}" aria-pressed="${!!x.ok}" aria-label="Pista resuelta"`, `te-cas${x.ok ? " si" : ""}`)}${campo(`pistas.${i}.t`, x.t, "Pista", "El reloj se paró a las 3:12", 200)}${btn("pistano", "✕", `data-i="${i}" aria-label="Borrar pista"`)}</li>`).join("")}</ul>
    ${btn("pistasi", "Anotar una pista", "", "ft-ancho")}</section>
  <section><h2>Notas</h2><textarea data-sxf="notas" rows="10" maxlength="4000" aria-label="Notas" placeholder="Nombres, lugares, miedos">${esc(p.notas)}</textarea></section>`;
}
const nomHab = (p, k) => NH[k] || p.extra[+k.slice(1)]?.n || "Sin nombre";
const valHab = (p, k) => (NH[k] ? val(p, k) : +p.extra[+k.slice(1)]?.v || 0);
function vPersonaje(S, p) {
  const q = presupuesto(p), sel = (r, v, a, b, paso = 1) => `<select data-sxf="${r}">${op([...new Set([...Array.from({ length: Math.floor((b - a) / paso) + 1 }, (_, i) => a + i * paso), v])].sort((x, y) => x - y).map((x) => [x, x]), v)}</select>`;
  const mejora = p.marcas.length || p.mej ? `<section><h2>Mejorar</h2>${p.mej ? `<p class="ft-consejo" role="status">${esc(p.mej)}</p>` : ""}<p class="ft-pista">Al terminar la aventura, tira por cada habilidad que usaste con éxito. Si sacas más que tu número, sube 1D6.</p>${p.marcas.map((k) => btn("mejorar", `Mejorar ${esc(nomHab(p, k))}`, `data-k="${k}"`, "ft-ancho")).join("")}</section>` : "";
  return `${mejora}<section><h2>Quién eres</h2><label class="ft-asp"><span>Nombre</span><input data-sxf="nombre" value="${esc(p.nombre)}" maxlength="60" aria-label="Nombre del personaje" placeholder="Nombre"></label><label class="ft-asp"><span>Oficio</span>${campo("prof", p.prof, "Oficio", "Bibliotecaria, taxista, cura…")}</label><label class="ft-asp"><span>Descripción</span><textarea data-sxf="desc" rows="2" maxlength="400" placeholder="Cómo se ve, de dónde viene">${esc(p.desc)}</textarea></label></section>
  <section><h2>Características</h2>${p.nuevo ? `<p class="ft-pista">Tíralas al azar o elígelas a mano.</p>${btn("azar", "Tirar las ocho características", "", "ft-ancho")}` : ""}<div class="ft-rep">${CAR.map(([k, s, n]) => `<label><span>${n}</span>${sel("car." + k, p.car[k], 3, 21)}</label>`).join("")}</div>
    <p class="ft-consejo">Vida ${pvMax(p)} · Cordura ${corIni(p)} · Daño cuerpo a cuerpo ${modDano(p) || "sin cambio"}</p>
    <label class="ft-lin"><span>Locura temporal al perder de golpe</span><select data-sxf="umbral">${op([["mitad", "La mitad de la cordura"], ["pod", "Tu Poder (más duro)"]], p.umbral || "mitad")}</select></label></section>
  <section><h2>Habilidades</h2><p class="ft-pista">Reparte 250 puntos en las de tu oficio y ${p.car.int * 10} en las que quieras. Ninguna empieza por encima de 75.</p><p class="ft-consejo">Puntos usados: ${q.usados} de ${q.total}.</p>
    ${GRUPOS.map((g) => `<h3>${g}</h3><div class="ft-rep">${HAB.filter((h) => h[3] === g).map(([k, n]) => `<label><span>${n}</span>${sel("hab." + k, val(p, k), base(p, k) % 5, 120, 5)}</label>`).join("")}</div>`).join("")}
    <h3>Otras</h3>${p.extra.map((x, i) => `<div class="ft-sit">${campo(`extra.${i}.n`, x.n, "Nombre de la habilidad", "Latín, piano, botánica…")}${sel(`extra.${i}.v`, +x.v || 0, 0, 120, 5)}${btn("exno", "✕", `data-i="${i}" aria-label="Quitar habilidad"`)}</div>`).join("")}${btn("exsi", "Agregar habilidad", "", "ft-ancho")}</section>
  <section><h2>Armas</h2>${p.armas.map((a, i) => `<div class="ft-pro">${campo(`armas.${i}.n`, a.n, "Nombre del arma")}<label><span>Habilidad</span><select data-sxf="armas.${i}.h">${op(HAB.filter((h) => h[3] === "Combate").map(([k, n]) => [k, n]), a.h)}</select></label><label><span>Daño</span>${campo(`armas.${i}.d`, a.d, "Daño", "1D6+1", 20)}</label>${btn("arno", "Quitar", `data-i="${i}"`)}</div>`).join("")}
    <label class="te-susto"><span>Agregar arma</span><select data-sxf="$arma">${op([["", "Elige una"], ...ARMAS.map((a, i) => [i, a[0]])], "")}</select></label></section>
  <section><h2>Sangre en la hoja</h2><p class="ft-pista">Aparecen gotas cuando pierdes vida y se limpian al curarte.</p>${seg("sangre", [["si", "Mostrar"], ["no", "Ocultar"]], S.sangre || "si", "Sangre en la hoja")}</section>
  <section class="ft-pie"><button type="button" data-mr-imprimir="terror">Hoja imprimible (PDF)</button>${borrarHtml(S)}</section>`;
}
const vAyuda = () => `<section class="ft-ayuda"><h2>Terror en cinco pasos</h2><ol>
  <li><b>Eres gente común.</b> No ganas a golpes: investigas, corres y tratas de contarlo.</li>
  <li><b>Tira el dado de 100.</b> Tienes que sacar igual o menos que el número de tu habilidad.</li>
  <li><b>Cuanto más bajo, mejor.</b> Hasta una quinta parte de tu número es éxito especial; hasta una vigésima, crítico.</li>
  <li><b>Lo horrible desgasta.</b> Cuando ves algo espantoso, tiras tu cordura. Casi siempre pierdes algo.</li>
  <li><b>Aprendes usando.</b> Lo que hiciste con éxito queda marcado y puede mejorar al final.</li></ol>
  <h2>Palabras del juego</h2><dl>
  <dt>Difícil</dt><dd>Tiras contra la mitad de tu número.</dd>
  <dt>Herida grave</dt><dd>Perder de un golpe la mitad de tu vida total o más.</dd>
  <dt>Perforar</dt><dd>Un éxito especial con bala o filo dobla el daño del arma.</dd>
  <dt>Locura temporal</dt><dd>Llega al perder mucha cordura de golpe. Entre todos deciden cómo se juega, con respeto.</dd>
  <dt>Pifia</dt><dd>El peor resultado: pasa algo malo además de fallar.</dd></dl></section>`;

const TABS = [["jugar", "Jugar"], ["peligro", "Peligro"], ["pistas", "Pistas"], ["personaje", "Personaje"], ["ayuda", "Ayuda"]];
const medidor = (n, v, max, corte) => `<div class="te-med${v <= corte ? " bajo" : ""}"><span>${n}</span><b>${v}<small>/${max}</small></b><i aria-hidden="true"><u style="width:${Math.max(0, Math.min(100, (v / max) * 100))}%"></u></i></div>`;
function dibujar(S) {
  const p = P(S), v = TABS.some(([k]) => k === S.ver) ? S.ver : "jugar";
  const cuerpo = { jugar: () => pTirada(S, p) + pHab(S, p) + pCordura(S, p) + pCarac(p), peligro: () => pTirada(S, p) + pArmas(p) + pDefensa(p) + pVida(S, p) + pPoder(p), pistas: () => vPistas(p), personaje: () => vPersonaje(S, p), ayuda: vAyuda }[v]();
  const sg = S.sangre === "no" ? sangre("", 0) : sangre(S.cur, p.dano / pvMax(p));
  return `<div class="ft te"${sg.estilo}><header>${sg.cab}<div class="ft-an">${selector(S)}<h1 class="ft-nom ft-oculto" data-no-traducir>${esc(p.nombre || "Sin nombre")}</h1>
    ${p.prof ? `<p class="ft-conc" data-no-traducir>${esc(p.prof)}</p>` : ""}
    <div class="te-meds">${medidor("Vida", pv(p), pvMax(p), up(pvMax(p) / 2))}${medidor("Cordura", p.cor, corIni(p), umbral(p))}</div></div></header>
  ${pestanas(TABS, v)}<div class="ft-c">${sg.papel}${cuerpo}</div></div>`;
}

// ---------- Acciones ----------
function herir(p, n) {
  const antes = pv(p), medio = up(pvMax(p) / 2); p.dano += n; const h = pv(p);
  if (h <= 0) return `Recibes ${n} de daño.`;
  if (n >= medio) return `Herida grave: ${n} de daño. Tira Suerte: si fallas, deja una secuela. ${h <= 2 ? "Caes ahora mismo." : `Aguantas en pie ${h} rondas.`}`;
  if (pvMax(p) - h >= medio && pvMax(p) - antes < medio) return `Recibes ${n} de daño. Ya perdiste la mitad: tira Suerte o te desmayas.`;
  return `Recibes ${n} de daño.`;
}
function prueba(S, p, r, t, v, extra = {}, minimo = true) {
  const f = DIF[S.dif][1](v), d = r(100), g = gradoDe(d, f, minimo);
  p.last = { t, v: f, d, g, ...extra }; irAlResultado(); return p.last;
}
function accion(a, d, S, r) {
  const p = P(S), L = p.last, i = +d.i;
  switch (a) {
    case "ver": S.ver = d.k; S.borrar = 0; p.mej = ""; break;
    case "tirar": { const v = valHab(p, d.k), x = prueba(S, p, r, nomHab(p, d.k), v, {}, NH[d.k] ? base(p, d.k) >= 5 : false);
      if (x.g >= 2 && S.dif !== "facil" && !p.marcas.includes(d.k)) { p.marcas.push(d.k); x.y = "Queda marcada para mejorar."; } break; }
    case "set": if (d.k === "grupo") S.grupo = d.v; else cambiar(S, "$" + d.k, d.v); break;
    case "esquivar": { const v = Math.max(0, val(p, "esquivar") - 30 * (p.esq || 0)), x = prueba(S, p, r, "Esquivar", v); p.esq = (p.esq || 0) + 1;
      if (x.g >= 2 && S.dif !== "facil" && !p.marcas.includes("esquivar")) p.marcas.push("esquivar"); break; }
    case "ronda": p.esq = 0; break;
    case "pistasi": (p.pistas ||= []).push({ t: "", ok: 0 }); break;
    case "pistaok": p.pistas[i].ok = p.pistas[i].ok ? 0 : 1; break;
    case "pistano": p.pistas.splice(i, 1); break;
    case "carac": prueba(S, p, r, CAR.find((c) => c[0] === d.k)[3], p.car[d.k] * 5); break;
    case "atacar": { const w = p.armas[i]; if (w.max) { if (!w.mun) return false; w.mun--; }
      const x = prueba(S, p, r, w.n, val(p, w.h), { arma: i });
      if (x.d >= (w.mal || 101)) { x.y = "El arma se traba."; x.g = Math.min(x.g, 1); }
      else if (x.g === 4) x.y = "Daño máximo y la armadura no protege."; else if (x.g === 3) x.y = w.per ? "Perfora: el arma hace el doble de daño." : "El máster suma el efecto especial del arma.";
      if (x.g >= 2 && S.dif !== "facil" && !p.marcas.includes(w.h)) p.marcas.push(w.h); break; }
    case "danar": { const w = p.armas[L?.arma]; if (!w) return false;
      const b = L.g === 4 ? { t: tirarDados(w.d, () => 1).max, caras: [] } : tirarDados(w.d, r, L.g === 3 && w.per ? 2 : 1), m = w.md ? tirarDados(modDano(p), r) : { t: 0 };
      const t = Math.max(0, b.t + m.t); p.last = { t: w.n, n: t, y: `Hace ${t} de daño.` }; break; }
    case "recargar": p.armas[i].mun = p.armas[i].max; break;
    case "cordura": { const [bien, mal] = SUSTOS[S.susto || 0][0].split("/"), x = r(100), g = gradoDe(x, p.cor, false); // la cordura no se facilita ni se dificulta
      const s = g >= 2 ? bien : mal; p.last = { t: "Cordura", v: p.cor, d: x, g, san: s, y: s === "0" ? "No pierdes nada." : `Pierdes ${s}.` }; irAlResultado(); break; }
    case "perder": { if (!L?.san) return false; const t = tirarDados(L.san, r).t; p.cor = Math.max(0, p.cor - t); p.perd += t;
      p.last = { t: "Cordura", n: t, y: `Pierdes ${t} de cordura. Te quedan ${p.cor}.${p.perd >= umbral(p) && p.cor > 0 ? " Es demasiado de golpe: locura temporal." : ""}` }; break; }
    case "cor1": p.cor = Math.min(corIni(p), p.cor + 1); break;
    case "herir": p.aviso = herir(p, S.n || 1); break;
    case "curar": p.dano = Math.max(0, p.dano - (S.n || 1)); p.aviso = ""; break;
    case "cura3": { const t = tirarDados("1D3", r).t; p.dano = Math.max(0, p.dano - t); p.aviso = ""; p.last = { t: "Curación", n: t, y: `Recuperas ${t} de vida.` }; break; }
    case "pp": p.pp = Math.max(0, Math.min(p.car.pod, p.pp + +d.d)); break;
    case "escena": p.perd = 0; p.last = null; p.aviso = ""; p.esq = 0; break;
    case "mejorar": { const v = valHab(p, d.k), x = r(100), y = r(6), t = x + up(p.car.int / 2), ok = t > Math.min(100, v);
      if (ok) { if (NH[d.k]) p.hab[d.k] = v + y; else p.extra[+d.k.slice(1)].v = v + y; }
      p.marcas = p.marcas.filter((k) => k !== d.k); p.last = { t: nomHab(p, d.k), n: t, y: ok ? `Mejora: sube ${y} y queda en ${v + y}.` : `No mejora: había que pasar ${Math.min(100, v)}.` }; p.mej = `${p.last.t}: ${p.last.y}`; break; }
    case "azar": for (const k of ["fue", "con", "pod", "des", "car"]) p.car[k] = r(6) + r(6) + r(6); for (const k of ["tam", "int", "edu"]) p.car[k] = r(6) + r(6) + 6; p.cor = corIni(p); p.nuevo = 0; break;
    case "exsi": p.extra.push({ n: "", v: 5 }); break;
    case "exno": p.extra.splice(i, 1); p.marcas = p.marcas.filter((k) => NH[k]); break;
    case "arno": p.armas.splice(i, 1); p.last = null; break;
    default: return accionLista(a, S, vacio, "Terror");
  }
}
function cambiar(S, ruta, valor) {
  const p = P(S);
  if (ruta === "$dif" || ruta === "$sangre") S[ruta.slice(1)] = valor;
  else if (ruta === "$n" || ruta === "$susto") S[ruta.slice(1)] = +valor;
  else if (ruta === "$arma") { if (valor !== "") p.armas.push(arma(+valor)); }
  else if (ruta.startsWith("car.")) { const entera = p.cor === corIni(p); escribir(S, ruta, +valor); p.nuevo = 0; p.cor = entera ? corIni(p) : Math.min(p.cor, corIni(p)); }
  else escribir(S, ruta, /^hab\.|^extra\.\d+\.v$/.test(ruta) ? +valor : valor);
}

export const TERROR = {
  id: "terror", nombre: "Terror · dado de 100", corto: "Terror", dado: "Terror",
  credito: `<h3>Terror · dado de 100</h3><p><img src="./img/powered-by-brp.png" alt="Powered by BRP" width="96" height="96"></p>
    <p lang="en"><b>ORC Notice.</b> The rules of this sheet are licensed under the ORC License located at the Library of Congress at TX 9-307-067 and available online at various locations including <a href="https://www.chaosium.com/orclicense" target="_blank" rel="noopener">www.chaosium.com/orclicense</a>. All warranties are disclaimed as set forth therein.</p>
    <p lang="en"><b>Attribution.</b> This sheet is based on the following Licensed Material: Basic Roleplaying: Universal Game Engine, copyright © 2023, 2024 Chaosium Inc., by Jason Durall and Steve Perrin. If you use our Licensed Material, please credit: Rolario, «Terror · dado de 100».</p>
    <p lang="en"><b>Reserved Material.</b> The Rolario name, logo, artwork, interface design, code and sample characters. Basic Roleplaying and Chaosium are trademarks of Chaosium Inc.; Rolario is not affiliated with or endorsed by Chaosium. <b>Expressly Designated Licensed Material.</b> None.</p>`,
  inicial: () => ({ cur: 0, ver: "jugar", dif: "normal", n: 1, susto: 0, pj: copia(EJEMPLOS) }),
  dibujar, accion, cambiar,
  ultimo(S) { const p = P(S), L = p.last; return L && { pj: p.nombre, t: L.t, x: L.d != null ? `${num(L.d)} contra ${L.v}: ${NIV[L.g]}.${L.y ? " " + L.y : ""}` : L.y, n: L.d ?? L.n }; },
  imprimir(S) {
    const p = P(S), L_ = (t, key, n, pg, col) => ({ t, k: "lines", key, n, pg, col });
    const filas = (gs) => HAB.filter((h) => gs.includes(h[3])).map(([k, n]) => ({ l: n, v: String(val(p, k)) }));
    return { fam: "Terror · dado de 100", ac: "#a30d16", hf: "Creepster,'Special Elite',monospace", bf: "'Courier Prime',monospace", title: p.nombre || "Sin nombre", sub: p.prof || "",
      meta: [["Vida", `${pv(p)} / ${pvMax(p)}`], ["Cordura", `${p.cor} / ${corIni(p)}`], ["Jugador", ""]],
      g: [
        { t: "Características", k: "rows", pg: 1, col: 1, rows: CAR.map(([k, , n, t]) => ({ l: n, sub: t ? `${t} ${p.car[k] * 5}` : "", v: String(p.car[k]) })) },
        { t: "Combate", k: "rows", pg: 1, col: 1, rows: filas(["Combate"]) },
        { t: "Investigar y tratar", k: "rows", pg: 1, col: 2, rows: filas(["Investigar", "Tratar con gente"]) },
        { t: "Armas", k: "feats", pg: 1, col: 2, items: p.armas.map((a) => ({ n: a.n, tag: `${NH[a.h]} ${val(p, a.h)}`, d: `Daño ${a.d}${a.md ? modDano(p) : ""}` })) },
        { t: "Moverse, saber y manos", k: "rows", pg: 1, col: 3, rows: [...filas(["Moverse", "Saber", "Manos"]), ...p.extra.map((x) => ({ l: x.n, v: String(x.v) }))] },
        L_("Descripción", "historia", 10, 2, 1), L_("Pistas y notas", "notas", 18, 2, 2)] };
  },
};
