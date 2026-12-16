// Pestaña «Conjuros» de la hoja de 5.ª edición (al estilo Nivel20): CD de salvación, ataque de conjuro,
// espacios y conjuros disponibles según clase y nivel, más los poderes de especie que se lanzan.
// Conjuros de niveles 0 a 2 del SRD 5.2.1 y 5.1 (CC BY 4.0), resumidos con texto propio.

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const md = (v) => Math.floor(((v ?? 10) - 10) / 2);
const sg = (n) => (n < 0 ? "−" : "+") + Math.abs(n);
const ABN = { fue: "Fuerza", des: "Destreza", con: "Constitución", int: "Inteligencia", sab: "Sabiduría", car: "Carisma" };

// Característica mágica de cada clase.
const CAST = { bardo: "car", brujo: "car", clerigo: "sab", druida: "sab", explorador: "sab", hechicero: "car", mago: "int", paladin: "car" };
const BA = "bardo", BR = "brujo", CL = "clerigo", DR = "druida", EX = "explorador", HE = "hechicero", MA = "mago", PA = "paladin";

// t: tiempo de lanzamiento · al: alcance · du: duración · c: concentración · ti: tipo (ataque, salv, cura, auto, efecto)
// sv: salvación · d: dados (y d14 si cambia con las reglas de 2014) · dt: tipo de daño · mod: suma el modificador mágico
// x: número de proyectiles o rayos · sup: a niveles superiores.
export const CONJUROS = [
  // ---------- Trucos ----------
  { n: "Descarga de fuego", lv: 0, cl: [HE, MA], t: "Acción", al: "36 m", du: "Instantánea", ti: "ataque", d: "1d10", dt: "fuego", desc: "Lanzas una mota de fuego contra una criatura u objeto. Los objetos inflamables que no se lleven puestos prenden." },
  { n: "Rayo de escarcha", lv: 0, cl: [HE, MA], t: "Acción", al: "18 m", du: "Instantánea", ti: "ataque", d: "1d8", dt: "frío", desc: "Un haz helado. Si impacta, la velocidad del objetivo baja 3 m hasta el inicio de tu siguiente turno." },
  { n: "Agarre electrizante", lv: 0, cl: [HE, MA], t: "Acción", al: "Toque", du: "Instantánea", ti: "ataque", d: "1d8", dt: "relámpago", desc: "Ataque cuerpo a cuerpo con chispas. Si impacta, el objetivo no puede hacer ataques de oportunidad hasta su siguiente turno." },
  { n: "Toque helado", lv: 0, cl: [BR, HE, MA], t: "Acción", al: "Toque (2014: 36 m)", du: "Instantánea", ti: "ataque", d: "1d10", d14: "1d8", dt: "necrótico", desc: "Una mano espectral roba la vida del objetivo, que no puede recuperar puntos de golpe hasta el final de tu siguiente turno." },
  { n: "Salpicadura de ácido", lv: 0, cl: [HE, MA], t: "Acción", al: "18 m", du: "Instantánea", ti: "salv", sv: "des", d: "1d6", dt: "ácido", desc: "Una burbuja de ácido estalla sobre una criatura (o dos que estén a 1,5 m entre sí)." },
  { n: "Rociada venenosa", lv: 0, cl: [BR, DR, HE, MA], t: "Acción", al: "9 m (2014: 3 m)", du: "Instantánea", ti: "ataque", ti14: "salv", sv: "con", d: "1d12", dt: "veneno", desc: "Proyectas una nube tóxica. En 2024 es un ataque de conjuro; en 2014 el objetivo hace una salvación de Constitución." },
  { n: "Descarga sobrenatural", lv: 0, cl: [BR], t: "Acción", al: "36 m", du: "Instantánea", ti: "ataque", d: "1d10", dt: "fuerza", desc: "Un rayo de energía crepitante. Desde nivel 5 lanzas más rayos." },
  { n: "Llama sagrada", lv: 0, cl: [CL], t: "Acción", al: "18 m", du: "Instantánea", ti: "salv", sv: "des", d: "1d8", dt: "radiante", desc: "Fuego radiante cae sobre una criatura que veas. La cobertura no le ayuda en la salvación." },
  { n: "Burla dañina", lv: 0, cl: [BA], t: "Acción", al: "18 m", du: "Instantánea", ti: "salv", sv: "sab", d: "1d6", d14: "1d4", dt: "psíquico", desc: "Un insulto con magia. Si falla, además tiene desventaja en su siguiente tirada de ataque." },
  { n: "Producir llama", lv: 0, cl: [DR], t: "Acción adicional (2014: acción)", al: "Personal / 18 m", du: "10 minutos", ti: "ataque", d: "1d8", dt: "fuego", desc: "Una llama en tu mano que da luz. Puedes lanzarla como ataque de conjuro, lo que acaba el conjuro." },
  { n: "Shillelagh", lv: 0, cl: [DR], t: "Acción adicional", al: "Toque", du: "1 minuto", ti: "efecto", desc: "Tu garrote o bastón usa tu característica mágica para atacar y dañar, y su dado de daño pasa a d8." },
  { n: "Guía", lv: 0, cl: [CL, DR], t: "Acción", al: "Toque", du: "Concentración, 1 minuto", c: 1, ti: "efecto", d: "1d4", desc: "Un aliado suma 1d4 a una prueba de característica (en 2024, de una habilidad que elijas)." },
  { n: "Resistencia", lv: 0, cl: [CL, DR], t: "Acción", al: "Toque", du: "Concentración, 1 minuto", c: 1, ti: "efecto", d: "1d4", desc: "Un aliado reduce en 1d4 el daño recibido (2024) o suma 1d4 a una salvación (2014)." },
  { n: "Taumaturgia", lv: 0, cl: [CL], t: "Acción", al: "9 m", du: "Hasta 1 minuto", ti: "efecto", desc: "Pequeños prodigios: tu voz retumba, las llamas parpadean, el suelo tiembla levemente o se abren puertas." },
  { n: "Piedad con los moribundos", lv: 0, cl: [CL], t: "Acción (2024: adicional)", al: "Toque (2024: 4,5 m)", du: "Instantánea", ti: "efecto", desc: "Estabilizas a una criatura a 0 puntos de golpe." },
  { n: "Ilusión menor", lv: 0, cl: [BA, BR, HE, MA], t: "Acción", al: "9 m", du: "1 minuto", ti: "efecto", desc: "Creas un sonido o la imagen de un objeto pequeño. Una prueba de Investigación la descubre." },
  { n: "Luz", lv: 0, cl: [BA, CL, HE, MA], t: "Acción", al: "Toque", du: "1 hora", ti: "efecto", desc: "Un objeto emite luz brillante en 6 m y tenue 6 m más." },
  { n: "Mano de mago", lv: 0, cl: [BA, BR, HE, MA], t: "Acción", al: "9 m", du: "1 minuto", ti: "efecto", desc: "Una mano espectral manipula objetos ligeros a distancia (no ataca)." },
  { n: "Mensaje", lv: 0, cl: [BA, DR, HE, MA], t: "Acción", al: "36 m", du: "1 ronda", ti: "efecto", desc: "Susurras un mensaje a una criatura y solo ella puede responderte en voz baja." },
  { n: "Prestidigitación", lv: 0, cl: [BA, BR, HE, MA], t: "Acción", al: "3 m", du: "Hasta 1 hora", ti: "efecto", desc: "Trucos menores: limpiar, encender una vela, enfriar o calentar, una marca o un olor." },
  { n: "Reparar", lv: 0, cl: [BA, CL, DR, HE, MA], t: "1 minuto", al: "Toque", du: "Instantánea", ti: "efecto", desc: "Arreglas una rotura o rasgadura pequeña en un objeto." },
  { n: "Druidismo", lv: 0, cl: [DR], t: "Acción", al: "9 m", du: "Instantánea", ti: "efecto", desc: "Pequeños efectos naturales: predecir el tiempo, hacer brotar una flor, apagar una vela." },
  { n: "Golpe certero", lv: 0, cl: [BA, BR, HE, MA], t: "Acción", al: "Personal", du: "Instantánea", ti: "efecto", desc: "En 2024: atacas con un arma usando tu característica mágica. En 2014: ventaja en tu siguiente ataque contra un objetivo." },

  // ---------- Nivel 1 ----------
  { n: "Curar heridas", lv: 1, cl: [BA, CL, DR, EX, PA], t: "Acción", al: "Toque", du: "Instantánea", ti: "cura", d: "2d8", d14: "1d8", mod: 1, sup: "+2d8 por nivel de espacio (2014: +1d8)", desc: "Una criatura que tocas recupera puntos de golpe." },
  { n: "Palabra curativa", lv: 1, cl: [BA, CL, DR], t: "Acción adicional", al: "18 m", du: "Instantánea", ti: "cura", d: "2d4", d14: "1d4", mod: 1, sup: "+2d4 por nivel (2014: +1d4)", desc: "Una criatura que ves recupera puntos de golpe a distancia." },
  { n: "Proyectil mágico", lv: 1, cl: [HE, MA], t: "Acción", al: "36 m", du: "Instantánea", ti: "auto", x: 3, d: "1d4+1", dt: "fuerza", sup: "+1 dardo por nivel", desc: "Tres dardos de fuerza que impactan siempre; puedes repartirlos entre objetivos." },
  { n: "Manos ardientes", lv: 1, cl: [HE, MA], t: "Acción", al: "Cono de 4,5 m", du: "Instantánea", ti: "salv", sv: "des", d: "3d6", dt: "fuego", mitad: 1, sup: "+1d6 por nivel", desc: "Una lámina de llamas sale de tus manos." },
  { n: "Ola atronadora", lv: 1, cl: [BA, DR, HE, MA], t: "Acción", al: "Cubo de 4,5 m", du: "Instantánea", ti: "salv", sv: "con", d: "2d8", dt: "trueno", mitad: 1, sup: "+1d8 por nivel", desc: "Una onda de fuerza; quien falla es empujado 3 m. Se oye a 90 m." },
  { n: "Rayo guía", lv: 1, cl: [CL], t: "Acción", al: "36 m", du: "1 ronda", ti: "ataque", d: "4d6", dt: "radiante", sup: "+1d6 por nivel", desc: "Un destello de luz. Si impacta, el siguiente ataque contra el objetivo tiene ventaja." },
  { n: "Infligir heridas", lv: 1, cl: [CL], t: "Acción", al: "Toque", du: "Instantánea", ti: "salv", ti14: "ataque", sv: "con", d: "2d10", d14: "3d10", dt: "necrótico", mitad: 1, sup: "+1d10 por nivel", desc: "Energía necrótica al tocar. En 2024 es salvación de Constitución (mitad si la supera); en 2014, ataque cuerpo a cuerpo." },
  { n: "Reprensión infernal", lv: 1, cl: [BR], t: "Reacción", al: "18 m", du: "Instantánea", ti: "salv", sv: "des", d: "2d10", dt: "fuego", mitad: 1, sup: "+1d10 por nivel", desc: "Cuando una criatura te daña, la envuelves en llamas." },
  { n: "Escudo", lv: 1, cl: [HE, MA], t: "Reacción", al: "Personal", du: "1 ronda", ti: "efecto", desc: "Cuando te van a impactar: +5 a la CA hasta tu siguiente turno (también contra Proyectil mágico)." },
  { n: "Armadura de mago", lv: 1, cl: [HE, MA], t: "Acción", al: "Toque", du: "8 horas", ti: "efecto", desc: "Sin armadura, la CA base pasa a 13 + modificador de Destreza." },
  { n: "Bendecir", lv: 1, cl: [CL, PA], t: "Acción", al: "9 m", du: "Concentración, 1 minuto", c: 1, ti: "efecto", d: "1d4", sup: "+1 criatura por nivel", desc: "Hasta tres criaturas suman 1d4 a sus tiradas de ataque y salvaciones." },
  { n: "Escudo de fe", lv: 1, cl: [CL, PA], t: "Acción adicional", al: "18 m", du: "Concentración, 10 minutos", c: 1, ti: "efecto", desc: "Una criatura gana +2 a la CA." },
  { n: "Santuario", lv: 1, cl: [CL], t: "Acción adicional", al: "9 m", du: "1 minuto", ti: "efecto", desc: "Quien quiera atacar a la criatura protegida debe superar una salvación de Sabiduría o elegir otro objetivo." },
  { n: "Orden imperiosa", lv: 1, cl: [BA, CL, PA], t: "Acción", al: "18 m", du: "Instantánea", ti: "salv", sv: "sab", sup: "+1 criatura por nivel", desc: "Una orden de una palabra (acércate, suelta, huye, al suelo, quieto). Si falla, la cumple en su turno." },
  { n: "Hechizar persona", lv: 1, cl: [BA, BR, DR, HE, MA], t: "Acción", al: "9 m", du: "1 hora", ti: "salv", sv: "sab", sup: "+1 criatura por nivel", desc: "Un humanoide te ve como un conocido amistoso. Tiene ventaja si lo estás atacando." },
  { n: "Dormir", lv: 1, cl: [BA, HE, MA], t: "Acción", al: "18 m", du: "Concentración, 1 minuto (2014: 1 minuto)", ti: "efecto", d14: "5d8", desc: "En 2024, las criaturas en una esfera de 1,5 m hacen salvación de Sabiduría o quedan incapacitadas y luego dormidas. En 2014, duermes 5d8 puntos de golpe de criaturas, empezando por las más débiles." },
  { n: "Fuego feérico", lv: 1, cl: [BA, DR], t: "Acción", al: "18 m", du: "Concentración, 1 minuto", c: 1, ti: "salv", sv: "des", desc: "Las criaturas del cubo de 6 m que fallen brillan: los ataques contra ellas tienen ventaja y no pueden volverse invisibles." },
  { n: "Enmarañar", lv: 1, cl: [DR, EX], t: "Acción", al: "27 m", du: "Concentración, 1 minuto", c: 1, ti: "salv", sv: "fue", desc: "Plantas que atrapan en un cuadrado de 6 m: quien falle queda apresado." },
  { n: "Marca del cazador", lv: 1, cl: [EX], t: "Acción adicional", al: "27 m", du: "Concentración, 1 hora", c: 1, ti: "efecto", d: "1d6", dt: "fuerza (2014: del arma)", desc: "Marcas a una presa: tus ataques con arma le hacen 1d6 extra y tienes ventaja para encontrarla." },
  { n: "Castigo divino", lv: 1, cl: [PA], t: "Acción adicional (al impactar)", al: "Personal", du: "Instantánea", ti: "efecto", d: "2d8", dt: "radiante", sup: "+1d8 por nivel", desc: "En 2024 es un conjuro: tras impactar con un arma, sumas 2d8 radiante (+1d8 contra infernales y muertos vivientes). En 2014 es un rasgo con el mismo efecto." },
  { n: "Heroísmo", lv: 1, cl: [BA, PA], t: "Acción", al: "Toque", du: "Concentración, 1 minuto", c: 1, ti: "efecto", desc: "La criatura es inmune al miedo y gana PG temporales iguales a tu modificador mágico al inicio de cada turno." },
  { n: "Risa horrible", lv: 1, cl: [BA, MA], t: "Acción", al: "9 m", du: "Concentración, 1 minuto", c: 1, ti: "salv", sv: "sab", desc: "El objetivo cae al suelo riendo, incapacitado. Repite la salvación al final de sus turnos y cuando recibe daño." },
  { n: "Grasa", lv: 1, cl: [MA], t: "Acción", al: "18 m", du: "1 minuto", ti: "salv", sv: "des", desc: "Un cuadrado de 3 m de terreno resbaladizo: quien falla cae derribado." },
  { n: "Retirada expeditiva", lv: 1, cl: [BR, HE, MA], t: "Acción adicional", al: "Personal", du: "Concentración, 10 minutos", c: 1, ti: "efecto", desc: "Puedes usar Correr como acción adicional mientras dure." },
  { n: "Caída de pluma", lv: 1, cl: [BA, HE, MA], t: "Reacción", al: "18 m", du: "1 minuto", ti: "efecto", desc: "Hasta cinco criaturas que caen descienden despacio y no reciben daño." },
  { n: "Detectar magia", lv: 1, cl: [BA, CL, DR, EX, HE, MA, PA], t: "Acción (ritual)", al: "Personal", du: "Concentración, 10 minutos", c: 1, ti: "efecto", desc: "Sientes la magia a 9 m y ves su aura y su escuela." },
  { n: "Disfrazarse", lv: 1, cl: [BA, HE, MA], t: "Acción", al: "Personal", du: "1 hora", ti: "efecto", desc: "Cambias tu aspecto y tu ropa con una ilusión." },
  { n: "Comprender idiomas", lv: 1, cl: [BA, BR, HE, MA], t: "Acción (ritual)", al: "Personal", du: "1 hora", ti: "efecto", desc: "Entiendes cualquier idioma hablado o escrito." },
  { n: "Hablar con los animales", lv: 1, cl: [BA, DR, EX], t: "Acción (ritual)", al: "Personal", du: "10 minutos", ti: "efecto", desc: "Puedes entender a las bestias y hablar con ellas." },
  { n: "Buenas bayas", lv: 1, cl: [DR, EX], t: "Acción", al: "Personal", du: "24 horas", ti: "efecto", desc: "Diez bayas mágicas: cada una cura 1 PG y alimenta un día." },
  { n: "Niebla", lv: 1, cl: [DR, EX, HE, MA], t: "Acción", al: "36 m", du: "Concentración, 1 hora", c: 1, ti: "efecto", desc: "Una esfera de niebla de 6 m que oscurece por completo." },
  { n: "Protección contra el mal y el bien", lv: 1, cl: [BR, CL, MA, PA], t: "Acción", al: "Toque", du: "Concentración, 10 minutos", c: 1, ti: "efecto", desc: "Aberraciones, celestiales, elementales, feéricos, infernales y muertos vivientes atacan con desventaja a la criatura protegida." },
  { n: "Identificar", lv: 1, cl: [BA, MA], t: "1 minuto (ritual)", al: "Toque", du: "Instantánea", ti: "efecto", desc: "Conoces las propiedades de un objeto mágico." },
  { n: "Alarma", lv: 1, cl: [EX, MA], t: "1 minuto (ritual)", al: "9 m", du: "8 horas", ti: "efecto", desc: "Te avisa si algo entra en una zona de hasta 6 m." },

  // ---------- Nivel 2 ----------
  { n: "Rayo abrasador", lv: 2, cl: [HE, MA], t: "Acción", al: "36 m", du: "Instantánea", ti: "ataque", x: 3, d: "2d6", dt: "fuego", sup: "+1 rayo por nivel", desc: "Tres rayos de fuego: haz un ataque de conjuro por cada uno, al mismo o a distintos objetivos." },
  { n: "Romper", lv: 2, cl: [BA, HE, MA, BR], t: "Acción", al: "18 m", du: "Instantánea", ti: "salv", sv: "con", d: "3d8", dt: "trueno", mitad: 1, sup: "+1d8 por nivel", desc: "Un estruendo en una esfera de 3 m." },
  { n: "Esfera flamígera", lv: 2, cl: [DR, MA], t: "Acción", al: "18 m", du: "Concentración, 1 minuto", c: 1, ti: "salv", sv: "des", d: "2d6", dt: "fuego", mitad: 1, sup: "+1d6 por nivel", desc: "Una bola de fuego de 1,5 m que mueves con una acción adicional y quema a quien acaba su turno cerca." },
  { n: "Flecha ácida", lv: 2, cl: [MA], t: "Acción", al: "27 m", du: "Instantánea", ti: "ataque", d: "4d4", dt: "ácido", sup: "+1d4 por nivel", desc: "Si impacta, al final de su siguiente turno recibe 2d4 de ácido más (mitad del primer daño si fallas, en 2024)." },
  { n: "Rayo de luna", lv: 2, cl: [DR], t: "Acción", al: "36 m", du: "Concentración, 1 minuto", c: 1, ti: "salv", sv: "con", d: "2d10", dt: "radiante", mitad: 1, sup: "+1d10 por nivel", desc: "Un cilindro de luz plateada; puedes moverlo cada turno." },
  { n: "Calentar metal", lv: 2, cl: [BA, DR], t: "Acción", al: "18 m", du: "Concentración, 1 minuto", c: 1, ti: "efecto", d: "2d8", dt: "fuego", sup: "+1d8 por nivel", desc: "Un objeto de metal se pone al rojo: quien lo toque recibe 2d8 de fuego; repites el daño con una acción adicional." },
  { n: "Arma espiritual", lv: 2, cl: [CL], t: "Acción adicional", al: "18 m", du: "1 minuto (2024: concentración)", ti: "ataque", d: "1d8", mod: 1, dt: "fuerza", sup: "+1d8 por cada 2 niveles (2014)", desc: "Un arma flotante ataca como acción adicional; puedes moverla y atacar de nuevo cada turno." },
  { n: "Plegaria de curación", lv: 2, cl: [CL], t: "10 minutos (2024: acción)", al: "9 m", du: "Instantánea", ti: "cura", d: "2d8", mod: 1, sup: "+1d8 por nivel", desc: "Hasta seis criaturas recuperan puntos de golpe." },
  { n: "Ayuda", lv: 2, cl: [BA, CL, DR, EX, PA], t: "Acción", al: "9 m", du: "8 horas", ti: "efecto", sup: "+5 PG por nivel", desc: "Hasta tres criaturas aumentan en 5 sus PG máximos y actuales." },
  { n: "Restablecimiento menor", lv: 2, cl: [BA, CL, DR, EX, PA], t: "Acción (2024: adicional)", al: "Toque", du: "Instantánea", ti: "efecto", desc: "Acabas con una enfermedad o con los estados cegado, ensordecido, paralizado o envenenado." },
  { n: "Inmovilizar persona", lv: 2, cl: [BA, BR, CL, DR, HE, MA], t: "Acción", al: "18 m", du: "Concentración, 1 minuto", c: 1, ti: "salv", sv: "sab", sup: "+1 humanoide por nivel", desc: "Un humanoide queda paralizado; repite la salvación al final de sus turnos." },
  { n: "Paso brumoso", lv: 2, cl: [BR, HE, MA], t: "Acción adicional", al: "Personal", du: "Instantánea", ti: "efecto", desc: "Te teletransportas hasta 9 m a un lugar que veas." },
  { n: "Invisibilidad", lv: 2, cl: [BA, BR, HE, MA], t: "Acción", al: "Toque", du: "Concentración, 1 hora", c: 1, ti: "efecto", sup: "+1 criatura por nivel", desc: "Una criatura se vuelve invisible hasta que ataque o lance un conjuro." },
  { n: "Oscuridad", lv: 2, cl: [BR, HE, MA], t: "Acción", al: "18 m", du: "Concentración, 10 minutos", c: 1, ti: "efecto", desc: "Oscuridad mágica en una esfera de 4,5 m: ni la visión en la oscuridad la atraviesa." },
  { n: "Telaraña", lv: 2, cl: [HE, MA], t: "Acción", al: "18 m", du: "Concentración, 1 hora", c: 1, ti: "salv", sv: "des", desc: "Un cubo de 6 m de telarañas: terreno difícil y quien falle queda apresado." },
  { n: "Sugestión", lv: 2, cl: [BA, BR, HE, MA], t: "Acción", al: "9 m", du: "Concentración, 8 horas", c: 1, ti: "salv", sv: "sab", desc: "Sugieres un curso de acción razonable y la criatura lo sigue si falla." },
  { n: "Silencio", lv: 2, cl: [BA, CL, EX], t: "Acción (ritual)", al: "36 m", du: "Concentración, 10 minutos", c: 1, ti: "efecto", desc: "Ningún sonido en una esfera de 6 m: no se pueden lanzar conjuros con componente verbal." },
  { n: "Desenfoque", lv: 2, cl: [HE, MA], t: "Acción", al: "Personal", du: "Concentración, 1 minuto", c: 1, ti: "efecto", desc: "Tu figura se vuelve borrosa: los ataques contra ti tienen desventaja." },
  { n: "Imagen múltiple", lv: 2, cl: [BA, BR, HE, MA], t: "Acción", al: "Personal", du: "1 minuto", ti: "efecto", desc: "Tres duplicados ilusorios pueden recibir los ataques en tu lugar." },
  { n: "Piel robliza", lv: 2, cl: [DR, EX], t: "Acción (2024: adicional)", al: "Toque", du: "Concentración, 1 hora (2024: 1 hora)", ti: "efecto", desc: "La CA de la criatura no puede ser menor de 16 (2014) o pasa a 17 (2024)." },
  { n: "Pasar sin rastro", lv: 2, cl: [DR, EX], t: "Acción", al: "Personal", du: "Concentración, 1 hora", c: 1, ti: "efecto", desc: "Tú y tus aliados cercanos sumáis +10 al Sigilo y no dejáis huellas." },
  { n: "Mejorar característica", lv: 2, cl: [BA, CL, DR, EX, HE, MA], t: "Acción", al: "Toque", du: "Concentración, 1 hora", c: 1, ti: "efecto", desc: "Ventaja en las pruebas de una característica a elección (más efectos menores en 2014)." },
  { n: "Ver lo invisible", lv: 2, cl: [BA, HE, MA], t: "Acción", al: "Personal", du: "1 hora", ti: "efecto", desc: "Ves criaturas y objetos invisibles y el plano Etéreo." },
  { n: "Detectar pensamientos", lv: 2, cl: [BA, HE, MA], t: "Acción", al: "Personal", du: "Concentración, 1 minuto", c: 1, ti: "efecto", desc: "Lees los pensamientos superficiales de criaturas cercanas; puedes sondear más hondo con una salvación de Sabiduría." },
  { n: "Levitar", lv: 2, cl: [HE, MA], t: "Acción", al: "18 m", du: "Concentración, 10 minutos", c: 1, ti: "salv", sv: "con", desc: "Una criatura u objeto se eleva hasta 6 m (las criaturas que no quieran pueden salvarse)." },
  { n: "Abrir", lv: 2, cl: [BA, HE, MA], t: "Acción", al: "18 m", du: "Instantánea", ti: "efecto", desc: "Abres una cerradura, cerrojo o grillete; hace un ruido fuerte." },
  { n: "Ráfaga de viento", lv: 2, cl: [DR, HE, MA], t: "Acción", al: "Línea de 18 m", du: "Concentración, 1 minuto", c: 1, ti: "salv", sv: "fue", desc: "Un viento fuerte empuja 4,5 m a quien falle y dificulta avanzar contra él." },
  { n: "Zona de verdad", lv: 2, cl: [BA, CL, PA], t: "Acción", al: "18 m", du: "10 minutos", ti: "salv", sv: "car", desc: "Quien falle en una esfera de 4,5 m no puede mentir a sabiendas." },
];

