// Tarjeta «Acciones en combate» de la pestaña Acciones (hoja D20 / 5.ª edición).
// Lista lo que cualquier personaje puede hacer en su turno según las reglas abiertas:
// SRD 5.2.1 (reglas 2024) o SRD 5.1 (reglas 2014), elegidas por D.edicion.
// Textos resumidos con palabras propias (CC BY 4.0, Wizards of the Coast; ver Créditos).
// Las pruebas usan los botones de tirada de la hoja (data-a="tirar"), así pasan por Dice+.

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const md = (v) => Math.floor(((+v || 10) - 10) / 2);
const sg = (n) => (n >= 0 ? "+" : "") + n;
const HAB = {
  atle: ["Atletismo", "fue"], acro: ["Acrobacias", "des"], sigi: ["Sigilo", "des"], perc: ["Percepción", "sab"], insi: ["Perspicacia", "sab"],
  medi: ["Medicina", "sab"], supe: ["Supervivencia", "sab"], arca: ["Arcanos", "int"], hist: ["Historia", "int"], inve: ["Investigación", "int"],
  natu: ["Naturaleza", "int"], reli: ["Religión", "int"], enga: ["Engaño", "car"], inti: ["Intimidación", "car"], pers: ["Persuasión", "car"], mano: ["Juego de manos", "des"],
};

