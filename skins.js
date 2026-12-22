// Skins artísticas de pago (0.41): 25 estilos que cambian fondo, cabecera ilustrada, marcos,
// fuentes, botones, barra, menú, pantalla del máster, torre de dados y tarjeta para compartir.
// Los dibujos salen de skins-arte.js (SVG hecho con código). El CSS común está en skins.css y
// usa las variables --s-* que define cada skin; aquí solo van los valores y algún detalle propio.
// Cada skin se puede probar gratis 24 h (una vez por skin y navegador).
import { ARTE } from "./skins-arte.js?v=0.43.2";

// c: [página, tarjeta, tinta, tinta suave, acento, texto sobre acento, línea, acento 2]
// b: barra [fondo, texto, control, borde, acento]
// f: [fuente de títulos, fuente de texto]; gf: familias de Google Fonts (licencia OFL)
// m: marco de tarjeta [radio, borde, sombra]; fx: animación opcional por encima de la hoja
export const SKINS = [
  // ---------- Obras de arte ----------
  { id: "noche", g: "arte", num: 1, n: "Noche estrellada", d: "Remolinos de óleo azul y amarillo, luna con halo y un ciprés en llamas. Inspirada en Van Gogh.", o: 1,
    c: ["#16224d", "#1f2f66", "#f3ead0", "#b9c3de", "#f2c230", "#16224d", "#3b4f8f", "#7fa6e0"], b: ["#0e1634", "#f3ead0", "#1c2a5c", "#34478a", "#f2c230"],
    f: ["Caveat Brush", "Lora"], gf: ["Caveat+Brush", "Lora:ital,wght@0,400;0,700;1,400"], m: ["12px", "2px solid #3a5299", "0 6px 18px -8px #000c"], fx: "titila",
    x: `&{font-size:16px}& .card h3,& .mr-extra h3,& .mr-gtit{font-size:22px!important;letter-spacing:.02em;text-transform:none;background:linear-gradient(transparent 70%,rgba(242,194,48,.35) 70% 92%,transparent 92%)}` },
  { id: "ola", g: "arte", n: "La gran ola", d: "Grabado japonés en azul de Prusia: ondas, espuma en garra, el monte y un sello rojo. Inspirada en Hokusai.",
    c: ["#efe5cd", "#f8f2e2", "#1c2a44", "#5f6a7a", "#1f3f6e", "#f8f2e2", "#c9bfa5", "#b4302a"], b: ["#1f3f6e", "#f8f2e2", "#2b5286", "#4a6c9c", "#f4c7a1"],
    f: ["Shippori Mincho", "Shippori Mincho"], gf: ["Shippori+Mincho:wght@400;700;800"], m: ["2px", "1px solid #1f3f6e", "none"],
    x: `& .card h3::before,& .mr-extra h3::before{content:"";display:inline-block;width:.7em;height:.7em;background:#b4302a;margin-right:.45em;vertical-align:-.05em}& .card h3,& .mr-extra h3,& .mr-gtit{font-weight:800!important;letter-spacing:.12em}` },
  { id: "klimt", u: "Federo", g: "arte", n: "Dorado", d: "Pan de oro, mosaicos y espirales con un árbol de la vida. Inspirada en Klimt.",
    c: ["#a87b25", "#f6edd6", "#2a1d0c", "#6b5530", "#1b1712", "#f3d98a", "#d6c089", "#b48a2c"], b: ["#1b1712", "#f3d98a", "#2a241c", "#5a4520", "#e2c15e"],
    f: ["Poiret One", "Cormorant Garamond"], gf: ["Poiret+One", "Cormorant+Garamond:wght@500;700", "Federo"], m: ["0", "3px double #b48a2c", "0 0 0 4px #1b1712,0 8px 18px -6px #000c"],
    x: `&{font-size:16.5px;font-weight:500}& .card h3,& .mr-extra h3,& .mr-gtit{font-size:20px!important;font-weight:400!important;letter-spacing:.16em;text-transform:uppercase}` },
  { id: "mucha", g: "arte", n: "Art Nouveau", d: "Halo circular, arcos, curvas de cabello y guirnaldas en tonos pastel. Inspirada en Mucha.",
    c: ["#f2e6cc", "#fbf4e3", "#3d2a1d", "#7a6550", "#5f7a52", "#ffffff", "#dcc9a2", "#c89b4a"], b: ["#5b3b28", "#f6ead2", "#6e4a33", "#8a6a4f", "#e7b8b5"],
    f: ["Federant", "Cormorant"], gf: ["Federant", "Cormorant:wght@500;700"], m: ["22px 22px 6px 6px", "2px solid #5b3b28", "inset 0 0 0 4px #fbf4e3,inset 0 0 0 5px #c89b4a"],
    x: `&{font-size:16.5px;font-weight:500}& .card h3,& .mr-extra h3,& .mr-gtit{font-size:19px!important;color:#5b3b28!important}` },
  { id: "bosco", g: "arte", n: "Jardín de las delicias", d: "Tríptico con un edén, fuentes rosadas y un infierno al costado. Inspirada en El Bosco.",
    c: ["#e3e8d2", "#f6f3e6", "#2a2418", "#6b6450", "#8a4a5a", "#ffffff", "#cfc8ad", "#c8a456"], b: ["#3a2b1c", "#f3ead6", "#4a3826", "#6b5236", "#e9a8b8"],
    f: ["MedievalSharp", "Alegreya"], gf: ["MedievalSharp", "Alegreya:wght@400;700"], m: ["40px 40px 4px 4px/16px 16px 4px 4px", "3px solid #3a2b1c", "inset 0 0 0 2px #c8a456"] },
  { id: "monet", u: "Cormorant Infant", g: "arte", num: 1, n: "Nenúfares", d: "Acuarela suave, hojas de nenúfar y un puente japonés sobre el agua. Inspirada en Monet.",
    c: ["#d6e6e0", "rgba(255,255,255,.74)", "#24413f", "#5d7a76", "#3f7a4a", "#ffffff", "#b8d0c8", "#c97b9a"], b: ["#2f5a52", "#eef6f2", "#3d6c63", "#5d8a80", "#f2a7b8"],
    f: ["Great Vibes", "Cormorant Infant"], gf: ["Great+Vibes", "Cormorant+Infant:wght@500;700"], m: ["16px", "0", "0 8px 26px -12px rgba(36,65,63,.55)"],
    x: `&{font-size:16.5px;font-weight:500}& .card,& .st{backdrop-filter:blur(3px)}& .card h3,& .mr-extra h3,& .mr-gtit{font-size:27px!important;text-transform:none;letter-spacing:0;font-weight:400!important}` },
  { id: "davinci", u: "IM Fell English", g: "arte", num: 1, n: "Cuaderno de Da Vinci", d: "Papel sepia con geometría, máquinas voladoras, engranajes y notas en espejo.",
    c: ["#e9d6ae", "#f1e3c2", "#3b2510", "#7a5a35", "#6b4421", "#f1e3c2", "#cdb27c", "#a8342a"], b: ["#3b2510", "#f1e3c2", "#4d321a", "#7a5a35", "#e3c07a"],
    f: ["Pinyon Script", "IM Fell English"], gf: ["Pinyon+Script", "IM+Fell+English:ital@0;1"], m: ["1px", "1px solid #6b4421", "2px 3px 0 rgba(107,68,33,.18)"],
    x: `&{font-size:16px}& .card h3,& .mr-extra h3,& .mr-gtit{font-size:25px!important;text-transform:none;letter-spacing:0;font-weight:400!important}` },
  { id: "kells", g: "arte", n: "Manuscrito iluminado", d: "Vitela, capitulares de colores, nudos celtas y puntos rojos. Inspirada en el Libro de Kells.",
    c: ["#ecdcb4", "#f4e8c8", "#2a1d10", "#6a5532", "#b3362a", "#fff6e0", "#d4bf8a", "#2d4a7a"], b: ["#2d4a7a", "#f4e8c8", "#3a5a8c", "#5a76a6", "#e2b33c"],
    f: ["Uncial Antiqua", "Spectral"], gf: ["Uncial+Antiqua", "Spectral:wght@400;700"], m: ["2px", "2px solid #2a1d10", "inset 0 0 0 3px #f4e8c8,inset 0 0 0 5px #b3362a"],
    x: `& .card h3::first-letter,& .mr-extra h3::first-letter{font-size:1.7em;color:#2d4a7a;text-shadow:2px 2px 0 #e2b33c}& .card h3,& .mr-extra h3,& .mr-gtit{text-transform:none;letter-spacing:.02em}` },
  { id: "vitral", u: "Grenze", g: "arte", n: "Vitral gótico", d: "Vidrios de colores unidos con plomo negro y un rosetón que deja pasar la luz.", o: 1,
    c: ["#0f0d12", "#1a1720", "#f2ecdf", "#b2a9c0", "#e8c24a", "#120f16", "#3a3346", "#8c1c2a"], b: ["#0a090c", "#f2ecdf", "#1d1a24", "#3a3346", "#e8c24a"],
    f: ["Grenze Gotisch", "Crimson Pro"], gf: ["Grenze+Gotisch:wght@500;700", "Crimson+Pro:wght@400;700", "Grenze:wght@500;700"], m: ["0", "3px solid #050405", "0 0 0 2px #8c1c2a,0 0 0 5px #050405,0 0 0 7px #1f3f8c"],
    x: `&{font-size:16.5px}& .card,& .st{margin:7px}` },
  { id: "durero", u: "Cormorant SC", g: "arte", n: "Grabado de Durero", d: "Tinta negra, rayado cruzado, un sol de rayos y un poliedro misterioso.",
    c: ["#f2eee4", "#fbf9f3", "#141414", "#555555", "#141414", "#fbf9f3", "#c8c2b2", "#7a1d14"], b: ["#141414", "#f2eee4", "#262626", "#444444", "#f2eee4"],
    f: ["UnifrakturCook", "EB Garamond"], gf: ["UnifrakturCook:wght@700", "EB+Garamond:wght@400;700", "Cormorant+SC:wght@600;700"], m: ["0", "1px solid #141414", "inset 0 0 0 3px #fbf9f3,inset 0 0 0 4px #141414"],
    x: `&{font-size:16.5px}& .card h3,& .mr-extra h3,& .mr-gtit{font-size:20px!important;text-transform:none;letter-spacing:.02em}` },
  // ---------- Fantasía ----------
  { id: "nigromante", g: "fantasia", n: "Grimorio del nigromante", d: "Niebla verde, círculo ritual, velas de hueso y runas que brillan.", o: 1,
    c: ["#0c100d", "#141a15", "#dce8d2", "#8fa38a", "#6dff9a", "#07140b", "#2a3a2c", "#d9d2b8"], b: ["#070a08", "#dce8d2", "#121a14", "#2a3a2c", "#6dff9a"],
    f: ["Metamorphous", "Spectral"], gf: ["Metamorphous", "Spectral:wght@400;700"], m: ["4px", "1px solid #3c5a42", "0 0 20px -8px rgba(109,255,154,.45)"], fx: "niebla",
    x: `& .card h3,& .mr-extra h3,& .mr-gtit{text-shadow:0 0 8px rgba(109,255,154,.55)}` },
  { id: "elfico", ci: "#eef4ee", g: "fantasia", n: "Bosque élfico", d: "Hojas, abedules plateados, rayos de luna y luciérnagas.", o: 1,
    c: ["#16251c", "#eef2e8", "#1c2b22", "#5b6e62", "#3f6b4c", "#ffffff", "#cbd6cc", "#a9b8ae"], b: ["#0e1a14", "#e8f0ea", "#1a2b21", "#2f4a3a", "#a9d8b0"],
    f: ["Marcellus", "Cormorant Garamond"], gf: ["Marcellus", "Cormorant+Garamond:wght@500;700"], m: ["16px 3px 16px 3px", "1px solid #a9b8ae", "0 8px 20px -8px #000d"], fx: "luciernagas",
    x: `&{font-size:16.5px;font-weight:500}& .card h3,& .mr-extra h3,& .mr-gtit{letter-spacing:.1em}` },
  { id: "forja", g: "fantasia", n: "Forja enana", d: "Piedra tallada, runas encendidas, el yunque y brasas que suben.", o: 1,
    c: ["#2b2926", "#35322e", "#efe6d8", "#b3a693", "#ff8a2a", "#1a1008", "#55504a", "#b0793a"], b: ["#141312", "#efe6d8", "#2a2724", "#55504a", "#ff9a3c"],
    f: ["Cinzel", "Vollkorn"], gf: ["Cinzel:wght@600;800", "Vollkorn:wght@400;700"], m: ["3px", "2px solid #8a6a3a", "inset 0 1px 0 rgba(255,255,255,.06),0 4px 0 #141312"], fx: "brasas",
    x: `& .card h3,& .mr-extra h3,& .mr-gtit{font-weight:800!important;letter-spacing:.1em}` },
  { id: "dragon", u: "Almendra", g: "fantasia", n: "Escamas de dragón", d: "Escamas rojas y oro y un ojo de reptil que te mira desde la cabecera.", o: 1,
    c: ["#2a0a08", "#1f0d0b", "#f5e1c8", "#c9a88a", "#ffb02e", "#2a0a08", "#5d1a11", "#c9963a"], b: ["#140403", "#f5e1c8", "#2a0d0a", "#5d1a11", "#ffb02e"],
    f: ["Almendra Display", "Alegreya"], gf: ["Almendra+Display", "Alegreya:wght@400;700", "Almendra:wght@400;700"], m: ["6px", "2px solid #c9963a", "inset 0 0 22px rgba(255,90,30,.14),0 4px 14px -4px #000"], fx: "brasas" },
  { id: "infernal", g: "fantasia", n: "Pacto infernal", d: "Grietas de lava, un sello de siete puntas, llamas y lacre.", o: 1,
    c: ["#130605", "#1c0c0a", "#f0d7c2", "#b8907a", "#e0462a", "#fff0e6", "#4a1a12", "#8e1b12"], b: ["#0b0302", "#f0d7c2", "#220c0a", "#4a1a12", "#ff7a3a"],
    f: ["Pirata One", "Crimson Pro"], gf: ["Pirata+One", "Crimson+Pro:wght@400;700"], m: ["2px", "1px solid #7a1d12", "0 0 0 1px #000,0 0 18px -4px rgba(224,70,42,.5)"], fx: "brasas",
    x: `&{font-size:16.5px}& .card h3,& .mr-extra h3,& .mr-gtit{font-size:21px!important;text-transform:none;letter-spacing:.04em}` },
  { id: "cartografo", g: "fantasia", n: "Carta del cartógrafo", d: "Mapa náutico con rumbos, rosa de los vientos, costas y una serpiente de mar.",
    c: ["#eadcb8", "#f3e8cb", "#3a2410", "#7a5f3e", "#a8342a", "#fff6e0", "#cdb68a", "#5a3a1c"], b: ["#5a3a1c", "#f3e8cb", "#6b4a2a", "#8a6a45", "#e8c88a"],
    f: ["IM Fell English SC", "IM Fell English"], gf: ["IM+Fell+English+SC", "IM+Fell+English:ital@0;1"], m: ["2px", "1.5px dashed #5a3a1c", "3px 4px 0 rgba(90,58,28,.15)"],
    x: `&{font-size:16px}` },
  { id: "norte", ci: "#eef4f8", g: "fantasia", n: "Runas del norte", d: "Aurora boreal, montañas nevadas, madera tallada y nieve que cae.", o: 1,
    c: ["#1d2832", "#e8eef2", "#1b2630", "#5a6a76", "#2f7d8c", "#ffffff", "#c4d0d8", "#4a3a2c"], b: ["#101820", "#e8eef2", "#1d2832", "#3a4a58", "#9fd8e6"],
    f: ["Germania One", "Vollkorn"], gf: ["Germania+One", "Vollkorn:wght@400;700"], m: ["3px", "3px solid #4a3a2c", "inset 0 0 0 1px #fff,0 6px 14px -6px #000c"], fx: "nieve" },
  { id: "hadas", g: "fantasia", n: "Corte de las hadas", d: "Tonos iridiscentes, alas de hada, hongos que brillan y polvo de luz.",
    c: ["#f6f1fb", "rgba(255,255,255,.84)", "#3a2a55", "#7a6a95", "#b0509a", "#ffffff", "#e2d4ef", "#6cc7b0"], b: ["#2a1d4a", "#f6f1fb", "#3e2a66", "#5e4a8a", "#ffb6e1"],
    f: ["Fondamento", "Nunito"], gf: ["Fondamento", "Nunito:wght@400;700"], m: ["18px", "1px solid #e2c6f2", "0 0 0 3px rgba(198,240,228,.6),0 8px 22px -10px rgba(110,60,160,.45)"], fx: "chispas",
    x: `& .card h3,& .mr-extra h3,& .mr-gtit{text-transform:none;letter-spacing:.02em;font-size:19px!important}` },
  // ---------- Ciencia ficción ----------
  { id: "terminal", g: "scifi", n: "Terminal de nave", d: "Fósforo verde, líneas de monitor viejo, radar y texto de consola.", o: 1,
    c: ["#040904", "#061006", "#39ff6a", "#22b04a", "#39ff6a", "#031003", "#155a26", "#b7ffc8"], b: ["#020602", "#39ff6a", "#061006", "#155a26", "#39ff6a"],
    f: ["VT323", "IBM Plex Mono"], gf: ["VT323", "IBM+Plex+Mono:wght@400;700"], m: ["0", "1px solid #39ff6a", "0 0 12px -4px rgba(57,255,106,.55)"], fx: "scan",
    x: `&{text-shadow:0 0 4px rgba(57,255,106,.45)}& .card h3,& .mr-extra h3,& .mr-gtit{font-size:22px!important;font-weight:400!important}& .card h3::before{content:"> "}& .ab b,& .st b,& .hpt b{font-weight:400!important;font-size:1.25em}` },
  { id: "holograma", g: "scifi", n: "Holograma", d: "Cian translúcido, rejilla de puntos, globo de alambre y destellos que titilan.", o: 1,
    c: ["#03101a", "rgba(10,44,64,.6)", "#d6f8ff", "#7fc4d6", "#4ee6ff", "#031019", "#1d5266", "#9ef3ff"], b: ["#020a10", "#d6f8ff", "#061a26", "#1d5266", "#4ee6ff"],
    f: ["Orbitron", "Exo 2"], gf: ["Orbitron:wght@500;800", "Exo+2:wght@400;700"], m: ["0", "1px solid rgba(78,230,255,.55)", "inset 0 0 24px rgba(78,230,255,.12)"], fx: "glitch",
    x: `& .card,& .st{backdrop-filter:blur(2px)}& .card h3,& .mr-extra h3,& .mr-gtit{font-size:13px!important;letter-spacing:.2em;text-shadow:0 0 8px rgba(78,230,255,.6)}` },
  { id: "neon", g: "scifi", n: "Neón cyberpunk", d: "Magenta y cian sobre una ciudad nocturna con lluvia que no para.", o: 1,
    c: ["#0c0614", "#150b22", "#f3e8ff", "#b9a6d6", "#21e6ff", "#0c0614", "#3a1f55", "#ff2fb4"], b: ["#07030d", "#f3e8ff", "#150b22", "#3a1f55", "#ff2fb4"],
    f: ["Audiowide", "Rajdhani"], gf: ["Audiowide", "Rajdhani:wght@500;700"], m: ["6px", "1px solid #ff2fb4", "0 0 0 1px rgba(255,47,180,.35),0 0 18px -4px rgba(255,47,180,.6)"], fx: "lluvia",
    x: `&{font-size:16.5px;font-weight:500}& .card h3,& .mr-extra h3,& .mr-gtit{color:#ff2fb4!important;text-shadow:0 0 8px rgba(255,47,180,.7)}` },
  { id: "steampunk", ci: "#f3e6c8", g: "scifi", n: "Steampunk", d: "Cuero, engranajes de latón, manómetros y tuberías con remaches.", o: 1,
    c: ["#2b1d14", "#efe2c4", "#2b1d14", "#6b5236", "#8b3a1a", "#fff1dc", "#cdb88a", "#a8803a"], b: ["#1a110b", "#efe2c4", "#2b1d14", "#5a3f18", "#e7c27a"],
    f: ["Rye", "Old Standard TT"], gf: ["Rye", "Old+Standard+TT:wght@400;700"], m: ["6px", "3px solid #a8803a", "inset 0 0 0 1px #5a3f18,0 4px 10px -4px #000c"] },
  { id: "retro", g: "scifi", n: "Retrofuturo de los 50", d: "Estrellas atómicas, bumeranes, un cohete de cromo y un planeta con anillo.",
    c: ["#f4e9cf", "#fff8e6", "#264653", "#5f7a80", "#e4572e", "#ffffff", "#e3d3ab", "#2a9d8f"], b: ["#264653", "#fff8e6", "#2f5a68", "#4a7480", "#e9b44c"],
    f: ["Righteous", "Josefin Sans"], gf: ["Righteous", "Josefin+Sans:wght@400;700"], m: ["18px", "3px solid #2a9d8f", "5px 5px 0 #e9b44c"],
    x: `&{font-size:16px}& .card h3,& .mr-extra h3,& .mr-gtit{text-transform:none;letter-spacing:.02em;font-size:19px!important}` },
  { id: "orbital", u: "Space Mono", g: "scifi", n: "Bitácora orbital", d: "Blanco y naranja de misión espacial, rejilla técnica, órbitas y un parche.",
    c: ["#f3f4f1", "#ffffff", "#111111", "#5a5a5a", "#f26a21", "#ffffff", "#d5d7d1", "#111111"], b: ["#111111", "#f6f6f3", "#222222", "#444444", "#f26a21"],
    f: ["Michroma", "Space Grotesk"], gf: ["Michroma", "Space+Grotesk:wght@400;700", "Space+Mono"], m: ["0", "1px solid #111", "inset 4px 0 0 #111"],
    x: `& .card h3,& .mr-extra h3,& .mr-gtit{font-size:12px!important;letter-spacing:.2em}& .st span,& .abn,& .hint{font-family:"Space Mono",monospace!important}` },
  { id: "alien", g: "scifi", n: "Casco alienígena", d: "Costillas de metal orgánico, tubos estriados y cápsulas que brillan.", o: 1,
    c: ["#0b0f0b", "#111811", "#d6ecc8", "#8aa37c", "#9cff3a", "#0b140a", "#2c3b2a", "#5b6e56"], b: ["#060906", "#d6ecc8", "#111811", "#2c3b2a", "#9cff3a"],
    f: ["Turret Road", "Chakra Petch"], gf: ["Turret+Road:wght@500;800", "Chakra+Petch:wght@400;700"], m: ["22px 4px 22px 4px", "2px solid #3e5a3a", "inset 0 0 18px rgba(156,255,58,.08),0 0 0 1px #000"],
    x: `& .card h3,& .mr-extra h3,& .mr-gtit{font-weight:800!important;letter-spacing:.12em}` },
];
export const GRUPOS = [["arte", "Obras de arte"], ["fantasia", "Fantasía"], ["scifi", "Ciencia ficción"]];
export const skinDe = (id) => SKINS.find((s) => s.id === id);