// ---------- Poderes de especie que se lanzan o se usan como acción ----------
// min: nivel de personaje mínimo · usos: "1" (por descanso largo) o "pb" (bonificador de competencia) · ab: característica.
const ESPECIE = {
  "2024": {
    Tiflin: [
      { n: "Taumaturgia", lv: 0, ab: "car", ref: "Taumaturgia" },
      { n: "Descarga de fuego", lv: 0, ab: "car", ref: "Descarga de fuego", nota: "Legado infernal (si elegiste otro legado, consulta el tuyo)" },
      { n: "Reprensión infernal", lv: 1, min: 3, usos: "1", ab: "car", ref: "Reprensión infernal", nota: "Sin gastar espacio, una vez por descanso largo" },
    ],
    Elfo: [
      { n: "Prestidigitación", lv: 0, ab: "int", ref: "Prestidigitación", nota: "Linaje alto elfo (otros linajes tienen otros conjuros)" },
      { n: "Detectar magia", lv: 1, min: 3, usos: "1", ab: "int", ref: "Detectar magia", nota: "Sin gastar espacio, una vez por descanso largo" },
    ],
    Gnomo: [{ n: "Prestidigitación", lv: 0, ab: "int", ref: "Prestidigitación", nota: "Linaje gnomo de las rocas" }, { n: "Reparar", lv: 0, ab: "int", ref: "Reparar" }],
    "Dracónido": [{ n: "Arma de aliento", lv: null, usos: "pb", ab: "con", t: "Acción (sustituye un ataque)", al: "Cono de 4,5 m o línea de 9 m", ti: "salv", sv: "des", d: "1d10", dt: "según tu dragón", mitad: 1, desc: "Exhalas energía; cada criatura del área hace salvación de Destreza. El daño sube a 2d10 en el nivel 5." }],
  },
  "2014": {
    Tiflin: [
      { n: "Taumaturgia", lv: 0, ab: "car", ref: "Taumaturgia" },
      { n: "Reprensión infernal", lv: 1, min: 3, usos: "1", ab: "car", ref: "Reprensión infernal", nota: "Como conjuro de nivel 2 (3d10), una vez por descanso largo", d: "3d10" },
    ],
    "Alto elfo": [{ n: "Truco de mago", lv: 0, ab: "int", elegir: MA, nota: "Elige un truco de mago" }],
    "Dracónido": [{ n: "Arma de aliento", lv: null, usos: "1c", ab: "con", t: "Acción", al: "Cono de 4,5 m o línea de 9 m (según tu dragón)", ti: "salv", sv: "des", d: "2d6", dt: "según tu dragón", mitad: 1, desc: "Exhalas energía; salvación de Destreza o Constitución según tu dragón. Una vez por descanso corto o largo." }],
  },
};

