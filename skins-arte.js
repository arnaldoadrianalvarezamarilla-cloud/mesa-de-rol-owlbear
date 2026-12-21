// Dibujos de las skins artísticas (0.41). Todo se genera con código como SVG: no hay imágenes
// de terceros. Las skins de obras de arte se inspiran en el estilo de cuadros de dominio público
// (Van Gogh, Hokusai, Klimt, Mucha, El Bosco, Monet, Leonardo, el Libro de Kells, vitrales góticos
// y Durero) sin copiar ninguno.
// Cada skin devuelve { fondo: [svg, ancho, alto] (mosaico que se repite), cab: svg (banda de la
// cabecera, 1200×300), esq: svg (adorno de esquina de 48×48, opcional) }.

// ---------- utilidades ----------
const azar = (semilla) => { let a = semilla >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const n1 = (v) => Math.round(v * 10) / 10;
const uno = (r, lista) => lista[Math.floor(r() * lista.length)];
const TAU = Math.PI * 2;
export const svg = (w, h, cuerpo, defs = "", extra = "") => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"${extra}>${defs ? `<defs>${defs}</defs>` : ""}${cuerpo}</svg>`;
const banda = (cuerpo, defs = "") => svg(1200, 300, cuerpo, defs, ' preserveAspectRatio="xMidYMid slice"');
// Grano de papel, piedra o tela: ruido fractal teñido de un color con poca opacidad.
const grano = (id, f, oct, rgb, a) => `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="${oct}" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 ${rgb[0]} 0 0 0 0 ${rgb[1]} 0 0 0 0 ${rgb[2]} 0 0 0 ${a} 0"/></filter>`;
const capaGrano = (id) => `<rect width="100%" height="100%" filter="url(#${id})"/>`;
const resplandor = (id, d) => `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${d}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

// Pincel: junta los trazos por color y grosor en un solo <path> (el SVG queda chico).
// Con ancho y alto de mosaico, repite los trazos que tocan un borde del otro lado (sin costuras).
class Pincel {
  constructor(w = 0, h = 0) { this.t = {}; this.w = w; this.h = h; }
  d(color, ancho, d) { (this.t[color + "|" + ancho] ||= []).push(d); }
  copias(x, y, m, fn) {
    if (!this.w) return fn(x, y);
    const xs = [0], ys = [0];
    if (x < m) xs.push(this.w); if (x > this.w - m) xs.push(-this.w);
    if (y < m) ys.push(this.h); if (y > this.h - m) ys.push(-this.h);
    for (const a of xs) for (const b of ys) fn(x + a, y + b);
  }
  trazo(color, ancho, x, y, dx, dy, curva = 0) {
    this.copias(x, y, Math.hypot(dx, dy) + ancho, (X, Y) => this.d(color, ancho, curva ? `M${n1(X)} ${n1(Y)}q${n1(dx / 2 - dy * curva)} ${n1(dy / 2 + dx * curva)} ${n1(dx)} ${n1(dy)}` : `M${n1(X)} ${n1(Y)}l${n1(dx)} ${n1(dy)}`));
  }
  salida(extra = 'stroke-linecap="round" fill="none"') {
    return Object.entries(this.t).map(([k, v]) => { const [c, a] = k.split("|"); return `<path d="${v.join("")}" stroke="${c}" stroke-width="${a}" ${extra}/>`; }).join("");
  }
}
// Repite una figura que toca el borde del mosaico.
function envolver(w, h, x, y, m, fn) {
  let s = ""; const xs = [0], ys = [0];
  if (x < m) xs.push(w); if (x > w - m) xs.push(-w); if (y < m) ys.push(h); if (y > h - m) ys.push(-h);
  for (const a of xs) for (const b of ys) s += fn(x + a, y + b); return s;
}
const circulo = (x, y, r, a = "") => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" ${a}/>`;
// Engranaje: círculo con dientes.
function engranaje(cx, cy, r, dientes, prof = 0.18) {
  let d = ""; const paso = TAU / dientes;
  for (let i = 0; i < dientes; i++) {
    const a = i * paso, pts = [[a, r], [a + paso * 0.15, r * (1 + prof)], [a + paso * 0.45, r * (1 + prof)], [a + paso * 0.6, r], [a + paso, r]];
    for (const [ang, rr] of pts) d += `${d ? "L" : "M"}${n1(cx + Math.cos(ang) * rr)} ${n1(cy + Math.sin(ang) * rr)}`;
  }
  return d + "Z";
}
// Espiral de Arquímedes.
function espiral(cx, cy, r0, vueltas, sentido = 1, giro = 0) {
  let d = ""; const pasos = Math.ceil(vueltas * 28);
  for (let i = 0; i <= pasos; i++) { const t = i / pasos, a = giro + sentido * t * vueltas * TAU, r = r0 * t; d += `${i ? "L" : "M"}${n1(cx + Math.cos(a) * r)} ${n1(cy + Math.sin(a) * r)}`; }
  return d;
}
// Estrella de puntas (rosa de los vientos, chispas).
function estrella(cx, cy, puntas, r1, r2, giro = -Math.PI / 2) {
  let d = ""; for (let i = 0; i < puntas * 2; i++) { const a = giro + (i * Math.PI) / puntas, r = i % 2 ? r2 : r1; d += `${i ? "L" : "M"}${n1(cx + Math.cos(a) * r)} ${n1(cy + Math.sin(a) * r)}`; }
  return d + "Z";
}
// Línea temblorosa (costas, grietas, mechones).
function temblor(r, x, y, pasos, largo, ang, giroMax) {
  let d = `M${n1(x)} ${n1(y)}`; for (let i = 0; i < pasos; i++) { ang += (r() - 0.5) * giroMax; x += Math.cos(ang) * largo; y += Math.sin(ang) * largo; d += `L${n1(x)} ${n1(y)}`; }
  return d;
}
const esquina = (cuerpo, defs = "") => svg(48, 48, cuerpo, defs);

// =====================================================================
// OBRAS DE ARTE
// =====================================================================

// 1. Noche estrellada (Van Gogh): pinceladas cortas que siguen remolinos.
function noche() {
  const r = azar(11), W = 260, P = new Pincel(W, W);
  for (let i = 0; i < 560; i++) {
    const x = r() * W, y = r() * W, a = Math.sin((x / W) * TAU) * 1.3 + Math.cos((y / W) * TAU * 2) * 0.9, L = 7 + r() * 9;
    P.trazo(uno(r, ["#24397f", "#2d4c9e", "#1b2b66", "#4569bb", "#5b82cc", "#33509f"]), n1(2.4 + r() * 1.6), x, y, Math.cos(a) * L, Math.sin(a) * L, 0.25);
  }
  for (let i = 0; i < 24; i++) { const x = r() * W, y = r() * W; P.trazo(uno(r, ["#d9c45a", "#9fc0ee"]), 2.4, x, y, 6, 2, 0.3); }
  const fondo = svg(W, W, `<rect width="100%" height="100%" fill="#16224d"/>${P.salida('stroke-linecap="round" fill="none" opacity=".75"')}`);
  const C = new Pincel(), V = [[520, 120, 1.7, 110], [300, 70, -1.1, 70], [820, 95, 1.2, 80], [700, 190, -0.8, 60]];
  for (let i = 0; i < 1500; i++) {
    const x = r() * 1200, y = r() * 245;
    let vx = 1, vy = Math.sin(x / 120) * 0.35, cerca = 0;
    for (const [cx, cy, s, R] of V) { const dx = x - cx, dy = y - cy, d2 = dx * dx + dy * dy, w = Math.exp(-d2 / (R * R)) * s * 2.2; vx += (-dy / Math.sqrt(d2 + 1)) * w; vy += (dx / Math.sqrt(d2 + 1)) * w; cerca = Math.max(cerca, Math.exp(-d2 / (R * R))); }
    const a = Math.atan2(vy, vx), L = 9 + r() * 12;
    const col = cerca > 0.55 && r() < 0.6 ? uno(r, ["#a9c6ef", "#d8dfb0", "#7fa6e0", "#e8e0a0"]) : uno(r, ["#24397f", "#2d4c9e", "#3c5fb3", "#4d74c6", "#1d2f70", "#6a90d8"]);
    C.trazo(col, n1(3.2 + r() * 2.2), x, y, Math.cos(a) * L, Math.sin(a) * L, 0.2);
  }
  // luna y estrellas con halos hechos de pinceladas
  let halos = "";
  const halo = (cx, cy, r0, n, cols) => { for (let k = 0; k < n; k++) halos += circulo(cx, cy, r0 + k * 7, `fill="none" stroke="${cols[k % cols.length]}" stroke-width="5" stroke-dasharray="9 5" stroke-linecap="round" opacity="${n1(0.9 - k * 0.12)}"`); };
  halo(1090, 72, 40, 6, ["#f4d34a", "#e9a93a", "#f7e48a"]);
  for (const [x, y] of [[170, 40], [420, 30], [640, 55], [760, 30], [930, 120], [360, 180], [990, 40], [250, 150]]) halo(x, y, 8, 3, ["#f3e27a", "#ffffff", "#e7c94a"]);
  const estrellas = [[170, 40], [420, 30], [640, 55], [760, 30], [930, 120], [360, 180], [990, 40], [250, 150]].map(([x, y]) => circulo(x, y, 6, 'fill="#fff6c8"')).join("");
  const luna = `<path d="M1090 40A32 32 0 1 1 1090 104A24 32 0 1 0 1090 40Z" fill="#f6d44c"/>`;
  // ciprés en llamas
  let ci = "M70 300"; for (let y = 300; y > 0; y -= 20) ci += `L${n1(60 + (300 - y) * 0.18 + Math.sin(y / 17) * 9)} ${y}`;
  ci += "L130 -5"; for (let y = 0; y <= 300; y += 20) ci += `L${n1(200 - (300 - y) * 0.2 + Math.cos(y / 13) * 10)} ${y}`;
  const Cp = new Pincel(); for (let i = 0; i < 160; i++) { const y = 20 + r() * 280, x = 95 + (r() - 0.5) * (40 + (y / 300) * 70); Cp.trazo(uno(r, ["#1f4a2c", "#2c5e35", "#0c1d14", "#3e6b2f"]), 3.4, x, y, (r() - 0.5) * 6, -14 - r() * 10, 0.3); }
  // colinas y pueblo
  const colina = `<path d="M0 262C200 230 380 250 560 236S900 222 1200 246V300H0Z" fill="#1d3263"/><path d="M0 280C260 262 500 276 760 264S1050 268 1200 272V300H0Z" fill="#14244a"/>`;
  let pueblo = ""; for (let i = 0; i < 26; i++) { const x = 300 + i * 30 + r() * 10, h = 10 + r() * 12; pueblo += `<rect x="${n1(x)}" y="${n1(262 - h)}" width="18" height="${n1(h + 10)}" fill="#0f1a33"/><rect x="${n1(x + 6)}" y="${n1(266 - h)}" width="4" height="4" fill="#f2c94c"/>`; }
  pueblo += `<path d="M640 262V196L646 170L652 196V262Z" fill="#0f1a33"/>`;
  const cab = banda(`<rect width="1200" height="300" fill="#1a2a5e"/>${C.salida('stroke-linecap="round" fill="none"')}${halos}${luna}${estrellas}${colina}${pueblo}<path d="${ci}Z" fill="#0d2016"/>${Cp.salida()}`);
  const esq = esquina(`<path d="M6 42V18Q6 6 18 6H42" fill="none" stroke="#f2c230" stroke-width="3" stroke-dasharray="7 4" stroke-linecap="round"/>${circulo(12, 12, 4, 'fill="#fff3b0"')}`);
  return { fondo: [fondo, W, W], cab, esq };
}

// 2. La gran ola (Hokusai): ondas seigaiha, ola con garras de espuma, monte y sello rojo.
function ola() {
  const W = 80, H = 40, az = "#1f3f6e";
  let o = ""; const anillos = (cx, cy) => { for (let k = 4; k >= 1; k--) o += circulo(cx, cy, k * 10, `fill="#efe5cd" stroke="${az}" stroke-width="1.3" stroke-opacity=".35"`); };
  for (const [x, y] of [[0, 0], [80, 0], [40, 20], [0, 40], [80, 40], [40, 60], [0, 80], [80, 80]]) anillos(x, y);
  const fondo = svg(W, H, `<rect width="100%" height="100%" fill="#efe5cd"/>${o}`);
  const r = azar(22);
  // cielo y papel
  let cuerpo = `<rect width="1200" height="300" fill="#ecdfc0"/><rect width="1200" height="300" filter="url(#g)"/>`;
  cuerpo += `<path d="M0 70C140 40 260 80 420 56S760 40 1200 66V0H0Z" fill="#d9c7a0" opacity=".6"/>`;
  // monte
  cuerpo += `<path d="M700 238L820 150Q835 140 850 150L980 238Z" fill="#5d7391"/><path d="M800 165L820 150Q835 140 850 150L870 165L858 172L846 164L834 174L822 166L810 172Z" fill="#f4efe3"/>`;
  // ola grande: cuerpo, franjas y garras
  cuerpo += `<path d="M0 300V210C60 150 120 90 220 50C320 12 430 20 500 64C540 90 548 128 520 140C500 148 470 128 452 104C430 76 392 70 360 92C300 132 300 220 360 300Z" fill="${az}"/>`;
  for (let i = 0; i < 9; i++) cuerpo += `<path d="M${30 + i * 26} 300C${60 + i * 22} ${220 - i * 8} ${140 + i * 18} ${120 - i * 6} ${250 + i * 18} ${70 + i * 2}" fill="none" stroke="#7fa1c8" stroke-width="3" opacity=".6"/>`;
  cuerpo += `<path d="M220 50C320 12 430 20 500 64C540 90 548 128 520 140" fill="none" stroke="#f4efe3" stroke-width="14" stroke-linecap="round"/>`;
  for (let i = 0; i < 22; i++) { const t = i / 21, x = 230 + t * 290 + Math.sin(t * 3) * 8, y = 48 + Math.sin(t * Math.PI) * -20 + t * 85; cuerpo += `<path d="M${n1(x)} ${n1(y)}q${n1(6 + r() * 6)} ${n1(10 + r() * 8)} ${n1(-2 + r() * 4)} ${n1(18 + r() * 10)}q${n1(4 + r() * 3)} -6 ${n1(9 + r() * 4)} -2" fill="none" stroke="#f4efe3" stroke-width="4" stroke-linecap="round"/>`; }
  for (let i = 0; i < 60; i++) cuerpo += circulo(150 + r() * 450, 20 + r() * 110, 2 + r() * 3, 'fill="#f4efe3"');
  // olas chicas y barcas
  cuerpo += `<path d="M520 300C560 240 620 210 700 214C760 218 790 250 760 262C740 270 720 250 700 250C670 252 640 280 650 300Z" fill="#2b5286"/><path d="M590 238C630 214 690 206 740 228" fill="none" stroke="#f4efe3" stroke-width="7" stroke-linecap="round"/>`;
  cuerpo += `<path d="M960 300C1000 250 1080 236 1200 250V300Z" fill="${az}"/><path d="M990 268C1040 246 1110 240 1200 252" fill="none" stroke="#f4efe3" stroke-width="6"/>`;
  cuerpo += `<path d="M380 250L560 236L566 244L388 260Z" fill="#c9a96b"/><path d="M780 276L960 266L962 274L784 284Z" fill="#c9a96b"/>`;
  // sello rojo
  cuerpo += `<rect x="1110" y="24" width="58" height="72" fill="#b4302a"/><path d="M1122 36H1156M1139 36V84M1122 54H1156M1122 70H1156M1126 84H1152" stroke="#f4e6d0" stroke-width="4" fill="none"/>`;
  const cab = banda(cuerpo, grano("g", 0.9, 2, [0.45, 0.35, 0.2], 0.22));
  const esq = esquina(`<path d="M4 44A40 40 0 0 1 44 4" fill="none" stroke="${az}" stroke-width="3"/><path d="M4 32A28 28 0 0 1 32 4" fill="none" stroke="${az}" stroke-width="2" opacity=".6"/><rect x="4" y="4" width="11" height="11" fill="#b4302a"/>`);
  return { fondo: [fondo, W, H], cab, esq };
}

// 3. Dorado (Klimt): pan de oro, mosaicos, espirales y ojos.
function klimt() {
  const r = azar(33), W = 140;
  let o = `<rect width="100%" height="100%" fill="#a87b25"/><rect width="100%" height="100%" filter="url(#g)"/>`;
  for (let i = 0; i < 34; i++) { const x = r() * W, y = r() * W, w = 5 + r() * 12, h = 5 + r() * 12, c = uno(r, ["#1b1712", "#efe6cc", "#c9c4b4", "#7a1d14", "#d9b24a"]); o += envolver(W, W, x, y, 18, (X, Y) => `<rect x="${n1(X)}" y="${n1(Y)}" width="${n1(w)}" height="${n1(h)}" fill="${c}" opacity=".55"/>`); }
  for (let i = 0; i < 7; i++) { const x = r() * W, y = r() * W; o += envolver(W, W, x, y, 14, (X, Y) => `<path d="${espiral(X, Y, 11, 2.4)}" fill="none" stroke="#5c3f10" stroke-width="1.6" opacity=".6"/>`); }
  for (let i = 0; i < 6; i++) { const x = r() * W, y = r() * W; o += envolver(W, W, x, y, 10, (X, Y) => circulo(X, Y, 6, 'fill="#efe6cc" opacity=".6"') + circulo(X, Y, 3, 'fill="#1b1712" opacity=".7"')); }
  const fondo = svg(W, W, o, grano("g", 0.7, 3, [1, 0.85, 0.4], 0.35));
  // árbol de la vida con ramas en espiral
  let c = `<rect width="1200" height="300" fill="#b48a2c"/><rect width="1200" height="300" filter="url(#g)"/>`;
  for (let i = 0; i < 260; i++) { const x = r() * 1200, y = r() * 300, w = 6 + r() * 18; c += `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(w * (0.6 + r()))}" fill="${uno(r, ["#1b1712", "#efe6cc", "#c9c4b4", "#7a1d14", "#e2c15e", "#3a5a3a"])}" opacity="${n1(0.35 + r() * 0.4)}"/>`; }
  c += `<path d="M590 300C596 240 586 190 600 150C614 190 604 240 610 300Z" fill="#4a3210"/>`;
  const ramas = [[600, 150, -1], [600, 150, 1], [598, 200, -1], [602, 200, 1], [600, 110, -1], [600, 110, 1]];
  ramas.forEach(([x, y, s], i) => {
    const L = 160 + i * 40, ex = x + s * L, ey = y - 40 + (i % 2) * 20;
    c += `<path d="M${x} ${y}C${x + s * L * 0.3} ${y - 60} ${x + s * L * 0.7} ${ey + 50} ${ex} ${ey}" fill="none" stroke="#4a3210" stroke-width="9" stroke-linecap="round"/>`;
    c += `<path d="${espiral(ex, ey, 46, 2.6, s, s > 0 ? Math.PI : 0)}" fill="none" stroke="#4a3210" stroke-width="7" stroke-linecap="round"/>`;
    for (let k = 1; k < 4; k++) { const mx = x + s * L * (k / 4), my = y - 30 - k * 8; c += `<path d="${espiral(mx, my - 26, 20, 2, -s)}" fill="none" stroke="#4a3210" stroke-width="4"/>`; }
  });
  for (let i = 0; i < 16; i++) { const x = 60 + r() * 1080, y = 30 + r() * 240; c += `<path d="M${n1(x - 18)} ${n1(y)}Q${n1(x)} ${n1(y - 12)} ${n1(x + 18)} ${n1(y)}Q${n1(x)} ${n1(y + 12)} ${n1(x - 18)} ${n1(y)}Z" fill="#efe6cc" stroke="#1b1712" stroke-width="2"/>${circulo(x, y, 5, 'fill="#1b1712"')}`; }
  const cab = banda(c, grano("g", 0.75, 3, [1, 0.9, 0.45], 0.4));
  const esq = esquina(`<rect x="4" y="4" width="16" height="16" fill="#1b1712"/><rect x="8" y="8" width="8" height="8" fill="#e2c15e"/><path d="${espiral(32, 30, 12, 2.2)}" fill="none" stroke="#8a6214" stroke-width="2"/>`);
  return { fondo: [fondo, W, W], cab, esq };
}

// 4. Art Nouveau (Mucha): halo circular, arco, cabellos en curva y guirnaldas de flores.
function mucha() {
  const r = azar(44), W = 180;
  const flor = (x, y, s, c) => { let p = ""; for (let i = 0; i < 5; i++) { const a = (i * TAU) / 5; p += `<ellipse cx="${n1(x + Math.cos(a) * s)}" cy="${n1(y + Math.sin(a) * s)}" rx="${n1(s * 0.8)}" ry="${n1(s * 0.5)}" transform="rotate(${n1((a * 180) / Math.PI)} ${n1(x + Math.cos(a) * s)} ${n1(y + Math.sin(a) * s)})" fill="${c}"/>`; } return p + circulo(x, y, s * 0.45, 'fill="#c89b4a"'); };
  let o = `<rect width="100%" height="100%" fill="#f2e6cc"/>`;
  for (let i = 0; i < 5; i++) { const y = (i / 5) * W; o += `<path d="M0 ${n1(y)}C45 ${n1(y - 14)} 90 ${n1(y + 14)} 135 ${n1(y)}S180 ${n1(y - 8)} 180 ${n1(y)}" fill="none" stroke="#8aa37b" stroke-width="1.2" opacity=".35"/>`; }
  for (let i = 0; i < 7; i++) { const x = r() * W, y = r() * W, c = uno(r, ["#d9a3a0", "#b9c9a6", "#e7c98a"]); o += envolver(W, W, x, y, 12, (X, Y) => `<g opacity=".5">${flor(X, Y, 5, c)}</g>`); }
  const fondo = svg(W, W, o);
  let c = `<rect width="1200" height="300" fill="#efe2c4"/>`;
  c += `<path d="M330 300V120A270 270 0 0 1 870 120V300" fill="#e3cfa2" stroke="#5b3b28" stroke-width="6"/>`;
  c += circulo(600, 150, 132, 'fill="#c9d6b8" stroke="#5b3b28" stroke-width="5"') + circulo(600, 150, 112, 'fill="none" stroke="#c89b4a" stroke-width="10" stroke-dasharray="4 10"') + circulo(600, 150, 92, 'fill="#f3e9d2" stroke="#5b3b28" stroke-width="3"');
  for (let i = 0; i < 24; i++) { const a = (i * TAU) / 24; c += `<path d="M${n1(600 + Math.cos(a) * 92)} ${n1(150 + Math.sin(a) * 92)}L${n1(600 + Math.cos(a) * 60)} ${n1(150 + Math.sin(a) * 60)}" stroke="#c89b4a" stroke-width="2"/>`; }
  for (let i = 0; i < 18; i++) { const y0 = 40 + i * 12, s = i % 2 ? 1 : -1; c += `<path d="M${n1(470 + r() * 30)} ${y0}C${n1(300 + s * 40)} ${n1(y0 + 60)} ${n1(200 - r() * 60)} ${n1(y0 - 30)} ${n1(40 + r() * 40)} ${n1(y0 + 40)}" fill="none" stroke="#9a5a3a" stroke-width="${n1(2 + r() * 3)}" opacity=".8"/><path d="M${n1(730 - r() * 30)} ${y0}C${n1(900 - s * 40)} ${n1(y0 + 60)} ${n1(1000 + r() * 60)} ${n1(y0 - 30)} ${n1(1160 - r() * 40)} ${n1(y0 + 40)}" fill="none" stroke="#9a5a3a" stroke-width="${n1(2 + r() * 3)}" opacity=".8"/>`; }
  for (let i = 0; i < 26; i++) { const x = 20 + i * 46, y = 270 + Math.sin(i) * 10; c += `<path d="M${x} ${n1(y)}q23 -16 46 0" fill="none" stroke="#6f8a5f" stroke-width="3"/>` + flor(x + 10, y - 6, 8, uno(r, ["#d9a3a0", "#e7c98a", "#c78f9c"])); }
  const cab = banda(c);
  const esq = esquina(`<path d="M6 44C6 20 20 6 44 6" fill="none" stroke="#5b3b28" stroke-width="3"/><path d="M14 44C14 26 26 14 44 14" fill="none" stroke="#8aa37b" stroke-width="2"/>${circulo(10, 10, 5, 'fill="#d9a3a0" stroke="#5b3b28" stroke-width="1.5"')}`);
  return { fondo: [fondo, W, W], cab, esq };
}

// 5. Jardín de las delicias (El Bosco): tríptico con jardín, fuentes rosadas y un infierno al costado.
function bosco() {
  const r = azar(55), W = 200;
  let o = `<rect width="100%" height="100%" fill="#e3e8d2"/>`;
  for (let i = 0; i < 9; i++) { const x = r() * W, y = r() * W; o += envolver(W, W, x, y, 10, (X, Y) => `<path d="M${n1(X)} ${n1(Y - 6)}C${n1(X + 7)} ${n1(Y - 6)} ${n1(X + 6)} ${n1(Y + 5)} ${n1(X)} ${n1(Y + 8)}C${n1(X - 6)} ${n1(Y + 5)} ${n1(X - 7)} ${n1(Y - 6)} ${n1(X)} ${n1(Y - 6)}Z" fill="#c0392b" opacity=".45"/><path d="M${n1(X - 4)} ${n1(Y - 7)}h8" stroke="#3f6b3a" stroke-width="2" opacity=".5"/>`); }
  for (let i = 0; i < 7; i++) { const x = r() * W, y = r() * W; o += envolver(W, W, x, y, 12, (X, Y) => circulo(X, Y, 7, 'fill="#e9b7c3" fill-opacity=".25" stroke="#a7697a" stroke-opacity=".4"')); }
  for (let i = 0; i < 8; i++) { const x = r() * W, y = r() * W; o += envolver(W, W, x, y, 8, (X, Y) => `<path d="M${n1(X - 5)} ${n1(Y)}q5 -4 5 0q0 -4 5 0" fill="none" stroke="#2d4a6a" stroke-width="1.4" opacity=".45"/>`); }
  const fondo = svg(W, W, o);
  let c = `<rect width="1200" height="300" fill="#3a2b1c"/>`;
  const panel = (x, w, rel) => `<path d="M${x} 300V60A${w / 2} 50 0 0 1 ${x + w} 60V300Z" ${rel}/>`;
  c += `<clipPath id="p1"><path d="M30 300V60A170 50 0 0 1 370 60V300Z"/></clipPath><clipPath id="p2"><path d="M390 300V60A210 50 0 0 1 810 60V300Z"/></clipPath><clipPath id="p3"><path d="M830 300V60A170 50 0 0 1 1170 60V300Z"/></clipPath>`;
  // izquierda: edén
  let e = `<rect x="30" y="0" width="340" height="300" fill="#b9d3c6"/><path d="M30 190C120 170 230 200 370 180V300H30Z" fill="#7aa36b"/>`;
  for (let i = 0; i < 8; i++) e += circulo(50 + r() * 300, 170 + r() * 40, 14 + r() * 10, 'fill="#4f7a45"');
  e += `<path d="M200 190V120Q210 80 220 120V190Z" fill="#e9b7c3" stroke="#8a4a5a" stroke-width="2"/>${circulo(210, 112, 14, 'fill="#f4d3dc" stroke="#8a4a5a" stroke-width="2"')}<ellipse cx="210" cy="230" rx="70" ry="14" fill="#6aa0c0"/>`;
  c += `<g clip-path="url(#p1)">${e}</g>`;
  // centro: jardín con fuentes y esferas
  let m = `<rect x="390" y="0" width="420" height="300" fill="#cfe0d6"/><path d="M390 140C500 120 700 150 810 130V300H390Z" fill="#9ec08a"/><ellipse cx="600" cy="200" rx="150" ry="34" fill="#6aa0c0"/>`;
  for (const [x, h] of [[470, 90], [600, 130], [730, 100]]) m += `<path d="M${x - 14} 150C${x - 10} ${150 - h * 0.6} ${x - 22} ${150 - h} ${x} ${150 - h}C${x + 22} ${150 - h} ${x + 10} ${150 - h * 0.6} ${x + 14} 150Z" fill="#e9a8b8" stroke="#8a4a5a" stroke-width="2"/>${circulo(x, 150 - h, 9, 'fill="#9fc5e8" stroke="#2d4a6a" stroke-width="1.5"')}`;
  for (let i = 0; i < 18; i++) m += circulo(420 + r() * 360, 180 + r() * 100, 4 + r() * 9, `fill="${uno(r, ["#c0392b", "#f4d3dc", "#9fc5e8", "#e7c35a"])}" stroke="#3a2b1c" stroke-width="1"`);
  for (let i = 0; i < 14; i++) m += `<path d="M${n1(400 + r() * 400)} ${n1(40 + r() * 70)}q6 -5 7 0q1 -5 7 0" fill="none" stroke="#2d2d2d" stroke-width="1.6"/>`;
  c += `<g clip-path="url(#p2)">${m}</g>`;
  // derecha: infierno
  let h = `<rect x="830" y="0" width="340" height="300" fill="#140b08"/><radialGradient id="fu" cx=".5" cy=".3" r=".7"><stop offset="0" stop-color="#ff9a3c"/><stop offset=".5" stop-color="#a3260f" stop-opacity=".7"/><stop offset="1" stop-color="#140b08" stop-opacity="0"/></radialGradient><rect x="830" y="0" width="340" height="200" fill="url(#fu)"/>`;
  for (let i = 0; i < 6; i++) { const x = 850 + i * 55; h += `<path d="M${x} 300V${n1(170 - r() * 60)}L${x + 22} ${n1(140 - r() * 40)}L${x + 40} ${n1(180 - r() * 40)}V300Z" fill="#0b0605"/>`; }
  h += `<ellipse cx="1000" cy="230" rx="40" ry="26" fill="#e9dfd0" stroke="#0b0605" stroke-width="3"/>`;
  c += `<g clip-path="url(#p3)">${h}</g>`;
  for (const [x, w] of [[30, 340], [390, 420], [830, 340]]) c += panel(x, w, 'fill="none" stroke="#c8a456" stroke-width="6"');
  const cab = banda(c);
  const esq = esquina(`<path d="M6 44V20A14 14 0 0 1 20 6H44" fill="none" stroke="#8a4a5a" stroke-width="3"/>${circulo(16, 16, 5, 'fill="#c0392b"')}<path d="M13 10h6" stroke="#3f6b3a" stroke-width="2"/>`);
  return { fondo: [fondo, W, W], cab, esq };
}

// 6. Nenúfares (Monet): manchas de acuarela, hojas de nenúfar y un puente japonés.
function monet() {
  const r = azar(66), W = 260;
  let o = `<rect width="100%" height="100%" fill="#d6e6e0"/>`;
  const defs = `<radialGradient id="m1"><stop offset="0" stop-color="#9cc3b9" stop-opacity=".8"/><stop offset="1" stop-color="#9cc3b9" stop-opacity="0"/></radialGradient><radialGradient id="m2"><stop offset="0" stop-color="#bcd0ec" stop-opacity=".8"/><stop offset="1" stop-color="#bcd0ec" stop-opacity="0"/></radialGradient><radialGradient id="m3"><stop offset="0" stop-color="#e1cfe8" stop-opacity=".8"/><stop offset="1" stop-color="#e1cfe8" stop-opacity="0"/></radialGradient>`;
  for (let i = 0; i < 26; i++) { const x = r() * W, y = r() * W, rx = 30 + r() * 40, g = uno(r, ["m1", "m2", "m3"]); o += envolver(W, W, x, y, rx, (X, Y) => `<ellipse cx="${n1(X)}" cy="${n1(Y)}" rx="${n1(rx)}" ry="${n1(rx * 0.45)}" fill="url(#${g})"/>`); }
  for (let i = 0; i < 7; i++) { const x = r() * W, y = r() * W, s = 9 + r() * 8; o += envolver(W, W, x, y, s + 2, (X, Y) => `<path d="M${n1(X)} ${n1(Y)}L${n1(X + s)} ${n1(Y - s * 0.15)}A${n1(s)} ${n1(s * 0.55)} 0 1 1 ${n1(X + s * 0.9)} ${n1(Y + s * 0.25)}Z" fill="#7aa874" opacity=".5"/>${r() < 0.5 ? circulo(X - s * 0.3, Y - 2, 3, 'fill="#f2a7b8" opacity=".8"') : ""}`); }
  const fondo = svg(W, W, o, defs);
  const P = new Pincel();
  for (let i = 0; i < 900; i++) { const x = r() * 1200, y = r() * 300; P.trazo(uno(r, ["#8fb8c9", "#a9c9b0", "#c2b4da", "#6f9fb3", "#d7e3c3", "#9fb4d8"]), n1(4 + r() * 4), x, y, 14 + r() * 18, (r() - 0.5) * 3); }
  for (let i = 0; i < 160; i++) { const x = 40 + r() * 1120; P.trazo(uno(r, ["#5d8c6a", "#7aa874", "#4e7a5d"]), 3, x, r() * 120, (r() - 0.5) * 4, 30 + r() * 40); }
  let c = `<rect width="1200" height="300" fill="#cfe0dc"/>${P.salida('stroke-linecap="round" fill="none" opacity=".8"')}`;
  for (let i = 0; i < 30; i++) { const x = r() * 1200, y = 170 + r() * 120, s = 14 + r() * 16; c += `<path d="M${n1(x)} ${n1(y)}L${n1(x + s)} ${n1(y - s * 0.12)}A${n1(s)} ${n1(s * 0.4)} 0 1 1 ${n1(x + s * 0.9)} ${n1(y + s * 0.2)}Z" fill="${uno(r, ["#6c9c5e", "#86b26f", "#5a8a55"])}" opacity=".9"/>${r() < 0.45 ? circulo(x - s * 0.2, y - 3, 4 + r() * 3, `fill="${uno(r, ["#f2a7b8", "#f7d0da", "#f5f0f2"])}"`) : ""}`; }
  c += `<path d="M260 150Q600 40 940 150" fill="none" stroke="#3f7a4a" stroke-width="14"/><path d="M260 128Q600 18 940 128" fill="none" stroke="#3f7a4a" stroke-width="6"/>`;
  for (let i = 0; i <= 16; i++) { const t = i / 16, x = 260 + t * 680, y1 = 128 - Math.sin(t * Math.PI) * 55, y2 = 150 - Math.sin(t * Math.PI) * 55; c += `<path d="M${n1(x)} ${n1(y1)}V${n1(y2)}" stroke="#3f7a4a" stroke-width="4"/>`; }
  c += `<path d="M260 150V260M940 150V260" stroke="#3f7a4a" stroke-width="10"/>`;
  const cab = banda(c);
  const esq = esquina(`<path d="M8 8L30 6A22 13 0 1 1 28 16Z" fill="#86b26f" opacity=".85"/>${circulo(12, 12, 5, 'fill="#f2a7b8"')}`);
  return { fondo: [fondo, W, W], cab, esq };
}

// 7. Cuaderno de Da Vinci: sepia, geometría, bocetos de máquinas y notas en espejo.
function davinci() {
  const r = azar(77), W = 300, tinta = "#6b4421";
  let o = `<rect width="100%" height="100%" fill="#e9d6ae"/><rect width="100%" height="100%" filter="url(#g)"/>`;
  const garabato = (x, y, L) => { let d = `M${n1(x)} ${n1(y)}`; for (let i = 0; i < L; i++) d += `q${n1(2 + r() * 3)} ${n1(-4 - r() * 3)} ${n1(4 + r() * 4)} 0`; return d; };
  for (let i = 0; i < 10; i++) { const x = 20 + r() * 150, y = 20 + i * 27; o += `<path d="${garabato(x, y, 10 + Math.floor(r() * 12))}" fill="none" stroke="${tinta}" stroke-width=".9" opacity=".28"/>`; }
  o += circulo(230, 80, 38, `fill="none" stroke="${tinta}" stroke-width="1" opacity=".3"`) + `<path d="M192 80H268M230 42V118M203 53L257 107M257 53L203 107" stroke="${tinta}" stroke-width=".8" opacity=".25"/>`;
  const fondo = svg(W, W, o, grano("g", 0.8, 3, [0.4, 0.25, 0.1], 0.28));
  let c = `<rect width="1200" height="300" fill="#e7d2a6"/><rect width="1200" height="300" filter="url(#g)"/>`;
  c += circulo(250, 150, 120, `fill="none" stroke="${tinta}" stroke-width="2.5"`) + `<rect x="150" y="50" width="200" height="200" fill="none" stroke="${tinta}" stroke-width="2.5"/><path d="M130 150H370M250 30V270M150 50L350 250M350 50L150 250" stroke="${tinta}" stroke-width="1" opacity=".55"/>`;
  for (let i = 0; i <= 20; i++) c += `<path d="M${150 + i * 10} 262v${i % 5 ? 5 : 10}" stroke="${tinta}" stroke-width="1"/>`;
  // ala de máquina voladora
  c += `<path d="M520 200C600 70 760 40 900 70C820 110 760 160 700 220Z" fill="#d9c08a" fill-opacity=".5" stroke="${tinta}" stroke-width="2.5"/>`;
  for (let i = 0; i < 9; i++) { const t = i / 8; c += `<path d="M560 196C${n1(620 + t * 80)} ${n1(150 - t * 60)} ${n1(700 + t * 120)} ${n1(110 - t * 30)} ${n1(720 + t * 170)} ${n1(150 - t * 80)}" fill="none" stroke="${tinta}" stroke-width="1.2" opacity=".8"/>`; }
  for (let i = 0; i < 40; i++) c += `<path d="M${n1(600 + r() * 220)} ${n1(120 + r() * 80)}l${n1(8 + r() * 6)} ${n1(-6 - r() * 4)}" stroke="${tinta}" stroke-width=".7" opacity=".5"/>`;
  c += `<path d="${engranaje(1020, 170, 50, 16)}" fill="none" stroke="${tinta}" stroke-width="2.2"/>${circulo(1020, 170, 18, `fill="none" stroke="${tinta}" stroke-width="2"`)}<path d="${engranaje(1098, 104, 26, 10, 0.25)}" fill="none" stroke="${tinta}" stroke-width="1.8"/>`;
  for (let i = 0; i < 7; i++) c += `<path d="${garabato(400 + r() * 40, 60 + i * 26, 8 + Math.floor(r() * 6))}" fill="none" stroke="${tinta}" stroke-width="1.1" opacity=".55"/><path d="${garabato(930 + r() * 40, 30 + i * 9, 6)}" fill="none" stroke="${tinta}" stroke-width=".9" opacity="${i < 3 ? ".5" : "0"}"/>`;
  const cab = banda(c, grano("g", 0.8, 3, [0.4, 0.25, 0.1], 0.3));
  const esq = esquina(`<path d="M24 4V44M4 24H44" stroke="${tinta}" stroke-width="1.2"/>${circulo(24, 24, 10, `fill="none" stroke="${tinta}" stroke-width="1.5"`)}`);
  return { fondo: [fondo, W, W], cab, esq };
}

// 8. Manuscrito iluminado (Libro de Kells): vitela, puntos rojos, nudos y trisqueles.
function trisquel(cx, cy, R, color, ancho) {
  let s = ""; for (let k = 0; k < 3; k++) { const g = (k * TAU) / 3; s += `<path d="${espiral(cx + Math.cos(g) * R * 0.45, cy + Math.sin(g) * R * 0.45, R * 0.5, 1.6, 1, g + Math.PI)}" fill="none" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round"/>`; }
  return s + circulo(cx, cy, R, `fill="none" stroke="${color}" stroke-width="${ancho}"`);
}
function kells() {
  const W = 120, rojo = "#b3362a";
  let o = `<rect width="100%" height="100%" fill="#ecdcb4"/><rect width="100%" height="100%" filter="url(#g)"/>`;
  for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12; o += circulo(60 + Math.cos(a) * 22, 60 + Math.sin(a) * 22, 1.6, `fill="${rojo}" opacity=".4"`); }
  o += circulo(0, 0, 2, `fill="${rojo}" opacity=".35"`) + circulo(120, 0, 2, `fill="${rojo}" opacity=".35"`) + circulo(0, 120, 2, `fill="${rojo}" opacity=".35"`) + circulo(120, 120, 2, `fill="${rojo}" opacity=".35"`);
  const fondo = svg(W, W, o, grano("g", 0.85, 3, [0.45, 0.32, 0.12], 0.25));
  let c = `<rect width="1200" height="300" fill="#e9d7ab"/><rect width="1200" height="300" filter="url(#g)"/>`;
  // banda de nudo entrelazado: dos hebras senoidales con cruces por encima y por debajo
  const hebra = (fase, col) => { let d = ""; for (let x = 0; x <= 1200; x += 6) d += `${x ? "L" : "M"}${x} ${n1(150 + Math.sin(x / 38 + fase) * 54)}`; return `<path d="${d}" fill="none" stroke="#2a1d10" stroke-width="22"/><path d="${d}" fill="none" stroke="${col}" stroke-width="14"/>`; };
  c += `<rect x="0" y="80" width="1200" height="140" fill="#2d4a7a"/>`;
  c += hebra(0, "#e2b33c") + hebra(Math.PI, "#3f6b3a");
  // cruces: la hebra amarilla vuelve a pasar por encima cada dos cruces
  for (let k = 0; k * Math.PI * 38 <= 1200; k++) { if (k % 2) continue; const x = k * Math.PI * 38, d = `M${n1(x - 14)} ${n1(150 + Math.sin((x - 14) / 38) * 54)}L${n1(x + 14)} ${n1(150 + Math.sin((x + 14) / 38) * 54)}`; c += `<path d="${d}" stroke="#2a1d10" stroke-width="22"/><path d="${d}" stroke="#e2b33c" stroke-width="14" stroke-linecap="round"/>`; }
  c += `<rect x="0" y="76" width="1200" height="8" fill="${rojo}"/><rect x="0" y="216" width="1200" height="8" fill="${rojo}"/>`;
  for (let x = 10; x < 1200; x += 14) c += circulo(x, 62, 2.2, `fill="${rojo}"`) + circulo(x + 7, 238, 2.2, `fill="${rojo}"`);
  for (const x of [80, 1120]) c += circulo(x, 150, 62, 'fill="#e9d7ab" stroke="#2a1d10" stroke-width="4"') + trisquel(x, 150, 48, rojo, 6);
  const cab = banda(c, grano("g", 0.85, 3, [0.45, 0.32, 0.12], 0.28));
  const esq = esquina(trisquel(20, 20, 15, rojo, 3) + circulo(42, 6, 2, `fill="${rojo}"`) + circulo(6, 42, 2, `fill="${rojo}"`));
  return { fondo: [fondo, W, W], cab, esq };
}

// 9. Vitral gótico: vidrios de colores con plomo negro y un rosetón.
function vitral() {
  const r = azar(99), N = 6, W = 240, s = W / N, cols = ["#8c1c2a", "#1f3f8c", "#1e6b45", "#b8860b", "#5b2a86", "#2a6f8c"];
  const pj = []; for (let i = 0; i < N; i++) { pj.push([]); for (let j = 0; j < N; j++) pj[i].push([(r() - 0.5) * s * 0.5, (r() - 0.5) * s * 0.5]); }
  const P = (i, j) => { const q = pj[((i % N) + N) % N][((j % N) + N) % N]; return [i * s + q[0], j * s + q[1]]; };
  let o = `<rect width="100%" height="100%" fill="#0f0d12"/>`;
  for (let i = -1; i <= N; i++) for (let j = -1; j <= N; j++) {
    const a = P(i, j), b = P(i + 1, j), c2 = P(i + 1, j + 1), d = P(i, j + 1), col = cols[((i * 7 + j * 3) % 6 + 6) % 6];
    o += `<path d="M${n1(a[0])} ${n1(a[1])}L${n1(b[0])} ${n1(b[1])}L${n1(c2[0])} ${n1(c2[1])}Z" fill="${col}" fill-opacity=".38"/><path d="M${n1(a[0])} ${n1(a[1])}L${n1(c2[0])} ${n1(c2[1])}L${n1(d[0])} ${n1(d[1])}Z" fill="${cols[(((i + 2) * 5 + j) % 6 + 6) % 6]}" fill-opacity=".3"/>`;
    o += `<path d="M${n1(a[0])} ${n1(a[1])}L${n1(b[0])} ${n1(b[1])}L${n1(c2[0])} ${n1(c2[1])}L${n1(d[0])} ${n1(d[1])}ZM${n1(a[0])} ${n1(a[1])}L${n1(c2[0])} ${n1(c2[1])}" fill="none" stroke="#050405" stroke-width="3.5" stroke-linejoin="round"/>`;
  }
  const fondo = svg(W, W, o);
  let c = `<rect width="1200" height="300" fill="#0a090c"/>`;
  for (let i = 0; i < 90; i++) { const x = r() * 1200, y = r() * 300, w = 30 + r() * 50; c += `<path d="M${n1(x)} ${n1(y)}l${n1(w)} ${n1((r() - 0.5) * 30)}l${n1((r() - 0.5) * 30)} ${n1(w * 0.8)}l${n1(-w)} ${n1((r() - 0.5) * 20)}Z" fill="${uno(r, cols)}" fill-opacity=".55" stroke="#050405" stroke-width="4"/>`; }
  c += circulo(600, 150, 150, 'fill="#050405"');
  for (let k = 0; k < 16; k++) { const a1 = (k * TAU) / 16, a2 = ((k + 1) * TAU) / 16, R1 = 140, R2 = 92; c += `<path d="M${n1(600 + Math.cos(a1) * R2)} ${n1(150 + Math.sin(a1) * R2)}L${n1(600 + Math.cos(a1) * R1)} ${n1(150 + Math.sin(a1) * R1)}A${R1} ${R1} 0 0 1 ${n1(600 + Math.cos(a2) * R1)} ${n1(150 + Math.sin(a2) * R1)}L${n1(600 + Math.cos(a2) * R2)} ${n1(150 + Math.sin(a2) * R2)}A${R2} ${R2} 0 0 0 ${n1(600 + Math.cos(a1) * R2)} ${n1(150 + Math.sin(a1) * R2)}Z" fill="${cols[k % 6]}" stroke="#050405" stroke-width="5"/>`; }
  for (let k = 0; k < 8; k++) { const a = (k * TAU) / 8 + 0.2, x = 600 + Math.cos(a) * 58, y = 150 + Math.sin(a) * 58; c += `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="30" ry="14" transform="rotate(${n1((a * 180) / Math.PI)} ${n1(x)} ${n1(y)})" fill="${cols[(k + 3) % 6]}" stroke="#050405" stroke-width="4"/>`; }
  c += circulo(600, 150, 22, 'fill="#e8c24a" stroke="#050405" stroke-width="4"') + `<radialGradient id="luz" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><rect width="1200" height="300" fill="url(#luz)"/>`;
  const cab = banda(c);
  const esq = esquina(`<path d="M4 4H30L4 30Z" fill="#8c1c2a" stroke="#050405" stroke-width="3"/><path d="M30 4H44V18L18 44H4V30Z" fill="#1f3f8c" fill-opacity=".8" stroke="#050405" stroke-width="3"/>`);
  return { fondo: [fondo, W, W], cab, esq };
}

// 10. Grabado de Durero: rayado cruzado, sol con rayos, poliedro y arco iris en tinta.
function durero() {
  const W = 120;
  let o = `<rect width="100%" height="100%" fill="#f2eee4"/>`;
  for (let i = -W; i < W * 2; i += 8) o += `<path d="M${i} 0L${i + W} ${W}" stroke="#1a1a1a" stroke-width=".5" opacity=".07"/><path d="M${i + W} 0L${i} ${W}" stroke="#1a1a1a" stroke-width=".5" opacity=".05"/>`;
  const fondo = svg(W, W, o);
  let c = `<rect width="1200" height="300" fill="#f3efe4"/>`;
  for (let y = 4; y < 200; y += 3 + y / 40) c += `<path d="M0 ${n1(y)}H1200" stroke="#1a1a1a" stroke-width="${n1(Math.max(0.4, 1.4 - y / 160))}"/>`;
  c += circulo(980, 70, 44, 'fill="#f3efe4" stroke="#1a1a1a" stroke-width="2"');
  for (let k = 0; k < 28; k++) { const a = (k * TAU) / 28; c += `<path d="M${n1(980 + Math.cos(a) * 52)} ${n1(70 + Math.sin(a) * 52)}L${n1(980 + Math.cos(a) * (k % 2 ? 90 : 120))} ${n1(70 + Math.sin(a) * (k % 2 ? 90 : 120))}" stroke="#1a1a1a" stroke-width="1.4"/>`; }
  for (let k = 0; k < 4; k++) c += `<path d="M640 ${200 + k * 6}A340 ${220 - k * 6} 0 0 1 1320 ${200 + k * 6}" fill="none" stroke="#1a1a1a" stroke-width="1.2"/>`;
  c += `<path d="M0 230C160 190 300 220 460 196S760 180 1200 214V300H0Z" fill="#f3efe4" stroke="#1a1a1a" stroke-width="2"/>`;
  for (let y = 212; y < 300; y += 5) c += `<path d="M0 ${y}C200 ${y - 12} 600 ${y + 8} 1200 ${y - 4}" fill="none" stroke="#1a1a1a" stroke-width=".8" opacity=".7"/>`;
  // poliedro (romboedro truncado) con caras rayadas en distintas direcciones
  const v = { a: [180, 90], b: [250, 60], c: [330, 100], d: [320, 190], e: [240, 220], f: [170, 180], g: [250, 140] };
  const cara = (pts, ang, paso, id) => { const d = "M" + pts.map((k) => v[k].join(" ")).join("L") + "Z"; let s = `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">`; for (let i = -300; i < 300; i += paso) s += `<path d="M${n1(250 + i * Math.cos(ang + Math.PI / 2) - 200 * Math.cos(ang))} ${n1(140 + i * Math.sin(ang + Math.PI / 2) - 200 * Math.sin(ang))}l${n1(400 * Math.cos(ang))} ${n1(400 * Math.sin(ang))}" stroke="#1a1a1a" stroke-width="1"/>`; return s + `</g><path d="${d}" fill="none" stroke="#1a1a1a" stroke-width="2.4" stroke-linejoin="round"/>`; };
  c += `<path d="M${Object.values(v).slice(0, 6).map((p) => p.join(" ")).join("L")}Z" fill="#f3efe4"/>` + cara(["a", "b", "c", "g"], 0.3, 9, "c1") + cara(["c", "d", "e", "g"], 1.2, 4, "c2") + cara(["e", "f", "a", "g"], -0.6, 6, "c3");
  c += `<path d="M540 40l90 30" stroke="#1a1a1a" stroke-width="2"/>${circulo(540, 40, 7, 'fill="#1a1a1a"')}`;
  const cab = banda(c);
  const esq = esquina(`<path d="M6 42V6H42" fill="none" stroke="#1a1a1a" stroke-width="2"/><path d="M12 42V12H42" fill="none" stroke="#1a1a1a" stroke-width=".8"/>`);
  return { fondo: [fondo, W, W], cab, esq };
}

// =====================================================================
// FANTASÍA
// =====================================================================

// 11. Grimorio del nigromante: niebla verde, círculo ritual, velas y huesos.
function nigromante() {
  const r = azar(111), W = 220;
  let o = `<rect width="100%" height="100%" fill="#0c100d"/><rect width="100%" height="100%" filter="url(#g)"/>`;
  for (let i = 0; i < 14; i++) { const x = r() * W, y = r() * W; o += envolver(W, W, x, y, 10, (X, Y) => `<path d="M${n1(X)} ${n1(Y)}v-8l5 4l-5 4m5 -8v8" fill="none" stroke="#6dff9a" stroke-width="1" opacity=".12"/>`); }
  const fondo = svg(W, W, o, grano("g", 0.012, 3, [0.2, 0.55, 0.3], 0.35));
  let c = `<rect width="1200" height="300" fill="#080b09"/><rect width="1200" height="300" filter="url(#g)"/>`;
  c += circulo(600, 160, 130, 'fill="none" stroke="#6dff9a" stroke-width="3" filter="url(#b)"') + circulo(600, 160, 104, 'fill="none" stroke="#6dff9a" stroke-width="1.5" opacity=".8"');
  c += `<path d="${estrella(600, 160, 7, 104, 104 * Math.cos(Math.PI / 7 * 3) / Math.cos(Math.PI / 7), -Math.PI / 2)}" fill="none" stroke="#6dff9a" stroke-width="2" opacity=".85" filter="url(#b)"/>`;
  for (let k = 0; k < 28; k++) { const a = (k * TAU) / 28, x = 600 + Math.cos(a) * 117, y = 160 + Math.sin(a) * 117; c += `<path d="M${n1(x - 3)} ${n1(y - 4)}l3 8l3 -8M${n1(x - 3)} ${n1(y)}h6" fill="none" stroke="#9dffbb" stroke-width="1.2" transform="rotate(${n1((a * 180) / Math.PI + 90)} ${n1(x)} ${n1(y)})"/>`; }
  for (const [x, h] of [[210, 90], [290, 60], [910, 70], [990, 100]]) c += `<rect x="${x - 12}" y="${300 - h}" width="24" height="${h}" rx="3" fill="#d9d2b8"/><path d="M${x - 12} ${304 - h}q6 10 2 22" fill="none" stroke="#bfb79a" stroke-width="4"/><path d="M${x} ${290 - h}c-10 -14 -2 -26 0 -34c2 8 10 20 0 34Z" fill="#7dffa6" filter="url(#b)"/>${circulo(x, 270 - h, 30, 'fill="url(#h)"')}`;
  c += `<path d="M560 270l80 -30M560 240l80 30" stroke="#d9d2b8" stroke-width="10" stroke-linecap="round"/>${circulo(556, 238, 8, 'fill="#d9d2b8"')}${circulo(556, 272, 8, 'fill="#d9d2b8"')}${circulo(644, 238, 8, 'fill="#d9d2b8"')}${circulo(644, 272, 8, 'fill="#d9d2b8"')}`;
  c += `<path d="M584 128a16 18 0 1 1 32 0v10h-6v6h-20v-6h-6Z" fill="#d9d2b8"/>${circulo(593, 128, 5, 'fill="#0b1a10"')}${circulo(607, 128, 5, 'fill="#0b1a10"')}`;
  const defs = grano("g", 0.01, 3, [0.25, 0.7, 0.4], 0.45) + resplandor("b", 4) + `<radialGradient id="h"><stop offset="0" stop-color="#6dff9a" stop-opacity=".35"/><stop offset="1" stop-color="#6dff9a" stop-opacity="0"/></radialGradient>`;
  const cab = banda(c, defs);
  const esq = esquina(`<path d="M8 40L40 8M8 8L40 40" stroke="#d9d2b8" stroke-width="4" stroke-linecap="round"/>${circulo(8, 8, 4, 'fill="#d9d2b8"')}${circulo(40, 40, 4, 'fill="#d9d2b8"')}${circulo(40, 8, 4, 'fill="#d9d2b8"')}${circulo(8, 40, 4, 'fill="#d9d2b8"')}`);
  return { fondo: [fondo, W, W], cab, esq };
}

// 12. Bosque élfico: hojas, abedules plateados, luna y rayos de luz.
const hoja = (x, y, s, ang, col, op = 1) => `<path d="M${n1(x)} ${n1(y)}q${n1(s * 0.5)} ${n1(-s * 0.35)} ${n1(s)} 0q${n1(-s * 0.5)} ${n1(s * 0.35)} ${n1(-s)} 0Z" fill="${col}" opacity="${op}" transform="rotate(${n1(ang)} ${n1(x)} ${n1(y)})"/>`;
function elfico() {
  const r = azar(122), W = 200;
  let o = `<rect width="100%" height="100%" fill="#16251c"/>`;
  for (let i = 0; i < 40; i++) { const x = r() * W, y = r() * W, s = 12 + r() * 14, a = r() * 360, col = uno(r, ["#21382a", "#2a4533", "#1d3226", "#35553d"]); o += envolver(W, W, x, y, s, (X, Y) => hoja(X, Y, s, a, col)); }
  const fondo = svg(W, W, o);
  let c = `<linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e1f22"/><stop offset="1" stop-color="#234536"/></linearGradient><rect width="1200" height="300" fill="url(#cielo)"/>`;
  c += circulo(860, 80, 46, 'fill="#e8f0ea" filter="url(#b)"');
  for (let k = 0; k < 6; k++) c += `<path d="M${820 - k * 60} 90L${520 - k * 120} 300H${600 - k * 110}Z" fill="#e8f0ea" opacity=".05"/>`;
  for (let i = 0; i < 14; i++) { const x = 30 + i * 88 + r() * 30, w = 12 + r() * 10; c += `<path d="M${n1(x)} 300C${n1(x + 6)} 200 ${n1(x - 6)} 100 ${n1(x + 4)} -10H${n1(x + w + 4)}C${n1(x + w - 6)} 100 ${n1(x + w + 6)} 200 ${n1(x + w)} 300Z" fill="#cfd8d2"/>`; for (let k = 0; k < 8; k++) c += `<path d="M${n1(x + 2)} ${n1(20 + r() * 260)}h${n1(w * 0.6)}" stroke="#2a3a33" stroke-width="2"/>`; }
  for (let i = 0; i < 10; i++) { const x = r() * 1200; c += `<path d="M${n1(x)} 0C${n1(x + 80)} 40 ${n1(x + 120)} 70 ${n1(x + 220)} 60" fill="none" stroke="#2f4a3a" stroke-width="5"/>`; }
  for (let i = 0; i < 140; i++) c += hoja(r() * 1200, r() * 120, 14 + r() * 10, r() * 360, uno(r, ["#3f6b4c", "#4f7d5a", "#7fa88a", "#c9d8a6"]), 0.85);
  c += `<path d="M0 260C300 240 900 250 1200 262V300H0Z" fill="#10201a"/>`;
  for (let i = 0; i < 40; i++) c += circulo(r() * 1200, 150 + r() * 120, 1.6, 'fill="#e8ffd0" filter="url(#b)"');
  const cab = banda(c, resplandor("b", 5));
  const esq = esquina(hoja(6, 40, 22, -45, "#7fa88a") + hoja(14, 44, 16, -20, "#a9b8ae") + `<path d="M6 42Q6 6 42 6" fill="none" stroke="#a9b8ae" stroke-width="2"/>`);
  return { fondo: [fondo, W, W], cab, esq };
}

// 13. Forja enana: piedra tallada, runas encendidas, yunque y brasas.
const RUNAS = ["M0 0V16M0 0L6 5M0 6L6 11", "M0 0V16M0 0L6 8L0 16", "M0 0V16M6 0V16M0 8L6 4", "M3 0V16M0 4L6 0M0 8L6 4", "M0 0L6 16M6 0L0 16", "M0 16V0L6 6L0 10", "M3 0V16M0 6L3 0L6 6", "M0 0V16M6 0V16M0 0L6 16"];
function runas(x, y, n, r, col, ancho, esc = 1, sep = 14) { let s = ""; for (let i = 0; i < n; i++) s += `<path d="${uno(r, RUNAS)}" transform="translate(${n1(x + i * sep * esc)} ${n1(y)}) scale(${esc})" fill="none" stroke="${col}" stroke-width="${n1(ancho / esc)}" stroke-linecap="round" stroke-linejoin="round"/>`; return s; }
function forja() {
  const r = azar(133), W = 200;
  let o = `<rect width="100%" height="100%" fill="#2b2926"/><rect width="100%" height="100%" filter="url(#g)"/>`;
  for (let y = 0; y < W; y += 50) { o += `<path d="M0 ${y}H${W}" stroke="#161513" stroke-width="3"/>`; const off = (y / 50) % 2 ? 50 : 0; for (let x = off; x <= W; x += 100) o += `<path d="M${x} ${y}V${y + 50}" stroke="#161513" stroke-width="3"/>`; }
  o += runas(30, 18, 3, r, "#ff8a2a", 1.3, 0.8) + runas(130, 118, 2, r, "#ff8a2a", 1.3, 0.8);
  const fondo = svg(W, W, `${o}`.replace(/stroke="#ff8a2a"/g, 'stroke="#ff8a2a" opacity=".22"'), grano("g", 0.35, 4, [0.6, 0.55, 0.5], 0.3));
  let c = `<rect width="1200" height="300" fill="#262421"/><rect width="1200" height="300" filter="url(#g)"/>`;
  for (let y = 0; y < 300; y += 60) { c += `<path d="M0 ${y}H1200" stroke="#121110" stroke-width="4"/>`; for (let x = (y / 60) % 2 ? 0 : 70; x <= 1200; x += 140) c += `<path d="M${x} ${y}V${y + 60}" stroke="#121110" stroke-width="4"/>`; }
  c += `<path d="M300 300V140A300 120 0 0 1 900 140V300" fill="#1a1816" stroke="#8a6a3a" stroke-width="10"/>`;
  c += `<radialGradient id="fu" cx=".5" cy="1" r=".8"><stop offset="0" stop-color="#ffb347"/><stop offset=".4" stop-color="#e0521b" stop-opacity=".8"/><stop offset="1" stop-color="#1a1816" stop-opacity="0"/></radialGradient><path d="M310 300V140A290 112 0 0 1 890 140V300Z" fill="url(#fu)"/>`;
  c += `<path d="M520 230H700L680 250H640V280H690V300H530V280H580V250H540Z" fill="#141312" stroke="#5a5550" stroke-width="2"/><path d="M700 230L760 236L700 244Z" fill="#141312"/>`;
  c += `<g filter="url(#b)">${runas(345, 60, 30, r, "#ff9a3c", 3, 1.4, 12.5)}</g>`;
  for (let i = 0; i < 40; i++) c += circulo(380 + r() * 440, 120 + r() * 170, 1 + r() * 2.2, `fill="${uno(r, ["#ffd27a", "#ff8a2a", "#ffb347"])}" filter="url(#b)"`);
  const cab = banda(c, grano("g", 0.3, 4, [0.6, 0.55, 0.5], 0.35) + resplandor("b", 3));
  const esq = esquina(`<path d="M4 4H30L4 30Z" fill="#8a6a3a"/>${circulo(12, 12, 3.5, 'fill="#e0c088" stroke="#3a2a14"')}${runas(28, 26, 1, azar(5), "#ff8a2a", 2, 0.9)}`);
  return { fondo: [fondo, W, W], cab, esq };
}

// 14. Escamas de dragón: escamas rojas y oro y un ojo de reptil enorme.
function dragon() {
  const W = 48, H = 30;
  let o = `<rect width="100%" height="100%" fill="#2a0a08"/>`;
  const esc = (x, y) => `<path d="M${x - 24} ${y}A24 24 0 0 0 ${x + 24} ${y}" fill="#3e0f0b" stroke="#6a1d12" stroke-width="2"/><path d="M${x - 16} ${y + 4}A18 18 0 0 0 ${x + 16} ${y + 4}" fill="none" stroke="#c9963a" stroke-width="1" opacity=".25"/>`;
  for (const [x, y] of [[0, -15], [48, -15], [24, 0], [0, 15], [48, 15], [24, 30]]) o += esc(x, y);
  const fondo = svg(W, H, o);
  let c = `<rect width="1200" height="300" fill="#1c0706"/>`;
  for (let y = -10; y < 320; y += 22) for (let x = (y / 22) % 2 ? 0 : 20; x < 1220; x += 40) c += `<path d="M${x - 20} ${y}A20 20 0 0 0 ${x + 20} ${y}" fill="#3a0e0a" stroke="#5d1a11" stroke-width="2"/>`;
  c += `<radialGradient id="iris" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff2a8"/><stop offset=".35" stop-color="#ffb02e"/><stop offset=".75" stop-color="#c2410c"/><stop offset="1" stop-color="#4a0d07"/></radialGradient>`;
  c += `<path d="M380 150Q600 0 820 150Q600 300 380 150Z" fill="#0d0302" stroke="#c9963a" stroke-width="6"/>`;
  c += `<clipPath id="ojo"><path d="M392 150Q600 12 808 150Q600 288 392 150Z"/></clipPath><g clip-path="url(#ojo)"><ellipse cx="600" cy="150" rx="150" ry="150" fill="url(#iris)"/>`;
  for (let k = 0; k < 60; k++) { const a = (k * TAU) / 60; c += `<path d="M${n1(600 + Math.cos(a) * 30)} ${n1(150 + Math.sin(a) * 30)}L${n1(600 + Math.cos(a) * 145)} ${n1(150 + Math.sin(a) * 145)}" stroke="#7a1d07" stroke-width="1.5" opacity=".5"/>`; }
  c += `<ellipse cx="600" cy="150" rx="16" ry="120" fill="#050101"/><ellipse cx="560" cy="110" rx="22" ry="10" fill="#fff" opacity=".35"/></g>`;
  c += `<path d="M340 110Q600 -40 860 110" fill="none" stroke="#5d1a11" stroke-width="22"/><path d="M340 110Q600 -40 860 110" fill="none" stroke="#c9963a" stroke-width="2" opacity=".5"/>`;
  const cab = banda(c);
  const esq = esquina(`<path d="M4 4H40Q22 14 14 40H4Z" fill="#c9963a"/><path d="M8 8H30Q18 16 12 30H8Z" fill="#5d1a11"/>`);
  return { fondo: [fondo, W, H], cab, esq };
}

// 15. Pacto infernal: grietas de lava, sello de siete puntas, llamas y lacre.
function infernal() {
  const r = azar(155), W = 240;
  let o = `<rect width="100%" height="100%" fill="#130605"/>`;
  for (let i = 0; i < 9; i++) { const x = r() * W, y = r() * W, d = temblor(r, x, y, 8, 9, r() * TAU, 1.2); o += envolver(W, W, x, y, 80, (X, Y) => `<path d="${d}" transform="translate(${n1(X - x)} ${n1(Y - y)})" fill="none" stroke="#ff4a1a" stroke-width="1.6" opacity=".3"/>`); }
  const fondo = svg(W, W, o);
  let c = `<rect width="1200" height="300" fill="#100404"/>`;
  for (let i = 0; i < 30; i++) c += `<path d="${temblor(r, r() * 1200, r() * 300, 14, 12, r() * TAU, 1.1)}" fill="none" stroke="#ff5a1f" stroke-width="2" opacity=".35" filter="url(#b)"/>`;
  c += `<linearGradient id="ll" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffcf5a"/><stop offset=".4" stop-color="#e0461a"/><stop offset="1" stop-color="#e0461a" stop-opacity="0"/></linearGradient>`;
  let ll = "M0 300"; for (let x = 0; x <= 1200; x += 30) ll += `Q${x + 15} ${n1(190 + r() * 60)} ${x + 30} ${n1(250 + r() * 30)}`; c += `<path d="${ll}V300Z" fill="url(#ll)" opacity=".85"/>`;
  c += circulo(600, 140, 118, 'fill="#1a0706" stroke="#e0462a" stroke-width="4" filter="url(#b)"') + circulo(600, 140, 96, 'fill="none" stroke="#e0462a" stroke-width="2"');
  c += `<path d="${estrella(600, 140, 7, 96, 40)}" fill="none" stroke="#ff7a3a" stroke-width="2.5" filter="url(#b)"/>`;
  c += runas(520, 252, 12, r, "#ff9a5a", 1.5, 0.7);
  for (const [x, y] of [[180, 90], [1020, 90]]) c += circulo(x, y, 40, 'fill="#8e1b12"') + circulo(x, y, 30, 'fill="none" stroke="#5a0d08" stroke-width="3"') + `<path d="${estrella(x, y, 5, 18, 7)}" fill="#5a0d08"/>`;
  const cab = banda(c, resplandor("b", 3));
  const esq = esquina(`${circulo(16, 16, 12, 'fill="#8e1b12"')}${circulo(16, 16, 8, 'fill="none" stroke="#5a0d08" stroke-width="2"')}<path d="M28 6H44M6 28V44" stroke="#e0462a" stroke-width="2"/>`);
  return { fondo: [fondo, W, W], cab, esq };
}

// 16. Carta del cartógrafo: rumbos, rosa de los vientos, costa y serpiente de mar.
function cartografo() {
  const r = azar(166), W = 300, tinta = "#5a3a1c";
  let o = `<rect width="100%" height="100%" fill="#eadcb8"/><rect width="100%" height="100%" filter="url(#g)"/>`;
  for (const [cx, cy] of [[0, 0], [W, 0], [0, W], [W, W], [W / 2, W / 2]]) for (let k = 0; k < 16; k++) { const a = (k * TAU) / 16; o += `<path d="M${cx} ${cy}l${n1(Math.cos(a) * 220)} ${n1(Math.sin(a) * 220)}" stroke="${k % 4 ? tinta : "#a8342a"}" stroke-width=".6" opacity=".22"/>`; }
  const fondo = svg(W, W, o, grano("g", 0.6, 3, [0.45, 0.3, 0.12], 0.25));
  let c = `<rect width="1200" height="300" fill="#e6d6ad"/><rect width="1200" height="300" filter="url(#g)"/>`;
  for (let k = 0; k < 32; k++) { const a = (k * TAU) / 32; c += `<path d="M160 150l${n1(Math.cos(a) * 1100)} ${n1(Math.sin(a) * 1100)}" stroke="${k % 8 ? tinta : "#a8342a"}" stroke-width=".8" opacity=".3"/>`; }
  // costa con rayado de olas
  let costa = "M640 -10"; let x = 640, y = -10; for (let i = 0; i < 40; i++) { x += (r() - 0.35) * 26; y += 8; costa += `L${n1(x)} ${n1(y)}`; }
  costa += "L1210 310L1210 -10Z";
  c += `<path d="${costa}" fill="#d8c290" stroke="${tinta}" stroke-width="2.5"/>`;
  for (let k = 1; k < 4; k++) c += `<path d="${costa}" fill="none" stroke="${tinta}" stroke-width=".8" opacity="${n1(0.5 - k * 0.12)}" transform="translate(${-k * 9} 0)"/>`;
  for (let i = 0; i < 10; i++) { const mx = 860 + r() * 300, my = 30 + r() * 240; c += `<path d="M${n1(mx)} ${n1(my)}l10 -16l10 16Z" fill="none" stroke="${tinta}" stroke-width="1.6"/>`; }
  c += `<path d="M330 220q20 -30 40 0t40 0t40 0" fill="none" stroke="#3f6b5a" stroke-width="8" stroke-linecap="round"/><path d="M450 220q14 -26 30 -10" fill="none" stroke="#3f6b5a" stroke-width="8" stroke-linecap="round"/>${circulo(478, 208, 3, `fill="${tinta}"`)}`;
  c += `<path d="M360 80q10 -6 20 0t20 0M420 120q10 -6 20 0t20 0M300 140q10 -6 20 0t20 0" fill="none" stroke="${tinta}" stroke-width="1.5"/>`;
  // rosa de los vientos
  c += circulo(160, 150, 112, `fill="none" stroke="${tinta}" stroke-width="2"`) + circulo(160, 150, 100, `fill="none" stroke="${tinta}" stroke-width="1"`);
  for (let k = 0; k < 32; k++) { const a = (k * TAU) / 32; c += `<path d="M${n1(160 + Math.cos(a) * 100)} ${n1(150 + Math.sin(a) * 100)}L${n1(160 + Math.cos(a) * (k % 2 ? 106 : 112))} ${n1(150 + Math.sin(a) * (k % 2 ? 106 : 112))}" stroke="${tinta}" stroke-width="1.2"/>`; }
  for (let k = 0; k < 16; k++) { const a = (k * TAU) / 16 - Math.PI / 2, L = k % 4 === 0 ? 96 : k % 2 === 0 ? 64 : 40, w = k % 4 === 0 ? 0.2 : 0.16; const p = (ang, rr) => `${n1(160 + Math.cos(ang) * rr)} ${n1(150 + Math.sin(ang) * rr)}`; c += `<path d="M160 150L${p(a - w, L * 0.3)}L${p(a, L)}Z" fill="${k % 4 === 0 ? "#a8342a" : tinta}"/><path d="M160 150L${p(a + w, L * 0.3)}L${p(a, L)}Z" fill="#efe3c2" stroke="${tinta}" stroke-width=".8"/>`; }
  c += `<path d="M160 18l-8 -14h16Z" fill="#a8342a"/><text x="720" y="270" font-family="Georgia,serif" font-style="italic" font-size="30" fill="${tinta}" opacity=".8">Terra incognita</text>`;
  const cab = banda(c, grano("g", 0.6, 3, [0.45, 0.3, 0.12], 0.3));
  const esq = esquina(`<path d="M18 4L22 18L36 22L22 26L18 40L14 26L0 22L14 18Z" transform="translate(4 2)" fill="${tinta}"/><path d="M22 6L24 20L22 24Z" fill="#a8342a"/>`);
  return { fondo: [fondo, W, W], cab, esq };
}

// 17. Runas del norte: aurora, montañas nevadas, madera y una franja de runas.
function norte() {
  const r = azar(177), W = 220;
  let o = `<rect width="100%" height="100%" fill="#1d2832"/>`;
  for (let i = 0; i < 18; i++) { const y = (i / 18) * W; o += `<path d="M0 ${n1(y)}C55 ${n1(y + 6)} 110 ${n1(y - 6)} 165 ${n1(y + 4)}S220 ${n1(y)} 220 ${n1(y)}" fill="none" stroke="#2a3946" stroke-width="2"/>`; }
  o += runas(40, 60, 3, r, "#9fd8e6", 1.4, 1) + runas(130, 160, 2, r, "#9fd8e6", 1.4, 1);
  const fondo = svg(W, W, o.replace(/stroke="#9fd8e6"/g, 'stroke="#9fd8e6" opacity=".14"'));
  let c = `<linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#061019"/><stop offset="1" stop-color="#14303a"/></linearGradient><rect width="1200" height="300" fill="url(#n)"/>`;
  for (let i = 0; i < 80; i++) c += circulo(r() * 1200, r() * 160, 0.8 + r() * 1.2, 'fill="#e8f4ff"');
  c += `<linearGradient id="au" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5cffb0" stop-opacity="0"/><stop offset=".55" stop-color="#5cffb0" stop-opacity=".55"/><stop offset="1" stop-color="#2fb8c8" stop-opacity="0"/></linearGradient>`;
  for (let k = 0; k < 4; k++) { let d = `M0 ${40 + k * 18}`; for (let x = 0; x <= 1200; x += 100) d += `Q${x + 50} ${n1(10 + k * 18 + r() * 70)} ${x + 100} ${n1(40 + k * 18 + r() * 30)}`; c += `<path d="${d}V${190 + k * 10}H0Z" fill="url(#au)" opacity="${n1(0.7 - k * 0.12)}" filter="url(#b)"/>`; }
  c += `<path d="M0 230L120 150L210 210L330 120L470 220L600 140L720 210L860 110L1000 200L1100 150L1200 200V300H0Z" fill="#0e1a22"/><path d="M120 150L100 165L130 172L150 162ZM330 120L305 140L340 150L360 138ZM600 140L578 158L612 164L630 156ZM860 110L835 130L872 138L890 126Z" fill="#e8f4ff"/>`;
  c += `<rect x="0" y="250" width="1200" height="50" fill="#4a3a2c"/><rect x="0" y="250" width="1200" height="4" fill="#2a2018"/>${runas(20, 262, 70, r, "#9fd8e6", 2.2, 1.3, 13)}`;
  const cab = banda(c, resplandor("b", 6));
  const esq = esquina(`<path d="M4 44V4H44" fill="none" stroke="#4a3a2c" stroke-width="5"/>${runas(14, 12, 1, azar(9), "#2f7d8c", 2, 1)}`);
  return { fondo: [fondo, W, W], cab, esq };
}

// 18. Corte de las hadas: tonos iridiscentes, hongos que brillan, alas y polvo de luz.
function hadas() {
  const r = azar(188), W = 200;
  const defs = `<radialGradient id="a1"><stop offset="0" stop-color="#f6c6e8" stop-opacity=".9"/><stop offset="1" stop-color="#f6c6e8" stop-opacity="0"/></radialGradient><radialGradient id="a2"><stop offset="0" stop-color="#c6f0e4" stop-opacity=".9"/><stop offset="1" stop-color="#c6f0e4" stop-opacity="0"/></radialGradient><radialGradient id="a3"><stop offset="0" stop-color="#d9d0ff" stop-opacity=".9"/><stop offset="1" stop-color="#d9d0ff" stop-opacity="0"/></radialGradient>`;
  let o = `<rect width="100%" height="100%" fill="#f6f1fb"/>`;
  for (let i = 0; i < 16; i++) { const x = r() * W, y = r() * W, rr = 30 + r() * 40, g = uno(r, ["a1", "a2", "a3"]); o += envolver(W, W, x, y, rr, (X, Y) => circulo(X, Y, rr, `fill="url(#${g})"`)); }
  for (let i = 0; i < 12; i++) { const x = r() * W, y = r() * W, s = 3 + r() * 4; o += envolver(W, W, x, y, s, (X, Y) => `<path d="${estrella(X, Y, 4, s, s * 0.25)}" fill="#b98ad8" opacity=".55"/>`); }
  const fondo = svg(W, W, o, defs);
  let c = `<linearGradient id="n" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a1d4a"/><stop offset=".6" stop-color="#3e2a66"/><stop offset="1" stop-color="#1b3a4a"/></linearGradient><rect width="1200" height="300" fill="url(#n)"/>`;
  c += circulo(1000, 70, 40, 'fill="#fff6e0" filter="url(#b)"');
  const ala = (x, y, s, rot) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0C-40 -50 -80 -20 -60 10C-50 26 -20 20 0 0ZM0 0C40 -50 80 -20 60 10C50 26 20 20 0 0Z" fill="url(#iri)" opacity=".85" stroke="#fff" stroke-width="1.5"/><path d="M0 0C-30 20 -40 40 -20 46C-10 48 -2 30 0 0ZM0 0C30 20 40 40 20 46C10 48 2 30 0 0Z" fill="url(#iri)" opacity=".7" stroke="#fff" stroke-width="1.2"/></g>`;
  c += `<linearGradient id="iri" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9ad5"/><stop offset=".35" stop-color="#9ad7ff"/><stop offset=".7" stop-color="#b6ffcf"/><stop offset="1" stop-color="#e0b0ff"/></linearGradient>`;
  c += ala(300, 90, 1.2, -12) + ala(820, 140, 0.8, 18) + ala(560, 60, 0.6, 6);
  c += `<path d="M0 270C300 240 900 250 1200 262V300H0Z" fill="#1e2d33"/>`;
  for (const [x, h, s] of [[120, 70, 1.2], [200, 40, 0.8], [700, 60, 1], [1080, 80, 1.3], [1140, 40, 0.7]]) c += `<path d="M${x - 8 * s} 300V${300 - h}H${x + 8 * s}V300Z" fill="#efe6d6"/><path d="M${x - 40 * s} ${300 - h}Q${x} ${300 - h - 60 * s} ${x + 40 * s} ${300 - h}Z" fill="#e0559a" filter="url(#b)"/>${circulo(x - 14 * s, 300 - h - 14 * s, 4 * s, 'fill="#fff"')}${circulo(x + 12 * s, 300 - h - 20 * s, 5 * s, 'fill="#fff"')}`;
  for (let i = 0; i < 70; i++) c += `<path d="${estrella(r() * 1200, r() * 260, 4, 2 + r() * 5, 0.8)}" fill="${uno(r, ["#fff6c8", "#ffd6f0", "#c6f0e4"])}" filter="url(#b)"/>`;
  const cab = banda(c, resplandor("b", 3));
  const esq = esquina(`<path d="${estrella(14, 14, 4, 12, 3)}" fill="#c58ee0"/><path d="${estrella(34, 8, 4, 6, 1.5)}" fill="#8fd8c4"/><path d="${estrella(8, 34, 4, 6, 1.5)}" fill="#f29ac9"/>`);
  return { fondo: [fondo, W, W], cab, esq };
}

// =====================================================================
// CIENCIA FICCIÓN
// =====================================================================

// 19. Terminal de nave: fósforo verde, recuadros, radar y texto de consola.
function terminal() {
  const W = 4;
  const fondo = svg(W, W, `<rect width="4" height="4" fill="#040904"/><rect y="2" width="4" height="1" fill="#0b1a0b"/>`);
  const v = "#39ff6a", r = azar(19);
  let c = `<rect width="1200" height="300" fill="#030803"/><g filter="url(#b)" fill="none" stroke="${v}">`;
  c += `<rect x="280" y="20" width="500" height="260" stroke-width="2"/><rect x="800" y="20" width="380" height="260" stroke-width="2"/><path d="M280 64H780" stroke-width="1.5"/>`;
  for (let k = 1; k <= 4; k++) c += circulo(990, 150, k * 28, `stroke-width="1" opacity=".7"`);
  c += `<path d="M878 150H1102M990 38V262" stroke-width="1" opacity=".6"/><path d="M990 150L1080 90" stroke-width="3"/></g>`;
  c += `<path d="M990 150L1080 90A112 112 0 0 0 1060 64Z" fill="${v}" opacity=".25"/>`;
  for (let i = 0; i < 7; i++) c += circulo(900 + r() * 180, 60 + r() * 180, 3, `fill="${v}" filter="url(#b)"`);
  const lin = ["NAVE // REGISTRO DE TRIPULACIÓN", "> ESTADO .......... NOMINAL", "> SOPORTE VITAL ... 98%", "> MOTOR SALTO ..... EN CARGA", "> CANAL ABIERTO_"];
  c += lin.map((t, i) => `<text x="${i ? 330 : 300}" y="${i ? 100 + i * 36 : 50}" font-family="'VT323','Courier New',monospace" font-size="${i ? 30 : 28}" fill="${v}" filter="url(#b)">${t}</text>`).join("");
  for (let x = 560; x < 760; x += 14) { const h = 10 + r() * 80; c += `<rect x="${x}" y="${260 - h}" width="9" height="${n1(h)}" fill="${v}" opacity=".7"/>`; }
  for (let y = 0; y < 300; y += 3) c += `<rect y="${y}" width="1200" height="1" fill="#000" opacity=".35"/>`;
  const cab = banda(c, resplandor("b", 2));
  const esq = esquina(`<path d="M4 20V4H20M4 4L16 16" fill="none" stroke="${v}" stroke-width="2"/>`);
  return { fondo: [fondo, W, W], cab, esq };
}

// 20. Holograma: rejilla de puntos, globo de alambre, hexágonos y anillos.
function holograma() {
  const W = 24, cy = "#4ee6ff";
  const fondo = svg(W, W, `<rect width="24" height="24" fill="#03101a"/>${circulo(12, 12, 1, `fill="${cy}" opacity=".22"`)}`);
  let c = `<rect width="1200" height="300" fill="#020c14"/><radialGradient id="l" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${cy}" stop-opacity=".22"/><stop offset="1" stop-color="${cy}" stop-opacity="0"/></radialGradient><rect x="350" y="-100" width="500" height="500" fill="url(#l)"/>`;
  const hx = (x, y, s) => `<path d="M${n1(x + s)} ${y}L${n1(x + s / 2)} ${n1(y + s * 0.866)}L${n1(x - s / 2)} ${n1(y + s * 0.866)}L${n1(x - s)} ${y}L${n1(x - s / 2)} ${n1(y - s * 0.866)}L${n1(x + s / 2)} ${n1(y - s * 0.866)}Z"`;
  for (let i = 0; i < 26; i++) for (let j = 0; j < 8; j++) { const x = i * 48 + (j % 2) * 24, y = j * 42; const d = Math.abs(x - 600) / 600; c += `${hx(x, y, 22)} fill="none" stroke="${cy}" stroke-width="1" opacity="${n1(Math.max(0.04, 0.35 - d * 0.4))}"/>`; }
  c += `<g fill="none" stroke="${cy}" filter="url(#b)">${circulo(600, 150, 110, 'stroke-width="2"')}`;
  for (let k = 1; k < 6; k++) c += `<ellipse cx="600" cy="150" rx="${n1(110 * Math.sin((k * Math.PI) / 6))}" ry="110" stroke-width="1" opacity=".8"/><ellipse cx="600" cy="${n1(150 - 110 * Math.cos((k * Math.PI) / 6))}" rx="${n1(110 * Math.sin((k * Math.PI) / 6))}" ry="${n1(18 * Math.sin((k * Math.PI) / 6))}" stroke-width="1" opacity=".8"/>`;
  c += `<ellipse cx="600" cy="150" rx="180" ry="40" stroke-width="2" stroke-dasharray="10 6" transform="rotate(-14 600 150)"/></g>`;
  for (let i = 0; i < 6; i++) c += `<path d="M${120 + i * 20} ${60 + i * 30}h120" stroke="${cy}" stroke-width="3" opacity="${n1(0.3 + (i % 3) * 0.2)}"/><path d="M${900 + i * 10} ${70 + i * 28}h${80 + i * 14}" stroke="${cy}" stroke-width="2" opacity=".5"/>`;
  const cab = banda(c, resplandor("b", 3));
  const esq = esquina(`<path d="M4 22V4H22" fill="none" stroke="${cy}" stroke-width="2.5"/><path d="M10 22V10H22" fill="none" stroke="${cy}" stroke-width="1" opacity=".6"/>`);
  return { fondo: [fondo, W, W], cab, esq };
}

// 21. Neón cyberpunk: lluvia, ciudad con letreros y un sol de líneas.
function neon() {
  const r = azar(211), W = 160;
  let o = `<rect width="100%" height="100%" fill="#0c0614"/>`;
  for (let i = 0; i < 40; i++) { const x = r() * W, y = r() * W, L = 10 + r() * 18; o += envolver(W, W, x, y, 30, (X, Y) => `<path d="M${n1(X)} ${n1(Y)}l-3 ${n1(L)}" stroke="${uno(r, ["#21e6ff", "#ff2fb4", "#8a7dff"])}" stroke-width="1" opacity=".22"/>`); }
  const fondo = svg(W, W, o);
  let c = `<linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0418"/><stop offset="1" stop-color="#2a0a3a"/></linearGradient><rect width="1200" height="300" fill="url(#n)"/>`;
  c += `<linearGradient id="sol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd23f"/><stop offset="1" stop-color="#ff2fb4"/></linearGradient>${circulo(600, 170, 110, 'fill="url(#sol)"')}`;
  for (let k = 0; k < 7; k++) c += `<rect x="480" y="${180 + k * 14}" width="240" height="${3 + k}" fill="#1a0828"/>`;
  for (let i = 0; i < 34; i++) { const w = 26 + r() * 40, h = 60 + r() * 170, x = i * 36 - 10 + r() * 10; c += `<rect x="${n1(x)}" y="${n1(300 - h)}" width="${n1(w)}" height="${n1(h)}" fill="#0b0512" stroke="#1f1030"/>`; for (let k = 0; k < 10; k++) if (r() < 0.5) c += `<rect x="${n1(x + 4 + r() * (w - 10))}" y="${n1(300 - h + 8 + r() * (h - 16))}" width="3" height="3" fill="${uno(r, ["#21e6ff", "#ff2fb4", "#ffd23f"])}" opacity=".8"/>`; }
  for (const [x, y, w, col] of [[150, 120, 80, "#ff2fb4"], [880, 90, 110, "#21e6ff"], [1040, 150, 70, "#ff2fb4"], [340, 160, 60, "#21e6ff"]]) c += `<rect x="${x}" y="${y}" width="${w}" height="26" rx="4" fill="none" stroke="${col}" stroke-width="3" filter="url(#b)"/><path d="M${x + 10} ${y + 13}h${w - 20}" stroke="${col}" stroke-width="2" stroke-dasharray="8 5" filter="url(#b)"/>`;
  for (let i = 0; i < 120; i++) c += `<path d="M${n1(r() * 1200)} ${n1(r() * 300)}l-4 ${n1(14 + r() * 16)}" stroke="#9fefff" stroke-width="1" opacity=".35"/>`;
  const cab = banda(c, resplandor("b", 3));
  const esq = esquina(`<path d="M4 26V4H26" fill="none" stroke="#ff2fb4" stroke-width="3"/><path d="M10 26V10H26" fill="none" stroke="#21e6ff" stroke-width="1.5"/>`);
  return { fondo: [fondo, W, W], cab, esq };
}

// 22. Steampunk: cuero, engranajes de latón, manómetro y tuberías con remaches.
function steampunk() {
  const r = azar(222), W = 220;
  let o = `<rect width="100%" height="100%" fill="#2b1d14"/><rect width="100%" height="100%" filter="url(#g)"/>`;
  for (let i = 0; i < 5; i++) { const x = r() * W, y = r() * W, rr = 16 + r() * 22, n = 10 + Math.floor(r() * 8); o += envolver(W, W, x, y, rr * 1.3, (X, Y) => `<path d="${engranaje(X, Y, rr, n)}" fill="none" stroke="#a8803a" stroke-width="2" opacity=".22"/>${circulo(X, Y, rr * 0.35, 'fill="none" stroke="#a8803a" stroke-width="2" opacity=".22"')}`); }
  const fondo = svg(W, W, o, grano("g", 0.5, 3, [0.35, 0.22, 0.12], 0.35));
  let c = `<rect width="1200" height="300" fill="#22160f"/><rect width="1200" height="300" filter="url(#g)"/>`;
  c += `<linearGradient id="lat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e7c27a"/><stop offset=".5" stop-color="#a8803a"/><stop offset="1" stop-color="#5a3f18"/></linearGradient>`;
  for (const [y, h] of [[40, 26], [230, 34]]) { c += `<rect x="0" y="${y}" width="1200" height="${h}" fill="url(#lat)"/>`; for (let x = 20; x < 1200; x += 80) c += `<rect x="${x}" y="${y - 4}" width="14" height="${h + 8}" fill="#7a5a26"/>${circulo(x + 7, y + 2, 2.5, 'fill="#3a2810"')}${circulo(x + 7, y + h - 2, 2.5, 'fill="#3a2810"')}`; }
  for (const [x, y, rr, n] of [[240, 150, 90, 18], [380, 210, 54, 12], [860, 140, 70, 15], [960, 230, 44, 10], [120, 250, 40, 9]]) c += `<path d="${engranaje(x, y, rr, n)}" fill="url(#lat)" stroke="#3a2810" stroke-width="3"/>${circulo(x, y, rr * 0.55, 'fill="#22160f" stroke="#3a2810" stroke-width="3"')}${circulo(x, y, rr * 0.18, 'fill="url(#lat)" stroke="#3a2810" stroke-width="2"')}`;
  c += circulo(600, 150, 96, 'fill="url(#lat)" stroke="#3a2810" stroke-width="4"') + circulo(600, 150, 78, 'fill="#f1e6c8" stroke="#3a2810" stroke-width="3"');
  for (let k = 0; k <= 20; k++) { const a = Math.PI * 0.75 + (k / 20) * Math.PI * 1.5; c += `<path d="M${n1(600 + Math.cos(a) * 66)} ${n1(150 + Math.sin(a) * 66)}L${n1(600 + Math.cos(a) * (k % 5 ? 72 : 76))} ${n1(150 + Math.sin(a) * (k % 5 ? 72 : 76))}" stroke="${k > 16 ? "#a8342a" : "#2b1d14"}" stroke-width="${k % 5 ? 1.5 : 3}"/>`; }
  c += `<path d="M600 150L650 104" stroke="#8b3a1a" stroke-width="4" stroke-linecap="round"/>${circulo(600, 150, 7, 'fill="#3a2810"')}<text x="600" y="200" text-anchor="middle" font-family="Georgia,serif" font-size="13" fill="#2b1d14">PRESIÓN</text>`;
  const cab = banda(c, grano("g", 0.5, 3, [0.35, 0.22, 0.12], 0.35));
  const esq = esquina(`<path d="${engranaje(16, 16, 11, 9, 0.3)}" fill="#a8803a" stroke="#3a2810" stroke-width="1.5"/>${circulo(16, 16, 4, 'fill="#3a2810"')}${circulo(40, 8, 3, 'fill="#a8803a"')}${circulo(8, 40, 3, 'fill="#a8803a"')}`);
  return { fondo: [fondo, W, W], cab, esq };
}

// 23. Retrofuturo de los 50: estrellas atómicas, bumeranes, cohete y planeta con anillo.
function retro() {
  const r = azar(233), W = 200;
  let o = `<rect width="100%" height="100%" fill="#f4e9cf"/>`;
  for (let i = 0; i < 7; i++) { const x = r() * W, y = r() * W, s = 8 + r() * 10, col = uno(r, ["#2a9d8f", "#e4572e", "#e9b44c"]); o += envolver(W, W, x, y, s + 2, (X, Y) => { let a = ""; for (let k = 0; k < 8; k++) { const g = (k * TAU) / 8; a += `M${n1(X)} ${n1(Y)}l${n1(Math.cos(g) * s)} ${n1(Math.sin(g) * s)}`; } return `<path d="${a}" stroke="${col}" stroke-width="1.6" opacity=".45"/>${circulo(X, Y, 2, `fill="${col}" opacity=".6"`)}`; }); }
  for (let i = 0; i < 6; i++) { const x = r() * W, y = r() * W, a = r() * 360, col = uno(r, ["#2a9d8f", "#e4572e", "#e9b44c", "#264653"]); o += envolver(W, W, x, y, 20, (X, Y) => `<path d="M0 0Q14 -16 26 -4Q16 -6 12 4Q6 14 0 0Z" transform="translate(${n1(X)} ${n1(Y)}) rotate(${n1(a)})" fill="${col}" opacity=".35"/>`); }
  const fondo = svg(W, W, o);
  let c = `<linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14424a"/><stop offset="1" stop-color="#2a9d8f"/></linearGradient><rect width="1200" height="300" fill="url(#n)"/>`;
  for (let i = 0; i < 40; i++) c += `<path d="${estrella(r() * 1200, r() * 300, 4, 3 + r() * 6, 1)}" fill="#f4e9cf" opacity=".85"/>`;
  c += `<ellipse cx="960" cy="150" rx="170" ry="36" fill="none" stroke="#e9b44c" stroke-width="10" transform="rotate(-12 960 150)"/>${circulo(960, 150, 84, 'fill="#e4572e"')}<path d="M890 110Q960 90 1030 120M880 160Q960 140 1040 170" stroke="#c8462a" stroke-width="10" fill="none"/><path d="M800 178A170 36 0 0 0 1120 116" fill="none" stroke="#e9b44c" stroke-width="10" transform="rotate(-12 960 150)"/>`;
  c += `<g transform="translate(360 150) rotate(-28)"><path d="M-120 0C-60 -40 60 -40 120 0C60 40 -60 40 -120 0Z" fill="#f4e9cf" stroke="#264653" stroke-width="4"/><path d="M80 -24C110 -12 128 0 120 0C128 0 110 12 80 24Z" fill="#e4572e"/><path d="M-80 -24L-130 -60L-100 -10ZM-80 24L-130 60L-100 10Z" fill="#e4572e" stroke="#264653" stroke-width="3"/>${circulo(20, 0, 14, 'fill="#2a9d8f" stroke="#264653" stroke-width="4"')}<path d="M-122 -8Q-180 0 -122 8" fill="#e9b44c"/><path d="M-126 -14Q-230 0 -126 14" fill="#e4572e" opacity=".7"/></g>`;
  c += `<path d="M0 260C300 220 900 300 1200 250" fill="none" stroke="#f4e9cf" stroke-width="2" stroke-dasharray="10 10" opacity=".7"/>`;
  const cab = banda(c);
  const esq = esquina(`<path d="${estrella(16, 16, 8, 13, 3)}" fill="#e4572e"/>${circulo(16, 16, 3, 'fill="#264653"')}<path d="M30 40Q38 30 46 36" fill="none" stroke="#2a9d8f" stroke-width="4" stroke-linecap="round"/>`);
  return { fondo: [fondo, W, W], cab, esq };
}

// 24. Bitácora orbital: rejilla técnica, órbitas, estación y parche de misión.
function orbital() {
  const W = 40;
  const fondo = svg(W, W, `<rect width="40" height="40" fill="#f3f4f1"/><path d="M0 .5H40M.5 0V40" stroke="#c9ccc5" stroke-width="1"/><path d="M20 0V40M0 20H40" stroke="#e2e4de" stroke-width="1"/>`);
  let c = `<rect width="1200" height="300" fill="#f6f6f3"/>`;
  for (let x = 0; x <= 1200; x += 40) c += `<path d="M${x} 0V300" stroke="#e3e5df"/>`;
  for (let y = 0; y <= 300; y += 40) c += `<path d="M0 ${y}H1200" stroke="#e3e5df"/>`;
  c += circulo(420, 330, 210, 'fill="#1b1b1b"') + `<path d="M210 330A210 210 0 0 1 630 330Z" fill="#2c2c2c"/><path d="M260 210Q420 160 580 210" stroke="#3a3a3a" stroke-width="2" fill="none"/>`;
  c += `<ellipse cx="420" cy="300" rx="520" ry="200" fill="none" stroke="#111" stroke-width="1.5"/><ellipse cx="420" cy="300" rx="620" ry="250" fill="none" stroke="#111" stroke-width="1" stroke-dasharray="6 6"/>`;
  c += `<g transform="translate(860 70) rotate(18)"><rect x="-18" y="-8" width="36" height="16" fill="#fff" stroke="#111" stroke-width="2"/><rect x="-70" y="-14" width="46" height="28" fill="#d8dbe2" stroke="#111" stroke-width="2"/><rect x="24" y="-14" width="46" height="28" fill="#d8dbe2" stroke="#111" stroke-width="2"/><path d="M-70 0H70M-47 -14V14M47 -14V14" stroke="#111" stroke-width="1"/></g>`;
  c += circulo(1080, 160, 86, 'fill="#fff" stroke="#111" stroke-width="4"') + circulo(1080, 160, 64, 'fill="#f26a21"') + `<path d="M1030 190Q1080 120 1130 140" fill="none" stroke="#fff" stroke-width="4"/>${circulo(1110, 130, 8, 'fill="#fff"')}`;
  c += `<path id="pa" d="M1004 160A76 76 0 0 1 1156 160" fill="none"/><text font-family="'Space Grotesk',Helvetica,sans-serif" font-size="13" font-weight="700" letter-spacing="3" fill="#111"><textPath href="#pa" startOffset="50%" text-anchor="middle">BITÁCORA ORBITAL</textPath></text>`;
  c += `<rect x="0" y="286" width="1200" height="14" fill="#f26a21"/><text x="24" y="40" font-family="'Space Mono',monospace" font-size="16" fill="#111">T+ 00:42:17   ALT 408 KM   INC 51,6°</text>`;
  const cab = banda(c);
  const esq = esquina(`<path d="M4 18V4H18" fill="none" stroke="#111" stroke-width="2"/>${circulo(24, 24, 4, 'fill="#f26a21"')}`);
  return { fondo: [fondo, W, W], cab, esq };
}

// 25. Casco alienígena: tubos estriados, costillas metálicas y cápsulas que brillan.
function alien() {
  const r = azar(255), W = 160;
  let o = `<rect width="100%" height="100%" fill="#0b0f0b"/>`;
  for (let x = 0; x < W; x += 20) { o += `<path d="M${x + 10} 0C${x} 40 ${x + 20} 80 ${x + 10} 160" fill="none" stroke="#1a241a" stroke-width="12"/><path d="M${x + 7} 0C${x - 3} 40 ${x + 17} 80 ${x + 7} 160" fill="none" stroke="#2c3b2a" stroke-width="2"/>`; for (let y = 8; y < W; y += 16) o += `<path d="M${x + 3} ${y}q7 4 14 0" fill="none" stroke="#0b0f0b" stroke-width="2"/>`; }
  const fondo = svg(W, W, o);
  let c = `<rect width="1200" height="300" fill="#070a07"/><linearGradient id="met" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1a221a"/><stop offset=".5" stop-color="#5b6e56"/><stop offset="1" stop-color="#1a221a"/></linearGradient>`;
  for (let k = 0; k < 9; k++) { const rr = 300 - k * 28; c += `<path d="M${600 - rr * 1.6} 320Q600 ${n1(320 - rr * 1.25)} ${600 + rr * 1.6} 320" fill="none" stroke="url(#met)" stroke-width="${16 - k}" opacity="${n1(0.9 - k * 0.06)}"/>`; }
  for (let i = 0; i < 20; i++) { const x = r() * 1200; c += `<path d="M${n1(x)} 0C${n1(x - 20)} 80 ${n1(x + 30)} 160 ${n1(x)} 300" fill="none" stroke="#1d2a1c" stroke-width="${n1(6 + r() * 10)}"/>`; }
  for (const [x, y, s] of [[200, 120, 1], [980, 110, 1.2], [600, 70, 0.8], [420, 200, 0.7], [800, 210, 0.9]]) c += `<ellipse cx="${x}" cy="${y}" rx="${n1(34 * s)}" ry="${n1(50 * s)}" fill="#0f1a0d" stroke="#3e5a3a" stroke-width="3"/><ellipse cx="${x}" cy="${y}" rx="${n1(18 * s)}" ry="${n1(30 * s)}" fill="#9cff3a" opacity=".75" filter="url(#b)"/>`;
  const cab = banda(c, resplandor("b", 6));
  const esq = esquina(`<path d="M4 44C4 20 20 4 44 4" fill="none" stroke="#5b6e56" stroke-width="5"/><path d="M12 44C12 26 26 12 44 12" fill="none" stroke="#2c3b2a" stroke-width="3"/><ellipse cx="14" cy="14" rx="4" ry="6" fill="#9cff3a" opacity=".8"/>`);
  return { fondo: [fondo, W, W], cab, esq };
}

export const ARTE = { noche, ola, klimt, mucha, bosco, monet, davinci, kells, vitral, durero, nigromante, elfico, forja, dragon, infernal, cartografo, norte, hadas, terminal, holograma, neon, steampunk, retro, orbital, alien };
