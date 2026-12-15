// Creador de personaje paso a paso y subida de nivel para la hoja D20 Heroico.
// Flujo inspirado en Nivel20 (detalles → trasfondo → características → habilidades → revisión;
// subir de nivel → rasgos → puntos de golpe → confirmar). Textos propios; especies y trasfondos
// basados en las reglas abiertas (SRD 5.2, CC BY 4.0), resumidos con palabras nuestras.

const $ = (q, el = document) => el.querySelector(q);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Math.random().toString(36).slice(2, 9);
const md = (s) => Math.floor((s - 10) / 2);
const sg = (n) => (n < 0 ? "−" : "+") + Math.abs(n);

const AB = [["fue", "Fuerza"], ["des", "Destreza"], ["con", "Constitución"], ["int", "Inteligencia"], ["sab", "Sabiduría"], ["car", "Carisma"]];
const ABN = Object.fromEntries(AB);
const SK = { acro: ["Acrobacias", "des"], atle: ["Atletismo", "fue"], arca: ["Arcanos", "int"], enga: ["Engaño", "car"], hist: ["Historia", "int"], insi: ["Perspicacia", "sab"], inti: ["Intimidación", "car"], inve: ["Investigación", "int"], medi: ["Medicina", "sab"], natu: ["Naturaleza", "int"], perc: ["Percepción", "sab"], pers: ["Persuasión", "car"], reli: ["Religión", "int"], mano: ["Juego de manos", "des"], sigi: ["Sigilo", "des"], supe: ["Supervivencia", "sab"] };

const ESPECIES = [
  { n: "Humano", d: "Versátiles y ambiciosos, se adaptan a cualquier tierra y oficio.", r: [["Ingenio", "Ganas competencia en una habilidad extra a tu elección."], ["Determinación", "Al terminar un descanso largo te sientes inspirado: tienes ventaja en una tirada antes de tu siguiente descanso."]] },
  { n: "Elfo", d: "Longevos y de sentidos finos, con un lazo antiguo con la magia y los bosques.", r: [["Visión en la oscuridad", "Ves en penumbra a 18 m como si hubiera luz tenue."], ["Linaje feérico", "Ventaja en salvaciones para no quedar hechizado."], ["Trance", "Descansas meditando 4 horas en vez de dormir."]] },
  { n: "Enano", d: "Robustos y tenaces, forjados en montañas y minas.", r: [["Visión en la oscuridad", "Ves en penumbra a 36 m."], ["Resistencia enana", "Resistencia al daño de veneno y ventaja para evitar envenenarte."], ["Dureza", "Tus puntos de golpe máximos aumentan en 1 por nivel."]] },
  { n: "Mediano", d: "Pequeños, discretos y con una suerte que roza lo increíble.", r: [["Afortunado", "Cuando sacas un 1 en el d20 puedes volver a tirarlo."], ["Valiente", "Ventaja en salvaciones para no quedar asustado."], ["Ágil entre gigantes", "Puedes moverte a través del espacio de criaturas más grandes."]] },
  { n: "Dracónido", d: "Herederos de los dragones, con escamas y aliento elemental.", r: [["Arma de aliento", "Exhalas energía en un cono o línea; las criaturas hacen salvación de Destreza o reciben 1d10 de daño."], ["Resistencia al daño", "Resistencia al tipo de daño de tu linaje dracónico."]] },
  { n: "Gnomo", d: "Curiosos e inventivos, con una chispa mágica natural.", r: [["Astucia gnoma", "Ventaja en salvaciones de Inteligencia, Sabiduría y Carisma."], ["Visión en la oscuridad", "Ves en penumbra a 18 m."]] },
  { n: "Orco", d: "Fuertes y resistentes, empujados por una energía que no se apaga.", r: [["Aguante incansable", "Una vez por descanso largo, si caes a 0 PG, quedas a 1."], ["Ráfaga de adrenalina", "Como acción adicional te mueves más rápido y ganas PG temporales."]] },
  { n: "Tiflin", d: "Marcados por un legado de otros planos, con magia innata.", r: [["Legado de otro plano", "Conoces un truco y ganas conjuros innatos al subir de nivel."], ["Resistencia", "Resistencia a un tipo de daño según tu legado."]] },
  { n: "Goliat", d: "Descendientes lejanos de gigantes, enormes y orgullosos.", r: [["Ascendencia gigante", "Un don de tus antepasados gigantes (fuego, escarcha, nubes…)."], ["Constitución poderosa", "Cuentas como una talla más grande para cargar, empujar y levantar."]] },
];

