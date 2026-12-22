// Datos de reglas abiertas para la hoja de 5.ª edición (SRD 5.2.1, CC BY 4.0), resumidos con texto propio.
// Este documento usa material del System Reference Document 5.2 de Wizards of the Coast,
// disponible bajo licencia Creative Commons Atribución 4.0 Internacional.
// Alcance actual: niveles 1 a 20 (rasgos de 4 a 10 en niveles10.js y de 11 a 20 en niveles20.js, de pago).
import { N10_2024 } from "./niveles10.js?v=0.43.3";
import { N20_2024 } from "./niveles20.js?v=0.43.3";

// ---------- Especies ----------
// m: resumen mecánico corto que se muestra en la tarjeta; r: rasgos que pasan a la página de Rasgos.
export const ESPECIES = [
  { n: "Humano", d: "Versátiles y ambiciosos, se adaptan a cualquier tierra y oficio.",
    m: "Inspiración heroica tras cada descanso largo · 1 habilidad extra · 1 dote de origen extra",
    r: [["Ingenioso", "Al terminar un descanso largo obtienes Inspiración heroica (ventaja en una tirada)."], ["Hábil", "Ganas competencia en una habilidad a tu elección."], ["Versátil", "Ganas una dote de origen a tu elección (p. ej. Habilidoso)."]] },
  { n: "Elfo", d: "Longevos y de sentidos finos, con un lazo antiguo con la magia y los bosques.",
    m: "Visión en la oscuridad 18 m · ventaja contra hechizado · competencia en Percepción, Perspicacia o Supervivencia · truco de linaje",
    r: [["Visión en la oscuridad", "Ves en penumbra hasta 18 m como si hubiera luz tenue."], ["Linaje élfico", "Según tu linaje (alto, silvano, drow) conoces un truco y ganas conjuros a niveles 3 y 5."], ["Ancestro feérico", "Ventaja en las salvaciones para no quedar hechizado."], ["Sentidos agudos", "Competencia en Percepción, Perspicacia o Supervivencia."], ["Trance", "Descansas meditando 4 horas en vez de dormir 8."]] },
  { n: "Enano", d: "Robustos y tenaces, forjados en montañas y minas.",
    m: "Visión en la oscuridad 36 m · +1 PG por nivel · resistencia al veneno · sentido de la piedra",
    r: [["Visión en la oscuridad", "Ves en penumbra hasta 36 m."], ["Resistencia enana", "Resistencia al daño de veneno y ventaja para evitar el estado envenenado."], ["Dureza enana", "Tus puntos de golpe máximos aumentan en 1 por nivel."], ["Conocimiento de la piedra", "Como acción adicional sientes vibraciones a 18 m sobre piedra durante 10 minutos (usos = bonificador de competencia)."]] },
  { n: "Mediano", d: "Pequeños, discretos y con una suerte que roza lo increíble.",
    m: "Repite los 1 naturales en el d20 · ventaja contra asustado · cruza por criaturas grandes · se esconde tras otros",
    r: [["Suerte", "Cuando sacas un 1 en el d20 de una prueba, puedes volver a tirarlo y usar el nuevo resultado."], ["Valiente", "Ventaja en las salvaciones para no quedar asustado."], ["Agilidad mediana", "Puedes moverte por el espacio de criaturas más grandes que tú."], ["Sigilo natural", "Puedes esconderte tras una criatura al menos una talla mayor."]] },
  { n: "Dracónido", d: "Herederos de los dragones, con escamas y aliento elemental.",
    m: "Arma de aliento 1d10 · resistencia a un tipo de daño · visión en la oscuridad 18 m",
    r: [["Ascendencia dracónica", "Eliges un tipo de dragón; define el daño de tu aliento y tu resistencia."], ["Arma de aliento", "Cono de 4,5 m o línea de 9 m; salvación de Destreza o 1d10 de daño (mitad si la supera). Usos = bonificador de competencia."], ["Resistencia al daño", "Resistencia al tipo de daño de tu ascendencia."], ["Visión en la oscuridad", "Ves en penumbra hasta 18 m."]] },
  { n: "Gnomo", d: "Curiosos e inventivos, con una chispa mágica natural.",
    m: "Ventaja en salvaciones de Int, Sab y Car · visión en la oscuridad 18 m · magia de linaje",
    r: [["Astucia gnoma", "Ventaja en las salvaciones de Inteligencia, Sabiduría y Carisma."], ["Linaje gnomo", "Del bosque (hablar con animales pequeños) o de las rocas (pequeños artilugios mecánicos)."], ["Visión en la oscuridad", "Ves en penumbra hasta 18 m."]] },
  { n: "Orco", d: "Fuertes y resistentes, empujados por una energía que no se apaga.",
    m: "Aguante: una vez por descanso largo quedas a 1 PG · arranque de adrenalina · visión en la oscuridad 36 m",
    r: [["Arranque de adrenalina", "Como acción adicional haces Correr y ganas PG temporales iguales a tu bonificador de competencia (usos = bonificador)."], ["Aguante incansable", "Una vez por descanso largo, si caes a 0 PG sin morir, quedas a 1."], ["Visión en la oscuridad", "Ves en penumbra hasta 36 m."]] },
  { n: "Tiflin", d: "Marcados por un legado de otros planos, con magia innata.",
    m: "Resistencia según legado · truco innato y conjuros a niveles 3 y 5 · visión en la oscuridad 18 m",
    r: [["Legado de otro plano", "Abisal, ctónico o infernal: una resistencia al daño, un truco y conjuros innatos a niveles 3 y 5."], ["Presencia sobrenatural", "Conoces el truco Taumaturgia."], ["Visión en la oscuridad", "Ves en penumbra hasta 18 m."]] },
  { n: "Goliat", d: "Descendientes lejanos de gigantes, enormes y orgullosos.",
    m: "Don gigante (usos = competencia) · velocidad 10,5 m · cuenta como más grande para cargar",
    r: [["Ascendencia gigante", "Eliges un don (fuego, escarcha, colinas, nubes, piedra, tormenta) que usas tantas veces como tu bonificador de competencia por descanso largo."], ["Complexión poderosa", "Ventaja para terminar el estado agarrado y cuentas una talla más grande para cargar."], ["Velocidad", "Tu velocidad es de 10,5 m."]] },
];

