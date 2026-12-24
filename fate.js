// Hoja de Fate (reglas de Fate Condensed, CC BY 3.0). Textos propios en español, resumidos.
// Colocación, regla por regla:
// - Los aspectos se invocan DESPUÉS de tirar: van pegados al resultado, siempre a la vista, y se tocan ahí.
// - Un punto de destino se gasta en un aspecto o se gana con él: los puntos van arriba y «Me complicó» va en la complicación.
// - Primero dices qué haces y después eliges habilidad: la acción se elige antes, con un toque.
// - Las habilidades forman una pirámide (1 de +4, 2 de +3, 3 de +2, 4 de +1): se dibujan así.
// - Las proezas van junto a las habilidades, y la que sirve para una tirada aparece en su resultado.
// - El estrés solo importa en un conflicto y se borra al terminar la escena: tiene su pestaña.
// - Una consecuencia aguanta daño y además es un aspecto: se escribe en Conflicto y sale también entre los aspectos.
// Los dados Fate se tiran con 4d6: 1–2 es −, 3–4 es 0 y 5–6 es +, la equivalencia habitual.
import { esc, sg, copia, btn, op, campo, seg, pestanas, selector, borrarHtml, accionLista, escribir, irAlResultado, activo as P } from "./hoja-base.js?v=0.48.1";

const ESCALA = { 8: "Legendario", 7: "Épico", 6: "Fantástico", 5: "Soberbio", 4: "Excelente", 3: "Bueno", 2: "Aceptable", 1: "Normal", 0: "Mediocre", "-1": "Malo", "-2": "Terrible", "-3": "Catastrófico", "-4": "Espantoso" };
const grado = (n) => ESCALA[Math.max(-4, Math.min(8, n))];
const HAB = [
  ["academia", "Academia", "Lo que se aprende estudiando: historia, ciencia, medicina."],
  ["atletismo", "Atletismo", "Correr, saltar, trepar y esquivar cualquier ataque físico."],
  ["robo", "Robo", "Cerraduras, alarmas, bolsillos ajenos."],
  ["contactos", "Contactos", "Conocer a la persona indicada."],
  ["oficios", "Oficios", "Construir, arreglar y romper aparatos."],
  ["engano", "Engaño", "Mentir y que te crean."],
  ["conducir", "Conducir", "Manejar cualquier vehículo en apuros."],
  ["empatia", "Empatía", "Leer el ánimo y las intenciones de alguien."],
  ["pelea", "Pelea", "Combate cuerpo a cuerpo: atacar y defenderse."],
  ["investigar", "Investigar", "Buscar con calma y unir pistas."],
  ["ocultismo", "Saber oculto", "Lo raro: magia, leyendas, lo sobrenatural."],
  ["alerta", "Alerta", "Darte cuenta de algo en el momento."],
  ["fisico", "Físico", "Fuerza y aguante. Da más casillas de estrés físico."],
  ["provocar", "Provocar", "Asustar o hacer enojar. Es el ataque mental."],
  ["trato", "Trato", "Caer bien y ganar confianza de verdad."],
  ["recursos", "Recursos", "Dinero y cosas que puedes conseguir."],
  ["punteria", "Puntería", "Atacar a distancia: armas de fuego, arcos, cuchillos."],
  ["sigilo", "Sigilo", "Que no te vean ni te oigan."],
  ["voluntad", "Voluntad", "Resistir ataques mentales. Da más casillas de estrés mental."],
];
const NH = Object.fromEntries(HAB.map(([k, n]) => [k, n]));
const ASP = [
  ["Concepto principal", "Quién eres en una frase", "Cazadora de tormentas retirada"],
  ["Complicación", "Lo que te mete en líos", "Le debo dinero a gente peligrosa"],
  ["Relación", "Tu lazo con otro personaje", "Bruno me salvó y no me deja olvidarlo"],
  ["Aspecto libre", "Lo que quieras", ""],
  ["Aspecto libre", "Lo que quieras", ""],
];
const ACC = {
  superar: ["Superar", "Pasar un obstáculo.", ["No lo logras, o lo logras a un costo grave.", "Lo logras con un costo menor.", "Lo logras.", "Lo logras y ganas un impulso."]],
  ventaja: ["Crear ventaja", "Poner un aspecto nuevo en la escena.", ["No creas el aspecto, o lo creas y la invocación gratis es del rival.", "No creas el aspecto, pero ganas un impulso.", "Creas el aspecto con 1 invocación gratis.", "Creas el aspecto con 2 invocaciones gratis."]],
  atacar: ["Atacar", "Hacer daño a alguien.", ["No le das.", "No le haces daño, pero ganas un impulso.", "", ""]],
  defender: ["Defender", "Evitar un ataque o una ventaja rival.", ["", "Empate: vale el resultado de empate de quien te ataca.", "Lo evitas.", "Lo evitas y ganas un impulso."]],
};
const RES = ["Fallo", "Empate", "Éxito", "Éxito con estilo"];
const CON = [["leve", "Leve", 2, "Se va al final de una escena, ya tratada."], ["moderada", "Moderada", 4, "Dura una sesión más, ya tratada."], ["grave", "Grave", 6, "Dura hasta un hito importante."], ["leve2", "Leve adicional", 2, "Por Físico o Voluntad en +5."]];
const casillas = (n) => (n >= 3 ? 6 : n >= 1 ? 4 : 3);