// ---------- dibujos como URL (se generan una vez) ----------
const cache = {};
const url = (s) => `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}")`;
export function arteDe(id) {
  if (cache[id]) return cache[id];
  const a = ARTE[id](), e = a.esq;
  const giro = (g) => e && e.replace("<svg ", `<svg style="transform:${g}" `).replace(/<svg([^>]*)>/, `<svg$1><g transform="${{ tr: "translate(48 0) scale(-1 1)", bl: "translate(0 48) scale(1 -1)", br: "translate(48 48) scale(-1 -1)", tl: "" }[g]}">`).replace(/<\/svg>$/, "</g></svg>");
  return (cache[id] = {
    fondo: url(a.fondo[0]), fw: a.fondo[1], fh: a.fondo[2], cab: url(a.cab), cabSvg: a.cab, fondoSvg: a.fondo[0],
    esq: e ? ["tl", "tr", "bl", "br"].map((k) => url(giro(k).replace(/ style="transform:[^"]*"/, ""))) : null,
  });
}

// ---------- prueba de 24 h ----------
const PRUEBA_MS = 24 * 3600 * 1000, CLAVE_PRUEBA = "mr-skin-prueba";
const lsGet = (k) => { try { return localStorage.getItem(k); } catch { try { return window.__almacen?.getItem(k); } catch { return null; } } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch { try { window.__almacen?.setItem(k, v); } catch {} } };
const pruebas = () => { try { return JSON.parse(lsGet(CLAVE_PRUEBA) || "{}"); } catch { return {}; } };
export const enPrueba = (id) => { const t = pruebas()[id]; return !!t && Date.now() - t < PRUEBA_MS; };
export const pruebaUsada = (id) => pruebas()[id] != null;
export const horasPrueba = (id) => Math.max(0, Math.ceil((PRUEBA_MS - (Date.now() - pruebas()[id])) / 3600000));
export function empezarPrueba(id) { const p = pruebas(); if (p[id] != null) return false; p[id] = Date.now(); lsSet(CLAVE_PRUEBA, JSON.stringify(p)); return true; }

// ---------- aplicar ----------
function fuentes(s) {
  document.querySelectorAll("link[data-mr-skin-fuente]").forEach((l) => l.remove());
  for (const fam of s.gf) { const l = document.createElement("link"); l.rel = "stylesheet"; l.dataset.mrSkinFuente = ""; l.href = `https://fonts.googleapis.com/css2?family=${fam}&display=swap`; document.head.appendChild(l); }
}
const SCOPE = ":root[data-skin] body[data-sys=d20]";
function variables(s) {
  const a = arteDe(s.id), [p, card, ink, mut, acc, accInk, line, acc2] = s.c, [bb, bf, bc, bl, ba] = s.b, [rad, borde, sombra] = s.m;
  const velo = `linear-gradient(90deg,${p}f2 0,${p}d0 36%,${p}44 70%,${p}00)`;
  return `:root[data-skin]{--s-p:${p};--s-card:${card};--s-ink:${ink};--s-mut:${mut};--s-acc:${acc};--s-acc-ink:${accInk};--s-line:${line};--s-acc2:${acc2};
--s-cab-ink:${s.ci || ink};--s-tit:"${s.f[0]}",Georgia,serif;--s-txt:"${s.f[1]}",Georgia,serif;--s-num:${s.num ? "var(--s-txt)" : "var(--s-tit)"};--s-ui:"${s.u || s.f[0]}",${s.u ? "Georgia,serif" : `"${s.f[1]}",Georgia,serif`};--s-rad:${rad};--s-borde:${borde};--s-sombra:${sombra};
--s-fondo:${a.fondo};--s-fw:${a.fw}px;--s-fh:${a.fh}px;--s-cab:${a.cab};--s-velo:${velo};--s-esq:${a.esq ? a.esq.join(",") : "none"};
--b-bg:${bb};--b-fg:${bf};--b-ctl:${bc};--b-line:${bl};--b-acc:${ba};
--m-bg:${s.o ? bb : p};--m-fg:${s.o ? bf : ink};--m-mut:${mut};--m-line:${s.o ? bl : line};--m-hover:color-mix(in srgb,${s.o ? ba : acc} 18%,transparent);--m-acc:${s.o ? ba : acc};--m-cab:${s.o ? ba : acc};
--m-font:var(--s-ui);--m-tit:var(--s-tit);color-scheme:${s.o ? "dark" : "light"}}
${(s.x || "").replace(/&/g, SCOPE)}`;
}
export function aplicarSkin(id) {
  const r = document.documentElement, s = skinDe(id);
  let st = document.getElementById("mr-skin-vars");
  if (!s) { r.removeAttribute("data-skin"); r.removeAttribute("data-fx"); st?.remove(); document.getElementById("mr-skin-fx")?.remove(); document.querySelectorAll("link[data-mr-skin-fuente]").forEach((l) => l.remove()); return; }
  if (!document.getElementById("mr-skins-css")) { const l = document.createElement("link"); l.id = "mr-skins-css"; l.rel = "stylesheet"; l.href = new URL("./skins.css" + new URL(import.meta.url).search, import.meta.url).href; document.head.appendChild(l); }
  if (!st) { st = document.createElement("style"); st.id = "mr-skin-vars"; document.head.appendChild(st); }
  st.textContent = variables(s); fuentes(s);
  r.dataset.skin = id; r.dataset.skinGrupo = s.g; r.dataset.oscuro = s.o ? "1" : "0";
  let fx = document.getElementById("mr-skin-fx");
  if (s.fx) { if (!fx) { fx = document.createElement("div"); fx.id = "mr-skin-fx"; fx.setAttribute("aria-hidden", "true"); document.body.appendChild(fx); } r.dataset.fx = s.fx; }
  else { fx?.remove(); r.removeAttribute("data-fx"); }
}

// Datos para dibujar la tarjeta del héroe con la skin (tarjeta.js).
export function estiloTarjeta(id) {
  const s = skinDe(id); if (!s) return null;
  const a = arteDe(id);
  return { n: s.n, pago: true, fondo: s.c[0], tarjeta: s.c[1], tinta: s.c[2], acento: s.c[4], linea: s.c[6], oscuro: !!s.o,
    letra: `'${s.f[1]}', Georgia, serif`, titulo: `'${s.f[0]}', Georgia, serif`, fuentes: [...s.f, s.u].filter(Boolean),
    fondoSvg: a.fondoSvg, fw: a.fw, fh: a.fh, cabSvg: a.cabSvg };
}