// ---------- Trasfondos ----------
export const TRASFONDOS = [
  { n: "Acólito", d: "Serviste en un templo; conoces ritos, plegarias y a la gente que acude a ellos.", ab: ["int", "sab", "car"], sk: ["insi", "reli"], dote: "Iniciado en la magia (divina)", eq: ["Símbolo sagrado", "Libro de oraciones", "Túnica", "Pergamino (10 hojas)"] },
  { n: "Criminal", d: "Viviste al margen de la ley: robos, contrabando o algo peor.", ab: ["des", "con", "int"], sk: ["mano", "sigi"], dote: "Alerta", eq: ["Herramientas de ladrón", "Dos dagas", "Ropa oscura con capucha"] },
  { n: "Sabio", d: "Pasaste años entre libros y maestros buscando respuestas.", ab: ["con", "int", "sab"], sk: ["arca", "hist"], dote: "Iniciado en la magia (arcana)", eq: ["Bastón", "Libro de estudio", "Pluma y tinta", "Pergamino (8 hojas)"] },
  { n: "Soldado", d: "La guerra fue tu vida: entrenamiento, disciplina y cicatrices.", ab: ["fue", "des", "con"], sk: ["atle", "inti"], dote: "Atacante salvaje", eq: ["Lanza", "Arco corto con 20 flechas", "Insignia de rango", "Juego de dados"] },
];

