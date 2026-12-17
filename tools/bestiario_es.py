# Traducciones y resúmenes propios para el bestiario (SRD 5.1, CC-BY-4.0).
LISTA = ["bandit", "bandit-captain", "cultist", "cult-fanatic", "guard", "veteran", "thug", "scout", "spy", "priest", "mage", "acolyte", "noble", "knight", "berserker", "assassin", "goblin", "hobgoblin", "bugbear", "kobold", "orc", "gnoll", "lizardfolk", "skeleton", "zombie", "ghoul", "ghast", "wight", "specter", "shadow", "mummy", "vampire-spawn", "giant-rat", "giant-spider", "wolf", "dire-wolf", "worg", "brown-bear", "black-bear", "giant-wasp", "swarm-of-rats", "stirge", "ogre", "troll", "hill-giant", "owlbear", "minotaur", "gelatinous-cube", "mimic", "imp", "quasit", "hell-hound", "green-dragon-wyrmling", "red-dragon-wyrmling", "white-dragon-wyrmling", "wyvern", "manticore", "gargoyle", "doppelganger", "harpy", "basilisk", "wraith"]
NOMBRES = {"bandit":"Bandido","bandit-captain":"Capitán bandido","cultist":"Sectario","cult-fanatic":"Fanático de secta","guard":"Guardia","veteran":"Veterano","thug":"Matón","scout":"Batidor","spy":"Espía","priest":"Sacerdote","mage":"Mago","acolyte":"Acólito","noble":"Noble","knight":"Caballero","berserker":"Berserker","assassin":"Asesino","goblin":"Goblin","hobgoblin":"Hobgoblin","bugbear":"Osgo","kobold":"Kobold","orc":"Orco","gnoll":"Gnoll","lizardfolk":"Hombre lagarto","skeleton":"Esqueleto","zombie":"Zombi","ghoul":"Necrófago","ghast":"Ghast","wight":"Tumulario","specter":"Espectro","shadow":"Sombra","mummy":"Momia","vampire-spawn":"Engendro vampírico","giant-rat":"Rata gigante","giant-spider":"Araña gigante","wolf":"Lobo","dire-wolf":"Lobo terrible","worg":"Huargo","brown-bear":"Oso pardo","black-bear":"Oso negro","giant-wasp":"Avispa gigante","swarm-of-rats":"Enjambre de ratas","stirge":"Estirge","ogre":"Ogro","troll":"Trol","hill-giant":"Gigante de las colinas","owlbear":"Osolechuza","minotaur":"Minotauro","gelatinous-cube":"Cubo gelatinoso","mimic":"Mimeto","imp":"Diablillo","quasit":"Quasit","hell-hound":"Perro infernal","green-dragon-wyrmling":"Cría de dragón verde","red-dragon-wyrmling":"Cría de dragón rojo","white-dragon-wyrmling":"Cría de dragón blanco","wyvern":"Guiverno","manticore":"Mantícora","gargoyle":"Gárgola","doppelganger":"Doppelganger","harpy":"Arpía","basilisk":"Basilisco","wraith":"Aparición"}
TIPOS = {"humanoid":"Humanoide","undead":"No muerto","beast":"Bestia","monstrosity":"Monstruosidad","giant":"Gigante","dragon":"Dragón","fiend":"Infernal","ooze":"Cieno","elemental":"Elemental","swarm of Tiny beasts":"Enjambre de bestias diminutas"}
TAM = {"Tiny":"diminuto","Small":"pequeño","Medium":"mediano","Large":"grande","Huge":"enorme","Gargantuan":"gargantuesco"}
CELDAS = {"Tiny":0.5,"Small":1,"Medium":1,"Large":2,"Huge":3,"Gargantuan":4}
DANO = {"acid":"ácido","bludgeoning":"contundente","cold":"frío","fire":"fuego","force":"fuerza","lightning":"relámpago","necrotic":"necrótico","piercing":"perforante","poison":"veneno","psychic":"psíquico","radiant":"radiante","slashing":"cortante","thunder":"trueno"}
COND = {"Grappled":"agarrado","Prone":"derribado","Exhaustion":"agotamiento","Restrained":"apresado","Poisoned":"envenenado","Stunned":"aturdido","Blinded":"cegado","Paralyzed":"paralizado","Unconscious":"inconsciente","Charmed":"hechizado","Frightened":"asustado","Deafened":"ensordecido","Petrified":"petrificado"}
VEL = {"walk":"","fly":"volar","swim":"nadar","climb":"trepar","burrow":"excavar"}
SENT = {"darkvision":"visión en la oscuridad","blindsight":"vista ciega"}
HAB = {"Survival":"Supervivencia","Acrobatics":"Acrobacias","Insight":"Perspicacia","Intimidation":"Intimidación","Persuasion":"Persuasión","Investigation":"Investigación","Perception":"Percepción","History":"Historia","Medicine":"Medicina","Deception":"Engaño","Athletics":"Atletismo","Stealth":"Sigilo","Arcana":"Arcanos","Religion":"Religión","Nature":"Naturaleza"}
SALV = {"STR":"FUE","DEX":"DES","CON":"CON","INT":"INT","WIS":"SAB","CHA":"CAR"}
IDIOMAS = {"":"—","Abyssal":"abisal","Abyssal, Common":"abisal, común","Common":"común","Common, Draconic":"común, dracónico","Common, Giant":"común, gigante","Common, Goblin":"común, goblin","Common, Orc":"común, orco","Draconic":"dracónico","Giant":"gigante","Gnoll":"gnoll","Goblin, Worg":"goblin, huargo","Infernal, Common":"infernal, común","Terran":"terrano","Thieves' cant plus any two languages":"jerga de ladrones y dos idiomas cualesquiera","any four languages":"cuatro idiomas cualesquiera","any one language (usually Common)":"un idioma (casi siempre común)","any two languages":"dos idiomas cualesquiera","the languages it knew in life":"los que hablaba en vida","understands Infernal but can't speak it":"entiende infernal pero no lo habla","understands all languages it knew in life but can't speak":"entiende los idiomas que sabía en vida pero no habla","understands all languages it spoke in life but can't speak":"entiende los idiomas que sabía en vida pero no habla"}
ACC = {"Beak":"Pico","Bite":"Mordisco","Bites":"Mordiscos","Blood Drain":"Drenar sangre","Claw":"Garra","Claw (Bite in Beast Form)":"Garra (mordisco en forma de bestia)","Claws":"Garras","Club":"Garrote","Cold Breath":"Aliento helado","Create Specter":"Crear espectro","Dagger":"Daga","Dreadful Glare":"Mirada aterradora","Engulf":"Engullir","Fire Breath":"Aliento de fuego","Gore":"Cornada","Greataxe":"Gran hacha","Greatclub":"Gran garrote","Greatsword":"Mandoble","Hand Crossbow":"Ballesta de mano","Heavy Club":"Garrote pesado","Heavy Crossbow":"Ballesta pesada","Invisibility":"Invisibilidad","Javelin":"Jabalina","Leadership":"Liderazgo","Life Drain":"Drenar vida","Light Crossbow":"Ballesta ligera","Longbow":"Arco largo","Longsword":"Espada larga","Luring Song":"Canto seductor","Mace":"Maza","Morningstar":"Lucero del alba","Multiattack":"Ataque múltiple","Parry":"Parada","Poison Breath":"Aliento venenoso","Pseudopod":"Seudópodo","Rapier":"Estoque","Read Thoughts":"Leer pensamientos","Rock":"Roca","Rotting Fist":"Puño putrefacto","Scare":"Asustar","Scimitar":"Cimitarra","Shortbow":"Arco corto","Shortsword":"Espada corta","Slam":"Golpe","Sling":"Honda","Spear":"Lanza","Spiked Shield":"Escudo con pinchos","Sting":"Aguijón","Sting (Bite in Beast Form)":"Aguijón (mordisco en forma de bestia)","Stinger":"Aguijón","Strength Drain":"Drenar fuerza","Tail Spike":"Púa de la cola","Web":"Telaraña"}
# Rasgos genéricos (con palabras propias, resumidos)
RASGO = {
"Adhesive (Object Form Only)":("Adhesivo (forma de objeto)","Se pega a lo que lo toca. Una criatura enorme o menor pegada queda agarrada (escapar CD 13, con desventaja)."),
"Aggressive":("Agresivo","Como acción adicional, se mueve hasta su velocidad hacia un enemigo que vea."),
"Ambusher":("Emboscador","En la primera ronda tiene ventaja al atacar a quien haya sorprendido."),
"Amorphous":("Amorfo","Pasa por huecos de 2,5 cm sin apretarse."),
"Amphibious":("Anfibio","Respira aire y agua."),
"Assassinate":("Asesinar","En su primer turno tiene ventaja contra quien aún no haya actuado. Cada impacto contra un sorprendido es crítico."),
"Brave":("Valiente","Ventaja en salvaciones contra quedar asustado."),
"Brute":("Bruto","Sus armas cuerpo a cuerpo hacen un dado extra de daño (ya incluido)."),
"Charge":("Embestida","Si avanza 3 m en línea recta y acierta la cornada, +2d8 perforante; el objetivo hace FUE CD 14 o es empujado 3 m y derribado."),
"Cunning Action":("Acción astuta","Como acción adicional puede Correr, Desengancharse o Esconderse."),
"Dark Devotion":("Devoción oscura","Ventaja en salvaciones contra hechizado o asustado."),
"Devil's Sight":("Vista del diablo","La oscuridad mágica no le impide ver en la oscuridad."),
"Divine Eminence":("Eminencia divina","Acción adicional: gasta un espacio de conjuro y sus golpes cuerpo a cuerpo hacen +3d6 radiante este turno (+1d6 por nivel de espacio por encima de 1)."),
"Evasion":("Evasión","Si una salvación de DES reduce el daño a la mitad: sin daño si la supera, mitad si la falla."),
"False Appearance":("Apariencia falsa","Quieto, no se distingue de una estatua u objeto normal."),
"False Appearance (Object Form Only)":("Apariencia falsa (forma de objeto)","Quieto, no se distingue de un objeto normal."),
"Grappler":("Apresador","Ventaja al atacar a quien tenga agarrado."),
"Hold Breath":("Aguantar la respiración","Aguanta 15 minutos sin respirar."),
"Incorporeal Movement":("Movimiento incorpóreo","Atraviesa criaturas y objetos como terreno difícil; si termina el turno dentro de un objeto recibe 1d10 de fuerza."),
"Keen Hearing and Sight":("Oído y vista agudos","Ventaja en Percepción con el oído o la vista."),
"Keen Hearing and Smell":("Oído y olfato agudos","Ventaja en Percepción con el oído o el olfato."),
"Keen Sight and Smell":("Vista y olfato agudos","Ventaja en Percepción con la vista o el olfato."),
"Keen Smell":("Olfato agudo","Ventaja en Percepción con el olfato."),
"Labyrinthine Recall":("Memoria del laberinto","Recuerda cada camino que ha recorrido."),
"Magic Resistance":("Resistencia mágica","Ventaja en salvaciones contra conjuros y efectos mágicos."),
"Martial Advantage":("Ventaja marcial","Una vez por turno, +2d6 al daño si el objetivo tiene a un aliado del hobgoblin a 1,5 m."),
"Nimble Escape":("Huida ágil","Como acción adicional puede Desengancharse o Esconderse."),
"Ooze Cube":("Cubo de cieno","Ocupa todo su espacio. Quien entra en él sufre Engullir con desventaja en la salvación."),
"Pack Tactics":("Táctica de manada","Ventaja al atacar si un aliado no incapacitado está a 1,5 m del objetivo."),
"Petrifying Gaze":("Mirada petrificante","Quien empiece su turno a 9 m y se miren hace CON CD 12: si falla queda apresado y repite al final de su siguiente turno; si vuelve a fallar queda petrificado (restablecimiento mayor lo cura). Se puede apartar la vista para evitarlo."),
"Rampage":("Desenfreno","Si deja a 0 PG a alguien cuerpo a cuerpo, como acción adicional avanza media velocidad y muerde."),
"Reckless":("Temerario","Al empezar su turno puede tener ventaja en sus ataques cuerpo a cuerpo; hasta su siguiente turno, los ataques contra él también tienen ventaja."),
"Shadow Stealth":("Sigilo de las sombras","En luz tenue u oscuridad se esconde como acción adicional (Sigilo +6)."),
"Shapechanger":("Cambiaformas","Usa su acción para cambiar de forma y volver; sus estadísticas no cambian y vuelve a su forma real al morir."),
"Sneak Attack (1/Turn)":("Ataque furtivo (1/turno)","+2d6 al daño de un arma si tiene ventaja, o si un aliado no incapacitado está a 1,5 m del objetivo y no tiene desventaja."),
"Spider Climb":("Trepar como araña","Trepa por paredes y techos sin pruebas."),
"Stench":("Hedor","Quien empiece su turno a 1,5 m hace CON CD 10 o queda envenenado hasta su siguiente turno. Si la supera, es inmune 24 h."),
"Sunlight Sensitivity":("Sensibilidad a la luz solar","Bajo la luz del sol tiene desventaja al atacar y en Percepción con la vista."),
"Sunlight Weakness":("Debilidad a la luz solar","Bajo la luz del sol tiene desventaja en ataques, pruebas y salvaciones."),
"Surprise Attack":("Ataque sorpresa","Si sorprende a alguien y lo golpea en la primera ronda, +2d6 al daño."),
"Swarm":("Enjambre","Ocupa el espacio de otras criaturas y pasa por huecos diminutos. No recupera PG ni gana PG temporales."),
"Tail Spike Regrowth":("Púas que vuelven a crecer","Tiene 24 púas en la cola; las usadas vuelven a crecer tras un descanso largo."),
"Transparent":("Transparente","Si no se ha movido ni atacado, verlo exige Percepción CD 15. Quien entra en su espacio sin saberlo queda sorprendido."),
"Turn Defiance":("Desafiar la expulsión","Él y los necrófagos a 9 m tienen ventaja contra expulsar muertos vivientes."),
"Undead Fortitude":("Entereza de no muerto","Si el daño lo deja a 0 PG, hace CON CD 5 + daño recibido; si la supera queda a 1 PG. No funciona con daño radiante ni críticos."),
"Vampire Weaknesses":("Debilidades de vampiro","No entra en una casa sin invitación. 20 de ácido si acaba el turno en agua corriente. Una estaca de madera en el corazón lo destruye si está incapacitado en su lecho. 20 radiante al empezar el turno al sol, donde tiene desventaja en ataques y pruebas."),
"Web Sense":("Sentir la telaraña","Tocando una telaraña sabe dónde está cualquiera que la toque."),
"Web Walker":("Andar por la telaraña","Ignora las restricciones de movimiento de las telarañas."),
}
# Rasgos que dependen del monstruo
RASGO_M = {
"troll|Regeneration":("Regeneración","Recupera 10 PG al empezar su turno. Si recibió daño de ácido o fuego, ese turno no regenera. Solo muere si empieza su turno a 0 PG y no regenera."),
"vampire-spawn|Regeneration":("Regeneración","Recupera 10 PG al empezar su turno si tiene al menos 1 PG y no está al sol ni en agua corriente. Daño radiante o agua bendita lo impide en su siguiente turno."),
"cult-fanatic|Spellcasting":("Lanzamiento de conjuros","Lanzador de nivel 4 (SAB, CD 11, +3 al ataque). Trucos: luz, llama sagrada, taumaturgia. Nivel 1 (4): orden imperiosa, infligir heridas, escudo de fe. Nivel 2 (3): inmovilizar persona, arma espiritual."),
"priest|Spellcasting":("Lanzamiento de conjuros","Lanzador de nivel 5 (SAB, CD 13, +5 al ataque). Trucos: luz, llama sagrada, taumaturgia. Nivel 1 (4): curar heridas, saeta guía, santuario. Nivel 2 (3): restablecimiento menor, arma espiritual. Nivel 3 (2): disipar magia, espíritus guardianes."),
"mage|Spellcasting":("Lanzamiento de conjuros","Lanzador de nivel 9 (INT, CD 14, +6 al ataque). Trucos: rayo de fuego, luz, mano de mago, prestidigitación. Nivel 1 (4): detectar magia, armadura de mago, proyectil mágico, escudo. Nivel 2 (3): paso brumoso, sugestión. Nivel 3 (3): contrahechizo, bola de fuego, volar. Nivel 4 (3): invisibilidad mayor, tormenta de hielo. Nivel 5 (1): cono de frío."),
"acolyte|Spellcasting":("Lanzamiento de conjuros","Lanzador de nivel 1 (SAB, CD 12, +4 al ataque). Trucos: luz, llama sagrada, taumaturgia. Nivel 1 (3): bendición, curar heridas, santuario."),
}
# Ataque múltiple por monstruo
MULTI = {
"bandit-captain":"Tres ataques cuerpo a cuerpo (dos con cimitarra y uno con daga) o dos dagas a distancia.",
"cult-fanatic":"Dos ataques cuerpo a cuerpo.","veteran":"Dos ataques con espada larga y, si la tiene desenvainada, uno con espada corta.",
"thug":"Dos ataques cuerpo a cuerpo.","scout":"Dos ataques cuerpo a cuerpo o dos a distancia.","spy":"Dos ataques cuerpo a cuerpo.",
"knight":"Dos ataques cuerpo a cuerpo.","assassin":"Dos ataques con espada corta.","lizardfolk":"Dos ataques cuerpo a cuerpo, cada uno con un arma distinta.",
"wight":"Dos ataques con espada larga o dos con arco largo; puede cambiar uno de espada por Drenar vida.",
"mummy":"Usa Mirada aterradora y da un golpe con el puño putrefacto.","vampire-spawn":"Dos ataques; solo uno puede ser mordisco.",
"brown-bear":"Dos ataques: mordisco y garras.","black-bear":"Dos ataques: mordisco y garras.","troll":"Tres ataques: un mordisco y dos garras.",
"hill-giant":"Dos ataques con gran garrote.","owlbear":"Dos ataques: pico y garras.","wyvern":"Dos ataques: mordisco y aguijón (volando puede cambiar uno por garras).",
"manticore":"Tres ataques: mordisco y dos garras, o tres púas de la cola.","gargoyle":"Dos ataques: mordisco y garras.","doppelganger":"Dos ataques cuerpo a cuerpo.",
"harpy":"Dos ataques: garras y garrote.",
}
# Efectos extra de ataques y acciones sin tirada de ataque
EXTRA = {
"bandit-captain|Parry":"Reacción: +2 a la CA contra un ataque cuerpo a cuerpo que lo iba a golpear (debe ver al atacante y empuñar un arma).",
"noble|Parry":"Reacción: +2 a la CA contra un ataque cuerpo a cuerpo que lo iba a golpear (debe ver al atacante y empuñar un arma).",
"knight|Parry":"Reacción: +2 a la CA contra un ataque cuerpo a cuerpo que lo iba a golpear (debe ver al atacante y empuñar un arma).",
"knight|Leadership":"Recarga tras descanso corto o largo. Durante 1 minuto, los aliados que vea a 9 m suman 1d4 a ataques y salvaciones si lo oyen. Termina si queda incapacitado.",
"guard|Spear":"A dos manos: 1d8+1.","gnoll|Spear":"A dos manos: 1d8+2.",
"veteran|Longsword":"A dos manos: 1d10+3.","hobgoblin|Longsword":"A dos manos: 1d10+1.","wight|Longsword":"A dos manos: 1d10+2.",
"bugbear|Javelin":"Cuerpo a cuerpo hace 2d6+2; a distancia, 1d6+2.",
"assassin|Shortsword":"Además, CON CD 15: 7d6 de veneno, mitad si la supera.","assassin|Light Crossbow":"Además, CON CD 15: 7d6 de veneno, mitad si la supera.",
"ghoul|Claws":"Si no es elfo ni no muerto, CON CD 10 o queda paralizado 1 minuto (repite al final de cada turno).",
"ghast|Claws":"Si no es no muerto, CON CD 10 o queda paralizado 1 minuto (repite al final de cada turno).",
"wight|Life Drain":"CON CD 13 o sus PG máximos bajan lo mismo que el daño hasta un descanso largo; muere si llegan a 0. Un humanoide muerto así se levanta como zombi en 24 h.",
"specter|Life Drain":"CON CD 10 o sus PG máximos bajan lo mismo que el daño hasta un descanso largo; muere si llegan a 0.",
"wraith|Life Drain":"CON CD 14 o sus PG máximos bajan lo mismo que el daño hasta un descanso largo; muere si llegan a 0.",
"wraith|Create Specter":"Un humanoide muerto con violencia hace menos de 1 minuto, a 3 m, se levanta como espectro a sus órdenes (máximo siete).",
"shadow|Strength Drain":"Su Fuerza baja 1d4 hasta un descanso; muere si llega a 0. Un humanoide no malvado muerto así se vuelve sombra en 1d4 horas.",
"mummy|Rotting Fist":"CON CD 12 o queda maldito con la podredumbre de momia: no recupera PG y sus PG máximos bajan 3d6 cada 24 h; muere si llegan a 0. Quitar maldición lo cura.",
"mummy|Dreadful Glare":"Una criatura a 18 m que la vea: SAB CD 11 o asustada hasta el final del siguiente turno de la momia; si falla por 5 o más, también paralizada. Si la supera, inmune 24 h.",
"vampire-spawn|Bite":"Solo contra una criatura dispuesta, agarrada, incapacitada o apresada. Sus PG máximos bajan lo mismo que el daño necrótico y el engendro se cura esa cantidad.",
"vampire-spawn|Claws":"En lugar de dañar puede agarrar (escapar CD 13).",
"giant-spider|Bite":"Además, CON CD 11: 2d8 de veneno, mitad si la supera. Si el veneno lo deja a 0 PG, queda estable pero envenenado y paralizado 1 hora.",
"giant-spider|Web":"Recarga 5–6. A distancia +5, 9/18 m: el objetivo queda apresado. Escapa con FUE CD 12 como acción; la telaraña tiene CA 10 y 5 PG, vulnerable al fuego.",
"wolf|Bite":"FUE CD 11 o cae derribado.","dire-wolf|Bite":"FUE CD 13 o cae derribado.","worg|Bite":"FUE CD 13 o cae derribado.",
"giant-wasp|Sting":"Además, CON CD 11: 3d6 de veneno, mitad si la supera. Si el veneno lo deja a 0 PG, queda estable pero envenenado y paralizado 1 hora.",
"swarm-of-rats|Bites":"Con la mitad de PG o menos: 1d6.",
"stirge|Blood Drain":"Se engancha: al empezar cada turno de la estirge el objetivo pierde 1d4+3 PG. Se suelta tras drenar 10 PG o si alguien usa su acción para arrancarla.",
"minotaur|Gore":"Con Embestida: +2d8 y FUE CD 14 o empujado 3 m y derribado.",
"gelatinous-cube|Pseudopod":"",
"gelatinous-cube|Engulf":"Se mueve y entra en espacios de criaturas grandes o menores: DES CD 12. Si la supera, se aparta 1,5 m. Si falla: engullida, recibe 3d6 de ácido y queda apresada, sin respirar, con 6d6 de ácido al empezar cada turno del cubo. Escapar: FUE CD 12 como acción.",
"mimic|Pseudopod":"En forma de objeto, el objetivo queda pegado (Adhesivo).","mimic|Bite":"",
"imp|Sting (Bite in Beast Form)":"Además, CON CD 11: 3d6 de veneno, mitad si la supera.",
"imp|Invisibility":"Se vuelve invisible hasta que ataque o pierda la concentración.",
"quasit|Claw (Bite in Beast Form)":"Además, CON CD 10 o 2d4 de veneno y envenenado 1 minuto (repite al final de cada turno).",
"quasit|Scare":"1/día. Una criatura a 6 m: SAB CD 10 o asustada 1 minuto (repite al final de cada turno).",
"quasit|Invisibility":"Se vuelve invisible hasta que ataque, use Asustar o pierda la concentración.",
"hell-hound|Fire Breath":"Recarga 5–6. Cono de 4,5 m: DES CD 12, 6d6 de fuego, mitad si la supera.",
"green-dragon-wyrmling|Poison Breath":"Recarga 5–6. Cono de 4,5 m: CON CD 11, 6d6 de veneno, mitad si la supera.",
"red-dragon-wyrmling|Fire Breath":"Recarga 5–6. Cono de 4,5 m: DES CD 13, 7d6 de fuego, mitad si la supera.",
"white-dragon-wyrmling|Cold Breath":"Recarga 5–6. Cono de 4,5 m: CON CD 12, 5d8 de frío, mitad si la supera.",
"wyvern|Stinger":"Además, CON CD 15: 7d6 de veneno, mitad si la supera.",
"doppelganger|Read Thoughts":"Lee los pensamientos superficiales de una criatura a 18 m mientras se concentre: ventaja en Perspicacia, Engaño, Intimidación y Persuasión contra ella.",
"harpy|Luring Song":"Humanoides y gigantes a 90 m que la oigan: SAB CD 11 o hechizados mientras cante (acción adicional cada turno). Hechizado: incapacitado y avanza hacia ella. Repite la salvación al final de cada turno o al recibir daño. Si la supera, inmune 24 h.",
"lizardfolk|Javelin":"",
}
# Dados para acciones de salvación (para tirar el daño)
DADOS_SALV = {"hell-hound|Fire Breath":("6d6","fuego"),"green-dragon-wyrmling|Poison Breath":("6d6","veneno"),"red-dragon-wyrmling|Fire Breath":("7d6","fuego"),"white-dragon-wyrmling|Cold Breath":("5d8","frío"),"gelatinous-cube|Engulf":("3d6","ácido")}