// ---------- Cálculos ----------
const es14 = (D) => D.edicion === "2014";
const dadosDe = (c, D) => (es14(D) && c.d14 ? c.d14 : c.d);
const tipoDe = (c, D) => (es14(D) && c.ti14 ? c.ti14 : c.ti);
function poderesEspecie(D) {
  const tabla = ESPECIE[es14(D) ? "2014" : "2024"], esp = D.especie || "";
  const k = Object.keys(tabla).find((n) => esp.startsWith(n));
  return k ? tabla[k].filter((p) => !p.min || D.nivel >= p.min) : [];
}
const conjuro = (n) => CONJUROS.find((c) => c.n === n);
function usosMax(p, D, pb) { return p.usos === "pb" ? pb : p.usos ? 1 : 0; }

function lineaDados(c, D, atk, cdv, modv) {
  const d = dadosDe(c, D), ti = tipoDe(c, D), dt = c.dt ? ` de ${c.dt}` : "";
  const dmg = d ? `${c.x ? `${c.x} × ` : ""}${d}${c.mod ? sg(modv) : ""}${dt}` : "";
  if (ti === "ataque") return `🎲 Ataque de conjuro 1d20${sg(atk)}${dmg ? ` · daño ${dmg}` : ""}`;
  if (ti === "salv") return `🎲 Salvación de ${ABN[c.sv]} CD ${cdv}${dmg ? ` · ${dmg}${c.mitad ? " (mitad si la supera)" : ""}` : ""}`;
  if (ti === "cura") return `🎲 Cura ${d}${c.mod ? sg(modv) : ""} PG`;
  if (ti === "auto") return `🎲 ${c.x} dardos de ${d}${dt}, impactan siempre`;
  return d ? `🎲 ${d}${dt}` : "";
}

