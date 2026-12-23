// Prueba de la hoja de terror (dado de 100): grados de éxito según la tabla de BRP, vida, cordura, armas y mejora.
//   python3 -m http.server 8765 &   (desde la raíz del repo)
//   SDK=/ruta/sdk.js [FOTOS=dir] node tools/probar-terror.js      (SDK: ver tools/probar-guia.js)
const { chromium } = require("playwright"); const fs = require("fs"); const assert = require("assert/strict");
const SDK = fs.readFileSync(process.env.SDK, "utf8"), FOTOS = process.env.FOTOS;
const X = (a, r = "") => `#terror [data-a="x-${a}"]${r}`;
async function abrir(b, ancho = 390) {
  const c = await b.newContext({ viewport: { width: ancho, height: 860 }, deviceScaleFactor: 2, serviceWorkers: "block" }), p = await c.newPage(); p.errores = [];
  p.on("pageerror", (e) => p.errores.push(e.message));
  await p.route(/cdn\.jsdelivr\.net\/npm\/@owlbear-rodeo/, (r) => r.fulfill({ contentType: "application/javascript", body: SDK }));
  await p.route(/supabase/, (r) => r.abort()); if (!FOTOS) await p.route(/fonts\.(googleapis|gstatic)/, (r) => r.abort());
  await p.addInitScript(() => { try { localStorage.setItem("mr-pruebas", "1"); } catch {} });
  await p.goto("http://localhost:8765/hojas.html?demo&sin-guia&lang=es&rol=gm#terror"); await p.waitForSelector("#terror .ft"); await p.waitForTimeout(1200); return p;
}
// Dados fijos: el próximo dado de n caras saca lo que diga la cola (y se queda en el último).
const saca = (p, ...v) => p.evaluate((v) => { const o = (window.__dadoOrig ||= window.__dado); window.__dado = (n) => { const x = Math.min(n, v.length > 1 ? v.shift() : v[0]); Math.random = () => (x - 0.5) / n; return o(n); }; }, v);
const st = (p) => p.evaluate(() => { const S = JSON.parse(localStorage.getItem("hoja-terror")); return S.pj[S.cur]; });
const res = (p) => p.textContent("#terror .ft-res");
async function reglas(b) {
  const p = await abrir(b);
  const r = await p.evaluate(async () => {
    const q = new URL(document.querySelector('script[src*="puente"]').src).search, m = await import("./terror.js" + q), mal = [];
    // base, crítico hasta, especial hasta, pifia desde (tabla «Skill Results» de BRP)
    for (const [v, c, e, f] of [[5, 1, 1, 96], [20, 1, 4, 96], [25, 2, 5, 97], [40, 2, 8, 97], [50, 3, 10, 98], [60, 3, 12, 98], [65, 4, 13, 99], [80, 4, 16, 99], [85, 5, 17, 100], [100, 5, 20, 100], [120, 6, 24, 100]])
      for (let d = 1; d <= 100; d++) { const esp = d >= f ? 0 : d > Math.min(95, v) ? 1 : d <= c ? 4 : d <= e ? 3 : 2; if (m.gradoDe(d, v) !== esp) mal.push([v, d, m.gradoDe(d, v), esp]); }
    const pre = m.TERROR.inicial().pj.map((x) => [x.nombre, m.presupuesto(x), Math.max(...Object.values(x.hab))]);
    return { mal, pre, cinco: [m.gradoDe(4, 2, true), m.gradoDe(4, 1, false)] };
  });
  assert.deepEqual(r.mal, []); assert.deepEqual(r.cinco, [2, 1]); for (const [n, q, max] of r.pre) assert.ok(q.usados <= q.total && max <= 75, `${n}: ${q.usados} de ${q.total}`);
  await p.context().close(); return r.pre.map((x) => x[1].usados + "/" + x[1].total).join(" ");
}
async function jugar(b) {
  const p = await abrir(b); if (FOTOS) await p.screenshot({ path: `${FOTOS}/t-jugar.png`, fullPage: true });
  // Inés: vida 12 (12+11)/2, cordura 65, umbral 33
  await saca(p, 30); await p.click(X("tirar", '[data-k="medicina"]') + " >> nth=0"); assert.match(await res(p), /30.*Medicina.*60 o menos.*Éxito\./s); assert.deepEqual((await st(p)).marcas, ["medicina"]);
  await p.click(X("set", '[data-v="dificil"]')); assert.match(await p.textContent(X("tirar", '[data-k="medicina"]')), /30\s*6\s*2/, "la fila ya muestra la mitad, el especial y el crítico"); await saca(p, 31); await p.click(X("tirar", '[data-k="medicina"]') + " >> nth=0"); assert.match(await res(p), /Fallo/);
  await p.click(X("set", '[data-v="normal"]')); await saca(p, 100); await p.click(X("carac", '[data-k="pod"]')); assert.match(await res(p), /00.*Suerte.*Pifia/s);
  await p.click(X("ver", '[data-k="peligro"]'));
  await saca(p, 90); await p.click(X("esquivar")); assert.equal((await st(p)).esq, 1); assert.ok(await p.locator(X("esquivar")).isDisabled(), "24 menos 30"); await p.click(X("ronda")); assert.equal((await st(p)).esq, 0);
  // cuchillo 25: 5 = especial → perfora: 2D3+2; daño cuerpo a cuerpo 9+11=20 sin cambio
  await saca(p, 5); await p.click(X("atacar", '[data-i="1"]')); assert.match(await res(p), /Éxito especial.*Perfora/s); if (FOTOS) await p.screenshot({ path: `${FOTOS}/t-ataque.png` });
  await saca(p, 3); await p.click(X("danar")); assert.match(await res(p), /Hace 8 de daño/);
  await saca(p, 1); await p.click(X("atacar", '[data-i="1"]')); await p.click(X("danar")); assert.match(await res(p), /Hace 4 de daño/, "crítico: máximo del arma");
  // cordura: 80 falla → 1D8; pérdida grande dos veces → locura temporal
  await p.click(X("ver", '[data-k="jugar"]')); await p.selectOption('[data-sxf="$susto"]', "8"); await saca(p, 80); await p.click(X("cordura")); assert.match(await res(p), /Fallo.*1D100/s);
  await saca(p, 33); await p.click(X("perder")); assert.match(await res(p), /Pierdes 33.*Te quedan 32.*locura temporal/s); assert.equal((await st(p)).cor, 32);
  // vida
  await p.click(X("ver", '[data-k="peligro"]'));
  const herir = async (n) => { await p.selectOption('[data-sxf="$n"]', String(n)); await p.click(X("herir")); return p.textContent(".te-est"); };
  assert.match(await herir(3), /Recibes 3 de daño\./); assert.match(await herir(3), /Ya perdiste la mitad/); assert.match(await herir(4), /Inconsciente/); assert.match(await herir(2), /Sin vida/);
  await p.selectOption('[data-sxf="$n"]', "12"); await p.click(X("curar")); assert.match(await herir(6), /Herida grave: 6 de daño.*en pie 6 rondas/s);
  if (FOTOS) await p.screenshot({ path: `${FOTOS}/t-vida.png` });
  // mejora: 58 + 8 (INT 15) > 60 → +1D6
  await p.click(X("ver", '[data-k="pistas"]')); await p.click(X("pistasi")); await p.fill('[data-sxf="pistas.0.t"]', "<b>Reloj</b>"); await p.click(X("pistaok")); assert.deepEqual((await st(p)).pistas, [{ t: "<b>Reloj</b>", ok: 1 }]);
  await p.click(X("ver", '[data-k="personaje"]'));
  await saca(p, 58, 4); await p.click(X("mejorar", '[data-k="medicina"]')); assert.match(await p.textContent("#terror .ft-consejo"), /sube 4 y queda en 64/); assert.equal((await st(p)).hab.medicina, 64);
  // Tomás: revólver con 6 balas
  await p.selectOption('[data-sxf="$cur"]', "1"); await p.click(X("ver", '[data-k="peligro"]')); await saca(p, 90); for (let i = 0; i < 6; i++) await p.click(X("atacar", '[data-i="1"]'));
  assert.ok(await p.locator(X("atacar", '[data-i="1"]')).isDisabled(), "sin balas"); await p.click(X("recargar")); assert.equal((await st(p)).armas[1].mun, 6);
  await p.waitForTimeout(3000); // sin Dice+ la tirada se anota al vencer la espera
  await p.click(X("ver", '[data-k="jugar"]')); await saca(p, 30); await p.click(X("tirar", `[data-k="labia"]`) + " >> nth=0"); await p.waitForTimeout(3000);
  const reg = await p.evaluate(async () => (await import("./registro.js" + new URL(document.querySelector('script[src*="puente"]').src).search)).registroHtml());
  assert.match(reg, /Labia.*30 contra 60: Éxito/s); assert.deepEqual(p.errores, []); await p.context().close();
}
async function crear(b) {
  const p = await abrir(b, 600); await p.click(X("ver", '[data-k="personaje"]')); if (FOTOS) await p.screenshot({ path: `${FOTOS}/t-personaje.png`, fullPage: true });
  await p.click(X("borrar")); await p.click(X("borrarsi")); await p.click(X("nuevo")); await saca(p, 4); await p.click(X("azar")); const c = await st(p);
  assert.deepEqual(c.car, { fue: 12, con: 12, tam: 14, int: 14, pod: 12, des: 12, car: 12, edu: 14 }); assert.equal(c.cor, 60);
  await p.selectOption('[data-sxf="hab.pelea"]', "65"); assert.match(await p.textContent("#terror"), /Puntos usados: 40 de 390/);
  await p.selectOption('[data-sxf="car.pod"]', "10"); assert.equal((await st(p)).cor, 50);
  await p.click(X("exsi")); await p.fill('[data-sxf="extra.0.n"]', "<i>Latín</i>"); await p.selectOption('[data-sxf="extra.0.v"]', "45"); await p.selectOption('[data-sxf="$arma"]', "5"); assert.equal((await st(p)).armas.length, 2);
  await p.click(X("ver", '[data-k="jugar"]')); await saca(p, 20); await p.click(X("tirar", '[data-k="e0"]')); assert.match(await res(p), /<i>Latín<\/i>.*Éxito/s);
  await p.evaluate(() => (location.hash = "imprimir-terror")); await p.waitForTimeout(500); assert.match(await p.textContent("#print"), /Rifle de caza/); if (FOTOS) await p.locator("#print").screenshot({ path: `${FOTOS}/t-imprimir.png` });
  assert.deepEqual(p.errores, []); await p.context().close();
}
async function sangre(b) {
  const p = await abrir(b, 390), gotas = () => p.locator("#terror .te-sangre path").count(), n = [await gotas()];
  await p.click(X("ver", '[data-k="peligro"]')); await p.selectOption('[data-sxf="$n"]', "4");
  for (const a of ["herir", "herir", "curar", "curar"]) { await p.click(X(a)); n.push(await gotas()); }
  assert.ok(n[0] === 0 && n[1] > 0 && n[2] > n[1] && n[3] === n[1] && n[4] === 0, `gotas: ${n}`);
  await p.click(X("herir")); await p.click(X("ver", '[data-k="personaje"]')); await p.click(X("set", '[data-k="sangre"][data-v="no"]')); assert.equal(await gotas(), 0);
  assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector(".te section")).backgroundImage), "none");
  assert.deepEqual(p.errores, []); await p.context().close();
}
async function medidas(b) { for (const ancho of [320, 390, 600, 1100]) { const p = await abrir(b, ancho);
  for (const k of ["jugar", "peligro", "pistas", "personaje", "ayuda"]) { await p.click(X("ver", `[data-k="${k}"]`)); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${k} se sale a ${ancho}px`); } await p.context().close(); } }
(async () => { const b = await chromium.launch(), L = { reglas, jugar, crear, sangre, medidas }, n = Object.keys(L);
  const r = await Promise.allSettled(n.map((k) => L[k](b)));
  r.forEach((x, i) => console.log(n[i], x.status === "fulfilled" ? "bien " + (x.value || "") : x.reason.message)); await b.close(); process.exitCode = r.some((x) => x.status !== "fulfilled") ? 1 : 0; })();
