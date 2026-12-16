// Generador de nombres e ideas de trasfondo con tablas aleatorias (texto propio, sin IA).
const al = (xs) => xs[Math.floor(Math.random() * xs.length)];
const may = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const NOMBRES = {
  humano: { n: ["Aldren", "Bruna", "Casimir", "Delia", "Edmar", "Fiora", "Galen", "Hilda", "Ismael", "Jorvik", "Lucía", "Marek", "Nerea", "Orsino", "Petra", "Quillan", "Rosalba", "Sancho", "Tamsin", "Ulrico", "Valeria", "Ximena", "Yago", "Zoraida"],
    a: ["del Molino", "Tresvados", "Piedralba", "Montefrío", "Cardoso", "de la Vega Rota", "Varela", "Hornoviejo", "Salcedo", "Brezal"] },
  elfo: { s1: ["Ae", "Lir", "Tha", "Ser", "Ely", "Ith", "Nae", "Cae", "Fae", "Sil"], s2: ["ien", "wen", "ion", "ara", "ril", "ael", "andor", "iel", "essa", "orin"],
    a: ["Hojaclara", "Lunaserena", "Vientoalto", "Rocío de Plata", "Ramaquieta", "Estrella Tardía"] },
  enano: { s1: ["Bor", "Dur", "Grim", "Thra", "Kil", "Bal", "Hel", "Dag", "Ror", "Vis"], s2: ["in", "ak", "rik", "gar", "dis", "na", "run", "di", "grid", "mund"],
    a: ["Puñohierro", "Barbagris", "Yunquefirme", "Piedrahonda", "Martillo Lento", "Forjaoscura"] },
  mediano: { n: ["Tobi", "Mirta", "Pip", "Lula", "Rosco", "Bela", "Nilo", "Fina", "Cardo", "Malva", "Teo", "Lina"],
    a: ["Silbapiedra", "Colinaverde", "Pasoligero", "Buenpan", "Hierbabuena", "Tejadorojo"] },
  orco: { s1: ["Gro", "Kar", "Thok", "Ur", "Mog", "Vra", "Shu", "Dra", "Bru", "Ka"], s2: ["ga", "ak", "ush", "tha", "ruk", "gar", "na", "zog", "mar", "ka"],
    a: ["la Roja", "Rompecadenas", "Tres Cicatrices", "Colmillo Quieto", "Voz de Trueno"] },
  tiflin: { n: ["Esperanza", "Ceniza", "Pesar", "Brasa", "Silencio", "Promesa", "Rumor", "Lamento", "Fortuna", "Vigilia"],
    s1: ["Vel", "Mal", "Zar", "Ny", "Ak", "Sor", "Kal", "Mor"], s2: ["ka", "ix", "eth", "ora", "ith", "ael", "vas", "una"] },
  draconido: { s1: ["Ar", "Bal", "Kri", "Med", "Sor", "Tor", "Gha", "Vor", "Ur", "Nal"], s2: ["jhan", "ash", "iv", "rash", "ux", "thar", "ra", "esh", "inn"],
    a: ["del clan Kerrhyl", "del clan Ophinshtal", "del clan Turnuroth", "del clan Vayemniri"] },
  gnomo: { s1: ["Bim", "Fen", "Nim", "Orl", "Wil", "Zan", "Ti", "Pol", "Gim", "Ros"], s2: ["ble", "dle", "wick", "nok", "ri", "pip", "mo", "zel"],
    a: ["Ruedadentada", "Chispalegre", "Tuercafina", "Cazanubes", "Muellerojo"] },
};
const GRUPO = (e) => {
  const t = String(e || "").toLowerCase();
  if (/elf/.test(t)) return "elfo"; if (/enan/.test(t)) return "enano"; if (/median/.test(t)) return "mediano";
  if (/orc|goliat/.test(t)) return "orco"; if (/tiefl|tiflin/.test(t)) return "tiflin"; if (/drac/.test(t)) return "draconido"; if (/gnom/.test(t)) return "gnomo";
  return "humano";
};
export function nombreAlAzar(especie) {
  const g = NOMBRES[GRUPO(especie)];
  const pila = g.n && (!g.s1 || Math.random() < 0.5) ? al(g.n) : may(al(g.s1) + al(g.s2));
  return g.a && Math.random() < 0.8 ? `${pila} ${al(g.a)}` : pila;
}

const APARIENCIA = ["Una cicatriz fina le cruza la ceja izquierda.", "Lleva el pelo trenzado con cuentas de hueso.", "Tiene las manos manchadas de tinta que nunca sale del todo.", "Viste ropa remendada con telas de colores que no combinan.",
  "Siempre huele a humo de leña y a hierbas secas.", "Le falta la punta de una oreja.", "Sus ojos cambian de color con la luz.", "Usa un sombrero enorme que heredó de alguien.", "Camina con un bastón que no necesita.", "Tiene un tatuaje que se niega a explicar."];
const PERSONALIDAD = ["Cuenta chistes malos cuando está nervioso.", "Agradece cada comida como si fuera la última.", "No soporta ver a alguien comer solo.", "Lo apunta todo en un cuaderno, incluso lo que no importa.",
  "Habla con los animales y espera respuesta.", "Desconfía de cualquiera que sonría demasiado.", "Colecciona piedras con formas raras.", "Siempre quiere saber la historia de cada lugar.", "Duerme con las botas puestas.", "Repite refranes de su abuela, casi siempre mal."];