function tarjeta(c, D, ctx, extra = {}) {
  const ti = tipoDe(c, D), tags = [c.lv ? `Nivel ${c.lv}` : "Truco", c.t, c.al, c.du].filter(Boolean);
  const btns = [];
  const id = esc(extra.id || c.n);
  if (ti === "ataque" || ti === "salv" || ti === "cura" || ti === "auto" || dadosDe(c, D)) btns.push(`<button class="mr-cj-lanzar" data-mr-cj="${id}" data-k="${esc(ctx.k)}">${c.lv && !extra.sinEspacio ? "Lanzar (gasta espacio)" : "Lanzar"}</button>`);
  else if (c.lv && !extra.sinEspacio) btns.push(`<button data-mr-cj="${id}" data-k="${esc(ctx.k)}">Lanzar (gasta espacio)</button>`);
  const pips = extra.usos ? `<span class="mr-usos">${Array.from({ length: extra.usos }, (_, i) => `<button class="${i < extra.gastados ? "on" : ""}" data-mr-cj-uso="${id}" data-n="${i + 1}" aria-label="Uso ${i + 1}"></button>`).join("")}</span>` : "";
  const prep = extra.prep != null ? `<button class="mr-estrella ${extra.prep ? "on" : ""}" data-mr-prep="${esc(c.n)}" title="${extra.prep ? "Preparado" : "Marcar como preparado"}">${extra.prep ? "★" : "☆"}</button>` : "";
  return `<div class="mr-cj ${extra.prep === false ? "mr-noprep" : ""}">
    <div class="mr-cj-cab">${prep}<b>${esc(extra.titulo || c.n)}</b>${c.c ? ` <span class="mr-cj-c" title="Concentración">C</span>` : ""}${pips}</div>
    <div class="mr-cj-tags">${tags.map(esc).join(" · ")}</div>
    ${extra.nota ? `<div class="mr-cj-nota">${esc(extra.nota)}</div>` : ""}
    <p>${esc(c.desc || "")}</p>
    ${c.sup ? `<p class="mr-cj-sup">A niveles superiores: ${esc(c.sup)}</p>` : ""}
    <div class="mr-cj-dados">${esc(lineaDados(c, D, ctx.atk, ctx.cd, ctx.mod))}</div>
    ${btns.length ? `<div class="mr-fila">${btns.join("")}</div>` : ""}
  </div>`;
}