// ---------- Clases (creador) ----------
const TODAS = ["acro", "atle", "arca", "enga", "hist", "insi", "inti", "inve", "medi", "natu", "perc", "pers", "reli", "mano", "sigi", "supe"];
export const CLASES = {
  barbaro: { n: "Bárbaro", d: "Guerrero salvaje que entra en furia para aguantar y golpear más fuerte.", dg: 12, elige: 2,
    sk: ["atle", "inti", "natu", "perc", "supe"], armas: [["Gran hacha", "fue", "1d12", "Cortante · a dos manos"], ["Jabalina", "fue", "1d6", "Perforante · arrojadiza 9 m"]],
    eq: ["Gran hacha", "4 jabalinas", "Paquete de explorador"],
    niveles: { 1: [["Furia", "Acción adicional: ventaja en pruebas y salvaciones de Fuerza, +2 al daño con Fuerza y resistencia a daño contundente, cortante y perforante. 2 usos por descanso largo."], ["Defensa sin armadura", "Sin armadura, tu CA es 10 + Destreza + Constitución."], ["Maestría con armas", "Usas la propiedad de maestría de dos armas que domines."]],
      2: [["Sentido del peligro", "Ventaja en salvaciones de Destreza si no estás incapacitado."], ["Ataque temerario", "Atacas con ventaja este turno; los ataques contra ti también la tienen."]],
      3: [["Senda del Berserker", "Subclase: frenesí, daño extra mientras estás en furia."], ["Conocimiento primario", "Una competencia de habilidad más y pruebas especiales usando Fuerza durante la furia."]] } },
  bardo: { n: "Bardo", d: "Artista cuya música y palabras inspiran aliados y tejen magia.", dg: 8, elige: 3, sk: TODAS,
    armas: [["Estoque", "des", "1d8", "Perforante · sutil"], ["Daga", "des", "1d4", "Perforante · arrojadiza"]],
    eq: ["Armadura de cuero", "Estoque", "Daga", "Instrumento musical"],
    niveles: { 1: [["Inspiración bárdica", "Acción adicional: un aliado gana un d6 para sumar a una prueba. Usos = modificador de Carisma por descanso largo."], ["Lanzamiento de conjuros", "Conjuros de bardo; Carisma es tu característica mágica."]],
      2: [["Pericia", "Duplicas la competencia en dos habilidades."], ["Aprendiz de todo", "Sumas la mitad de tu competencia a las pruebas de habilidad sin competencia."]],
      3: [["Colegio del Saber", "Subclase: palabras cortantes y competencias extra."]] } },
  clerigo: { n: "Clérigo", d: "Canal de un poder divino que cura, protege y castiga.", dg: 8, elige: 2,
    sk: ["hist", "insi", "medi", "pers", "reli"], armas: [["Maza", "fue", "1d6", "Contundente"]],
    eq: ["Cota de escamas", "Escudo", "Maza", "Símbolo sagrado"],
    niveles: { 1: [["Lanzamiento de conjuros", "Preparas conjuros divinos; Sabiduría es tu característica mágica."], ["Orden divina", "Protector (armadura pesada y armas marciales) o taumaturgo (un truco extra y bonus a Arcanos o Religión)."]],
      2: [["Canalizar divinidad", "Usas el poder de tu fe: chispa divina (cura o daña) o expulsar muertos vivientes."]],
      3: [["Dominio de la Vida", "Subclase: curaciones más potentes."]] } },
  druida: { n: "Druida", d: "Guardián de la naturaleza que lanza conjuros y adopta formas animales.", dg: 8, elige: 2,
    sk: ["arca", "insi", "medi", "natu", "perc", "reli", "supe"], armas: [["Bastón", "fue", "1d6", "Contundente"], ["Hoz", "fue", "1d4", "Cortante · ligera"]],
    eq: ["Armadura de cuero", "Escudo", "Hoz", "Foco druídico"],
    niveles: { 1: [["Lanzamiento de conjuros", "Preparas conjuros de druida; Sabiduría es tu característica mágica."], ["Druídico", "Conoces el idioma secreto de los druidas."], ["Orden primordial", "Mago (un truco extra) o guardián (armadura media y armas marciales)."]],
      2: [["Forma salvaje", "Acción adicional: te transformas en una bestia que hayas visto. 2 usos por descanso largo."], ["Compañero salvaje", "Gastas un uso de Forma salvaje para invocar un familiar."]],
      3: [["Círculo de la Tierra", "Subclase: conjuros según tu territorio."]] } },
  guerrero: { n: "Guerrero", d: "Maestro de las armas y las armaduras, resiste y golpea más que nadie.", dg: 10, elige: 2,
    sk: ["acro", "atle", "hist", "insi", "inti", "perc", "supe"], armas: [["Espada larga", "fue", "1d8", "Cortante"], ["Arco corto", "des", "1d6", "Perforante · 24 m"]],
    eq: ["Cota de malla", "Escudo", "Espada larga", "Arco corto con 20 flechas"],
    niveles: { 1: [["Estilo de combate", "Una especialidad: defensa (+1 CA), duelo (+2 al daño a una mano), arquería (+2 a distancia)…"], ["Segundo aliento", "Acción adicional: recuperas 1d10 + nivel PG. 2 usos, recuperas uno con descanso corto."], ["Maestría con armas", "Usas la propiedad de maestría de tres armas."]],
      2: [["Oleada de acción", "Una vez por descanso ganas una acción extra en tu turno."], ["Mente táctica", "Gastas un uso de Segundo aliento para sumar 1d10 a una prueba fallida."]],
      3: [["Campeón", "Subclase: críticos con 19–20."]] } },
  monje: { n: "Monje", d: "Artista marcial que canaliza su energía interior en golpes y movimientos imposibles.", dg: 8, elige: 2,
    sk: ["acro", "atle", "hist", "insi", "reli", "sigi"], armas: [["Golpe desarmado", "des", "1d6", "Contundente · artes marciales"], ["Bastón", "des", "1d8", "Contundente · a dos manos"]],
    eq: ["Bastón", "5 dardos", "Paquete de explorador"],
    niveles: { 1: [["Artes marciales", "Usas Destreza con armas de monje y golpes desarmados (d6), y das un golpe desarmado como acción adicional."], ["Defensa sin armadura", "Sin armadura ni escudo, tu CA es 10 + Destreza + Sabiduría."]],
      2: [["Concentración del monje", "Puntos de concentración (= nivel) para Ráfaga de golpes, Defensa paciente y Paso del viento."], ["Movimiento sin armadura", "+3 m de velocidad sin armadura."], ["Metabolismo extraordinario", "Al tirar iniciativa recuperas tus puntos de concentración y PG (una vez por descanso largo)."]],
      3: [["Desviar ataques", "Reacción: reduces el daño de un ataque que te alcanza."], ["Guerrero de la Mano abierta", "Subclase: derribar y empujar con tus golpes."]] } },
  paladin: { n: "Paladín", d: "Guerrero santo unido por un juramento, que cura y castiga con poder divino.", dg: 10, elige: 2,
    sk: ["atle", "insi", "inti", "medi", "pers", "reli"], armas: [["Espada larga", "fue", "1d8", "Cortante"], ["Jabalina", "fue", "1d6", "Perforante · arrojadiza"]],
    eq: ["Cota de malla", "Escudo", "Espada larga", "6 jabalinas", "Símbolo sagrado"],
    niveles: { 1: [["Imposición de manos", "Reserva de curación de 5 × nivel PG que repartes al tocar."], ["Lanzamiento de conjuros", "Preparas conjuros de paladín; Carisma es tu característica mágica."], ["Maestría con armas", "Usas la propiedad de maestría de dos armas."]],
      2: [["Estilo de combate", "Una especialidad de combate (defensa, duelo, gran arma…)."], ["Castigo del paladín", "Siempre tienes preparado Castigo divino: +2d8 radiante al impactar gastando un espacio."]],
      3: [["Canalizar divinidad", "Sentido divino y los poderes de tu juramento."], ["Juramento de Devoción", "Subclase: arma sagrada."]] } },
  explorador: { n: "Explorador", d: "Cazador de las tierras salvajes que combina armas, sigilo y magia natural.", dg: 10, elige: 3,
    sk: ["atle", "insi", "inve", "natu", "perc", "sigi", "supe"], armas: [["Arco largo", "des", "1d8", "Perforante · 45 m"], ["Espada corta", "des", "1d6", "Perforante · ligera"]],
    eq: ["Armadura de cuero tachonado", "Arco largo con 20 flechas", "Dos espadas cortas"],
    niveles: { 1: [["Lanzamiento de conjuros", "Preparas conjuros de explorador; Sabiduría es tu característica mágica."], ["Enemigo predilecto", "Siempre tienes preparado Marca del cazador y lo lanzas gratis 2 veces por descanso largo."], ["Maestría con armas", "Usas la propiedad de maestría de dos armas."]],
      2: [["Explorador experto", "Pericia en una habilidad y dos idiomas más."], ["Estilo de combate", "Una especialidad de combate (arquería, dos armas…)."]],
      3: [["Cazador", "Subclase: daño extra contra presas heridas."]] } },
  picaro: { n: "Pícaro", d: "Rápido, sigiloso y certero; encuentra el punto débil.", dg: 8, elige: 4,
    sk: ["acro", "atle", "enga", "insi", "inti", "inve", "perc", "pers", "mano", "sigi"], armas: [["Estoque", "des", "1d8", "Perforante · sutil"], ["Arco corto", "des", "1d6", "Perforante · 24 m"]],
    eq: ["Armadura de cuero", "Estoque", "Arco corto con 20 flechas", "Herramientas de ladrón"],
    niveles: { 1: [["Pericia", "Duplicas tu bonificador de competencia en dos habilidades."], ["Ataque furtivo", "Una vez por turno haces 1d6 extra si tienes ventaja o un aliado junto al objetivo."], ["Jerga de ladrones", "Conoces el idioma secreto de los ladrones."]],
      2: [["Acción astuta", "Corres, te retiras o te escondes como acción adicional."]],
      3: [["Ladrón", "Subclase: manos rápidas."], ["Puntería firme", "Si no te mueves, tienes ventaja en tu siguiente ataque."]] } },
  hechicero: { n: "Hechicero", d: "Lanzador con magia en la sangre, que la moldea a voluntad.", dg: 6, elige: 2,
    sk: ["arca", "enga", "insi", "inti", "pers", "reli"], armas: [["Lanza", "fue", "1d6", "Perforante · arrojadiza"], ["Daga", "des", "1d4", "Perforante · arrojadiza"]],
    eq: ["Lanza", "2 dagas", "Foco arcano"],
    niveles: { 1: [["Lanzamiento de conjuros", "Conjuros de hechicero; Carisma es tu característica mágica."], ["Hechicería innata", "Acción adicional: durante 1 minuto tus conjuros tienen +1 a la CD y ventaja al atacar. 2 usos por descanso largo."]],
      2: [["Fuente de magia", "Puntos de hechicería (= nivel) para crear espacios de conjuro o recuperarlos."], ["Metamagia", "Dos opciones para alterar tus conjuros (sutil, rápido, ampliado…)."]],
      3: [["Hechicería dracónica", "Subclase: resistencia y CA natural."]] } },
  brujo: { n: "Brujo", d: "Pactó con un ser poderoso a cambio de magia e invocaciones.", dg: 8, elige: 2,
    sk: ["arca", "enga", "hist", "inti", "inve", "natu", "reli"], armas: [["Daga", "des", "1d4", "Perforante · arrojadiza"], ["Hoz", "fue", "1d4", "Cortante · ligera"]],
    eq: ["Armadura de cuero", "Hoz", "2 dagas", "Foco arcano"],
    niveles: { 1: [["Invocaciones sobrenaturales", "Un poder de tu pacto, como Pacto del tomo o Explosión agonizante."], ["Magia del pacto", "Pocos espacios de conjuro que se recuperan con un descanso corto; Carisma es tu característica mágica."]],
      2: [["Astucia mágica", "Una vez por descanso largo recuperas la mitad de tus espacios de pacto con 1 minuto de ritual."]],
      3: [["Patrón Infernal", "Subclase: PG temporales al derrotar enemigos."]] } },
  mago: { n: "Mago", d: "Estudioso de lo arcano: su poder está en el libro de conjuros.", dg: 6, elige: 2,
    sk: ["arca", "hist", "insi", "inve", "medi", "reli"], armas: [["Bastón", "fue", "1d6", "Contundente"], ["Daga", "des", "1d4", "Perforante · arrojadiza"]],
    eq: ["Libro de conjuros", "Bastón", "Bolsa de componentes", "Túnica"],
    niveles: { 1: [["Lanzamiento de conjuros", "Preparas conjuros de tu libro; Inteligencia es tu característica mágica."], ["Ritualista", "Lanzas como ritual cualquier conjuro ritual de tu libro."], ["Recuperación arcana", "Tras un descanso corto recuperas espacios de conjuro de bajo nivel."]],
      2: [["Erudito", "Pericia en una habilidad de conocimiento (Arcanos, Historia, Investigación…)."]],
      3: [["Evocador", "Subclase: sabio de la evocación (copiar evocaciones cuesta menos) y truco potente (tus trucos con salvación hacen la mitad aunque la superen)."]] } },
};
for (const [k, c] of Object.entries(CLASES)) c.niveles = { ...c.niveles, ...(N10_2024[k] || {}), ...(N20_2024[k] || {}) };

