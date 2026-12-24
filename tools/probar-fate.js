// Prueba de la hoja de Fate: oculta para el público; con el modo de pruebas, tirada, invocaciones, golpes y guardado.
//   python3 -m http.server 8765 &   (desde la raíz del repo)
//   SDK=/ruta/sdk.js [FOTOS=dir] node tools/probar-fate.js      (SDK: ver tools/probar-guia.js)
const { chromium } = require("playwright"); const fs = require("fs"); const assert = require("assert/strict");
const SDK = fs.readFileSync(process.env.SDK, "utf8"), FOTOS = process.env.FOTOS;
async function abrir(b, { ancho = 390, hash = "fate", ini, lang = "es" } = {}) {
  const c = await b.newContext({ viewport: { width: ancho, height: 860 }, deviceScaleFactor: 2, serviceWorkers: "block" }), p = await c.newPage(); p.errores = [];
  p.on("pageerror", (e) => p.errores.push(e.message));
  await p.route(/cdn\.jsdelivr\.net\/npm\/@owlbear-rodeo/, (r) => r.fulfill({ contentType: "application/javascript", body: SDK }));
  await p.route(/supabase/, (r) => r.abort());
  if (!FOTOS) await p.route(/fonts\.(googleapis|gstatic)/, (r) => r.abort());
  if (ini) await p.addInitScript(ini);
  await p.goto(`http://localhost:8765/hojas.html?demo&sin-guia&lang=${lang}&rol=gm#${hash}`); await p.waitForSelector("#mr-menu [data-go]", { state: "attached" }); await p.waitForTimeout(1200); return p;
}
const piloto = () => { try { localStorage.setItem("mr-pruebas", "1"); } catch {} };
// Dado fijo: Math.random devuelve siempre la misma cara del d6.
const fijo = (p, cara) => p.evaluate((c) => { Math.random = () => (c - 0.5) / 6; }, cara);
const est = (p) => p.evaluate(() => { const S = JSON.parse(localStorage.getItem("hoja-fate")); return { ...S.pj[S.cur], total: S.pj.length }; });
const X = (a, r = "") => `#fate [data-a="x-${a}"]${r}`;

