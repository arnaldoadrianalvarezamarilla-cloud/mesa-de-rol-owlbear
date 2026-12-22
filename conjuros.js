// Pestaña «Conjuros» de la hoja de 5.ª edición (al estilo Nivel20): CD de salvación, ataque de conjuro,
// espacios y conjuros disponibles según clase y nivel, más los poderes de especie que se lanzan.
// Conjuros de niveles 0 a 9 del SRD 5.2.1 y 5.1 (CC BY 4.0), resumidos con texto propio.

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
  // ---------- Nivel 3 ----------
  { n: "Bola de fuego", lv: 3, cl: [HE, MA], t: "Acción", al: "45 m", du: "Instantánea", ti: "salv", sv: "des", d: "8d6", dt: "fuego", mitad: 1, sup: "+1d6 por nivel de espacio por encima de 3", desc: "Una esfera de llamas de 6 m de radio estalla en un punto que elijas." },
  { n: "Relámpago", lv: 3, cl: [HE, MA], t: "Acción", al: "Línea de 30 m", du: "Instantánea", ti: "salv", sv: "des", d: "8d6", dt: "relámpago", mitad: 1, sup: "+1d6 por nivel de espacio por encima de 3", desc: "Un rayo en línea recta de 30 m de largo y 1,5 m de ancho." },
  { n: "Contraconjuro", lv: 3, cl: [BR, HE, MA], t: "Reacción", al: "18 m", du: "Instantánea", ti: "efecto", desc: "Interrumpes a una criatura que lanza un conjuro. En 2024 hace una salvación de Constitución; en 2014 se anula si es de nivel 3 o menos (si no, prueba de característica)." },
  { n: "Disipar magia", lv: 3, cl: [BA, BR, CL, DR, PA, HE, MA], t: "Acción", al: "36 m", du: "Instantánea", ti: "efecto", desc: "Terminas los conjuros de nivel 3 o menos sobre una criatura, objeto o efecto; los mayores piden una prueba de tu característica mágica." },
  { n: "Volar", lv: 3, cl: [BR, HE, MA], t: "Acción", al: "Toque", du: "Concentración, 10 minutos", c: 1, ti: "efecto", sup: "Una criatura más por nivel de espacio", desc: "La criatura gana velocidad de vuelo de 18 m." },
  { n: "Acelerar", lv: 3, cl: [HE, MA], t: "Acción", al: "9 m", du: "Concentración, 1 minuto", c: 1, ti: "efecto", desc: "Velocidad doble, +2 a la CA, ventaja en salvaciones de Destreza y una acción extra limitada. Al acabar, pierde un turno." },
  { n: "Ralentizar", lv: 3, cl: [HE, MA], t: "Acción", al: "36 m", du: "Concentración, 1 minuto", c: 1, ti: "salv", sv: "sab", desc: "Hasta seis criaturas en un cubo de 12 m: −2 a la CA y a Destreza, mitad de velocidad y sin reacciones." },
  { n: "Revivir", lv: 3, cl: [CL, PA], t: "Acción", al: "Toque", du: "Instantánea", ti: "efecto", desc: "Devuelves a la vida con 1 PG a una criatura muerta hace un minuto o menos. Consume un diamante de 300 po." },
  { n: "Espíritus guardianes", lv: 3, cl: [CL], t: "Acción", al: "Personal (4,5 m)", du: "Concentración, 10 minutos", c: 1, ti: "salv", sv: "sab", d: "3d8", dt: "radiante o necrótico", mitad: 1, sup: "+1d8 por nivel de espacio por encima de 3", desc: "Espíritus giran a tu alrededor: los enemigos que entran o empiezan ahí van más lentos y sufren daño." },
  { n: "Palabra curativa en masa", lv: 3, cl: [BA, CL], t: "Acción adicional", al: "18 m", du: "Instantánea", ti: "cura", d: "2d4", d14: "1d4", mod: 1, sup: "+1d4 por nivel de espacio por encima de 3", desc: "Hasta seis criaturas que veas recuperan PG." },
  { n: "Faro de esperanza", lv: 3, cl: [CL], t: "Acción", al: "9 m", du: "Concentración, 1 minuto", c: 1, ti: "efecto", desc: "Tus aliados tienen ventaja en salvaciones de Sabiduría y contra muerte, y recuperan el máximo de cada dado de curación." },
  { n: "Animar a los muertos", lv: 3, cl: [CL, MA], t: "1 minuto", al: "3 m", du: "Instantánea", ti: "efecto", desc: "Levantas un esqueleto o zombi que te obedece durante 24 horas." },
  { n: "Llamar al relámpago", lv: 3, cl: [DR], t: "Acción", al: "36 m", du: "Concentración, 10 minutos", c: 1, ti: "salv", sv: "des", d: "3d10", dt: "relámpago", mitad: 1, sup: "+1d10 por nivel de espacio por encima de 3", desc: "Una nube de tormenta: cada turno puedes hacer caer un rayo en un punto bajo ella." },
  { n: "Muro de viento", lv: 3, cl: [DR, EX], t: "Acción", al: "36 m", du: "Concentración, 1 minuto", c: 1, ti: "salv", sv: "fue", d: "4d8", d14: "3d8", dt: "contundente", mitad: 1, desc: "Un muro de viento que desvía flechas y criaturas pequeñas voladoras." },
  { n: "Crecimiento vegetal", lv: 3, cl: [BA, DR, EX], t: "Acción u 8 horas", al: "45 m", du: "Instantánea", ti: "efecto", desc: "Las plantas de una zona se vuelven maleza que frena el paso, o las cosechas de la región rinden más." },
  { n: "Conjurar animales", lv: 3, cl: [DR, EX], t: "Acción", al: "18 m", du: "Concentración, 1 hora (2024: 10 minutos)", c: 1, ti: "efecto", desc: "Espíritus de bestias acuden a luchar a tu lado (en 2024, una manada que daña a quien se acerca)." },
  { n: "Nube apestosa", lv: 3, cl: [BA, HE, MA], t: "Acción", al: "27 m", du: "Concentración, 1 minuto", c: 1, ti: "salv", sv: "con", desc: "Una nube nauseabunda de 6 m: quien falla pierde su acción (en 2024 queda envenenado)." },
  { n: "Patrón hipnótico", lv: 3, cl: [BA, BR, HE, MA], t: "Acción", al: "36 m", du: "Concentración, 1 minuto", c: 1, ti: "salv", sv: "sab", desc: "Colores hipnóticos en un cubo de 9 m: quien falla queda hechizado e incapacitado." },
  { n: "Miedo", lv: 3, cl: [BA, BR, HE, MA], t: "Acción", al: "Cono de 9 m", du: "Concentración, 1 minuto", c: 1, ti: "salv", sv: "sab", desc: "Quien falla suelta lo que tiene, queda asustado y huye de ti." },
  { n: "Toque vampírico", lv: 3, cl: [BR, HE, MA], t: "Acción", al: "Personal", du: "Concentración, 1 minuto", c: 1, ti: "ataque", d: "3d6", dt: "necrótico", sup: "+1d6 por nivel de espacio por encima de 3", desc: "Ataque cuerpo a cuerpo de conjuro que roba vida: recuperas la mitad del daño. Repites el ataque cada turno." },
  { n: "Clarividencia", lv: 3, cl: [BA, CL, HE, MA], t: "10 minutos", al: "1,5 km", du: "Concentración, 10 minutos", c: 1, ti: "efecto", desc: "Un sensor invisible en un lugar conocido te deja ver u oír lo que pasa allí." },
  { n: "Don de lenguas", lv: 3, cl: [BA, BR, CL, HE, MA], t: "Acción", al: "Toque", du: "1 hora", ti: "efecto", desc: "La criatura entiende cualquier idioma hablado y la entienden al hablar." },
  { n: "Respirar bajo el agua", lv: 3, cl: [DR, EX, HE, MA], t: "Acción (ritual)", al: "9 m", du: "24 horas", ti: "efecto", desc: "Hasta diez criaturas respiran bajo el agua." },
  { n: "Caminar sobre el agua", lv: 3, cl: [CL, DR, EX, HE], t: "Acción (ritual)", al: "9 m", du: "1 hora", ti: "efecto", desc: "Hasta diez criaturas caminan sobre líquidos como si fueran suelo firme." },
  { n: "Levantar maldición", lv: 3, cl: [BR, CL, PA, MA], t: "Acción", al: "Toque", du: "Instantánea", ti: "efecto", desc: "Terminas todas las maldiciones que afectan a una criatura u objeto." },
  { n: "Luz del día", lv: 3, cl: [CL, DR, EX, PA, HE], t: "Acción", al: "18 m", du: "1 hora", ti: "efecto", desc: "Una esfera de 18 m de luz brillante que disipa la oscuridad mágica de nivel 3 o menos." },
  { n: "Protección contra la energía", lv: 3, cl: [CL, DR, EX, HE, MA], t: "Acción", al: "Toque", du: "Concentración, 1 hora", c: 1, ti: "efecto", desc: "Resistencia a ácido, frío, fuego, relámpago o trueno." },
  { n: "Glifo custodio", lv: 3, cl: [BA, CL, MA], t: "1 hora", al: "Toque", du: "Hasta que se active", ti: "salv", sv: "des", d: "5d8", dt: "según el glifo", mitad: 1, desc: "Inscribes un glifo que estalla o lanza un conjuro guardado cuando alguien lo activa." },
  { n: "Recado", lv: 3, cl: [BA, CL, MA], t: "Acción", al: "Ilimitado", du: "1 ronda", ti: "efecto", desc: "Envías un mensaje de 25 palabras a una criatura conocida, que puede responder." },
  { n: "Forma gaseosa", lv: 3, cl: [BR, HE, MA], t: "Acción", al: "Toque", du: "Concentración, 1 hora", c: 1, ti: "efecto", desc: "La criatura se vuelve niebla: vuela despacio, pasa por rendijas y resiste el daño no mágico." },
  { n: "Parpadeo", lv: 3, cl: [HE, MA], t: "Acción", al: "Personal", du: "1 minuto", ti: "efecto", desc: "Al final de cada turno tiras 1d6 (2024: 1d20): con resultado alto desapareces al plano Etéreo hasta tu siguiente turno." },
  { n: "Hablar con los muertos", lv: 3, cl: [BA, CL], t: "Acción", al: "3 m", du: "10 minutos", ti: "efecto", desc: "Un cadáver responde a cinco preguntas con lo que sabía en vida." },

  // ---------- Nivel 4 ----------
  { n: "Puerta dimensional", lv: 4, cl: [BA, BR, HE, MA], t: "Acción", al: "150 m", du: "Instantánea", ti: "efecto", desc: "Te teletransportas a un punto que veas o describas, con un aliado si quieres." },
  { n: "Invisibilidad mayor", lv: 4, cl: [BA, HE, MA], t: "Acción", al: "Toque", du: "Concentración, 1 minuto", c: 1, ti: "efecto", desc: "La criatura es invisible aunque ataque o lance conjuros." },
  { n: "Destierro", lv: 4, cl: [BR, CL, PA, HE, MA], t: "Acción", al: "18 m", du: "Concentración, 1 minuto", c: 1, ti: "salv", sv: "car", desc: "Envías a la criatura a otro plano; si no es de este, no vuelve si aguantas el minuto entero." },
  { n: "Polimorfar", lv: 4, cl: [BA, DR, HE, MA], t: "Acción", al: "18 m", du: "Concentración, 1 hora", c: 1, ti: "salv", sv: "sab", desc: "Conviertes a una criatura en una bestia de VD igual o menor a su nivel o VD." },
  { n: "Tormenta de hielo", lv: 4, cl: [DR, HE, MA], t: "Acción", al: "90 m", du: "Instantánea", ti: "salv", sv: "des", d: "2d10+4d6", d14: "2d8+4d6", dt: "contundente y frío", mitad: 1, desc: "Granizo en un cilindro de 6 m de radio; el suelo queda como terreno difícil." },
  { n: "Muro de fuego", lv: 4, cl: [BR, DR, HE, MA], t: "Acción", al: "36 m", du: "Concentración, 1 minuto", c: 1, ti: "salv", sv: "des", d: "5d8", dt: "fuego", mitad: 1, sup: "+1d8 por nivel de espacio por encima de 4", desc: "Un muro de llamas de 18 m; un lado quema a quien esté cerca." },
  { n: "Escudo de fuego", lv: 4, cl: [BR, HE, MA], t: "Acción", al: "Personal", du: "10 minutos", ti: "efecto", d: "2d8", dt: "fuego o frío", desc: "Llamas cálidas o frías: resistencia a un tipo y quien te golpee cuerpo a cuerpo recibe 2d8." },
  { n: "Custodia contra la muerte", lv: 4, cl: [CL, PA], t: "Acción", al: "Toque", du: "8 horas", ti: "efecto", desc: "La primera vez que fuera a caer a 0 PG, se queda en 1 PG." },
  { n: "Guardián de la fe", lv: 4, cl: [CL], t: "Acción", al: "9 m", du: "8 horas", ti: "efecto", desc: "Un guardián espectral hace 20 de daño radiante (mitad si superan una salvación de Destreza) a los enemigos que se acercan, hasta 60 en total." },
  { n: "Libertad de movimiento", lv: 4, cl: [BA, CL, DR, EX], t: "Acción", al: "Toque", du: "1 hora", ti: "efecto", desc: "Ni el terreno difícil ni la magia la frenan; escapa de presas y ataduras sin esfuerzo." },
  { n: "Piel pétrea", lv: 4, cl: [DR, EX, HE, MA], t: "Acción", al: "Toque", du: "Concentración, 1 hora", c: 1, ti: "efecto", desc: "Resistencia al daño contundente, cortante y perforante (no mágico en 2014)." },
  { n: "Confusión", lv: 4, cl: [BA, DR, HE, MA], t: "Acción", al: "27 m", du: "Concentración, 1 minuto", c: 1, ti: "salv", sv: "sab", desc: "En una esfera de 3 m, quien falla actúa al azar cada turno." },
  { n: "Tentáculos negros", lv: 4, cl: [MA], t: "Acción", al: "27 m", du: "Concentración, 1 minuto", c: 1, ti: "salv", sv: "fue", d: "3d6", dt: "contundente", desc: "Tentáculos en un cuadrado de 6 m apresan y dañan a quien entra o empieza allí." },
  { n: "Marchitar", lv: 4, cl: [BR, DR, HE, MA], t: "Acción", al: "9 m", du: "Instantánea", ti: "salv", sv: "con", d: "8d8", dt: "necrótico", mitad: 1, sup: "+1d8 por nivel de espacio por encima de 4", desc: "Drenas la vida de una criatura; las plantas fallan siempre." },
  { n: "Aura de vida", lv: 4, cl: [CL, PA], t: "Acción", al: "Personal (9 m)", du: "Concentración, 10 minutos", c: 1, ti: "efecto", desc: "Tus aliados en el aura resisten el daño necrótico y, si están a 0 PG, recuperan 1 PG al empezar su turno." },
  { n: "Ojo arcano", lv: 4, cl: [HE, MA], t: "Acción", al: "9 m", du: "Concentración, 1 hora", c: 1, ti: "efecto", desc: "Un ojo invisible que vuela y te muestra lo que ve." },
  { n: "Localizar criatura", lv: 4, cl: [BA, CL, DR, EX, PA, MA], t: "Acción", al: "Personal", du: "Concentración, 1 hora", c: 1, ti: "efecto", desc: "Sientes en qué dirección está una criatura conocida a 300 m o menos." },
  { n: "Dominar bestia", lv: 4, cl: [DR, EX, HE], t: "Acción", al: "18 m", du: "Concentración, 1 minuto", c: 1, ti: "salv", sv: "sab", desc: "Una bestia que falla queda hechizada y obedece tus órdenes." },
  { n: "Moldear la piedra", lv: 4, cl: [CL, DR, MA], t: "Acción", al: "Toque", du: "Instantánea", ti: "efecto", desc: "Das la forma que quieras a un bloque de piedra de hasta 1,5 m." },
  { n: "Adivinación", lv: 4, cl: [CL], t: "Acción (ritual)", al: "Personal", du: "Instantánea", ti: "efecto", desc: "Haces una pregunta sobre algo de los próximos 7 días y recibes una respuesta veraz, a veces críptica." },

  // ---------- Nivel 5 ----------
  { n: "Cono de frío", lv: 5, cl: [HE, MA], t: "Acción", al: "Cono de 18 m", du: "Instantánea", ti: "salv", sv: "con", d: "8d8", dt: "frío", mitad: 1, sup: "+1d8 por nivel de espacio por encima de 5", desc: "Una ráfaga helada; quien muere queda congelado como estatua." },
  { n: "Golpe flamígero", lv: 5, cl: [CL], t: "Acción", al: "18 m", du: "Instantánea", ti: "salv", sv: "des", d: "10d6", d14: "8d6", dt: "fuego y radiante", mitad: 1, desc: "Una columna de fuego divino de 3 m de radio cae del cielo." },
  { n: "Curar heridas en masa", lv: 5, cl: [BA, CL, DR], t: "Acción", al: "18 m", du: "Instantánea", ti: "cura", d: "5d8", d14: "3d8", mod: 1, sup: "+1d8 por nivel de espacio por encima de 5", desc: "Hasta seis criaturas en una esfera de 9 m recuperan PG." },
  { n: "Restablecimiento mayor", lv: 5, cl: [BA, CL, DR], t: "Acción", al: "Toque", du: "Instantánea", ti: "efecto", desc: "Quitas un nivel de cansancio, un hechizo, una petrificación, una maldición o una reducción de características o PG máximos." },
  { n: "Revivir a los muertos", lv: 5, cl: [BA, CL, PA], t: "1 hora", al: "Toque", du: "Instantánea", ti: "efecto", desc: "Devuelves la vida a quien murió hace 10 días o menos, con 1 PG y penalizadores que se van con descansos. Diamante de 500 po." },
  { n: "Inmovilizar monstruo", lv: 5, cl: [BA, BR, HE, MA], t: "Acción", al: "27 m", du: "Concentración, 1 minuto", c: 1, ti: "salv", sv: "sab", desc: "Cualquier criatura que falle queda paralizada; repite la salvación al final de cada turno." },
  { n: "Muro de fuerza", lv: 5, cl: [MA], t: "Acción", al: "36 m", du: "Concentración, 10 minutos", c: 1, ti: "efecto", desc: "Un muro invisible que nada atraviesa ni daña." },
  { n: "Muro de piedra", lv: 5, cl: [DR, HE, MA], t: "Acción", al: "36 m", du: "Concentración, 10 minutos", c: 1, ti: "efecto", desc: "Un muro de piedra que se vuelve permanente si mantienes la concentración todo el tiempo." },
  { n: "Plaga de insectos", lv: 5, cl: [CL, DR, HE], t: "Acción", al: "90 m", du: "Concentración, 10 minutos", c: 1, ti: "salv", sv: "con", d: "4d10", dt: "perforante", mitad: 1, sup: "+1d10 por nivel de espacio por encima de 5", desc: "Una nube de langostas en una esfera de 6 m que muerde a quien está dentro." },
  { n: "Nube aniquiladora", lv: 5, cl: [HE, MA], t: "Acción", al: "36 m", du: "Concentración, 10 minutos", c: 1, ti: "salv", sv: "con", d: "5d8", dt: "veneno", mitad: 1, sup: "+1d8 por nivel de espacio por encima de 5", desc: "Una niebla venenosa de 6 m que se aleja de ti cada turno." },
  { n: "Escudriñar", lv: 5, cl: [BA, BR, CL, DR, MA], t: "10 minutos", al: "Personal", du: "Concentración, 10 minutos", c: 1, ti: "salv", sv: "sab", desc: "Ves y oyes a una criatura en cualquier lugar del mismo plano si falla la salvación." },
  { n: "Geas", lv: 5, cl: [BA, CL, DR, PA, MA], t: "1 minuto", al: "18 m", du: "30 días", ti: "salv", sv: "sab", desc: "Una orden mágica: la criatura sufre daño psíquico cada día que la desobedece." },
  { n: "Dominar persona", lv: 5, cl: [BA, HE], t: "Acción", al: "18 m", du: "Concentración, 1 minuto", c: 1, ti: "salv", sv: "sab", desc: "Un humanoide que falla queda hechizado y obedece tus órdenes." },
  { n: "Telequinesis", lv: 5, cl: [HE, MA], t: "Acción", al: "18 m", du: "Concentración, 10 minutos", c: 1, ti: "efecto", desc: "Mueves con la mente criaturas u objetos de hasta media tonelada." },
  { n: "Animar objetos", lv: 5, cl: [BA, HE, MA], t: "Acción", al: "36 m", du: "Concentración, 1 minuto", c: 1, ti: "efecto", desc: "Hasta diez objetos cobran vida y atacan a quien les ordenes." },
  { n: "Contactar con otro plano", lv: 5, cl: [BR, MA], t: "1 minuto (ritual)", al: "Personal", du: "1 minuto", ti: "salv", sv: "int", desc: "Haces cinco preguntas a una entidad lejana; si fallas la salvación de Inteligencia sufres daño psíquico y quedas incapacitado." },
  { n: "Leyenda y saber", lv: 5, cl: [BA, CL, MA], t: "10 minutos", al: "Personal", du: "Instantánea", ti: "efecto", desc: "Conoces las leyendas importantes de una persona, lugar u objeto." },
  { n: "Círculo de teletransportación", lv: 5, cl: [BA, HE, MA], t: "1 minuto", al: "3 m", du: "1 ronda", ti: "efecto", desc: "Abres un portal a un círculo de teletransportación permanente que conozcas." },
  { n: "Disipar el mal y el bien", lv: 5, cl: [CL, PA], t: "Acción", al: "Personal", du: "Concentración, 1 minuto", c: 1, ti: "efecto", desc: "Celestiales, elementales, feéricos, infernales y muertos vivientes tienen desventaja contra ti; puedes devolverlos a su plano." },
  { n: "Santificar", lv: 5, cl: [CL], t: "24 horas", al: "Toque", du: "Hasta que se disipe", ti: "efecto", desc: "Consagras un lugar contra ciertas criaturas y le añades un efecto." },
  { n: "Comunión", lv: 5, cl: [CL, PA], t: "1 minuto (ritual)", al: "Personal", du: "1 minuto", ti: "efecto", desc: "Tu dios responde a tres preguntas de sí o no." },
  // ---- Niveles 6 a 9 (campañas largas, niveles de personaje 11 a 20) ----
  { n: "Desintegrar", lv: 6, cl: [HE, MA], t: "Acción", al: "18 m", du: "Instantánea", ti: "salv", sv: "des", d: "10d6+40", dt: "fuerza", sup: "+3d6 por nivel de espacio por encima de 6", desc: "Un rayo verde: si falla, recibe el daño y, si cae a 0 PG, queda reducido a polvo." },
  { n: "Cadena de relámpagos", lv: 6, cl: [HE, MA], t: "Acción", al: "45 m", du: "Instantánea", ti: "salv", sv: "des", d: "10d8", dt: "relámpago", mitad: 1, sup: "+1 objetivo por nivel de espacio por encima de 6", desc: "Un relámpago salta de un objetivo a hasta otros tres a 9 m del primero." },
  { n: "Círculo de muerte", lv: 6, cl: [BR, HE, MA], t: "Acción", al: "45 m", du: "Instantánea", ti: "salv", sv: "con", d: "8d8", d14: "8d6", dt: "necrótico", mitad: 1, sup: "+2d8 por nivel de espacio por encima de 6", desc: "Energía negativa en una esfera de 18 m de radio." },
  { n: "Barrera de cuchillas", lv: 6, cl: [CL], t: "Acción", al: "27 m", du: "Concentración, 10 minutos", c: 1, ti: "salv", sv: "des", d: "6d10", dt: "cortante", mitad: 1, desc: "Un muro de cuchillas giratorias; quien entra o empieza su turno dentro recibe daño." },
  { n: "Dañar", lv: 6, cl: [CL], t: "Acción", al: "18 m", du: "Instantánea", ti: "salv", sv: "con", d: "14d6", dt: "necrótico", mitad: 1, desc: "Una enfermedad mágica: si falla, además sus PG máximos bajan en lo que reciba." },
  { n: "Curar", lv: 6, cl: [CL, DR], t: "Acción", al: "18 m", du: "Instantánea", ti: "efecto", sup: "+10 PG por nivel de espacio por encima de 6", desc: "Una criatura recupera 70 PG y se le quitan cegado, ensordecido y envenenado." },
  { n: "Rayo solar", lv: 6, cl: [DR, HE, MA], t: "Acción", al: "Línea de 18 m", du: "Concentración, 1 minuto", c: 1, ti: "salv", sv: "con", d: "6d8", dt: "radiante", mitad: 1, desc: "Una línea de luz de 1,5 m de ancho; quien falla queda cegado. Puedes repetirla cada turno con una acción." },
  { n: "Muro de hielo", lv: 6, cl: [MA], t: "Acción", al: "36 m", du: "Concentración, 10 minutos", c: 1, ti: "salv", sv: "des", d: "10d6", dt: "frío", mitad: 1, desc: "Un muro de hielo; quien está donde aparece recibe daño. Las secciones rotas dejan un aire helado." },
  { n: "Globo de invulnerabilidad", lv: 6, cl: [HE, MA], t: "Acción", al: "Personal", du: "Concentración, 1 minuto", c: 1, ti: "efecto", desc: "Una barrera de 3 m de radio que detiene los conjuros de nivel 5 o menos lanzados desde fuera." },
  { n: "Visión veraz", lv: 6, cl: [BA, BR, CL, HE, MA], t: "Acción", al: "Toque", du: "1 hora", ti: "efecto", desc: "Ves en la oscuridad, lo invisible, las ilusiones y la forma verdadera de las cosas a 36 m." },
  { n: "Sugestión en masa", lv: 6, cl: [BA, BR, HE, MA], t: "Acción", al: "18 m", du: "24 horas", ti: "salv", sv: "sab", desc: "Hasta doce criaturas que fallen siguen un curso de acción razonable que les sugieres." },
  { n: "Baile irresistible", lv: 6, cl: [BA, MA], t: "Acción", al: "9 m", du: "Concentración, 1 minuto", c: 1, ti: "salv", sv: "sab", desc: "Si falla, baila sin poder evitarlo: desventaja en Destreza y en sus ataques; los ataques contra ella con ventaja." },
  { n: "Encontrar el camino", lv: 6, cl: [BA, CL, DR], t: "1 minuto", al: "Personal", du: "Concentración, 1 día", c: 1, ti: "efecto", desc: "Sabes el camino más corto y directo hasta un lugar que conoces del mismo plano." },
  { n: "Festín de héroes", lv: 6, cl: [BA, CL, DR], t: "10 minutos", al: "Personal", du: "Instantánea", ti: "efecto", desc: "Un banquete para doce: inmunes al veneno y al miedo y +2d10 PG máximos durante 24 horas." },
  { n: "Bola de fuego retardada", lv: 7, cl: [HE, MA], t: "Acción", al: "45 m", du: "Concentración, 1 minuto", c: 1, ti: "salv", sv: "des", d: "12d6", dt: "fuego", mitad: 1, sup: "+1d6 por nivel de espacio por encima de 7", desc: "Una esfera de llamas de 6 m de radio que suma 1d6 por cada turno que la retienes antes de estallar." },
  { n: "Dedo de la muerte", lv: 7, cl: [BR, HE, MA], t: "Acción", al: "18 m", du: "Instantánea", ti: "salv", sv: "con", d: "7d8+30", dt: "necrótico", mitad: 1, desc: "Energía negativa; un humanoide que muere se levanta como zombi a tus órdenes." },
  { n: "Rociada prismática", lv: 7, cl: [HE, MA], t: "Acción", al: "Cono de 18 m", du: "Instantánea", ti: "salv", sv: "des", d: "12d6", d14: "10d6", dt: "fuego", mitad: 1, desc: "Siete rayos de colores: cada criatura recibe uno al azar (fuego, ácido, relámpago, veneno, frío, quedar petrificado o ser enviado a otro plano)." },
  { n: "Tormenta de fuego", lv: 7, cl: [CL, DR, HE], t: "Acción", al: "45 m", du: "Instantánea", ti: "salv", sv: "des", d: "7d10", dt: "fuego", mitad: 1, desc: "Hasta diez cubos de 3 m de llamas rugientes donde elijas." },
  { n: "Espada arcana", lv: 7, cl: [BA, MA], t: "Acción", al: "18 m", du: "Concentración, 1 minuto", c: 1, ti: "ataque", d: "4d12", d14: "3d10", dt: "fuerza", mod: 1, desc: "Una espada de fuerza que ataca al aparecer y luego con una acción adicional cada turno." },
  { n: "Regenerar", lv: 7, cl: [BA, CL, DR], t: "1 minuto", al: "Toque", du: "1 hora", ti: "cura", d: "4d8+15", desc: "Recupera PG al momento y 1 PG por asalto; le vuelven a crecer los miembros perdidos." },
  { n: "Resurrección", lv: 7, cl: [BA, CL], t: "1 hora", al: "Toque", du: "Instantánea", ti: "efecto", desc: "Devuelves la vida a quien murió hace menos de un siglo, con todos sus PG. Diamante de 1000 po." },
  { n: "Teletransporte", lv: 7, cl: [BA, HE, MA], t: "Acción", al: "3 m", du: "Instantánea", ti: "efecto", desc: "Tú y hasta ocho criaturas viajáis a un destino del mismo plano; cuanto menos lo conozcas, más fácil es fallar." },
  { n: "Desplazamiento entre planos", lv: 7, cl: [BR, CL, DR, HE, MA], t: "Acción", al: "Toque", du: "Instantánea", ti: "salv", sv: "car", desc: "Llevas a hasta nueve criaturas a otro plano, o mandas allí a una que falle (ataque de conjuro cuerpo a cuerpo para tocarla)." },
  { n: "Palabra divina", lv: 7, cl: [CL], t: "Acción adicional", al: "9 m", du: "Instantánea", ti: "salv", sv: "car", desc: "Quien falla queda ensordecido, cegado, aturdido o muere según sus PG; celestiales, feéricos e infernales vuelven a su plano." },
  { n: "Jaula de fuerza", lv: 7, cl: [BA, BR, MA], t: "Acción", al: "30 m", du: "Concentración, 1 hora", c: 1, ti: "efecto", desc: "Una jaula o caja de fuerza invisible e indestructible de 3 m o 6 m." },
  { n: "Invertir la gravedad", lv: 7, cl: [DR, HE, MA], t: "Acción", al: "30 m", du: "Concentración, 1 minuto", c: 1, ti: "salv", sv: "des", desc: "En un cilindro de 15 m de radio todo cae hacia arriba; quien supera la salvación puede agarrarse a algo." },
  { n: "Forma etérea", lv: 7, cl: [BA, BR, CL, HE, MA], t: "Acción", al: "Personal", du: "8 horas", ti: "efecto", sup: "+3 criaturas por nivel de espacio por encima de 7", desc: "Pasas al plano Etéreo: atraviesas objetos y nadie del plano material te ve." },
  { n: "Nube incendiaria", lv: 8, cl: [DR, HE, MA], t: "Acción", al: "45 m", du: "Concentración, 1 minuto", c: 1, ti: "salv", sv: "des", d: "10d8", dt: "fuego", mitad: 1, desc: "Una nube de humo y ascuas en una esfera de 6 m de radio que se aleja 3 m de ti cada turno." },
  { n: "Explosión solar", lv: 8, cl: [CL, DR, HE, MA], t: "Acción", al: "45 m", du: "Instantánea", ti: "salv", sv: "con", d: "12d6", dt: "radiante", mitad: 1, desc: "Luz solar en una esfera de 18 m de radio; quien falla queda cegado 1 minuto." },
  { n: "Confusión mental", lv: 8, cl: [BA, BR, DR, MA], t: "Acción", al: "45 m", du: "Instantánea", ti: "salv", sv: "int", d: "10d12", d14: "4d6", dt: "psíquico", mitad: 1, desc: "Destrozas la mente: si falla, no puede lanzar conjuros ni actuar con lógica hasta superar una salvación de Inteligencia." },
  { n: "Palabra de poder aturdir", lv: 8, cl: [BA, BR, HE, MA], t: "Acción", al: "18 m", du: "Instantánea", ti: "efecto", desc: "Si tiene 150 PG o menos queda aturdido (repite salvación de Constitución cada turno); si no, su velocidad es 0 un turno." },
  { n: "Dominar monstruo", lv: 8, cl: [BA, BR, HE, MA], t: "Acción", al: "18 m", du: "Concentración, 1 hora", c: 1, ti: "salv", sv: "sab", desc: "Una criatura que falla queda hechizada y obedece tus órdenes." },
  { n: "Terremoto", lv: 8, cl: [CL, DR, HE], t: "Acción", al: "150 m", du: "Concentración, 1 minuto", c: 1, ti: "salv", sv: "des", desc: "La tierra tiembla en un círculo de 30 m de radio: grietas, derrumbes y criaturas derribadas." },
  { n: "Aura sagrada", lv: 8, cl: [CL], t: "Acción", al: "Personal", du: "Concentración, 1 minuto", c: 1, ti: "efecto", desc: "Tus aliados a 9 m tienen ventaja en salvaciones y los ataques contra ellos, desventaja; un infernal o muerto viviente que los golpee queda cegado." },
  { n: "Campo antimagia", lv: 8, cl: [CL, MA], t: "Acción", al: "Personal", du: "Concentración, 1 hora", c: 1, ti: "efecto", desc: "Una esfera de 3 m a tu alrededor donde no funciona la magia." },
  { n: "Mente en blanco", lv: 8, cl: [BA, MA], t: "Acción", al: "Toque", du: "24 horas", ti: "efecto", desc: "Inmune al daño psíquico, a que te lean la mente, a quedar hechizado y a la adivinación." },
  { n: "Laberinto", lv: 8, cl: [MA], t: "Acción", al: "18 m", du: "Concentración, 10 minutos", c: 1, ti: "efecto", desc: "Destierras a una criatura a un laberinto de otro plano; sale superando una prueba de Inteligencia CD 20." },
  { n: "Lluvia de meteoritos", lv: 9, cl: [HE, MA], t: "Acción", al: "1,5 km", du: "Instantánea", ti: "salv", sv: "des", d: "40d6", dt: "fuego y contundente", mitad: 1, desc: "Cuatro meteoritos estallan en esferas de 12 m de radio (20d6 de fuego y 20d6 contundente; quien está en varias recibe una vez)." },
  { n: "Palabra de poder matar", lv: 9, cl: [BA, BR, HE, MA], t: "Acción", al: "18 m", du: "Instantánea", ti: "efecto", desc: "Si tiene 100 PG o menos, muere. Si tiene más, recibe 12d12 de daño psíquico (en 2014, no pasa nada)." },
  { n: "Palabra de poder curar", lv: 9, cl: [BA, CL], t: "Acción", al: "Toque", du: "Instantánea", ti: "efecto", desc: "Recupera todos sus PG y se le quitan hechizado, asustado, paralizado, envenenado y aturdido; puede levantarse." },
  { n: "Curación en masa", lv: 9, cl: [CL], t: "Acción", al: "18 m", du: "Instantánea", ti: "efecto", desc: "Repartes 700 PG entre las criaturas que elijas y se les quitan cegado, ensordecido y envenenado." },
  { n: "Deseo", lv: 9, cl: [HE, MA], t: "Acción", al: "Personal", du: "Instantánea", ti: "efecto", desc: "Duplicas cualquier conjuro de nivel 8 o menos sin componentes, o pides algo más grande con riesgo de no volver a lanzarlo." },
  { n: "Parar el tiempo", lv: 9, cl: [HE, MA], t: "Acción", al: "Personal", du: "Instantánea", ti: "efecto", desc: "Te tomas 1d4+1 turnos seguidos mientras el resto del mundo se detiene." },
  { n: "Previsión", lv: 9, cl: [BA, BR, DR, MA], t: "1 minuto", al: "Toque", du: "8 horas", ti: "efecto", desc: "Ventaja en todas las tiradas de d20 y los ataques contra la criatura tienen desventaja." },
  { n: "Resurrección verdadera", lv: 9, cl: [CL, DR], t: "1 hora", al: "Toque", du: "Instantánea", ti: "efecto", desc: "Devuelves la vida a quien murió hace menos de 200 años, incluso sin cuerpo. Diamantes por 25 000 po." },
  { n: "Portal", lv: 9, cl: [CL, HE, MA], t: "Acción", al: "18 m", du: "Concentración, 1 minuto", c: 1, ti: "efecto", desc: "Abres un portal a otro plano y puedes traer a una criatura concreta de allí." },
  { n: "Cambiar de forma", lv: 9, cl: [DR, MA], t: "Acción", al: "Personal", du: "Concentración, 1 hora", c: 1, ti: "efecto", desc: "Te conviertes en cualquier criatura de VD igual o menor a tu nivel y puedes cambiar de forma cada turno." },
  { n: "Polimorfar verdadero", lv: 9, cl: [BA, BR, MA], t: "Acción", al: "9 m", du: "Concentración, 1 hora", c: 1, ti: "salv", sv: "sab", desc: "Conviertes una criatura u objeto en otra criatura u objeto; si mantienes la concentración, es permanente." },
  { n: "Extraño", lv: 9, cl: [BR, MA], t: "Acción", al: "36 m", du: "Concentración, 1 minuto", c: 1, ti: "salv", sv: "sab", d: "10d10", d14: "4d10", dt: "psíquico", mitad: 1, desc: "Los peores miedos de las criaturas en una esfera de 9 m de radio toman forma: quien falla queda asustado y sufre daño cada turno." },
  { n: "Tormenta de venganza", lv: 9, cl: [DR], t: "Acción", al: "1,5 km", du: "Concentración, 1 minuto", c: 1, ti: "salv", sv: "con", d: "2d6", dt: "trueno", desc: "Una tormenta de 108 m de radio: truenos, ácido, rayos, granizo y viento helado cambian cada turno." },
  { n: "Encarcelamiento", lv: 9, cl: [BR, MA], t: "1 minuto", al: "9 m", du: "Hasta que se disipe", ti: "salv", sv: "sab", desc: "Encierras para siempre a una criatura: enterrada, encadenada, en un semiplano, en una gema o dormida." },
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
// Trucos: el daño sube con el nivel de personaje (5, 11 y 17); Descarga sobrenatural suma rayos.
const escalon = (D) => 1 + (D.nivel >= 5) + (D.nivel >= 11) + (D.nivel >= 17);
const RAYOS = "Descarga sobrenatural";
const rayos = (c, D) => (c.n === RAYOS && c.lv === 0 ? escalon(D) : c.x);
function dadosDe(c, D) {
  const d = es14(D) && c.d14 ? c.d14 : c.d;
  if (c.lv !== 0 || !d || c.n === RAYOS || !["ataque", "salv"].includes(tipoDe(c, D))) return d;
  return d.replace(/^(\d+)d/, (m, n) => `${n * escalon(D)}d`);
}
const tipoDe = (c, D) => (es14(D) && c.ti14 ? c.ti14 : c.ti);
function poderesEspecie(D) {
  const tabla = ESPECIE[es14(D) ? "2014" : "2024"], esp = D.especie || "";
  const k = Object.keys(tabla).find((n) => esp.startsWith(n));
  return k ? tabla[k].filter((p) => !p.min || D.nivel >= p.min) : [];
}
// Conjuros propios (homebrew) de los compendios activos de la Biblioteca (0.38): se suman a la lista
// de las clases que nombran y se lanzan igual que los del SRD.
(function sumarHomebrew() {
  let ps = []; try { ps = JSON.parse(localStorage.getItem("mr-biblioteca") || "[]"); } catch { return; }
  const llave = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z]/g, "");
  const CLS = { bardo: BA, brujo: BR, clerigo: CL, druida: DR, explorador: EX, hechicero: HE, mago: MA, paladin: PA };
  for (const p of Array.isArray(ps) ? ps : []) {
    if (p?.activo === false) continue;
    for (const c of Array.isArray(p?.conjuros) ? p.conjuros : []) {
      if (!c?.n || CONJUROS.some((x) => x.n === c.n)) continue;
      const cl = (c.clases || []).map((x) => CLS[llave(x)]).filter(Boolean);
      if (!cl.length) continue;
      const ti = ["ataque", "salv", "cura", "efecto"].includes(c.ti) ? c.ti : c.salv ? "salv" : "efecto";
      CONJUROS.push({ n: String(c.n).slice(0, 80), lv: Math.max(0, Math.min(9, +c.nivel || 0)), cl, t: c.tiempo || "Acción", al: c.alcance || "—", du: c.duracion || "—",
        ...(c.conc ? { c: 1 } : {}), ti, ...(c.salv ? { sv: c.salv } : {}), ...(/^\d+d\d+([+-]\d+)?$/i.test(c.tirada || "") ? { d: c.tirada } : {}),
        ...(c.dt ? { dt: String(c.dt).slice(0, 30) } : {}), ...(c.mitad ? { mitad: 1 } : {}), desc: String(c.d || "").slice(0, 600), hb: p.nombre || "Compendio" });
    }
  }
})();
const conjuro = (n) => CONJUROS.find((c) => c.n === n);
function usosMax(p, D, pb) { return p.usos === "pb" ? pb : p.usos ? 1 : 0; }