// Cada acción: n (nombre), r (resumen de una línea), t (texto completo), y lo que se puede tirar.
// hab: habilidades que se pueden tirar; cd: dificultad de referencia; ir: pestaña a la que lleva.
function listas(e2014) {
  const accion = e2014 ? [
    { n: "Atacar", r: "Un ataque cuerpo a cuerpo o a distancia.", t: "Haces un ataque con un arma o sin armas. Si tienes Ataque adicional, haces más ataques con la misma acción. Agarrar y Empujar sustituyen a uno de esos ataques.", ir: "Armas", golpe: true },
    { n: "Lanzar un conjuro", r: "Un conjuro con tiempo de lanzamiento de 1 acción.", t: "Lanzas un conjuro cuyo tiempo de lanzamiento sea 1 acción. Los de acción adicional o reacción usan esa otra acción.", ir: "Conjuros", magia: true },
    { n: "Agarrar", r: "Atletismo contra Atletismo o Acrobacias del objetivo.", t: "Sustituye a un ataque. El objetivo no puede ser más de un tamaño mayor que tú y necesitas una mano libre. Si ganas la prueba enfrentada, queda agarrado (velocidad 0). Puede liberarse con su acción repitiendo la prueba.", hab: ["atle"] },
    { n: "Empujar", r: "Atletismo contra Atletismo o Acrobacias: tumbar o alejar 5 pies.", t: "Sustituye a un ataque, contra una criatura de hasta un tamaño mayor que tú. Si ganas la prueba enfrentada, la derribas o la alejas 1,5 m (5 pies).", hab: ["atle"] },
    { n: "Correr", r: "Ganas movimiento extra igual a tu velocidad.", t: "Durante este turno sumas a tu movimiento una cantidad igual a tu velocidad, después de aplicar modificadores." },
    { n: "Destrabarse", r: "Tu movimiento no provoca ataques de oportunidad este turno.", t: "Durante el resto del turno, moverte no provoca ataques de oportunidad." },
    { n: "Esquivar", r: "Ataques contra ti con desventaja; ventaja en salvaciones de DES.", t: "Hasta el inicio de tu siguiente turno, los ataques contra ti que puedas ver tienen desventaja y tus salvaciones de Destreza tienen ventaja. Se pierde si quedas incapacitado o tu velocidad baja a 0." },
    { n: "Ayudar", r: "Das ventaja a un aliado en una prueba o en su próximo ataque.", t: "Un aliado tiene ventaja en la próxima prueba que haga para la tarea en la que ayudas, o en su primer ataque contra una criatura a 1,5 m de ti, antes de tu siguiente turno." },
    { n: "Esconderse", r: "Prueba de Sigilo contra la Percepción de quien te busca.", t: "Haces una prueba de Destreza (Sigilo). Necesitas estar fuera de la vista. Mientras estés escondido, el máster compara tu prueba con la Percepción de quien te busque.", hab: ["sigi"] },
    { n: "Preparar", r: "Eliges un desencadenante y reaccionas cuando ocurre.", t: "Decides qué harás y qué lo desencadena. Cuando pasa, usas tu reacción para hacerlo (o te mueves hasta tu velocidad). Un conjuro preparado se lanza ya y necesita concentración hasta soltarlo." },
    { n: "Buscar", r: "Prueba de Percepción o Investigación para encontrar algo.", t: "Dedicas la acción a buscar. El máster puede pedirte Sabiduría (Percepción) o Inteligencia (Investigación).", hab: ["perc", "inve"] },
    { n: "Usar un objeto", r: "Interactuar con un segundo objeto o usar uno especial.", t: "Una interacción con un objeto es gratis durante tu turno; usar un segundo objeto, o uno que lo exija (como una poción), gasta tu acción." },
  ] : [
    { n: "Atacar", r: "Un ataque con arma o sin armas.", t: "Haces un ataque con un arma o un ataque sin armas. Con Ataque adicional haces varios en la misma acción. Puedes desenvainar o envainar un arma como parte de cada ataque.", ir: "Armas", golpe: true },
    { n: "Agarrar", r: "Golpe sin armas: el objetivo salva FUE o DES contra tu CD.", t: "Es una opción del ataque sin armas. El objetivo, de hasta un tamaño más que tú y a tu alcance, hace una salvación de Fuerza o Destreza (elige él). Si falla, queda agarrado. Necesitas una mano libre.", cdAgarre: true },
    { n: "Empujar", r: "Golpe sin armas: el objetivo salva FUE o DES contra tu CD.", t: "Es una opción del ataque sin armas. Si el objetivo falla la salvación de Fuerza o Destreza, lo alejas 1,5 m (5 pies) o lo derribas.", cdAgarre: true },
    { n: "Magia", r: "Lanzar un conjuro, usar un objeto mágico o un rasgo mágico.", t: "Lanzas un conjuro con tiempo de 1 acción, usas un objeto mágico o un rasgo mágico que pida la acción Magia.", ir: "Conjuros", magia: true },
    { n: "Correr", r: "Ganas movimiento extra igual a tu velocidad.", t: "Durante este turno sumas a tu movimiento una cantidad igual a tu velocidad." },
    { n: "Destrabarse", r: "Tu movimiento no provoca ataques de oportunidad este turno.", t: "Durante el resto del turno, moverte no provoca ataques de oportunidad." },
    { n: "Esquivar", r: "Ataques contra ti con desventaja; ventaja en salvaciones de DES.", t: "Hasta el inicio de tu siguiente turno, los ataques contra ti tienen desventaja si ves al atacante, y tus salvaciones de Destreza tienen ventaja. Se pierde si quedas incapacitado o tu velocidad baja a 0." },
    { n: "Ayudar", r: "Ventaja para un aliado en una prueba o en un ataque.", t: "Ayudas con una prueba de habilidad (si tienes la competencia o el máster lo permite) o distraes a un enemigo a 1,5 m de ti: el siguiente ataque de un aliado contra él tiene ventaja." },
    { n: "Esconderse", r: "Prueba de Sigilo con CD 15, fuera de la vista.", t: "Con la vista bloqueada o en cobertura total, haces una prueba de Destreza (Sigilo) con CD 15. Si la superas, quedas invisible hasta que hagas ruido, ataques o te encuentren. Tu resultado es la CD para encontrarte.", hab: ["sigi"], cd: 15 },
    { n: "Influir", r: "Convencer, engañar o intimidar a alguien.", t: "Intentas que una criatura haga algo. El máster decide si ya está dispuesta, si se niega o si hace falta una prueba de Carisma (Engaño, Intimidación, Persuasión…) o de Sabiduría (Trato con animales).", hab: ["pers", "enga", "inti"] },
    { n: "Preparar", r: "Eliges un desencadenante y reaccionas cuando ocurre.", t: "Decides qué acción harás y qué la desencadena. Cuando ocurre, la haces con tu reacción (o te mueves hasta tu velocidad). Un conjuro preparado se lanza ya y exige concentración hasta soltarlo." },
    { n: "Buscar", r: "Prueba de Sabiduría para notar algo.", t: "Prueba de Sabiduría: Percepción para lo oculto, Perspicacia para el ánimo de alguien, Medicina para una herida o enfermedad, Supervivencia para rastros.", hab: ["perc", "insi", "medi", "supe"] },
    { n: "Estudiar", r: "Prueba de Inteligencia para recordar o deducir.", t: "Prueba de Inteligencia: Arcanos, Historia, Investigación, Naturaleza o Religión, según lo que examines.", hab: ["arca", "hist", "inve", "natu", "reli"] },
    { n: "Utilizar", r: "Usar un objeto que no sea mágico.", t: "Usas un objeto que pide una acción, como una poción o una herramienta. Una interacción sencilla con un objeto ya es gratis una vez por turno." },
  ];
  const adicional = e2014 ? [
    { n: "Combate con dos armas", r: "Atacas con la otra arma ligera, sin sumar el modificador al daño.", t: "Si atacas con un arma ligera en una mano, puedes usar tu acción adicional para atacar con otra arma ligera en la otra. No sumas tu modificador al daño de ese ataque, salvo que sea negativo." },
    { n: "De rasgos o conjuros", r: "Solo si un rasgo o un conjuro lo permite.", t: "La acción adicional solo existe si algo te la da (por ejemplo, Acción astuta o un conjuro con tiempo de 1 acción adicional). Una por turno." },
  ] : [
    { n: "Ataque con arma ligera", r: "Segundo ataque con otra arma ligera, sin modificador al daño.", t: "Tras atacar con un arma con la propiedad Ligera, puedes atacar con otra arma Ligera distinta como acción adicional. No sumas tu modificador al daño, salvo que sea negativo." },
    { n: "De rasgos o conjuros", r: "Solo si un rasgo o un conjuro lo permite.", t: "La acción adicional solo existe si algo te la da. Una por turno." },
  ];
  const reaccion = [
    { n: "Ataque de oportunidad", r: "Un ataque cuerpo a cuerpo cuando un enemigo sale de tu alcance.", t: "Cuando una criatura que ves sale de tu alcance, puedes usar tu reacción para hacerle un ataque cuerpo a cuerpo. No lo provoca si se teletransporta, si la mueven o si usa Destrabarse.", ir: "Armas" },
    { n: "Acción preparada", r: "Haces lo que preparaste cuando ocurre el desencadenante.", t: "Si usaste Preparar, gastas la reacción cuando ocurre el desencadenante." },
    { n: "Conjuros de reacción", r: "Conjuros con tiempo de lanzamiento de 1 reacción.", t: "Algunos conjuros se lanzan como reacción, como Escudo. Una reacción por ronda; se recupera al empezar tu turno.", ir: "Conjuros", magia: true },
  ];
  const otras = [
    { n: "Moverse", r: "Hasta tu velocidad, repartido antes y después de la acción.", t: "Puedes dividir el movimiento. El terreno difícil cuesta el doble. Levantarse si estás derribado cuesta la mitad de tu velocidad." },
    { n: "Interactuar con un objeto", r: "Una vez por turno, gratis: abrir una puerta, sacar un arma…", t: "Durante tu movimiento o tu acción puedes hacer una interacción sencilla gratis. Una segunda necesita la acción " + (e2014 ? "Usar un objeto." : "Utilizar.") },
    { n: "Hablar", r: "Unas pocas palabras, gratis.", t: "Puedes comunicarte brevemente durante tu turno sin gastar nada." },
  ];
  return { accion, adicional, reaccion, otras };
}