const TRASFONDOS = [
  { n: "Acólito", d: "Serviste en un templo; conoces ritos, plegarias y a la gente que acude a ellos.", ab: ["int", "sab", "car"], sk: ["insi", "reli"], dote: "Iniciado en la magia (divina)", eq: ["Símbolo sagrado", "Libro de oraciones", "Túnica", "Pergamino (10 hojas)"] },
  { n: "Criminal", d: "Viviste al margen de la ley: robos, contrabando o algo peor.", ab: ["des", "con", "int"], sk: ["mano", "sigi"], dote: "Alerta", eq: ["Herramientas de ladrón", "Dos dagas", "Ropa oscura con capucha"] },
  { n: "Sabio", d: "Pasaste años entre libros y maestros buscando respuestas.", ab: ["con", "int", "sab"], sk: ["arca", "hist"], dote: "Iniciado en la magia (arcana)", eq: ["Bastón", "Libro de estudio", "Pluma y tinta", "Pergamino (8 hojas)"] },
  { n: "Soldado", d: "La guerra fue tu vida: entrenamiento, disciplina y cicatrices.", ab: ["fue", "des", "con"], sk: ["atle", "inti"], dote: "Atacante salvaje", eq: ["Lanza", "Arco corto con 20 flechas", "Insignia de rango", "Juego de dados"] },
];

// Clases de la hoja D20 Heroico (las del prototipo) con lo que el creador necesita.
const CLASES = {
  guerrero: { n: "Guerrero", d: "Maestro de las armas y las armaduras, resiste y golpea más que nadie.", dg: 10, elige: 2,
    sk: ["acro", "atle", "hist", "insi", "inti", "perc", "supe"], armas: [["Espada larga", "fue", "1d8", "Cortante"], ["Arco corto", "des", "1d6", "Perforante · 24 m"]],
    eq: ["Cota de malla", "Escudo", "Espada larga", "Arco corto con 20 flechas"],
    niveles: { 1: [["Estilo de combate", "Elige una especialidad: defensa (+1 CA), duelo (+2 al daño a una mano) o arquería (+2 a distancia)."], ["Segundo aliento", "Acción adicional: recuperas 1d10 + nivel PG. Se recupera con un descanso."]],
      2: [["Oleada de acción", "Una vez por descanso ganas una acción extra en tu turno."]], 3: [["Arquetipo marcial", "Eliges tu camino: campeón (críticos con 19–20) u otro de tu mesa."]],
      4: [["Mejora de característica", "+2 a una característica o +1 a dos."]], 5: [["Ataque extra", "Atacas dos veces cuando usas la acción de Atacar."]] } },
  mago: { n: "Mago", d: "Estudioso de lo arcano: su poder está en el libro de conjuros.", dg: 6, elige: 2,
    sk: ["arca", "hist", "insi", "inve", "medi", "reli"], armas: [["Bastón", "fue", "1d6", "Contundente"]],
    eq: ["Libro de conjuros", "Bastón", "Bolsa de componentes", "Túnica"],
    niveles: { 1: [["Lanzamiento de conjuros", "Preparas conjuros de tu libro; Inteligencia es tu característica mágica."], ["Recuperación arcana", "Tras un descanso corto recuperas espacios de conjuro de bajo nivel."]],
      2: [["Tradición arcana", "Eliges una escuela de magia en la que especializarte."]], 3: [["Conjuros de nivel 2", "Accedes a conjuros de nivel 2."]],
      4: [["Mejora de característica", "+2 a una característica o +1 a dos."]], 5: [["Conjuros de nivel 3", "Accedes a conjuros de nivel 3."]] } },
  clerigo: { n: "Clérigo", d: "Canal de un poder divino que cura, protege y castiga.", dg: 8, elige: 2,
    sk: ["hist", "insi", "medi", "pers", "reli"], armas: [["Maza", "fue", "1d6", "Contundente"]],
    eq: ["Cota de escamas", "Escudo", "Maza", "Símbolo sagrado"],
    niveles: { 1: [["Lanzamiento de conjuros", "Preparas conjuros divinos; Sabiduría es tu característica mágica."], ["Orden divina", "Eliges ser protector (armadura pesada) o taumaturgo (un truco extra)."]],
      2: [["Canalizar divinidad", "Usas el poder de tu fe para efectos especiales, como expulsar muertos vivientes."]], 3: [["Conjuros de nivel 2", "Accedes a conjuros de nivel 2."]],
      4: [["Mejora de característica", "+2 a una característica o +1 a dos."]], 5: [["Destruir muertos vivientes", "Tu expulsión destruye a los muertos vivientes más débiles."]] } },
  picaro: { n: "Pícaro", d: "Rápido, sigiloso y certero; encuentra el punto débil.", dg: 8, elige: 4,
    sk: ["acro", "atle", "enga", "insi", "inti", "inve", "perc", "pers", "mano", "sigi"], armas: [["Estoque", "des", "1d8", "Perforante · sutil"], ["Arco corto", "des", "1d6", "Perforante · 24 m"]],
    eq: ["Armadura de cuero", "Estoque", "Arco corto con 20 flechas", "Herramientas de ladrón"],
    niveles: { 1: [["Pericia", "Duplicas tu bonificador de competencia en dos habilidades."], ["Ataque furtivo", "Una vez por turno haces 1d6 extra si tienes ventaja o un aliado cerca del objetivo."]],
      2: [["Acción astuta", "Corres, te retiras o te escondes como acción adicional."]], 3: [["Arquetipo de pícaro", "Eliges tu especialidad: ladrón, asesino u otra de tu mesa."]],
      4: [["Mejora de característica", "+2 a una característica o +1 a dos."]], 5: [["Esquiva asombrosa", "Reacción: reduces a la mitad el daño de un ataque que ves venir."]] } },
};