// ---------- Personajes ----------
const vacio = () => ({ nombre: "", desc: "", asp: ["", "", "", "", ""], hab: {}, pro: [], base: 3, pd: 3, est: { f: 0, m: 0 }, con: {}, sit: [], notas: "" });
const EJEMPLOS = [
  { nombre: "Lía Ventura", desc: "Cartógrafa de lugares que no salen en los mapas.", asp: ["Cartógrafa de ruinas imposibles", "No sé dejar una puerta cerrada", "Bruno me sacó de un derrumbe", "Memoria de papel y tinta", "Mochila para cualquier apuro"],
    hab: { investigar: 4, ocultismo: 3, atletismo: 3, alerta: 2, academia: 2, robo: 2, voluntad: 1, sigilo: 1, trato: 1, oficios: 1 },
    pro: [{ n: "Ojo de cartógrafa", d: "+2 a Investigar para crear ventaja en ruinas y túneles.", h: "investigar" }, { n: "Pies ligeros", d: "+2 a Atletismo para superar trampas de suelo.", h: "atletismo" }, { n: "Ya leí sobre esto", d: "Una vez por sesión, afirmas un dato cierto sobre un lugar antiguo.", h: "" }] },
  { nombre: "Bruno Salcedo", desc: "Exboxeador que ahora cuida puertas y amigos.", asp: ["Exboxeador de buen corazón", "Nunca dejo pasar un insulto", "Lía me mete en cada pozo", "Todo el barrio me conoce", "Rodilla mala, puños buenos"],
    hab: { pelea: 4, fisico: 3, voluntad: 3, provocar: 2, contactos: 2, atletismo: 2, alerta: 1, conducir: 1, empatia: 1, trato: 1 },
    pro: [{ n: "Gancho de derecha", d: "+2 a Pelea para atacar a quien ya te golpeó en esta escena.", h: "pelea" }, { n: "Muro", d: "+2 a Físico para superar cuando sostienes o frenas algo.", h: "fisico" }, { n: "Conozco a alguien", d: "Una vez por sesión, un vecino aparece y te hace un favor pequeño.", h: "" }] },
  { nombre: "Nadia Quiroga", desc: "Periodista que pregunta lo que nadie quiere contestar.", asp: ["Periodista que no suelta una historia", "Mi editor quiere echarme", "Bruno es mi mejor fuente", "Cara de no haber roto un plato", "Grabadora siempre encendida"],
    hab: { engano: 4, trato: 3, investigar: 3, contactos: 2, empatia: 2, alerta: 2, sigilo: 1, conducir: 1, voluntad: 1, recursos: 1 },
    pro: [{ n: "Una pregunta más", d: "+2 a Engaño para crear ventaja cuando entrevistas a alguien.", h: "engano" }, { n: "Oído entrenado", d: "+2 a Empatía para defenderte de una mentira.", h: "empatia" }, { n: "Carné de prensa", d: "Entras una vez por sesión a un lugar cerrado al público.", h: "" }] },
].map((x) => ({ ...vacio(), ...x }));
const niv = (p, k) => p.hab[k] || 0;
// Tres proezas gratis; cada una de más baja en 1 la recuperación, que nunca queda por debajo de 1.
const recup = (p) => Math.max(1, p.base - Math.max(0, p.pro.length - 3));