function lineaDados(c, D, atk, cdv, modv) {
  const d = dadosDe(c, D), ti = tipoDe(c, D), dt = c.dt ? ` de ${c.dt}` : "";
  const dmg = d ? `${rayos(c, D) > 1 ? `${rayos(c, D)} × ` : ""}${d}${c.mod ? sg(modv) : ""}${dt}` : "";
  if (ti === "ataque") return `Ataque de conjuro 1d20${sg(atk)}${dmg ? ` · daño ${dmg}` : ""}`;
  if (ti === "salv") return `Salvación de ${ABN[c.sv]} CD ${cdv}${dmg ? ` · ${dmg}${c.mitad ? " (mitad si la supera)" : ""}` : ""}`;
  if (ti === "cura") return `Cura ${d}${c.mod ? sg(modv) : ""} PG`;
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
// Cuántos conjuros de nivel 1+ prepara cada clase (niveles 1–20) y cuándo puede cambiarlos.
const COMPLETO = [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22], MEDIO = [2, 3, 4, 5, 6, 6, 7, 7, 9, 9, 10, 10, 11, 11, 12, 12, 14, 14, 15, 15];
const PREP_2024 = { bardo: COMPLETO, clerigo: COMPLETO, druida: COMPLETO, paladin: MEDIO, explorador: MEDIO, hechicero: COMPLETO.map((n, i) => (i < 3 ? [2, 4, 6][i] : n)), brujo: [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15], mago: COMPLETO };
const CONOCIDOS_2014 = { bardo: [4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 15, 16, 18, 19, 19, 20, 22, 22, 22], explorador: [0, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11], hechicero: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 12, 13, 13, 14, 14, 15, 15, 15, 15], brujo: [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15] };
const CAMBIA_DESCANSO = ["clerigo", "druida", "paladin", "mago"];
export function maxPreparados(k, D, nivelClase) {
  const n = Math.max(1, Math.min(20, nivelClase || D.nivel || 1));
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
  return `<div class="mr-prep-cab">${filas}<div>${libre ? "Regla de la casa: cambias tus conjuros cuando quieras." : ab ? `Puedes cambiar tu lista ahora. <button data-mr-prep-listo>✓ Listo</button>` : `🔒 Lista cerrada: se cambia tras un descanso largo${casters.some((k) => !cambiaTrasDescanso(k)) ? " (o al subir de nivel, según la clase)" : ""}.`}</div></div>`;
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
    // Brujo: Arcano místico (nivel 11+) da un conjuro de nivel 6 a 9 sin espacio, una vez por descanso largo.
    const nvClase = (info.mcNiv || []).length ? info.mcNiv.filter((q) => q === k).length : D.nivel || 1;
    const arcano = k === "brujo" ? (nvClase >= 17 ? 9 : nvClase >= 15 ? 8 : nvClase >= 13 ? 7 : nvClase >= 11 ? 6 : 0) : 0;
    const lista = CONJUROS.filter((c) => c.cl.includes(k) && (c.lv <= maxLv || (c.lv >= 6 && c.lv <= arcano)));
    if (!lista.length) { html += `<h3 class="mr-gtit">${esc(nombreClase(k))}</h3><p class="mr-vacio">Aún no lanzas conjuros de ${esc(nombreClase(k))} en este nivel.</p>`; continue; }
    for (const lv of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
      const del = lista.filter((c) => c.lv === lv);
      if (!del.length) continue;
      const vis = x.soloPrep ? del.filter((c) => x.prep.includes(c.n)) : del;
      html += `<h3 class="mr-gtit">${esc(nombreClase(k))} · ${lv ? `Nivel ${lv}` : "Trucos"} <small>${x.soloPrep ? `${vis.length} de ${del.length}` : `${del.length} en la lista`}</small></h3>`;
      html += vis.map((c) => tarjeta(c, D, ctx, { prep: x.prep.includes(c.n), ...(k === "brujo" && c.lv >= 6 ? { nota: `Arcano místico: elige uno de este nivel; sin espacio, una vez por descanso largo${x.usosEsp["arcano:" + c.lv] ? " (ya usado)" : ""}.` } : {}) })).join("") || `<p class="mr-vacio">Marca con ☆ los conjuros que prepares.</p>`;
    }
  }
  html += `<p class="mr-ayuda">Conjuros de nivel 0 a 9 de las reglas abiertas (SRD), resumidos. Marca con ☆ los que conoces o preparas; la lista completa muestra todos los de tu clase.</p></div>`;
  return html;
}