const MATRIZ = [15, 14, 13, 12, 10, 8];
const COSTE = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };
const NIVEL_MAX = 3; // foco actual: D&D hasta nivel 3 (partidas cortas y oneshots)

// ---------- Estado del asistente ----------
let W = null; // asistente abierto
const nuevoBorrador = () => ({
  tipo: "crear", paso: 0, nombre: "", especie: "", legado: "", clase: "", trasfondo: "", masDos: "", masUno: "",
  metodo: "matriz", base: { fue: 8, des: 8, con: 8, int: 8, sab: 8, car: 8 }, asign: {}, tiradas: null, sk: [], apariencia: "", historia: "",
});

const PASOS_CREAR = ["Detalles", "Trasfondo", "Características", "Habilidades", "Revisión"];
const PASOS_NIVEL = ["Nuevo nivel", "Rasgos", "Puntos de golpe", "Confirmar"];

function totales(b) {
  const t = {};
  for (const [k] of AB) {
    const base = b.metodo === "matriz" || b.metodo === "tirar" ? (b.asign[k] ?? 8) : b.base[k];
    t[k] = base + (b.masDos === k ? 2 : 0) + (b.masUno === k ? 1 : 0);
  }
  return t;
}
const puntosGastados = (b) => AB.reduce((s, [k]) => s + (COSTE[b.base[k]] ?? 0), 0);

function valido(b) {
  if (b.tipo === "nivel") {
    if (b.paso !== 1) return true;
    const D = window.__hojas.getD(), c = CLASES[D.clase] || CLASES.mago;
    const pide = (c.niveles[D.nivel + 1] || []).some(([n]) => n === "Mejora de característica");
    if (!pide) return true;
    return b.mejora === "dos" ? b.m1 && b.m2 && b.m1 !== b.m2 : b.mejora === "uno" && b.m1;
  }
  switch (b.paso) {
    case 0: return b.nombre.trim() && b.especie && b.clase;
    case 1: return b.trasfondo && b.masDos && b.masUno && b.masDos !== b.masUno;
    case 2: {
      if (b.metodo === "compra") return puntosGastados(b) <= 27;
      if (b.metodo === "manual") return true;
      const pool = b.metodo === "matriz" ? MATRIZ : b.tiradas || [];
      const usados = AB.map(([k]) => b.asign[k]).filter((v) => v != null);
      return pool.length === 6 && usados.length === 6 && [...usados].sort((x, y) => x - y).join() === [...pool].sort((x, y) => x - y).join();
    }
    case 3: { const c = CLASES[b.clase]; return b.sk.length === c.elige; }
    default: return true;
  }
}

// ---------- Pantallas ----------
function tarjetas(lista, actual, campo) {
  return `<div class="mr-opciones">${lista.map(([k, n, d]) => `<button type="button" class="mr-op ${k === actual ? "on" : ""}" aria-pressed="${k === actual}" data-mr-w="${campo}" data-v="${esc(k)}"><span class="mr-opn">${esc(n)}</span><span class="mr-opd">${esc(d)}</span></button>`).join("")}</div>`;
}