export function accionesHtml(D, p, lanza) {
  if (!D || !D.ab) return "";
  const e2014 = D.edicion === "2014", L = listas(e2014), sk = D.sk || [];
  const hab = (k) => { const [n, a] = HAB[k]; return [n, md(D.ab[a]) + (sk.includes(k) ? p : 0)]; };
  const atkSin = md(D.ab.fue) + p, danoSin = Math.max(1, 1 + md(D.ab.fue)), cdAg = 8 + md(D.ab.fue) + p;
  const fila = (a) => {
    const tir = [];
    if (a.golpe) tir.push(`<button class="mr-acc-t" data-a="tirar" data-l="Golpe sin armas" data-m="${atkSin}">Sin armas <b>${sg(atkSin)}</b></button><span class="mr-acc-dato">daño ${danoSin}</span>`);
    if (a.cdAgarre) tir.push(`<span class="mr-acc-dato">CD ${cdAg}</span>`);
    for (const k of a.hab || []) { const [n, v] = hab(k); tir.push(`<button class="mr-acc-t" data-a="tirar" data-l="${esc(a.n)}: ${esc(n)}" data-m="${v}">${esc(n)} <b>${sg(v)}</b></button>`); }
    if (a.cd) tir.push(`<span class="mr-acc-dato">CD ${a.cd}</span>`);
    if (a.ir && !(a.magia && !lanza)) tir.push(`<button class="mr-acc-ir" data-mr-tab="${esc(a.ir)}">Ir a ${esc(a.ir)}</button>`);
    return `<li><details><summary><b>${esc(a.n)}</b><span>${esc(a.r)}</span></summary><p>${esc(a.t)}</p></details>${tir.length ? `<div class="mr-acc-tir">${tir.join("")}</div>` : ""}</li>`;
  };
  const bloque = (t, l, nota) => `<h4>${t}${nota ? ` <small>${nota}</small>` : ""}</h4><ul class="mr-acc-l">${l.map(fila).join("")}</ul>`;
  return `<div class="card mr-acciones"><h3>Acciones en combate</h3>
    <p class="hint">Lo que cualquier personaje puede hacer en su turno (${e2014 ? "reglas 2014, SRD 5.1" : "reglas 2024, SRD 5.2.1"}). Toca un nombre para leer la regla.</p>
    ${bloque("Acción", L.accion, "una por turno")}${bloque("Acción adicional", L.adicional, "como mucho una")}${bloque("Reacción", L.reaccion, "una por ronda")}${bloque("Sin gastar acción", L.otras)}</div>`;
}

window.__accionesHtml = accionesHtml;
export function iniciarAcciones() { window.__accionesHtml = accionesHtml; }