// ---------- Tirada ----------
const suma = (d) => d.reduce((a, b) => a + b, 0);
const fate = (n) => (n <= 2 ? -1 : n <= 4 ? 0 : 1);
const esfuerzo = (L) => suma(L.d) + L.m + L.b;
function salida(L) {
  if (L.dif == null) return null;
  const s = esfuerzo(L) - L.dif, i = s < 0 ? 0 : s === 0 ? 1 : s < 3 ? 2 : 3;
  let t = ACC[L.ac][2][i];
  if (L.ac === "atacar" && i > 1) t = `Golpe de ${s}.` + (i === 3 ? " Puedes bajarlo en 1 para ganar un impulso." : "");
  if (L.ac === "defender" && i === 0) t = `Si era un ataque, recibes un golpe de ${-s}.`;
  return { i, s, t };
}
const signo = (n) => (n > 0 ? "+" : n < 0 ? "−" : "0");
const textoTirada = (L) => {
  const o = salida(L);
  return `[${L.d.map(signo).join(" ")}] ${sg(L.m)}${L.b ? ` ${sg(L.b)}` : ""} = ${sg(esfuerzo(L))} ${grado(esfuerzo(L))}${o ? ` contra ${sg(L.dif)}: ${RES[o.i]}. ${o.t}` : ""}`;
};

// Qué marcar para aguantar un golpe usando la menor consecuencia posible.
function aguantar(p, n, tipo) {
  const max = casillas(niv(p, tipo === "f" ? "fisico" : "voluntad")), libres = Math.max(0, max - (p.est[tipo] || 0));
  const con = CON.filter(([k]) => !(p.con[k] || "").trim() && (k !== "leve2" || niv(p, tipo === "f" ? "fisico" : "voluntad") >= 5));
  let mejor = null;
  for (let m = 0; m < 1 << con.length; m++) {
    const c = con.filter((_, i) => m & (1 << i)), abs = c.reduce((a, x) => a + x[2], 0), est = Math.max(0, n - abs), peor = Math.max(0, ...c.map((x) => x[2]));
    if (est > libres) continue;
    if (!mejor || abs < mejor.abs || (abs === mejor.abs && peor < mejor.peor)) mejor = { c, abs, est, peor }; // a igualdad, evita la grave
  }
  if (!mejor) return { txt: `Golpe de ${n}: no te alcanza. Quedas fuera de combate y quien te golpeó decide qué pasa.`, est: 0, con: [], tipo };
  const partes = [];
  if (mejor.est) partes.push(`marca ${mejor.est} de estrés ${tipo === "f" ? "físico" : "mental"}`);
  for (const x of mejor.c) partes.push(`anota una consecuencia ${x[1].toLowerCase()}`);
  return { txt: `Golpe de ${n}: ${partes.join(", ").replace(/, ([^,]*)$/, " y $1")}.`, est: mejor.est, con: mejor.c.map((x) => x[0]), tipo };
}

// ---------- Dibujo ----------
const dado = (n) => `<i class="fd ${n > 0 ? "mas" : n < 0 ? "men" : ""}" aria-label="${n > 0 ? "más" : n < 0 ? "menos" : "cero"}">${n > 0 ? "+" : n < 0 ? "−" : ""}</i>`;