function pasoDetalles(b) {
  const esp = ESPECIES.find((e) => e.n === b.especie), cla = CLASES[b.clase];
  return `<p class="mr-ayuda">Introduce los datos básicos de tu personaje: nombre, especie y clase en el nivel 1.</p>
    <label class="mr-campo"><span>* Nombre</span><input data-mr-wi="nombre" value="${esc(b.nombre)}" placeholder="Nombre de tu personaje"></label>
    <h3 class="mr-sub">Especie</h3>${tarjetas(ESPECIES.map((e) => [e.n, e.n, e.d]), b.especie, "especie")}
    ${esp ? `<div class="mr-detalle">${esp.r.map(([n, d]) => `<p><b>${esc(n)}.</b> ${esc(d)}</p>`).join("")}
      <label class="mr-campo"><span>Legado o variante (opcional)</span><input data-mr-wi="legado" value="${esc(b.legado)}" placeholder="Ej.: alto elfo, gigante de las nubes, dragón rojo"></label></div>` : ""}
    <h3 class="mr-sub">Clase en el nivel 1</h3>${tarjetas(Object.entries(CLASES).map(([k, c]) => [k, c.n, c.d]), b.clase, "clase")}
    ${cla ? `<div class="mr-detalle"><p><b>Dado de golpe:</b> d${cla.dg} · <b>Habilidades:</b> elige ${cla.elige}</p>${cla.niveles[1].map(([n, d]) => `<p><b>${esc(n)}.</b> ${esc(d)}</p>`).join("")}</div>` : ""}`;
}

function pasoTrasfondo(b) {
  const t = TRASFONDOS.find((x) => x.n === b.trasfondo);
  return `<p class="mr-ayuda">El trasfondo es lo que hacía tu personaje antes de la aventura. Da competencias, una dote y equipo.</p>
    ${tarjetas(TRASFONDOS.map((x) => [x.n, x.n, x.d]), b.trasfondo, "trasfondo")}
    ${t ? `<div class="mr-detalle">
      <p><b>Puntuaciones de característica:</b> ${t.ab.map((k) => ABN[k]).join(", ")}</p>
      <p><b>Dote:</b> ${esc(t.dote)}</p><p><b>Competencia en habilidades:</b> ${t.sk.map((k) => SK[k][0]).join(" y ")}</p>
      <p><b>Equipo:</b> ${t.eq.map(esc).join(", ")}</p>
      <div class="mr-fila"><label class="mr-campo"><span>+2 a</span><select data-mr-wi="masDos"><option value="">—</option>${t.ab.map((k) => `<option value="${k}" ${b.masDos === k ? "selected" : ""}>${ABN[k]}</option>`).join("")}</select></label>
      <label class="mr-campo"><span>+1 a</span><select data-mr-wi="masUno"><option value="">—</option>${t.ab.map((k) => `<option value="${k}" ${b.masUno === k ? "selected" : ""}>${ABN[k]}</option>`).join("")}</select></label></div>
      ${b.masDos && b.masDos === b.masUno ? `<p class="mr-aviso">Elige dos características distintas.</p>` : ""}</div>` : ""}`;
}

