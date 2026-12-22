// Reglas de 2014 para la hoja de 5.ª edición: datos del SRD 5.1 (CC BY 4.0), resumidos con texto propio.
// This work includes material taken from the System Reference Document 5.1 ("SRD 5.1") by Wizards of the
// Coast LLC. The SRD 5.1 is licensed under the Creative Commons Attribution 4.0 International License.
// Alcance actual: niveles 1 a 10 (los rasgos de 4 a 10 están en niveles10.js). Solo razas, subrazas, trasfondo y subclases que trae el SRD 5.1.

import { CLASES as CLASES_2024 } from "./srd.js?v=0.43.0";
import { N10_2014 } from "./niveles10.js?v=0.43.0";
import { N20_2014 } from "./niveles20.js?v=0.43.0";

// ---------- Razas ----------
// bon: bonificadores fijos de característica; libres: cuántos +1 eliges tú (semielfo);
// sk: habilidades que da la raza; skExtra: habilidades libres extra; pgExtra: PG extra por nivel.
export const RAZAS = [
  { n: "Enano de las colinas", d: "Robustos y tenaces, forjados en montañas y minas.", bon: { con: 2, sab: 1 }, pgExtra: 1,
    m: "Con +2, Sab +1 · visión en la oscuridad 18 m · resistencia al veneno · +1 PG por nivel · velocidad 7,5 m",
    r: [["Visión en la oscuridad", "Ves en penumbra hasta 18 m."], ["Resistencia enana", "Ventaja en salvaciones contra veneno y resistencia al daño de veneno."], ["Entrenamiento de combate enano", "Competencia con hachas de batalla, hachas de mano y martillos."], ["Afinidad con la piedra", "Doble competencia en Historia para saber el origen de trabajos en piedra."], ["Dureza enana", "Tus PG máximos aumentan en 1 por nivel."]] },
  { n: "Alto elfo", d: "Longevos y de sentidos finos, con un lazo antiguo con la magia.", bon: { des: 2, int: 1 }, sk: ["perc"],
    m: "Des +2, Int +1 · visión en la oscuridad 18 m · competencia en Percepción · truco de mago · trance",
    r: [["Visión en la oscuridad", "Ves en penumbra hasta 18 m."], ["Sentidos agudos", "Competencia en Percepción."], ["Linaje feérico", "Ventaja contra quedar hechizado; la magia no puede dormirte."], ["Trance", "Meditas 4 horas en lugar de dormir 8."], ["Entrenamiento élfico", "Competencia con espada larga, espada corta, arco corto y arco largo."], ["Truco", "Conoces un truco de mago (Inteligencia)."]] },
  { n: "Mediano piesligeros", d: "Pequeños, discretos y con una suerte que roza lo increíble.", bon: { des: 2, car: 1 },
    m: "Des +2, Car +1 · repite los 1 naturales · ventaja contra asustado · se esconde tras otros",
    r: [["Suerte", "Si sacas un 1 en el d20 de un ataque, prueba o salvación, vuelves a tirar y usas el nuevo resultado."], ["Valiente", "Ventaja en salvaciones para no quedar asustado."], ["Agilidad mediana", "Puedes moverte a través del espacio de criaturas más grandes."], ["Sigilo natural", "Puedes esconderte detrás de una criatura al menos un tamaño mayor."]] },
  { n: "Humano", d: "Versátiles y ambiciosos, se adaptan a cualquier tierra y oficio.", bon: { fue: 1, des: 1, con: 1, int: 1, sab: 1, car: 1 },
    m: "+1 a todas las características · un idioma extra",
    r: [["Versatilidad humana", "+1 a todas tus puntuaciones de característica."], ["Idiomas", "Común y un idioma extra a tu elección."]] },
  { n: "Dracónido", d: "Herederos de los dragones, con escamas y aliento elemental.", bon: { fue: 2, car: 1 },
    m: "Fue +2, Car +1 · arma de aliento 2d6 (1 vez por descanso) · resistencia según tu dragón",
    r: [["Ascendencia dracónica", "Eliges un tipo de dragón; define el daño y la forma de tu aliento y tu resistencia."], ["Arma de aliento", "Acción: salvación (CD 8 + Con + competencia) o 2d6 de daño, mitad si la supera. Una vez por descanso corto o largo."], ["Resistencia al daño", "Resistencia al tipo de daño de tu ascendencia."]] },
  { n: "Gnomo de las rocas", d: "Curiosos e inventivos, con una chispa mágica natural.", bon: { int: 2, con: 1 },
    m: "Int +2, Con +1 · ventaja en salvaciones de Int, Sab y Car contra magia · visión en la oscuridad 18 m · artilugios",
    r: [["Visión en la oscuridad", "Ves en penumbra hasta 18 m."], ["Astucia gnoma", "Ventaja en salvaciones de Inteligencia, Sabiduría y Carisma contra magia."], ["Saber de artífice", "Doble competencia en Historia sobre objetos mágicos y mecanismos."], ["Manitas", "Con herramientas de hojalatero construyes pequeños artilugios."]] },
  { n: "Semielfo", d: "Entre dos mundos, con el encanto de los elfos y el empuje humano.", bon: { car: 2 }, libres: 2, skExtra: 2,
    m: "Car +2 y +1 a otras dos · 2 habilidades a elegir · visión en la oscuridad 18 m · linaje feérico",
    r: [["Visión en la oscuridad", "Ves en penumbra hasta 18 m."], ["Linaje feérico", "Ventaja contra quedar hechizado; la magia no puede dormirte."], ["Versatilidad con habilidades", "Competencia en dos habilidades a tu elección."]] },
  { n: "Semiorco", d: "Fuertes y resistentes, con una furia que no se apaga.", bon: { fue: 2, con: 1 }, sk: ["inti"],
    m: "Fue +2, Con +1 · aguante (quedas a 1 PG, 1 vez por descanso largo) · críticos con un dado extra · Intimidación",
    r: [["Visión en la oscuridad", "Ves en penumbra hasta 18 m."], ["Amenazador", "Competencia en Intimidación."], ["Aguante incansable", "Una vez por descanso largo, si caes a 0 PG sin morir, quedas a 1 PG."], ["Ataques salvajes", "En un crítico cuerpo a cuerpo tiras un dado de daño del arma más."]] },
  { n: "Tiflin", d: "Marcados por un legado infernal, con magia innata.", bon: { car: 2, int: 1 },
    m: "Car +2, Int +1 · resistencia al fuego · Taumaturgia (y Reprensión infernal a nivel 3) · visión en la oscuridad 18 m",
    r: [["Visión en la oscuridad", "Ves en penumbra hasta 18 m."], ["Resistencia infernal", "Resistencia al daño de fuego."], ["Legado infernal", "Conoces Taumaturgia; a nivel 3 lanzas Reprensión infernal una vez por descanso largo (Carisma)."]] },
];