// Invocar: solo con una tirada a la vista. Las gratis van primero y se pueden acumular; pagando, una vez por aspecto.
function invocarHtml(p, k, libres = 0) {
  const L = p.last; if (!L) return "";
  const ya = L.inv.includes(k), d = `data-k="${k}"${libres > 0 || (p.pd > 0 && !ya) ? "" : " disabled"}`;
  return `<div class="ft-usar">${btn("inv", "+2", d)}${btn("rep", "Repetir", d)}</div>`;
}
const carta = (k, et, t, p, cls = "", extra = "") => `<li class="ft-carta ${cls}"><small>${et}</small><p data-no-traducir>${esc(t)}</p>${extra}${invocarHtml(p, k)}</li>`;
function pAspectos(p) {
  const L = p.last, con = CON.filter(([k]) => (p.con[k] || "").trim());
  const propios = p.asp.map((t, i) => (t.trim() ? carta("a" + i, ASP[i][0], t, p, i === 0 ? "ft-principal" : i === 1 ? "ft-lio" : "", i === 1 ? btn("pd", "Me complicó: +1", 'data-d="1"', "ft-enlace") : "") : "")).join("");
  return `<section class="ft-mesa"><h2>Aspectos</h2><p class="ft-pista">${L ? `Toca +2 o Repetir en el que venga al caso. Cuesta 1 punto y te ${p.pd === 1 ? "queda" : "quedan"} ${p.pd}.` : "Tira primero. Después, aquí mismo, gastas puntos para mejorar la tirada."}</p>
    ${propios ? "" : `<p class="ft-pista">Todavía no escribiste ninguno. Ve a «Personaje».</p>`}
    <ul class="ft-cartas">${propios}${con.map(([k, n]) => carta("c" + k, "Consecuencia " + n.toLowerCase(), p.con[k], p, "ft-herida")).join("")}
    ${p.sit.map((x, i) => `<li class="ft-carta ft-escena"><small>De la escena</small>${campo(`sit.${i}.n`, x.n, "Aspecto de la escena", "Todo a oscuras")}${btn("sitno", "✕", `data-i="${i}" aria-label="Borrar aspecto"`, "ft-x")}
      <div class="ft-libres"><span>Gratis</span>${btn("sit", "−", `data-i="${i}" data-d="-1" aria-label="Quitar invocación gratis"`)}<b>${x.g}</b>${btn("sit", "+", `data-i="${i}" data-d="1" aria-label="Sumar invocación gratis"`)}</div>${x.n.trim() || x.g ? invocarHtml(p, "s" + i, x.g) : ""}</li>`).join("")}
    <li class="ft-nueva">${btn("sitsi", "+ Aspecto de la escena")}</li></ul></section>`;
}
function pTirada(S, p) {
  const L = p.last;
  const conf = `<h2 class="ft-oculto">Tirada</h2>${seg("ac", Object.entries(ACC).map(([k, v]) => [k, v[0]]), S.ac, "Qué haces")}
    <label class="ft-lin ft-dif"><span>${S.ac === "atacar" || S.ac === "defender" ? "Tirada del rival" : "Dificultad"}</span><select data-sxf="$dif">${op([["", "Sin decir"], ...Array.from({ length: 13 }, (_, i) => [i - 4, `${sg(i - 4)} ${grado(i - 4)}`])], S.dif ?? "")}</select></label>`;
  if (!L) return `<section class="ft-tir">${conf}<p class="ft-pista">${ACC[S.ac][1]} Toca una habilidad para tirar los 4 dados.</p></section>`;
  const o = salida(L), golpe = o && L.ac === "defender" && o.i === 0 ? -o.s : 0;
  const pros = p.pro.map((x, i) => ({ ...x, i })).filter((x) => x.h && x.h === L.h);
  return `<section class="ft-tir" aria-live="polite">${conf}
    <div class="ft-res r${o ? o.i : "n"}"><div class="ft-dados">${L.d.map(dado).join("")}</div>
      <div><b class="ft-tot">${sg(esfuerzo(L))}</b> <strong>${grado(esfuerzo(L))}</strong><p><span>${NH[L.h]}</span> ${sg(L.m)}${L.b ? ` · extras ${sg(L.b)}` : ""}</p></div>
      ${o ? `<p class="ft-sal"><b>${RES[o.i]}.</b> ${o.t}</p>` : `<p class="ft-sal">Elige la dificultad para ver el resultado.</p>`}</div>
    ${golpe ? `<div class="ft-golpe"><span>Aguantar el golpe</span>${btn("aguantar", "Físico", `data-t="f" data-n="${golpe}"`)}${btn("aguantar", "Mental", `data-t="m" data-n="${golpe}"`)}</div>` : ""}
    ${pros.map((x) => btn("pro", `${L.pro?.includes(x.i) ? "Quitar" : "Usar"} proeza +2: <span data-no-traducir>${esc(x.n)}</span>`, `data-i="${x.i}" aria-pressed="${!!L.pro?.includes(x.i)}"`, "ft-ancho")).join("")}</section>`;
}
function pHab(p) {
  const de = (v) => HAB.filter(([k]) => niv(p, k) === v), b = ([k, n, d]) => btn("tirar", n, `data-k="${k}" title="${d}"`);
  const pisos = [5, 4, 3, 2, 1].map((v) => [v, de(v)]).filter(([, l]) => l.length);
  const sin = HAB.filter(([k]) => niv(p, k) <= 0);
  return `<section><h2>Habilidades</h2>${pisos.length ? `<div class="ft-pir">${pisos.map(([v, l]) => `<div class="ft-piso"><span><b>${sg(v)}</b><small>${grado(v)}</small></span><div>${l.map(b).join("")}</div></div>`).join("")}</div>` : `<p class="ft-pista">Todavía no repartiste habilidades. Ve a «Personaje».</p>`}
    <details><summary>Las demás, todas en +0</summary><div class="ft-resto">${sin.map(b).join("")}</div></details></section>`;
}
function pProezas(p) {
  if (!p.pro.length) return "";
  return `<section><h2>Proezas</h2><ul class="ft-proezas">${p.pro.map((x, i) => `<li><div><b data-no-traducir>${esc(x.n || "Sin nombre")}</b><p data-no-traducir>${esc(x.d)}</p></div>${x.h ? `<small>Sale al tirar <span>${NH[x.h]}</span></small>` : btn("usada", x.u ? "Usada" : "Usar", `data-i="${i}" aria-pressed="${!!x.u}"`)}</li>`).join("")}</ul></section>`;
}
function pConflicto(p) {
  const pista = (t, k, nom) => { const n = casillas(niv(p, k)), v = p.est[t] || 0; return `<div class="ft-pista-e"><span>${nom}<small>por ${NH[k]}</small></span><div>${Array.from({ length: n }, (_, i) => btn("est", "", `data-t="${t}" data-v="${i + 1}" aria-pressed="${i < v}" aria-label="${nom} ${i + 1}"`, i < v ? "on" : "")).join("")}</div></div>`; };
  const extra = niv(p, "fisico") >= 5 || niv(p, "voluntad") >= 5, sug = p.sug;
  return `<section><h2>En tu turno</h2><dl class="ft-turno"><dt>Una acción</dt><dd>Superar, crear ventaja o atacar.</dd><dt>Y además</dt><dd>Moverte a una zona vecina, si nada te frena.</dd><dt>Cuando te atacan</dt><dd>Te defiendes siempre, aunque no sea tu turno.</dd></dl></section>
  <section><h2>Recibí un golpe</h2><div class="ft-golpe"><label><span>De cuánto</span><select data-sxf="$golpe">${op(Array.from({ length: 12 }, (_, i) => [i + 1, i + 1]), p.golpe || 1)}</select></label>${btn("golpe", "Físico", 'data-t="f"')}${btn("golpe", "Mental", 'data-t="m"')}</div>
    ${p.consejo ? `<p class="ft-consejo" role="status">${esc(p.consejo)}</p>${sug?.est ? btn("marcar", "Marcar el estrés", "", "ft-ancho ft-pri") : ""}` : ""}
    <h3>Estrés</h3>${pista("f", "fisico", "Físico")}${pista("m", "voluntad", "Mental")}
    <h3>Consecuencias</h3><div class="ft-cons">${CON.filter(([k]) => k !== "leve2" || extra || p.con.leve2).map(([k, n, v, d]) => `<label class="${sug?.con.includes(k) && !(p.con[k] || "").trim() ? "ft-falta" : ""}"><b aria-label="aguanta ${v}">${v}</b><span>${n}</span>${campo("con." + k, p.con[k], n, d)}</label>`).join("")}</div></section>
  <section><h2>Para terminar</h2><p class="ft-pista">Puedes rendirte antes de que el rival tire. Pierdes, pero tú cuentas cómo sales. Ganas 1 punto de destino, y 1 más por cada consecuencia de este conflicto.</p>
    ${btn("escena", "Terminó la escena: borrar el estrés", "", "ft-ancho")}</section>`;
}
function piramide(p) {
  const n = [0, 0, 0, 0, 0, 0]; for (const [k] of HAB) n[Math.max(0, Math.min(5, niv(p, k)))]++;
  const f = [[4, 1], [3, 2], [2, 3], [1, 4]].map(([v, q]) => [v, q, n[v]]);
  if (n[5] || f.some(([, q, t]) => t > q)) return "Tienes más que al empezar. Está bien si ya subiste habilidades jugando.";
  const falta = f.filter(([, q, t]) => t < q).map(([v, q, t]) => `${q - t} en ${sg(v)}`);
  return falta.length ? `Te falta poner: ${falta.join(", ")}.` : "Habilidades completas.";
}
function vPersonaje(S, p) {
  return `<section><h2>Nombre</h2><input class="ft-nom" data-sxf="nombre" value="${esc(p.nombre)}" maxlength="60" aria-label="Nombre del personaje" placeholder="Nombre"></section>
  <section><h2>Aspectos</h2>${ASP.map(([n, d, ej], i) => `<label class="ft-asp"><span>${n} <small>${d}</small></span>${campo("asp." + i, p.asp[i], n, ej)}</label>`).join("")}</section>
  <section><h2>Habilidades</h2><p class="ft-pista">Al empezar: 1 en +4, 2 en +3, 3 en +2 y 4 en +1.</p><p class="ft-consejo">${piramide(p)}</p>
    <div class="ft-rep">${HAB.map(([k, n, d]) => `<label title="${d}"><span>${n}</span><select data-sxf="hab.${k}">${op([0, 1, 2, 3, 4, 5].map((v) => [v, sg(v)]), niv(p, k))}</select></label>`).join("")}</div></section>
  <section><h2>Proezas</h2><p class="ft-pista">Lo que solo tú haces. Tres son gratis; cada una de más baja en 1 tu recuperación.</p>
    ${p.pro.map((x, i) => `<div class="ft-pro">${campo(`pro.${i}.n`, x.n, "Nombre de la proeza", "Nombre")}<textarea data-sxf="pro.${i}.d" rows="2" maxlength="300" aria-label="Qué hace" placeholder="Porque soy…, tengo +2 a… cuando…">${esc(x.d)}</textarea><label><span>Da +2 a</span><select data-sxf="pro.${i}.h">${op([["", "Otra cosa"], ...HAB.map(([k, n]) => [k, n])], x.h)}</select></label>${btn("prono", "Quitar", `data-i="${i}"`)}</div>`).join("")}
    ${recup(p) > 1 || p.pro.length < 3 ? btn("prosi", "Agregar proeza", "", "ft-ancho") : `<p class="ft-pista">No puedes sumar más: tu recuperación no baja de 1.</p>`}
    <label class="ft-lin"><span>Recuperación base <small>3 al empezar</small></span><select data-sxf="base">${op([1, 2, 3, 4, 5, 6].map((v) => [v, v]), p.base)}</select></label></section>
  <section class="ft-pie"><button type="button" data-mr-imprimir="fate">Hoja imprimible (PDF)</button>${borrarHtml(S)}</section>`;
}
const vNotas = (p) => `<section><h2>Descripción</h2><textarea data-sxf="desc" rows="3" maxlength="400" aria-label="Descripción" placeholder="Cómo se ve, de dónde viene">${esc(p.desc)}</textarea></section>
  <section><h2>Notas</h2><textarea data-sxf="notas" rows="14" maxlength="4000" aria-label="Notas" placeholder="Notas de la partida">${esc(p.notas)}</textarea></section>`;