function pasoCaracteristicas(b) {
  const t = totales(b);
  const metodos = [["matriz", "Matriz estándar", "15, 14, 13, 12, 10, 8"], ["compra", "Compra de puntos", "27 puntos, de 8 a 15"], ["tirar", "Tirar 4d6", "Quita el dado más bajo, con Dice+"], ["manual", "Manual", "Escribe tus valores"]];
  const pool = b.metodo === "matriz" ? MATRIZ : b.metodo === "tirar" ? b.tiradas : null;
  const fila = ([k, n]) => {
    let ctrl;
    if (b.metodo === "compra") ctrl = `<span class="mr-step"><button data-mr-pb="${k}" data-d="-1" aria-label="Bajar ${n}">−</button><b>${b.base[k]}</b><button data-mr-pb="${k}" data-d="1" aria-label="Subir ${n}">+</button></span>`;
    else if (b.metodo === "manual") ctrl = `<input class="mr-num" type="number" min="1" max="30" data-mr-base="${k}" value="${b.base[k]}">`;
    else ctrl = `<select data-mr-asign="${k}"><option value="">—</option>${(pool || []).map((v, i) => `<option value="${v}" ${b.asign[k] === v ? "selected" : ""}>${v}</option>`).join("")}</select>`;
    const bon = (b.masDos === k ? 2 : 0) + (b.masUno === k ? 1 : 0);
    return `<tr><td>${n}</td><td>${ctrl}</td><td>${bon ? "+" + bon : "—"}</td><td><b>${t[k]}</b></td><td>${sg(md(t[k]))}</td></tr>`;
  };
  return `<p class="mr-ayuda">Elige cómo generar tus características. Los bonus del trasfondo se suman solos.</p>
    ${tarjetas(metodos, b.metodo, "metodo")}
    ${b.metodo === "tirar" ? `<div class="mr-fila"><button class="mr-pri" data-mr-tirar4d6>${b.tiradas ? "Volver a tirar" : "Tirar 6 × 4d6"}</button>${b.tiradas ? `<span>Resultados: <b>${b.tiradas.join(", ")}</b></span>` : ""}</div>` : ""}
    ${b.metodo === "compra" ? `<p class="${puntosGastados(b) > 27 ? "mr-aviso" : "mr-ayuda"}">Puntos gastados: <b>${puntosGastados(b)}</b> de 27</p>` : ""}
    ${pool ? `<p class="mr-ayuda">Asigna cada valor una vez.</p>` : ""}
    <table class="mr-tabla mr-car"><thead><tr><th></th><th>Base</th><th>Bonus</th><th>Total</th><th>Mod.</th></tr></thead><tbody>${AB.map(fila).join("")}</tbody></table>`;
}

function pasoHabilidades(b) {
  const c = CLASES[b.clase], t = TRASFONDOS.find((x) => x.n === b.trasfondo);
  return `<p class="mr-ayuda">${esc(c.n)}: elige ${c.elige} habilidades. Ya tienes ${t.sk.map((k) => SK[k][0]).join(" y ")} por tu trasfondo.</p>
    <div class="mr-opciones mr-chips2">${c.sk.filter((k) => !t.sk.includes(k)).map((k) => `<button type="button" class="mr-op mini ${b.sk.includes(k) ? "on" : ""}" aria-pressed="${b.sk.includes(k)}" data-mr-sk="${k}"><span class="mr-opn">${SK[k][0]}</span><span class="mr-opd">${ABN[SK[k][1]]}</span></button>`).join("")}</div>
    <p class="mr-ayuda">Elegidas: ${b.sk.length} de ${c.elige}</p>
    <h3 class="mr-sub">Para terminar (opcional)</h3>
    <label class="mr-campo"><span>Apariencia</span><textarea rows="2" data-mr-wi="apariencia">${esc(b.apariencia)}</textarea></label>
    <label class="mr-campo"><span>Historia</span><textarea rows="4" data-mr-wi="historia">${esc(b.historia)}</textarea></label>`;
}

function pasoRevision(b) {
  const t = totales(b), c = CLASES[b.clase], tr = TRASFONDOS.find((x) => x.n === b.trasfondo), pg = c.dg + md(t.con) + (b.especie === "Enano" ? 1 : 0);
  return `<div class="mr-detalle"><h3 class="mr-gtit">${esc(b.nombre)}</h3>
    <p>${esc(b.especie)}${b.legado ? ` (${esc(b.legado)})` : ""} · ${esc(c.n)} 1 · ${esc(tr.n)}</p>
    <p><b>Características:</b> ${AB.map(([k, n]) => `${n.slice(0, 3)} ${t[k]} (${sg(md(t[k]))})`).join(" · ")}</p>
    <p><b>Puntos de golpe:</b> ${pg} · <b>Habilidades:</b> ${[...tr.sk, ...b.sk].map((k) => SK[k][0]).join(", ")}</p>
    <p><b>Rasgos:</b> ${[...ESPECIES.find((e) => e.n === b.especie).r.map((r) => r[0]), ...c.niveles[1].map((r) => r[0]), tr.dote].map(esc).join(", ")}</p>
    <p><b>Equipo:</b> ${[...c.eq, ...tr.eq].map(esc).join(", ")}</p></div>
    <p class="mr-aviso">Al crear, este personaje reemplaza al de la hoja D20 Heroico actual.</p>`;
}