// ---------- Conjuros preparados (0.28) ----------
// Cuántos conjuros de nivel 1+ prepara cada clase (niveles 1–3) y cuándo puede cambiarlos.
const PREP_2024 = { bardo: [4, 5, 6], clerigo: [4, 5, 6], druida: [4, 5, 6], paladin: [2, 3, 4], explorador: [2, 3, 4], hechicero: [2, 4, 6], brujo: [2, 3, 4], mago: [4, 5, 6] };
const CONOCIDOS_2014 = { bardo: [4, 5, 6], explorador: [0, 2, 3], hechicero: [2, 3, 4], brujo: [2, 3, 4] };
const CAMBIA_DESCANSO = ["clerigo", "druida", "paladin", "mago"];
export function maxPreparados(k, D, nivelClase) {
  const n = Math.max(1, Math.min(3, nivelClase || D.nivel || 1));
  if (D.edicion !== "2014") return PREP_2024[k]?.[n - 1] ?? 0;
  if (CONOCIDOS_2014[k]) return CONOCIDOS_2014[k][n - 1];
  const m = md(D.ab[CAST[k]]);
  if (k === "paladin") return n < 2 ? 0 : Math.max(1, m + Math.floor(n / 2));
  return Math.max(1, m + n);
}
export const cambiaTrasDescanso = (k) => CAMBIA_DESCANSO.includes(k);
// ¿Se puede cambiar la lista ahora? Tras un descanso largo, al subir de nivel o si el máster lo libera.
export function prepAbierta(x, D) {
  if ((window.__mesa || {}).casa?.prepLibre) return true;
  return !!x.prepAbierto || (x.prepNivel ?? 0) !== (D.nivel || 1) || !(x.prep || []).length;
}
function cabeceraPrep(x, D, casters, info) {
  const mc = info.mcNiv || [];
  const filas = casters.map((k) => {
    const nc = mc.length ? mc.filter((c) => c === k).length : D.nivel, mx = maxPreparados(k, D, nc);
    const hay = (x.prep || []).filter((n) => { const c = conjuro(n); return c && c.lv > 0 && c.cl.includes(k); }).length;
    return `<span>${esc(nombreClase(k))}: <b class="${hay > mx ? "mr-exceso" : ""}">${hay}</b> de ${mx} ${cambiaTrasDescanso(k) || D.edicion !== "2014" ? "preparados" : "conocidos"}</span>`;
  }).join("");
  const ab = prepAbierta(x, D), libre = (window.__mesa || {}).casa?.prepLibre;
  return `<div class="mr-prep-cab">${filas}<div>${libre ? "🔓 Regla de la casa: cambias tus conjuros cuando quieras." : ab ? `🔓 Puedes cambiar tu lista ahora. <button data-mr-prep-listo>✓ Listo</button>` : `🔒 Lista cerrada: se cambia tras un descanso largo${casters.some((k) => !cambiaTrasDescanso(k)) ? " (o al subir de nivel, según la clase)" : ""}.`}</div></div>`;
}
// x: datos propios de la extensión para la hoja (prep, usosEsp, trucoElfo)
export function pantallaConjuros(x) {
  const H = window.__hojas, D = H.getD(), info = H.info ? H.info() : { slots: [], pb: 2, mc: [D.clase] };
  const pb = info.pb, slots = info.slots || [], maxLv = slots.reduce((m, n, i) => (n > 0 ? i + 1 : m), 0);
  x.prep ||= []; x.usosEsp ||= {};
  const casters = [...new Set(info.mc || [D.clase])].filter((k) => CAST[k]);
  const especie = poderesEspecie(D);
  if (!casters.length && !especie.length) return `<div class="mr-pag"><h3 class="mr-gtit">Conjuros</h3><p class="mr-vacio">Tu personaje no lanza conjuros todavía. Si tomas una clase lanzadora (multiclase) o tu especie da magia, aparecerán aquí.</p></div>`;
  const usados = D.usados || [];
  let html = `<div class="mr-pag mr-leer"><div class="mr-cj-res">`;
  for (const k of casters) {
    const ab = CAST[k], mod = md(D.ab[ab]);
    html += `<div class="mr-cj-stat"><span>${esc(nombreClase(k))} · ${ABN[ab]}</span><b>CD ${8 + pb + mod}</b><small>Ataque ${sg(pb + mod)}</small></div>`;
  }
  html += `</div>`;
  if (slots.some((n) => n > 0)) html += `<div class="mr-cj-espacios">${slots.map((n, i) => n > 0 ? `<div><span>Espacios nv ${i + 1}</span>${Array.from({ length: n }, (_, j) => `<button class="${j < (usados[i] || 0) ? "on" : ""}" data-mr-esp="${i}" data-n="${j + 1}" aria-label="Espacio ${j + 1} de nivel ${i + 1}"></button>`).join("")}</div>` : "").join("")}<button data-mr-cj-descanso>Descanso largo</button></div>`;
  if (casters.length) html += cabeceraPrep(x, D, casters, info);
  html += `<label class="mr-cj-filtro"><input type="checkbox" data-mr-solo-prep ${x.soloPrep ? "checked" : ""}> Ver solo los preparados (★)</label>`;

  // Poderes de especie
  if (especie.length) {
    const ab = especie[0].ab, mod = md(D.ab[ab]);
    html += `<h3 class="mr-gtit">De tu especie</h3>`;
    for (const p of especie) {
      let c = p.ref ? { ...conjuro(p.ref), ...(p.d ? { d: p.d, d14: p.d } : {}) } : p;
      if (p.elegir) {
        const opciones = CONJUROS.filter((q) => q.lv === 0 && q.cl.includes(p.elegir));
        const elegido = conjuro(x.trucoElfo) || null;
        html += `<div class="mr-cj"><div class="mr-cj-cab"><b>${esc(p.n)}</b></div><label class="mr-campo"><span>${esc(p.nota)}</span><select data-mr-truco-elfo><option value="">—</option>${opciones.map((q) => `<option ${q.n === x.trucoElfo ? "selected" : ""}>${esc(q.n)}</option>`).join("")}</select></label></div>`;
        if (!elegido) continue;
        c = elegido;
      }
      const esCon = p.ab === "con";
      const ctx = { k: "esp:" + p.ab, atk: pb + mod, cd: 8 + pb + md(D.ab[p.ab]), mod };
      html += tarjeta(c, D, ctx, { id: "esp:" + p.n, titulo: p.elegir ? `${c.n} (${p.n})` : p.n, nota: p.nota || (esCon ? "CD con Constitución" : ""), sinEspacio: true, usos: usosMax(p, D, pb), gastados: x.usosEsp[p.n] || 0 });
    }
  }
  // Conjuros de clase
  for (const k of casters) {
    const ab = CAST[k], mod = md(D.ab[ab]), ctx = { k, atk: pb + mod, cd: 8 + pb + mod, mod };
    const lista = CONJUROS.filter((c) => c.cl.includes(k) && c.lv <= maxLv);
    if (!lista.length) { html += `<h3 class="mr-gtit">${esc(nombreClase(k))}</h3><p class="mr-vacio">Aún no lanzas conjuros de ${esc(nombreClase(k))} en este nivel.</p>`; continue; }
    for (const lv of [0, 1, 2]) {
      const del = lista.filter((c) => c.lv === lv);
      if (!del.length) continue;
      const vis = x.soloPrep ? del.filter((c) => x.prep.includes(c.n)) : del;
      html += `<h3 class="mr-gtit">${esc(nombreClase(k))} · ${lv ? `Nivel ${lv}` : "Trucos"} <small>${vis.length} de ${del.length}</small></h3>`;
      html += vis.map((c) => tarjeta(c, D, ctx, { prep: x.prep.includes(c.n) })).join("") || `<p class="mr-vacio">Marca con ☆ los conjuros que prepares.</p>`;
    }
  }
  html += `<p class="mr-ayuda">Conjuros de nivel 0 a 2 de las reglas abiertas (SRD), resumidos. Marca con ☆ los que conoces o preparas; la lista completa muestra todos los de tu clase.</p></div>`;
  return html;
}