const vAyuda = () => `<section class="ft-ayuda"><h2>Fate en cinco pasos</h2><ol>
  <li><b>Di qué haces.</b> Después eliges la habilidad que mejor encaja.</li>
  <li><b>Tira 4 dados.</b> Cada uno suma 1, resta 1 o no cambia nada. Súmalos a tu habilidad.</li>
  <li><b>Compara.</b> Menos que la dificultad es fallo; igual es empate; más es éxito; 3 o más por encima es éxito con estilo.</li>
  <li><b>¿No alcanzó?</b> Gasta un punto de destino e invoca un aspecto que venga al caso: +2 o repites los dados.</li>
  <li><b>Gana puntos.</b> Cuando un aspecto tuyo te complica la vida y lo aceptas, el máster te da 1 punto de destino.</li></ol>
  <h2>Palabras del juego</h2><dl>
  <dt>Aspecto</dt><dd>Una frase que es verdad sobre ti o sobre la escena.</dd>
  <dt>Invocar</dt><dd>Usar un aspecto a tu favor. Cada aspecto se paga una sola vez por tirada.</dd>
  <dt>Impulso</dt><dd>Un aspecto que se usa gratis una vez y desaparece.</dd>
  <dt>Proeza</dt><dd>Un truco propio de tu personaje, casi siempre +2 en un caso concreto.</dd>
  <dt>Consecuencia</dt><dd>Una herida o un trauma. También es un aspecto y pueden usarlo en tu contra.</dd></dl>
  <h2>Para qué sirve cada habilidad</h2><dl class="ft-dos">${HAB.map(([, n, d]) => `<div><dt>${n}</dt><dd>${d}</dd></div>`).join("")}</dl></section>`;