function pasoNivel(b) {
  const D = window.__hojas.getD(), c = CLASES[D.clase] || CLASES.mago;
  if (b.paso === 0) return `<div class="mr-detalle"><p><b>Nivel actual:</b> ${D.nivel} · ${esc(c.n)}</p>
      ${D.nivel >= NIVEL_MAX ? `<p class="mr-aviso">Esta hoja llega por ahora hasta el nivel ${NIVEL_MAX}.</p>` : `<p>Vas a subir a <b>nivel ${D.nivel + 1}</b> de ${esc(c.n)}.</p><p>${esc(c.d)}</p>`}
      <p class="mr-ayuda">Multiclase: todavía no disponible en esta hoja.</p></div>`;
  if (b.paso === 1) {
    const nuevos = c.niveles[D.nivel + 1] || [];
    const mejora = nuevos.some(([n]) => n === "Mejora de característica");
    return `<p class="mr-ayuda">Obtienes estos rasgos al alcanzar el nivel ${D.nivel + 1}:</p>
      <div class="mr-detalle">${nuevos.map(([n, d]) => `<p><b>${esc(n)}.</b> ${esc(d)}</p>`).join("") || "<p>Sin rasgos nuevos en este nivel.</p>"}</div>
      ${mejora ? `<h3 class="mr-sub">Mejora de característica</h3>${tarjetas([["uno", "+2 a una", "Una característica sube 2"], ["dos", "+1 a dos", "Dos características suben 1"]], b.mejora, "mejora")}
        ${b.mejora ? `<div class="mr-fila"><label class="mr-campo"><span>${b.mejora === "uno" ? "+2 a" : "+1 a"}</span><select data-mr-wi="m1"><option value="">—</option>${AB.map(([k, n]) => `<option value="${k}" ${b.m1 === k ? "selected" : ""}>${n} (${D.ab[k]})</option>`).join("")}</select></label>
          ${b.mejora === "dos" ? `<label class="mr-campo"><span>+1 a</span><select data-mr-wi="m2"><option value="">—</option>${AB.map(([k, n]) => `<option value="${k}" ${b.m2 === k ? "selected" : ""}>${n} (${D.ab[k]})</option>`).join("")}</select></label>` : ""}</div>` : ""}` : ""}`;
  }
  if (b.paso === 2) {
    const media = c.dg / 2 + 1, con = md(D.ab.con);
    return `<p class="mr-ayuda">Lanza 1d${c.dg} o toma la media (${media}). Se suma tu modificador de Constitución (${sg(con)}).</p>
      <div class="mr-fila"><button class="mr-pri" data-mr-dg>Lanzar d${c.dg}</button><button data-mr-media>Usar la media (${media})</button></div>
      ${b.pg ? `<p class="mr-grande">${b.pg} ${sg(con)} = <b>${Math.max(1, b.pg + con)}</b> PG más</p>` : ""}`;
  }
  const nuevos = c.niveles[D.nivel + 1] || [];
  return `<div class="mr-detalle"><p>Nivel <b>${D.nivel} → ${D.nivel + 1}</b> de ${esc(c.n)}</p>
    <p><b>Puntos de golpe:</b> +${Math.max(1, b.pg + md(D.ab.con))}</p>
    ${nuevos.length ? `<p><b>Rasgos nuevos:</b> ${nuevos.map((r) => esc(r[0])).join(", ")}</p>` : ""}
    ${b.mejora && b.m1 ? `<p><b>Mejora:</b> ${b.mejora === "uno" ? `${ABN[b.m1]} +2` : `${ABN[b.m1]} +1, ${ABN[b.m2]} +1`}</p>` : ""}</div>`;
}

function dibujar() {
  let el = $("#mr-asistente");
  if (!W) { el?.remove(); return; }
  if (!el) { el = document.createElement("div"); el.id = "mr-asistente"; document.body.appendChild(el); }
  const pasos = W.tipo === "crear" ? PASOS_CREAR : PASOS_NIVEL;
  const cuerpo = W.tipo === "crear" ? [pasoDetalles, pasoTrasfondo, pasoCaracteristicas, pasoHabilidades, pasoRevision][W.paso](W) : pasoNivel(W);
  const ultimo = W.paso === pasos.length - 1;
  const bloqueado = !valido(W) || (W.tipo === "nivel" && ((W.paso === 0 && window.__hojas.getD().nivel >= NIVEL_MAX) || (W.paso === 2 && !W.pg)));
  el.innerHTML = `<div class="mr-wcab"><b>${W.tipo === "crear" ? "Nuevo personaje · D&D" : "Subir de nivel · D&D"}</b><button data-mr-cerrar aria-label="Cerrar">✕</button></div>
    <div class="mr-progreso"><span>Paso ${W.paso + 1} de ${pasos.length}</span><div class="mr-barrap"><i style="width:${((W.paso + 1) / pasos.length) * 100}%"></i></div></div>
    <div class="mr-wcuerpo"><h2>${esc(pasos[W.paso])}</h2>${cuerpo}</div>
    <div class="mr-wpie">${W.paso ? `<button data-mr-atras>Anterior</button>` : `<button data-mr-cerrar>Cancelar</button>`}
      <button class="mr-pri" data-mr-sig ${bloqueado ? "disabled" : ""}>${ultimo ? (W.tipo === "crear" ? "Crear personaje" : "Confirmar") : "Siguiente"}</button></div>`;
}