const NOMBRES = { bardo: "Bardo", brujo: "Brujo", clerigo: "Clérigo", druida: "Druida", explorador: "Explorador", hechicero: "Hechicero", mago: "Mago", paladin: "Paladín" };
const nombreClase = (k) => NOMBRES[k] || k;

// ---------- Acciones ----------
function gastarEspacio(lv) {
  const H = window.__hojas, D = H.getD(), slots = (H.info ? H.info().slots : []) || [], usados = [...(D.usados || [0, 0, 0])];
  for (let i = lv - 1; i < slots.length; i++) if ((usados[i] || 0) < slots[i]) { usados[i] = (usados[i] || 0) + 1; H.setD({ ...D, usados }); return i + 1; }
  return 0;
}

// Lanza un conjuro o poder: gasta espacio o uso y tira los dados que tocan.
export async function lanzar(id, k, x, { tirar, avisar }) {
  const H = window.__hojas, D = H.getD(), info = H.info ? H.info() : { pb: 2 }, pb = info.pb;
  let c, sinEspacio = false, ab = CAST[k], titulo, nivelEspacio = 0;
  if (id.startsWith("esp:")) {
    const p = poderesEspecie(D).find((q) => q.n === id.slice(4));
    if (!p) return;
    c = p.ref ? { ...conjuro(p.ref), ...(p.d ? { d: p.d, d14: p.d } : {}) } : p.elegir ? conjuro(x.trucoElfo) : p;
    if (!c) return;
    sinEspacio = true; ab = p.ab; titulo = p.n;
    const max = usosMax(p, D, pb);
    if (max) {
      x.usosEsp ||= {};
      if ((x.usosEsp[p.n] || 0) >= max) return avisar(`${p.n}: no te quedan usos. Se recupera con un descanso.`, "WARNING");
      x.usosEsp[p.n] = (x.usosEsp[p.n] || 0) + 1;
    }
  } else c = conjuro(id);
  if (!c) return;
  titulo ||= c.n;
  if (c.lv && !sinEspacio) {
    nivelEspacio = gastarEspacio(c.lv);
    const nv = nivelEspacio;
    if (!nv) return avisar(`${c.n}: no te quedan espacios de nivel ${c.lv} o superior. Haz un descanso largo.`, "WARNING");
    if (nv > c.lv) avisar(`${c.n}: usas un espacio de nivel ${nv}.`);
  }
  if (c.c) { // conjuro de concentración: sustituye al anterior
    const D2 = H.getD();
    if (D2.conc && D2.conc !== titulo) avisar(`Dejas de concentrarte en ${D2.conc}.`);
    H.setD({ ...D2, conc: titulo });
  }
  const mod = md(D.ab[ab]), atk = pb + mod, cdv = 8 + pb + mod, ti = tipoDe(c, D);
  let d = dadosDe(c, D);
  // Lanzado con un espacio mayor: suma los dados «+XdY por nivel».
  const sube = nivelEspacio > c.lv && c.lv ? /^\+(\d+)d(\d+) por nivel/.exec(c.sup || "") : null;
  if (sube && d) { const m = /^(\d+)d(\d+)(.*)$/.exec(d); if (m && m[2] === sube[2]) d = `${+m[1] + (nivelEspacio - c.lv) * sube[1]}d${m[2]}${m[3]}`; }
  const conMod = (s) => (c.mod && mod ? `${s}${mod > 0 ? "+" : "-"}${Math.abs(mod)}` : s);
  if (ti === "ataque") {
    const veces = c.x || 1;
    for (let i = 0; i < veces; i++) {
      const r = await tirar(`1d20+${atk}`.replace("+-", "-"), `${titulo} · ataque${veces > 1 ? ` ${i + 1}` : ""}`);
      if (d) await tirar(conMod(r.valores[0] === 20 ? d.replace(/^(\d+)d/, (m, n) => `${2 * n}d`) : d), `${titulo} · daño${r.valores[0] === 20 ? " (crítico)" : ""}`);
    }
  } else if (ti === "auto" && d) {
    const base = /^(\d+)d(\d+)\+?(\d+)?$/.exec(d), veces = c.x || 1;
    await tirar(base ? `${veces * base[1]}d${base[2]}${base[3] ? `+${veces * base[3]}` : ""}` : d, `${titulo} · daño (${veces} dardos)`);
  } else if (ti === "salv") {
    avisar(`${titulo}: salvación de ${ABN[c.sv]} CD ${cdv}${c.mitad ? " (mitad del daño si la supera)" : ""}.`);
    if (d) await tirar(d, `${titulo} · daño (CD ${cdv} ${ABN[c.sv]})`);
  } else if (ti === "cura" && d) await tirar(conMod(d), `${titulo} · curación`);
  else if (d) await tirar(d, titulo);
  else avisar(`${titulo} lanzado.`);
}

export function descansoLargoConjuros(x) {
  const H = window.__hojas, D = H.getD();
  H.setD({ ...D, usados: (D.usados || []).map(() => 0) });
  x.usosEsp = {};
  x.prepAbierto = true;
}