async function oculta(b) {
  const p = await abrir(b, { hash: "d20" });
  assert.equal(await p.locator('[data-go="fate"], #fate').count(), 0); assert.ok(!(await p.content()).includes("Evil Hat"));
  assert.equal(await p.evaluate(() => localStorage.getItem("hoja-fate")), null); assert.deepEqual(p.errores, []); await p.context().close();
}
async function jugar(b) {
  const p = await abrir(b, { ini: piloto }); await p.evaluate(() => scrollTo(0, 600));
  if (FOTOS) await p.screenshot({ path: `${FOTOS}/jugar.png`, fullPage: true });
  await fijo(p, 6); await p.click(X("tirar", '[data-k="investigar"]')); await p.waitForSelector(".ft-tot"); await p.waitForTimeout(300); assert.ok(await p.evaluate(() => { const r = document.querySelector(".ft-res").getBoundingClientRect(); return r.top > 60 && r.bottom < innerHeight; }), "el resultado queda a la vista");
  assert.match(await p.textContent(".ft-res"), /\+8.*Legendario.*Éxito con estilo/s);
  await fijo(p, 3); await p.waitForTimeout(100); await p.click(X("tirar", '[data-k="investigar"]')); await p.waitForTimeout(300);
  assert.match(await p.textContent(".ft-res"), /\+4.*Excelente.*Éxito\./s);
  await p.selectOption('[data-sxf="$dif"]', "6"); assert.match(await p.textContent(".ft-res"), /Fallo/);
  await p.click(X("inv", '[data-k="a0"]')); await p.waitForTimeout(200);
  assert.match(await p.textContent(".ft-res"), /\+6.*Empate/s); assert.equal((await est(p)).pd, 2);
  assert.ok(await p.locator(X("inv", '[data-k="a0"]')).isDisabled(), "un aspecto, una vez por tirada");
  await fijo(p, 6); await p.click(X("rep", '[data-k="a1"]')); await p.waitForTimeout(300);
  assert.match(await p.textContent(".ft-res"), /\+10/); assert.equal((await est(p)).pd, 1);
  await p.click(X("pro", '[data-i="0"]')); assert.match(await p.textContent(".ft-res"), /\+12/); await p.click(X("pro", '[data-i="0"]')); assert.match(await p.textContent(".ft-res"), /\+10/);
  await p.click(X("sitsi")); await p.fill('[data-sxf="sit.0.n"]', "Todo a oscuras"); await p.click(X("sit", '[data-d="1"]'));
  await p.click(X("inv", '[data-k="s0"]')); await p.click(X("inv", '[data-k="s0"]')); // dos gratis en la misma tirada
  assert.deepEqual([(await est(p)).sit[0].g, (await est(p)).pd], [0, 1]);
  if (FOTOS) await p.screenshot({ path: `${FOTOS}/tirada.png` });
  // defenderse y fallar ofrece aguantar el golpe ahí mismo
  await p.click(X("set", '[data-v="defender"]')); await fijo(p, 3); await p.selectOption('[data-sxf="$dif"]', "4"); await p.click(X("tirar", '[data-k="atletismo"]')); await p.waitForTimeout(200);
  assert.match(await p.textContent(".ft-res"), /recibes un golpe de 1/); await p.click(X("aguantar", '[data-t="f"]')); await p.click(X("marcar")); assert.equal((await est(p)).est.f, 1); await p.click(X("escena"));
  if (FOTOS) await p.screenshot({ path: `${FOTOS}/conflicto.png`, fullPage: true });
  // golpes: Lía tiene Voluntad +1 (4 casillas mentales) y Físico +0 (3)
  const golpe = async (n, t) => { await p.selectOption('[data-sxf="$golpe"]', String(n)); await p.click(X("golpe", `[data-t="${t}"]`)); return p.textContent(".ft-consejo"); };
  assert.equal(await golpe(3, "f"), "Golpe de 3: marca 3 de estrés físico.");
  assert.equal(await golpe(5, "f"), "Golpe de 5: marca 3 de estrés físico y anota una consecuencia leve.");
  await p.click(X("est", '[data-t="f"][data-v="3"]'));
  assert.equal(await golpe(5, "f"), "Golpe de 5: anota una consecuencia leve y anota una consecuencia moderada.");
  assert.equal(await golpe(12, "f"), "Golpe de 12: anota una consecuencia leve, anota una consecuencia moderada y anota una consecuencia grave.");
  await p.fill('[data-sxf="con.leve"]', "Tobillo torcido"); assert.match(await golpe(12, "f"), /fuera de combate/);
  await p.click(X("escena")); assert.equal((await est(p)).est.f, 0); assert.equal((await est(p)).con.leve, "Tobillo torcido");
  await p.click(X("ver", '[data-k="jugar"]')); assert.match(await p.textContent(".ft-herida"), /Tobillo torcido/); await p.click(X("usada", '[data-i="2"]')); assert.equal((await est(p)).pro[2].u, 1);
  await p.click(X("sesion")); assert.equal((await est(p)).pro[2].u, 0); assert.equal((await est(p)).pd, 3);
  const reg = await p.evaluate(async () => { const r = await import("./registro.js" + new URL(document.querySelector('script[src*="puente"]').src).search); return r.registroHtml(); });
  assert.match(reg, /Investigar \(Superar\)/); assert.match(reg, /Lía Ventura/);
  // personaje
  await p.click(X("ver", '[data-k="personaje"]')); if (FOTOS) await p.screenshot({ path: `${FOTOS}/personaje.png`, fullPage: true });
  assert.match(await p.textContent("#fate"), /Habilidades completas/);
  assert.deepEqual(p.errores, []); await p.context().close();
}
(async () => { const b = await chromium.launch();
  const limites = async () => { // seis proezas no se pueden: 3 gratis + 2 pagadas dejan la recuperación en 1
    const p = await abrir(b, { ini: piloto, ancho: 600 }); await p.click(X("ver", '[data-k="personaje"]'));
    await p.click(X("prosi")); await p.click(X("prosi")); assert.equal(await p.locator(X("prosi")).count(), 0);
    await p.click(X("borrar")); await p.click(X("borrarsi")); assert.equal((await est(p)).total, 2);
    await p.click(X("nuevo")); await p.fill('[data-sxf="nombre"]', "<b>Prueba</b>"); await p.selectOption('[data-sxf="hab.pelea"]', "4");
    assert.match(await p.textContent("#fate"), /Te falta poner: 2 en \+3/);
    await p.reload(); await p.waitForTimeout(1500); await p.click(X("ver", '[data-k="jugar"]'));
    assert.equal((await p.textContent("h1.ft-nom")), "<b>Prueba</b>", "se guarda y no se cuela HTML");
    await p.click("#mr-sis"); const m = await p.innerText("#mr-menu"); assert.ok(/Fate/.test(m) && /5\.ª edición/.test(m) && !/Crear personaje/.test(m)); if (FOTOS) await p.screenshot({ path: `${FOTOS}/menu.png` });
    await p.click('#mr-menu [data-go="d20"]'); await p.waitForTimeout(500); assert.ok(await p.locator("#d20").isVisible() && !(await p.locator("#fate").isVisible()));
    await p.evaluate(() => (location.hash = "imprimir-fate")); await p.waitForTimeout(500); assert.match(await p.textContent("#print"), /Pelea/); if (FOTOS) await p.locator("#print").screenshot({ path: `${FOTOS}/imprimir.png` });
    assert.deepEqual(p.errores, []); await p.context().close();
  };
  const medidas = async () => { for (const ancho of [320, 390, 600, 1100]) { const p = await abrir(b, { ini: piloto, ancho });
    for (const k of ["jugar", "conflicto", "notas", "personaje", "ayuda"]) { await p.click(X("ver", `[data-k="${k}"]`)); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${k} se sale a ${ancho}px`); }
    await p.context().close(); } };
  const L = { oculta: () => oculta(b), jugar: () => jugar(b), limites, medidas }, n = Object.keys(L);
  const r = await Promise.allSettled(n.map((k) => L[k]()));
  r.forEach((x, i) => console.log(n[i], x.status === "fulfilled" ? "bien" : x.reason.message)); await b.close(); process.exitCode = r.some((x) => x.status !== "fulfilled") ? 1 : 0; })();