// ---------- Aplicar a la hoja ----------
function crearPersonaje(b) {
  const t = totales(b), c = CLASES[b.clase], tr = TRASFONDOS.find((x) => x.n === b.trasfondo), esp = ESPECIES.find((e) => e.n === b.especie);
  window.__hojas.setD({ nombre: b.nombre.trim(), especie: b.especie + (b.legado ? ` (${b.legado})` : ""), clase: b.clase, nivel: 1, ab: t, sk: [...tr.sk, ...b.sk], dano: 0, usados: [0, 0, 0], rec: [], log: [], dgTiradas: [] });
  const pb = 2;
  window.__extra.reemplazar("d20", {
    trasfondo: { apariencia: b.apariencia, historia: b.historia, trasfondo: `${tr.n}. ${tr.d}`, competencias: `Habilidades: ${[...tr.sk, ...b.sk].map((k) => SK[k][0]).join(", ")}.` },
    grupos: [
      { id: uid(), nombre: b.especie + (b.legado ? ` (${b.legado})` : ""), tipo: "Especie / linaje", desc: esp.d, rasgos: esp.r.map(([n, d]) => ({ id: uid(), nombre: n, sub: "", desc: d, usos: /una vez/i.test(d) ? 1 : 0, recarga: /una vez/i.test(d) ? "Descanso largo" : "—" })) },
      { id: uid(), nombre: c.n, nivel: "1", tipo: "Clase", desc: c.d, rasgos: c.niveles[1].map(([n, d]) => ({ id: uid(), nombre: n, sub: "Nivel 1", desc: d, usos: /descanso/i.test(d) ? 1 : 0, recarga: /descanso/i.test(d) ? "Descanso corto" : "—" })) },
      { id: uid(), nombre: tr.n, tipo: "Trasfondo", desc: tr.d, rasgos: [{ id: uid(), nombre: tr.dote, sub: "Dote de origen", desc: "", usos: 0, recarga: "—" }] },
    ],
    armas: c.armas.map(([n, ab, dado, tipo]) => { const m = md(t[ab]); return { id: uid(), nombre: n, ataque: String(m + pb), dano: m ? `${dado}${m < 0 ? "-" : "+"}${Math.abs(m)}` : dado, tipo, props: "" }; }),
    inventario: { equipo: [...c.eq, ...tr.eq].map((n, i) => ({ id: uid(), nombre: n, cant: 1, nota: "", equipado: i < c.eq.length })), otras: "" },
  });
}

function subirNivel(b) {
  const D = window.__hojas.getD(), c = CLASES[D.clase] || CLASES.mago, n = D.nivel + 1;
  const ab = { ...D.ab };
  if (b.mejora === "uno" && b.m1) ab[b.m1] = Math.min(20, ab[b.m1] + 2);
  if (b.mejora === "dos" && b.m1 && b.m2) { ab[b.m1] = Math.min(20, ab[b.m1] + 1); ab[b.m2] = Math.min(20, ab[b.m2] + 1); }
  const dgTiradas = [...(D.dgTiradas || [])]; dgTiradas[n - 1] = b.pg;
  window.__hojas.setD({ ...D, nivel: n, ab, dgTiradas, usados: [0, 0, 0] });
  window.__extra.agregarRasgosClase("d20", c.n, n, (c.niveles[n] || []).map(([nom, d]) => ({ id: uid(), nombre: nom, sub: `Nivel ${n}`, desc: d, usos: 0, recarga: "—" })));
}