const TABS = [["jugar", "Jugar"], ["conflicto", "Conflicto"], ["notas", "Notas"], ["personaje", "Personaje"], ["ayuda", "Ayuda"]];
function dibujar(S) {
  const p = P(S), v = TABS.some(([k]) => k === S.ver) ? S.ver : "jugar";
  const cuerpo = { jugar: () => pTirada(S, p) + pAspectos(p) + pHab(p) + pProezas(p), conflicto: () => pConflicto(p), notas: () => vNotas(p), personaje: () => vPersonaje(S, p), ayuda: vAyuda }[v]();
  return `<div class="ft fa"><header><div class="ft-an">
    ${selector(S)}<h1 class="ft-nom ft-oculto" data-no-traducir>${esc(p.nombre || "Sin nombre")}</h1>
    <div class="ft-pd"><div><b>${p.pd}</b><span>puntos de destino</span><i class="ft-fichas" aria-hidden="true">${"<u></u>".repeat(Math.min(6, p.pd))}</i></div>${btn("pd", "−1", `data-d="-1"${p.pd ? "" : " disabled"} aria-label="Gastar un punto de destino"`)}${btn("pd", "+1", 'data-d="1" aria-label="Ganar un punto de destino"')}${btn("sesion", "Nueva sesión", `title="Empiezas con al menos ${recup(p)}"`)}</div>
  </div></header>${pestanas(TABS, v)}<div class="ft-c">${cuerpo}</div></div>`;
}