// ---------- Clases nuevas para la hoja del prototipo (formato de su objeto CL) ----------
// ca(modDes) devuelve la clase de armadura con el equipo inicial. slots: espacios por nivel (índice = nivel).
const MEDIO = [[], [2], [2], [3], [3], [4, 2], [4, 2], [4, 3], [4, 3], [4, 3, 2], [4, 3, 2], [4, 3, 3], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2], [4, 3, 3, 3, 2]];
const PACTO = [[], [1], [2], [0, 2], [0, 2], [0, 0, 2], [0, 0, 2], [0, 0, 0, 2], [0, 0, 0, 2], [0, 0, 0, 0, 2], [0, 0, 0, 0, 2], ...Array(6).fill([0, 0, 0, 0, 3]), ...Array(4).fill([0, 0, 0, 0, 4])];
const MEDIO_2014 = [[], [], [2], [3], [3], [4, 2], [4, 2], [4, 3], [4, 3], [4, 3, 2], [4, 3, 2], [4, 3, 3], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2], [4, 3, 3, 3, 2]]; // reglas de 2014: paladín y explorador empiezan a lanzar en nivel 2
export const CL_EXTRA = {
  barbaro: { n: "Bárbaro", dg: 12, saves: ["fue", "con"], ca: (d) => 12 + d, acts: [
    { n: "Gran hacha", t: "ataque", ab: "fue", d: "1d12", arma: 1, desc: "Ataque cuerpo a cuerpo a dos manos, daño cortante." },
    { n: "Jabalina", t: "ataque", ab: "fue", d: "1d6", arma: 1, desc: "Arrojadiza a 9 m, daño perforante." },
    { n: "Furia", t: "efecto", rec: 1, desc: "Ventaja en Fuerza, +2 al daño y resistencia a daño físico durante 1 minuto." },
    { n: "Ataque temerario", t: "efecto", desc: "Ventaja en tus ataques este turno; los ataques contra ti también la tienen." }] },
  bardo: { n: "Bardo", dg: 8, saves: ["des", "car"], cast: "car", ca: (d) => 11 + d, acts: [
    { n: "Estoque", t: "ataque", ab: "des", d: "1d8", arma: 1, desc: "Ataque cuerpo a cuerpo con sutileza." },
    { n: "Burla dañina", lv: 0, t: "salv", sv: "sab", d: "1d6", desc: "Un insulto mágico que hiere y distrae." },
    { n: "Palabra curativa", lv: 1, t: "cura", d: "2d4", mod: 1, desc: "Acción adicional: curas a un aliado que veas a 18 m." },
    { n: "Susurros disonantes", lv: 1, t: "salv", sv: "sab", d: "3d6", mitad: 1, desc: "Una melodía que solo oye el objetivo y le obliga a huir." },
    { n: "Inspiración bárdica", t: "efecto", desc: "Un aliado gana un d6 para sumar a una prueba." }] },
  druida: { n: "Druida", dg: 8, saves: ["int", "sab"], cast: "sab", ca: (d) => 13 + d, acts: [
    { n: "Bastón", t: "ataque", ab: "fue", d: "1d6", arma: 1, desc: "Ataque cuerpo a cuerpo, daño contundente." },
    { n: "Producir llama", lv: 0, t: "ataque", ab: "cast", d: "1d8", desc: "Una llama en tu mano que ilumina o lanzas a 18 m." },
    { n: "Curar heridas", lv: 1, t: "cura", d: "2d8", mod: 1, desc: "Curas a una criatura que tocas." },
    { n: "Ola atronadora", lv: 1, t: "salv", sv: "con", d: "2d8", mitad: 1, desc: "Onda de choque en un cubo de 4,5 m que empuja." },
    { n: "Forma salvaje", t: "efecto", rec: 1, desc: "Te transformas en una bestia que hayas visto." }] },
  monje: { n: "Monje", dg: 8, saves: ["fue", "des"], ca: (d) => 12 + d, acts: [
    { n: "Golpe desarmado", t: "ataque", ab: "des", d: "1d6", arma: 1, desc: "Puñetazo o patada con artes marciales." },
    { n: "Bastón", t: "ataque", ab: "des", d: "1d8", arma: 1, desc: "Arma de monje a dos manos." },
    { n: "Ráfaga de golpes", t: "efecto", desc: "1 punto de concentración: dos golpes desarmados como acción adicional." },
    { n: "Defensa paciente", t: "efecto", desc: "Acción adicional: Retirarse (o Esquivar gastando concentración)." }] },
  paladin: { n: "Paladín", dg: 10, saves: ["sab", "car"], cast: "car", slots: MEDIO, slots2014: MEDIO_2014, ca: () => 18, acts: [
    { n: "Espada larga", t: "ataque", ab: "fue", d: "1d8", arma: 1, desc: "Ataque cuerpo a cuerpo, daño cortante." },
    { n: "Jabalina", t: "ataque", ab: "fue", d: "1d6", arma: 1, desc: "Arrojadiza a 9 m." },
    { n: "Castigo divino", lv: 1, t: "efecto", desc: "Al impactar: +2d8 de daño radiante." },
    { n: "Bendición", lv: 1, t: "efecto", desc: "Hasta tres aliados suman 1d4 a ataques y salvaciones." },
    { n: "Imposición de manos", t: "efecto", desc: "Curas PG de tu reserva (5 × nivel) al tocar." }] },
  explorador: { n: "Explorador", dg: 10, saves: ["fue", "des"], cast: "sab", slots: MEDIO, slots2014: MEDIO_2014, ca: (d) => 12 + d, acts: [
    { n: "Arco largo", t: "ataque", ab: "des", d: "1d8", arma: 1, desc: "Ataque a distancia, 45 m." },
    { n: "Espada corta", t: "ataque", ab: "des", d: "1d6", arma: 1, desc: "Ataque cuerpo a cuerpo, ligera." },
    { n: "Marca del cazador", lv: 1, t: "efecto", desc: "Marcas a una presa: +1d6 de daño cuando la golpeas." },
    { n: "Curar heridas", lv: 1, t: "cura", d: "2d8", mod: 1, desc: "Curas a una criatura que tocas." }] },
  hechicero: { n: "Hechicero", dg: 6, saves: ["con", "car"], cast: "car", ca: (d) => 10 + d, acts: [
    { n: "Descarga de fuego", lv: 0, t: "ataque", ab: "cast", d: "1d10", desc: "Una mota de fuego a 36 m." },
    { n: "Proyectil mágico", lv: 1, t: "auto", d: "1d4+1", x: 3, desc: "Tres dardos de fuerza que nunca fallan." },
    { n: "Manos ardientes", lv: 1, t: "salv", sv: "des", d: "3d6", mitad: 1, desc: "Un cono de llamas de 4,5 m." },
    { n: "Escudo", lv: 1, t: "efecto", desc: "Reacción: +5 a la CA hasta tu siguiente turno." }] },
  brujo: { n: "Brujo", dg: 8, saves: ["sab", "car"], cast: "car", slots: PACTO, ca: (d) => 11 + d, acts: [
    { n: "Explosión sobrenatural", lv: 0, t: "ataque", ab: "cast", d: "1d10", desc: "Un rayo de energía crepitante a 36 m." },
    { n: "Daga", t: "ataque", ab: "des", d: "1d4", arma: 1, desc: "Ataque cuerpo a cuerpo o arrojadiza." },
    { n: "Maleficio", lv: 1, t: "efecto", desc: "Maldices a un objetivo: +1d6 necrótico al golpearlo." },
    { n: "Reprensión infernal", lv: 1, t: "salv", sv: "des", d: "2d10", mitad: 1, desc: "Reacción: llamas para quien te dañó." }] },
};