// Cartas para imprimir (cartas.js): los conjuros que puede lanzar, ya con su CD, ataque y daño.
export function conjurosParaCartas(x = {}) {
  const H = window.__hojas, D = H.getD(), info = H.info ? H.info() : { slots: [], pb: 2, mc: [D.clase] };
  const pb = info.pb, maxLv = (info.slots || []).reduce((m, n, i) => (n > 0 ? i + 1 : m), 0), prep = x.prep || [], l = [];
  for (const k of [...new Set(info.mc || [D.clase])].filter((q) => CAST[q])) {
    const mod = md(D.ab[CAST[k]]), nv = (info.mcNiv || []).length ? info.mcNiv.filter((q) => q === k).length : D.nivel || 1;
    const arcano = k === "brujo" ? (nv >= 17 ? 9 : nv >= 15 ? 8 : nv >= 13 ? 7 : nv >= 11 ? 6 : 0) : 0;
    for (const c of CONJUROS.filter((q) => q.cl.includes(k) && (q.lv <= maxLv || (q.lv >= 6 && q.lv <= arcano))).sort((a, b) => a.lv - b.lv))
      l.push({ n: c.n, lv: c.lv, t: c.t, al: c.al, du: c.du, desc: c.desc || "", sup: c.sup || "", dados: lineaDados(c, D, pb + mod, 8 + pb + mod, mod).replace("🎲 ", ""), prep: prep.includes(c.n), grupo: `${nombreClase(k)} · ${c.lv ? `Nivel ${c.lv}` : "Trucos"}` });
  }
  return l;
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
  // Táctica (tactica.js), antes de gastar el espacio: alcance hasta el objetivo, ventaja/desventaja por
  // condiciones (solo ataques de conjuro) y marca la acción, adicional o reacción del turno.
  const tac = window.__tactica, tiPre = tipoDe(c, D);
  let t0 = null;
  if (tac && window.__objetivo?.actual?.() && (tiPre === "ataque" || (tiPre === "salv" && !window.__area?.areaDe(c)))) {
    t0 = await tac.antesDeAtacar({ nombre: titulo, conjuro: true, alcance: c.al, tiempo: c.t || "Acción", conjuroToque: /toque/i.test(c.al || ""), sinVentaja: tiPre !== "ataque" });
    if (!t0.ok) { if (sinEspacio && x.usosEsp?.[titulo]) x.usosEsp[titulo]--; return; }
  } else tac?.gastar(c.t || "Acción");
  if (k === "brujo" && c.lv >= 6 && !sinEspacio) { // Arcano místico
    x.usosEsp ||= {};
    if (x.usosEsp["arcano:" + c.lv]) return avisar(`Ya usaste tu Arcano místico de nivel ${c.lv}. Vuelve con un descanso largo.`, "WARNING");
    x.usosEsp["arcano:" + c.lv] = 1; sinEspacio = true; nivelEspacio = c.lv;
  }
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
  // Bendecir, Guía, Resistencia: se eligen los destinatarios en una ventana (apoyo.js).
  const ap = !sinEspacio && window.__apoyo?.conjuro(c.n);
  if (ap) { window.__apoyo.elegir(ap, c.n === "Bendecir" ? { max: 3 + Math.max(0, nivelEspacio - 1) } : {}); return; }
  const mod = md(D.ab[ab]), atk = pb + mod, cdv = 8 + pb + mod, ti = tipoDe(c, D), obj = window.__objetivo;
  let d = dadosDe(c, D);
  // Lanzado con un espacio mayor: suma los dados «+XdY por nivel».
  const sube = nivelEspacio > c.lv && c.lv ? /^\+(\d+)d(\d+) por nivel/.exec(c.sup || "") : null;
  if (sube && d) { const m = /^(\d+)d(\d+)(.*)$/.exec(d); if (m && m[2] === sube[2]) d = `${+m[1] + (nivelEspacio - c.lv) * sube[1]}d${m[2]}${m[3]}`; }
  const conMod = (s) => (c.mod && mod ? `${s}${mod > 0 ? "+" : "-"}${Math.abs(mod)}` : s);
  if (ti === "ataque") {
    const veces = rayos(c, D) || 1;
    let suma = 0, txt = [];
    if (t0?.nota) txt.push(t0.nota);
    for (let i = 0; i < veces; i++) {
      const r = await tirar(`1d20+${atk}`.replace("+-", "-"), `${titulo} · ataque${veces > 1 ? ` ${i + 1}` : ""}`);
      const ob = obj?.resolver?.(r.total, r.valores?.[0]);
      if (ob && !ob.impacta) { txt.push(`${r.total}: falla`); continue; }
      if (d) { const t = await tirar(conMod(r.valores[0] === 20 ? d.replace(/^(\d+)d/, (m, n) => `${2 * n}d`) : d), `${titulo} · daño${r.valores[0] === 20 ? " (crítico)" : ""}`); suma += +t?.total || 0; txt.push(`${r.total}: impacta${r.valores[0] === 20 ? " (crítico)" : ""}, ${t?.total ?? "?"} de daño`); }
      else txt.push(`${r.total}: impacta`);
    }
    if (obj?.actual?.()) { const o = obj.actual(); obj.mostrar({ titulo, texto: `Contra CA ${o.ca} de ${o.name} · ${txt.join(" · ")}.`, dano: suma, tipo: c.dt || "" }); }
  } else if (ti === "auto" && d) {
    const base = /^(\d+)d(\d+)\+?(\d+)?$/.exec(d), veces = c.x || 1;
    await tirar(base ? `${veces * base[1]}d${base[2]}${base[3] ? `+${veces * base[3]}` : ""}` : d, `${titulo} · daño (${veces} dardos)`);
  } else if (ti === "salv" && window.__area?.areaDe(c) && window.__area.disponible()) {
    // Conjuro de área (★): plantilla en el mapa, salvaciones de todos los que queden dentro y daño (area.js).
    const t = d ? await tirar(d, `${titulo} · daño (CD ${cdv} ${ABN[c.sv]})`) : null;
    await window.__area.lanzar({ titulo, area: window.__area.areaDe(c), cd: cdv, k: c.sv, dano: +t?.total || 0, mitad: !!c.mitad, tipo: c.dt || "" });
  } else if (ti === "salv") {
    avisar(`${titulo}: salvación de ${ABN[c.sv]} CD ${cdv}${c.mitad ? " (mitad del daño si la supera)" : ""}${window.__area?.areaDe(c) ? " · ★ Con premium, el área se pone en el mapa y se resuelve sola" : ""}.`);
    if (d) { const t = await tirar(d, `${titulo} · daño (CD ${cdv} ${ABN[c.sv]})`); if (obj?.actual?.()) obj.mostrar({ titulo, texto: `${obj.actual().name} hace una salvación de ${ABN[c.sv]} CD ${cdv}. Daño: ${t?.total ?? "?"}.`, dano: +t?.total || 0, mitad: !!c.mitad, tipo: c.dt || "", salv: { k: c.sv, cd: cdv, n: ABN[c.sv] } }); }
  } else if (ti === "cura" && d) await tirar(conMod(d), `${titulo} · curación`);
  else if (d) await tirar(d, titulo);
  else avisar(`${titulo} lanzado.`);
  // Invocaciones (invocaciones.js): elegir la bestia y ponerla en el mapa.
  if (/^conjurar animales$|familiar|montura|corcel/i.test(c.n) && window.__invocar) window.__invocar.ofrecer(c.n);
}

export function descansoLargoConjuros(x) {
  const H = window.__hojas, D = H.getD();
  H.setD({ ...D, usados: (D.usados || []).map(() => 0) });
  x.usosEsp = {};
  x.prepAbierto = true;
}