// ---------- Acciones ----------
function invocar(p, k) {
  const L = p.last; if (!L) return false;
  const s = k[0] === "s" ? p.sit[+k.slice(1)] : null;
  if (s && s.g > 0) { s.g--; return true; } // las gratis se pueden acumular en la misma tirada
  if (p.pd < 1 || L.inv.includes(k)) return false;
  p.pd--; L.inv.push(k); return true;
}
function accion(a, d, S, r) {
  const p = P(S), L = p.last, tirar4 = () => [r(6), r(6), r(6), r(6)].map(fate);
  p.aviso = 0;
  switch (a) {
    case "ver": S.ver = d.k; S.borrar = 0; break;
    case "set": cambiar(S, "$" + d.k, d.v); break;
    case "tirar": p.last = { h: d.k, m: niv(p, d.k), d: tirar4(), b: 0, ac: S.ac, dif: S.dif ?? null, inv: [], pro: [] }; irAlResultado(); break;
    case "inv": if (!invocar(p, d.k)) return false; L.b += 2; p.aviso = 1; break;
    case "rep": if (!invocar(p, d.k)) return false; L.d = tirar4(); break;
    case "pro": { const i = +d.i, ya = L.pro.includes(i); L.pro = ya ? L.pro.filter((x) => x !== i) : [...L.pro, i]; L.b += ya ? -2 : 2; p.aviso = ya ? 0 : 1; break; }
    case "pd": p.pd = Math.max(0, p.pd + +d.d); break;
    case "sesion": p.pd = Math.max(p.pd, recup(p)); p.last = null; for (const x of p.pro) x.u = 0; break;
    case "usada": { const x = p.pro[+d.i]; x.u = x.u ? 0 : 1; break; }
    case "est": { const v = +d.v; p.est[d.t] = p.est[d.t] === v ? v - 1 : v; break; }
    case "golpe": p.sug = aguantar(p, p.golpe || 1, d.t); p.consejo = p.sug.txt; break;
    case "aguantar": p.golpe = Math.min(12, +d.n); p.sug = aguantar(p, +d.n, d.t); p.consejo = p.sug.txt; S.ver = "conflicto"; requestAnimationFrame(() => scrollTo(0, 0)); break;
    case "marcar": p.est[p.sug.tipo] = (p.est[p.sug.tipo] || 0) + p.sug.est; p.sug.est = 0; break;
    case "escena": p.est = { f: 0, m: 0 }; p.consejo = ""; p.sug = null; break;
    case "sitsi": p.sit.push({ n: "", g: 1 }); break;
    case "sitno": p.sit.splice(+d.i, 1); if (L) L.inv = L.inv.filter((k) => k[0] !== "s"); break;
    case "sit": { const x = p.sit[+d.i]; x.g = Math.max(0, x.g + +d.d); break; }
    case "prosi": p.pro.push({ n: "", d: "", h: "" }); break;
    case "prono": p.pro.splice(+d.i, 1); if (L) { L.b -= 2 * L.pro.length; L.pro = []; } break;
    default: return accionLista(a, S, vacio, "Fate");
  }
}
function cambiar(S, ruta, valor) {
  const p = P(S);
  if (ruta === "$golpe") { p.golpe = +valor; return; }
  if (ruta === "$ac" || ruta === "$dif") {
    if (ruta === "$ac") S.ac = valor; else S.dif = valor === "" ? null : +valor;
    if (p.last) { p.last.ac = S.ac; p.last.dif = S.dif; } // cambia también el resultado que está a la vista
    return;
  }
  escribir(S, ruta, ruta.startsWith("hab.") || ruta === "base" ? +valor : valor);
}