const IDEAL = ["Libertad: nadie debería vivir encadenado, ni por hierro ni por deudas.", "Lealtad: a los míos no se les deja atrás.", "Conocimiento: entender algo es la mejor forma de no temerle.", "Justicia: el que la hace, la paga, sea quien sea.",
  "Ambición: algún día mi nombre estará en una canción.", "Comunidad: un pueblo unido aguanta cualquier invierno.", "Redención: todavía puedo compensar lo que hice.", "Equilibrio: ni todo luz, ni todo sombra."];
const VINCULO = ["Le debo la vida a una curandera de mi aldea y algún día se la pagaré.", "Busco a mi hermano, que se fue con una caravana y no volvió.", "Guardo la llave de una puerta que todavía no encontré.", "Protejo a los niños del orfanato donde crecí.",
  "Mi antiguo maestro me espera para una última lección.", "Juré recuperar la espada de mi familia.", "Una carta sin abrir me acompaña desde hace años.", "Tengo una deuda con alguien peligroso."];
const DEFECTO = ["No sé decir que no a una apuesta.", "Miento por costumbre, aunque no haga falta.", "Me cuesta pedir ayuda, incluso cuando la necesito.", "Me ofendo con facilidad si dudan de mí.",
  "Gasto el oro tan rápido como llega.", "Confío demasiado en quien me halaga.", "Huyo de los problemas en vez de enfrentarlos.", "Guardo rencor durante años."];
const GANCHO = ["Dejó su hogar después de que una tormenta se llevara todo lo que tenía.", "Fue testigo de algo que no debía ver y ahora alguien lo busca.", "Una profecía de feria le dijo que cambiaría el destino de un reino.",
  "Ganó un mapa en una partida de cartas y quiere saber adónde lleva.", "Su gremio lo expulsó por un error que no cometió.", "Sueña cada noche con una torre que nunca ha visto."];

export function ideasAlAzar() {
  return { apariencia: al(APARIENCIA), personalidad: al(PERSONALIDAD), ideales: al(IDEAL), vinculos: al(VINCULO), defectos: al(DEFECTO), historia: al(GANCHO) };
}

// Textos de partida por trasfondo (se pueden editar en el creador y en la pestaña Trasfondo).
export const TEXTO_TRASFONDO = {
  "Acólito": { personalidad: "Cita escrituras para todo, incluso para elegir la cena.", ideales: "Fe: los dioses guían a quien sabe escuchar.", vinculos: "Mi templo me acogió cuando nadie más lo hizo.", defectos: "Juzgo con dureza a quien no comparte mi fe." },
  "Criminal": { personalidad: "Siempre tengo un plan de huida, aunque esté cenando.", ideales: "Libertad: las reglas las escriben los que ya ganaron.", vinculos: "Le debo un favor a quien me sacó de la cárcel.", defectos: "Si veo algo valioso, me cuesta no llevármelo." },
  "Sabio": { personalidad: "Corrijo a la gente aunque no me lo pidan.", ideales: "Conocimiento: el saber debe ser libre para todos.", vinculos: "Busco un libro perdido que mi maestro no llegó a terminar.", defectos: "Me distraigo con cualquier misterio, aunque haya prisa." },
  "Soldado": { personalidad: "Me levanto antes del alba por pura costumbre.", ideales: "Deber: cumplo las órdenes y protejo a los míos.", vinculos: "Aún llevo la insignia de mi compañía caída.", defectos: "Obedezco a la autoridad incluso cuando se equivoca." },
};

// Ideas con IA gratuita (Pollinations, API clásica: sin cuenta ni clave, limitada por IP:
// una petición cada 45 s y 100 al día). Solo se envían especie, clase, trasfondo y nombre.
// Si falla o se pasa el límite, se usan las tablas al azar.
export async function ideasIA({ nombre, especie, clase, trasfondo }) {
  const pedido = `Eres un ayudante para crear personajes de rol de fantasía. Escribe en español neutro, con frases cortas y concretas, sin clichés ni nombres de marcas.
Personaje: ${nombre || "sin nombre"}, ${especie || "humano"}, ${clase || "aventurero"}, trasfondo ${trasfondo || "libre"}.
Responde SOLO con un objeto JSON con estas claves (cada valor, una o dos frases): "apariencia", "personalidad", "ideales", "vinculos", "defectos", "historia" (historia: 3 frases con un gancho para la aventura).`;
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 40000);
  try {
    const r = await fetch("https://text.pollinations.ai/openai", {
      method: "POST", headers: { "Content-Type": "application/json" }, signal: ctl.signal,
      body: JSON.stringify({ messages: [{ role: "user", content: pedido }], response_format: { type: "json_object" }, referrer: "mesa-de-rol-owlbear" }),
    });
    if (r.status === 402 || r.status === 429) throw new Error("La IA gratuita está ocupada (límite de una idea cada 45 segundos). Uso las tablas al azar.");
    if (!r.ok) throw new Error(`La IA no respondió (${r.status}). Uso las tablas al azar.`);
    const j = await r.json(), txt = j?.choices?.[0]?.message?.content || "";
    const o = JSON.parse(txt.slice(txt.indexOf("{"), txt.lastIndexOf("}") + 1));
    const out = {};
    for (const k of ["apariencia", "personalidad", "ideales", "vinculos", "defectos", "historia"]) if (typeof o[k] === "string") out[k] = o[k].slice(0, 600);
    if (!Object.keys(out).length) throw new Error("La IA devolvió algo raro. Uso las tablas al azar.");
    return out;
  } catch (e) {
    throw new Error(e.name === "AbortError" ? "La IA tardó demasiado. Uso las tablas al azar." : e.message);
  } finally { clearTimeout(t); }
}