// ---------- Eventos ----------
export function abrirCreador() { W = nuevoBorrador(); $("#mr-menu")?.setAttribute("hidden", ""); dibujar(); }
export function abrirSubirNivel() { $("#mr-menu")?.setAttribute("hidden", ""); W = { tipo: "nivel", paso: 0, mejora: "", m1: "", m2: "", pg: 0 }; dibujar(); }

export function iniciarCreador({ tirar, avisar }) {
  document.addEventListener("click", async (ev) => {
    const el = ev.target.closest("#mr-asistente button, [data-mr-crear], [data-mr-subir]");
    if (!el) return;
    const d = el.dataset;
    if (d.mrCrear !== undefined) { if (location.hash !== "#d20") location.hash = "d20"; return abrirCreador(); }
    if (d.mrSubir !== undefined) { if (location.hash !== "#d20") location.hash = "d20"; return abrirSubirNivel(); }
    if (!W) return;
    if (d.mrCerrar !== undefined) W = null;
    else if (d.mrAtras !== undefined) W.paso--;
    else if (d.mrSig !== undefined) {
      if (el.disabled) return;
      const fin = W.paso === (W.tipo === "crear" ? PASOS_CREAR : PASOS_NIVEL).length - 1;
      if (!fin) { W.paso++; $("#mr-asistente").scrollTop = 0; }
      else if (W.tipo === "crear") { crearPersonaje(W); W = null; avisar("Personaje creado."); }
      else { subirNivel(W); W = null; avisar("Nivel guardado correctamente."); }
    }
    else if (d.mrW) {
      W[d.mrW] = d.v;
      if (d.mrW === "trasfondo") { W.masDos = ""; W.masUno = ""; }
      if (d.mrW === "clase") W.sk = [];
      if (d.mrW === "metodo") { W.asign = {}; if (d.v === "compra") W.base = { fue: 8, des: 8, con: 8, int: 8, sab: 8, car: 8 }; if (d.v === "manual") W.base = { fue: 10, des: 10, con: 10, int: 10, sab: 10, car: 10 }; }
      if (d.mrW === "mejora") { W.m1 = ""; W.m2 = ""; }
    }
    else if (d.mrPb) { const v = W.base[d.mrPb] + +d.d; if (v >= 8 && v <= 15) W.base[d.mrPb] = v; }
    else if (d.mrSk) { const k = d.mrSk; W.sk = W.sk.includes(k) ? W.sk.filter((x) => x !== k) : W.sk.length < CLASES[W.clase].elige ? [...W.sk, k] : W.sk; }
    else if (d.mrTirar4d6 !== undefined) {
      el.disabled = true; el.textContent = "Tirando…";
      const r = await tirar(Array(6).fill("4d6").join("+"), "Características (6 × 4d6)");
      const vals = r.valores;
      W.tiradas = Array.from({ length: 6 }, (_, i) => { const g = vals.slice(i * 4, i * 4 + 4).sort((a, b) => a - b); return g[1] + g[2] + g[3]; }).sort((a, b) => b - a);
      W.asign = {};
    }
    else if (d.mrDg !== undefined) {
      const c = CLASES[window.__hojas.getD().clase] || CLASES.mago;
      el.disabled = true; el.textContent = "Tirando…";
      const r = await tirar(`1d${c.dg}`, `Puntos de golpe (d${c.dg})`);
      W.pg = r.valores[0];
    }
    else if (d.mrMedia !== undefined) { const c = CLASES[window.__hojas.getD().clase] || CLASES.mago; W.pg = c.dg / 2 + 1; }
    else return;
    dibujar();
  });
  const cambio = (ev) => {
    if (!W) return;
    const el = ev.target, d = el.dataset;
    if (d.mrWi) { W[d.mrWi] = el.value; if (ev.type === "change" || el.tagName === "SELECT") dibujar(); else actualizarBoton(); }
    else if (d.mrAsign) { const v = el.value === "" ? undefined : +el.value; for (const k in W.asign) if (W.asign[k] === v && k !== d.mrAsign && W.metodo === "matriz") delete W.asign[k]; W.asign[d.mrAsign] = v; dibujar(); }
    else if (d.mrBase) { W.base[d.mrBase] = Math.max(1, Math.min(30, +el.value || 1)); if (ev.type === "change") dibujar(); }
  };
  document.addEventListener("input", (ev) => { if (ev.target.tagName !== "SELECT") cambio(ev); });
  document.addEventListener("change", cambio);
}
function actualizarBoton() { const b = $("#mr-asistente [data-mr-sig]"); if (b) b.disabled = !valido(W); }