export const FATE = {
  id: "fate", nombre: "Fate", corto: "Fate", dado: "Fate",
  credito: `<h3>Fate</h3><p lang="en">This work is based on Fate Condensed (found at <a href="http://www.faterpg.com/" target="_blank" rel="noopener">http://www.faterpg.com/</a>), a product of Evil Hat Productions, LLC, developed, authored, and edited by PK Sullivan, Ed Turner, Leonard Balsera, Fred Hicks, Richard Bellingham, Robert Hanz, Ryan Macklin, and Sophie Lagacé, and licensed for our use under the <a href="http://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">Creative Commons Attribution 3.0 Unported license</a>.</p><p>Cambios: reglas resumidas y traducidas con texto propio; los personajes de ejemplo son originales. Rolario no está afiliado ni respaldado por Evil Hat Productions.</p>`,
  inicial: () => ({ cur: 0, ver: "jugar", ac: "superar", dif: 2, pj: copia(EJEMPLOS) }),
  dibujar, accion, cambiar,
  ultimo(S) { const p = P(S), L = p.last; return L && { pj: p.nombre, t: `${NH[L.h]} (${ACC[L.ac][0]})`, x: textoTirada(L), n: esfuerzo(L), publicar: !!p.aviso }; },
  imprimir(S) {
    const p = P(S), L_ = (t, key, n, pg, col) => ({ t, k: "lines", key, n, pg, col });
    const porNivel = [5, 4, 3, 2, 1].flatMap((v) => HAB.filter(([k]) => niv(p, k) === v).map(([, n]) => ({ l: n, sub: grado(v), v: sg(v) })));
    return { fam: "Fate · 4 dados Fate", ac: "#24509c", hf: "Righteous,sans-serif", bf: "'Nunito Sans',sans-serif", title: p.nombre || "Sin nombre", sub: p.asp[0] || "",
      meta: [["Recuperación", String(recup(p))], ["Puntos de destino", ""], ["Jugador", ""]],
      g: [
        { t: "Aspectos", k: "feats", pg: 1, col: 1, items: ASP.map(([n], i) => ({ n, d: p.asp[i] || "____________________" })) },
        L_("Descripción", "historia", 8, 1, 1),
        { t: "Habilidades", k: "rows", pg: 1, col: 2, rows: porNivel, foot: "Las demás están en +0." },
        { t: "Estrés", k: "track", pg: 1, col: 2, rows: [["Físico", "f", "fisico"], ["Mental", "m", "voluntad"]].map(([l, t, k]) => ({ l, n: casillas(niv(p, k)), f: p.est[t] || 0, shape: "box" })) },
        { t: "Proezas", k: "feats", pg: 1, col: 3, items: p.pro.map((x) => ({ n: x.n, d: x.d })) },
        { t: "Consecuencias", k: "feats", pg: 1, col: 3, items: CON.slice(0, 3).map(([k, n, v]) => ({ n: `${n} (aguanta ${v})`, d: p.con[k] || "____________________" })) },
        L_("Aspectos de la escena", "escena", 10, 2, 1), L_("Notas", "notas", 18, 2, 2)] };
  },
};