// ---------- Trasfondos ----------
// El SRD 5.1 trae un trasfondo (Acólito) y la regla para crear uno propio.
export const TRASFONDOS = [
  { n: "Acólito", d: "Serviste en un templo; conoces ritos, plegarias y a la gente que acude a ellos.", sk: ["insi", "reli"],
    dote: "Refugio de los fieles", doteTipo: "Rasgo de trasfondo", doteD: "Tú y tus compañeros recibís cuidados y cobijo en templos de tu fe.",
    eq: ["Símbolo sagrado", "Libro de oraciones", "5 varitas de incienso", "Vestiduras", "Ropa común", "15 po"] },
  { n: "Personalizado", d: "Tu propio trasfondo: eliges dos habilidades y acuerdas un rasgo con el máster.", sk: [], libre: 2,
    dote: "Rasgo de trasfondo", doteTipo: "Rasgo de trasfondo", doteD: "Acuérdalo con el máster.",
    eq: ["Ropa común", "Un recuerdo de tu pasado", "10 po"] },
];

// ---------- Clases: mismas competencias y equipo; cambian los rasgos de nivel 1 a 3 ----------
const N14 = {
  barbaro: {
    1: [["Furia", "Acción adicional: ventaja en pruebas y salvaciones de Fuerza, +2 al daño cuerpo a cuerpo con Fuerza y resistencia a daño contundente, cortante y perforante. 2 usos por descanso largo (3 a nivel 3)."], ["Defensa sin armadura", "Sin armadura, tu CA es 10 + Des + Con."]],
    2: [["Ataque temerario", "Atacas con ventaja este turno; los ataques contra ti también la tienen."], ["Sentido del peligro", "Ventaja en salvaciones de Destreza contra efectos que puedes ver."]],
    3: [["Senda del Berserker", "Subclase: frenesí, un ataque extra como acción adicional mientras estás en furia (te agota después)."]] },
  bardo: {
    1: [["Lanzamiento de conjuros", "Conjuros de bardo; Carisma es tu característica mágica."], ["Inspiración bárdica (d6)", "Acción adicional: un aliado gana un d6 para una prueba, ataque o salvación. Usos = mod. de Carisma por descanso largo."]],
    2: [["Aprendiz de todo", "Sumas la mitad de tu competencia a pruebas sin competencia."], ["Canción de descanso", "En un descanso corto, los aliados que gasten dados de golpe recuperan 1d6 PG extra."]],
    3: [["Colegio del Saber", "Subclase: tres competencias de habilidad más y Palabras cortantes."], ["Pericia", "Duplicas la competencia en dos habilidades."]] },
  clerigo: {
    1: [["Lanzamiento de conjuros", "Preparas conjuros divinos; Sabiduría es tu característica mágica."], ["Dominio de la Vida", "Subclase: competencia con armadura pesada y Discípulo de la vida (curas 2 + nivel del conjuro extra)."]],
    2: [["Canalizar divinidad", "Una vez por descanso: Expulsar muertos vivientes o Preservar la vida (repartes 5 × nivel PG)."]],
    3: [["Conjuros de nivel 2", "Accedes a conjuros de nivel 2."]] },
  druida: {
    1: [["Druídico", "Conoces el idioma secreto de los druidas."], ["Lanzamiento de conjuros", "Preparas conjuros de druida; Sabiduría es tu característica mágica."]],
    2: [["Forma salvaje", "Te transformas en una bestia que hayas visto (VD 1/4, sin volar ni nadar). 2 usos por descanso corto."], ["Círculo de la Tierra", "Subclase: un truco extra y Recuperación natural (recuperas espacios en un descanso corto)."]],
    3: [["Conjuros de círculo", "Conjuros siempre preparados según tu territorio."]] },
  guerrero: {
    1: [["Estilo de combate", "Una especialidad: defensa (+1 CA), duelo (+2 al daño a una mano), arquería (+2 a distancia)…"], ["Segundo aliento", "Acción adicional: recuperas 1d10 + nivel PG. Una vez por descanso corto."]],
    2: [["Oleada de acción", "Una vez por descanso corto ganas una acción extra en tu turno."]],
    3: [["Campeón", "Subclase: críticos con 19–20."]] },
  monje: {
    1: [["Defensa sin armadura", "Sin armadura ni escudo, tu CA es 10 + Des + Sab."], ["Artes marciales", "Usas Destreza con armas de monje y golpes desarmados (d4), y das un golpe desarmado como acción adicional."]],
    2: [["Ki", "Puntos de ki (= nivel) para Ráfaga de golpes, Defensa paciente y Paso del viento."], ["Movimiento sin armadura", "+3 m de velocidad sin armadura."]],
    3: [["Camino de la Mano abierta", "Subclase: tus golpes de Ráfaga derriban, empujan o impiden reacciones."], ["Desviar proyectiles", "Reacción: reduces el daño de un ataque a distancia y puedes devolverlo."]] },
  paladin: {
    1: [["Sentido divino", "Detectas celestiales, infernales y muertos vivientes cercanos. Usos = 1 + mod. de Carisma."], ["Imposición de manos", "Reserva de curación de 5 × nivel PG que repartes al tocar."]],
    2: [["Estilo de combate", "Una especialidad de combate (defensa, duelo, gran arma…)."], ["Lanzamiento de conjuros", "Preparas conjuros de paladín; Carisma es tu característica mágica."], ["Castigo divino", "Al acertar, gastas un espacio para sumar 2d8 radiante (+1d8 por nivel de espacio)."]],
    3: [["Salud divina", "Eres inmune a las enfermedades."], ["Juramento de Devoción", "Subclase: Canalizar divinidad con Arma sagrada y Expulsar a los impíos."]] },
  explorador: {
    1: [["Enemigo predilecto", "Ventaja para rastrear y recordar datos de un tipo de enemigo elegido."], ["Explorador nato", "En tu terreno predilecto viajas, rastreas y buscas comida mejor."]],
    2: [["Estilo de combate", "Una especialidad de combate (arquería, dos armas…)."], ["Lanzamiento de conjuros", "Conoces conjuros de explorador; Sabiduría es tu característica mágica."]],
    3: [["Cazador", "Subclase: Presa del cazador (por ejemplo 1d8 extra a un objetivo herido)."], ["Consciencia primigenia", "Gastas un espacio para sentir ciertos tipos de criaturas cerca."]] },
  picaro: {
    1: [["Pericia", "Duplicas tu bonificador de competencia en dos habilidades."], ["Ataque furtivo", "Una vez por turno haces 1d6 extra (2d6 a nivel 3) si tienes ventaja o un aliado al lado del objetivo."], ["Jerga de ladrones", "Lenguaje secreto de señales y palabras."]],
    2: [["Acción astuta", "Corres, te retiras o te escondes como acción adicional."]],
    3: [["Ladrón", "Subclase: Manos rápidas y Trepador experto."]] },
  hechicero: {
    1: [["Lanzamiento de conjuros", "Conjuros de hechicero; Carisma es tu característica mágica."], ["Linaje dracónico", "Subclase: hablas dracónico, +1 PG por nivel y CA 13 + Des sin armadura."]],
    2: [["Fuente de magia", "Puntos de hechicería (= nivel) para crear espacios de conjuro o recuperarlos."]],
    3: [["Metamagia", "Dos opciones para alterar tus conjuros (sutil, rápido, ampliado…)."]] },
  brujo: {
    1: [["Patrón Infernal", "Subclase: al dejar a 0 PG a un enemigo ganas PG temporales (mod. de Carisma + nivel)."], ["Magia del pacto", "Pocos espacios de conjuro que se recuperan en un descanso corto; Carisma es tu característica mágica."]],
    2: [["Invocaciones sobrenaturales", "Dos poderes de tu pacto, como Explosión agonizante."]],
    3: [["Don del pacto", "Pacto de la cadena (familiar), de la hoja (arma) o del tomo (trucos extra)."]] },
  mago: {
    1: [["Lanzamiento de conjuros", "Preparas conjuros de tu libro; Inteligencia es tu característica mágica."], ["Recuperación arcana", "Una vez al día, tras un descanso corto recuperas espacios de conjuro."]],
    2: [["Escuela de Evocación", "Subclase: copiar evocaciones cuesta la mitad y Esculpir conjuros protege a tus aliados."]],
    3: [["Conjuros de nivel 2", "Accedes a conjuros de nivel 2."]] },
};

export const CLASES = Object.fromEntries(Object.entries(CLASES_2024).map(([k, c]) => [k, { ...c, niveles: { ...N14[k], ...(N10_2014[k] || {}), ...(N20_2014[k] || {}) } }]));
