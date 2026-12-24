// Prueba de los estrenos: apagados no se ven en ningún menú ni en la página; con el código de prueba, todos.
//   python3 -m http.server 8765 &   (desde la raíz del repo)
//   SDK=/ruta/sdk.js node tools/probar-estrenos.js      (SDK: ver tools/probar-guia.js)
// Vale mientras las cinco tandas estén en false; al estrenar una, su apartado de «apagado» cambia.
const { chromium } = require("playwright"); const fs = require("fs"); const assert = require("assert/strict");
const BASE = "http://localhost:8765/", SDK = fs.readFileSync(process.env.SDK, "utf8"), FOTOS = process.env.FOTOS;
const MENU = ["mr-guion", "mr-cartas", "mr-rmesa", "mr-partidas"], HERR = ["mr-partidas", "mr-discord", "mr-rmesa", "mr-guion", "mr-cartas"];
async function abrir(b, url, ini) {
  const p = await b.newPage({ viewport: { width: 600, height: 860 }, deviceScaleFactor: 2, serviceWorkers: "block" }); p.errores = [];
  p.on("pageerror", (e) => p.errores.push(e.message));
  await p.route(/cdn\.jsdelivr\.net\/npm\/@owlbear-rodeo/, (r) => r.fulfill({ contentType: "application/javascript", body: SDK }));
  await p.route(/fonts\.(googleapis|gstatic)|supabase/, (r) => r.abort());
  if (ini) await p.addInitScript(ini);
  await p.goto(BASE + url); return p;
}
const hay = (p, raiz, attrs) => p.evaluate(([r, as]) => as.filter((a) => document.querySelector(`${r} [data-${a}]`)), [raiz, attrs]);
async function recorrer(b, modo) {
  const p = await abrir(b, "hojas.html?demo&sin-guia&lang=es&rol=gm#d20");
  await p.waitForSelector("#mr-sis"); await p.waitForTimeout(1500);
  if (modo === "pruebas") {
    await p.click("#mr-sis"); await p.click("#mr-menu [data-mr-creditos]");
    await p.fill("[data-mr-pruebas-si] input", "otra"); await p.click("[data-mr-pruebas-si] button");
    assert.match(await p.textContent("[data-mr-pruebas]"), /no es correcto/);
    await p.fill("[data-mr-pruebas-si] input", "mesa-piloto"); await p.click("[data-mr-pruebas-si] button");
    await p.waitForSelector("[data-mr-pruebas-no]");
    if (FOTOS) { await p.locator("[data-mr-pruebas]").scrollIntoViewIfNeeded(); await p.screenshot({ path: `${FOTOS}/creditos.png` }); }
    await p.click("[data-mr-cerrar-cred]"); await p.reload(); await p.waitForSelector("#mr-sis"); await p.waitForTimeout(1500); // se recuerda
    // Fate y Terror: en la lista «Otros sistemas» y con botón propio en Créditos
    for (const k of ["fate", "terror"]) {
      assert.equal(await p.locator(`#mr-menu details [data-go="${k}"]`).count(), 1, k); await p.evaluate(() => (document.getElementById("mr-menu").hidden = true));
      await p.click("#mr-sis"); await p.click("#mr-menu [data-mr-creditos]"); await p.click(`[data-mr-abrir-sis="${k}"]`); await p.waitForTimeout(2000); assert.ok(await p.locator(`#${k} .ft`).isVisible(), k);
    }
    await p.evaluate(() => (location.hash = "d20")); await p.waitForTimeout(500);
    const q = await abrir(b, "hojas.html?demo&sin-guia&lang=es&pruebas=mesa-piloto#terror"); await q.waitForSelector("#terror .te"); assert.deepEqual(q.errores, []); await q.close(); // enlace directo
  }
  const si = modo === "pruebas";
  await p.click("#mr-sis"); await p.waitForTimeout(300);
  assert.deepEqual(await hay(p, "#mr-menu", MENU), si ? MENU : [], "menú"); if (FOTOS) await p.screenshot({ path: `${FOTOS}/menu-${modo}.png` });
  await p.keyboard.press("Escape"); await p.evaluate(() => (document.getElementById("mr-menu").hidden = true));
  await p.evaluate(() => (window.__cuentaNivel = () => "heroe")); await p.click("#mr-maestro-btn"); const tab = (t) => p.click(`[data-mr-maestro-tab="${t}"]`);
  await tab("Herramientas"); assert.deepEqual(await hay(p, "#mr-maestro-capa", HERR), si ? HERR : [], "herramientas"); if (FOTOS) await p.screenshot({ path: `${FOTOS}/herr-${modo}.png` });
  await tab("Mundo"); assert.equal(await p.locator("[data-mr-mun-sub]").count(), si ? 4 : 0);
  assert.equal((await p.textContent('[data-mr-maestro-tab="Mundo"]')).trim(), si ? "Mundo" : "Duraciones");
  assert.ok((await p.textContent(".mr-mae-cuerpo")).trim().length > 20, "duraciones siguen"); if (FOTOS) await p.screenshot({ path: `${FOTOS}/mundo-${modo}.png` });
  await tab("Bestiario"); await p.click('[data-mr-bes-ver="goblin"]'); assert.equal(await p.locator("[data-mr-bes-var]").count(), si ? 4 : 0);
  await p.click("[data-mr-bes-poner]"); await p.waitForTimeout(600); await tab("Encuentro"); await p.waitForTimeout(400);
  assert.equal(await p.locator("[data-mr-grupo-atacar]").count(), 1, "el ataque en grupo sigue"); assert.equal(await p.locator("[data-mr-salvg]").count(), si ? 1 : 0);
  if (si) { // cada función abre de verdad
    for (const [a, capa] of [["mr-guion", "#mr-guion-capa"], ["mr-partidas", "#mr-lfg-capa"], ["mr-rmesa", "#mr-rmesa-capa"], ["mr-cartas", null], ["mr-discord", null]]) {
      if (!(await p.locator("#mr-maestro-capa:not([hidden])").count())) await p.click("#mr-maestro-btn");
      await tab("Herramientas"); await p.click(`#mr-maestro-capa [data-${a}]`); await p.waitForTimeout(300);
      if (capa) assert.ok(await p.locator(capa).isVisible(), a);
      await p.evaluate(() => document.querySelectorAll(".mr-capa").forEach((c) => (c.hidden = true)));
    }
  }
  assert.deepEqual(p.errores, []); await p.close();
}
async function pagina(b) {
  const p = await abrir(b, "index.html?lang=es"); await p.waitForTimeout(800); const txt = await p.innerText("body");
  for (const x of ["Buscar grupo", "Guion", "élite", "al azar, trampas", "Resumen para Discord", "Avisos automáticos", "Cartas de conjuros"]) assert.ok(!txt.includes(x), "la página anuncia " + x);
  for (const x of ["Ataques en grupo", "Campañas del máster", "Abrir la hoja en el celular"]) assert.ok(txt.includes(x), x);
  assert.deepEqual(p.errores, []); if (FOTOS) await p.locator("#planes").screenshot({ path: `${FOTOS}/planes.png` }); await p.close();
}
// Prototipos retirados: no salen en el menú; con un personaje renombrado, esa hoja sigue estando.
async function retirados(b) {
  const MENU_OK = ["d20", "editor"], ver = (p) => p.evaluate(() => [...document.querySelectorAll("#mr-menu [data-go]")].map((e) => e.dataset.go));
  const p = await abrir(b, "hojas.html?demo&sin-guia&lang=es#pf"); await p.waitForTimeout(1500);
  assert.equal(await p.evaluate(() => location.hash + document.body.dataset.sys), "#d20d20"); await p.click("#mr-sis"); assert.deepEqual(await ver(p), MENU_OK); assert.deepEqual(p.errores, []); await p.close();
  const q = await abrir(b, "hojas.html?demo&sin-guia&lang=es#pf", () => { const v = JSON.stringify({ nombre: "Mi héroe" }); try { localStorage.setItem("hoja-tactica", v); } catch {} }); await q.waitForTimeout(1500);
  assert.equal(await q.evaluate(() => document.body.dataset.sys), "pf"); assert.match(await q.evaluate(() => document.querySelector("#pf").innerHTML), /Mi héroe/); await q.click("#mr-sis"); assert.deepEqual(await ver(q), ["d20", "pf", "editor"]);
  await q.evaluate(() => (location.hash = "d20")); await q.waitForTimeout(400); assert.match(await q.evaluate(() => localStorage.getItem("hoja-tactica")), /Mi héroe/); assert.deepEqual(q.errores, []); await q.close();
}
(async () => { const b = await chromium.launch();
  const r = await Promise.allSettled([recorrer(b, "publico"), recorrer(b, "pruebas"), pagina(b), retirados(b)]);
  r.forEach((x, i) => console.log(["público", "pruebas", "página", "retirados"][i], x.status === "fulfilled" ? "bien" : x.reason.message)); await b.close(); process.exitCode = r.some((x) => x.status !== "fulfilled") ? 1 : 0; })();
