// Prueba de los pregenerados de la Mesa de prueba: los lanzadores llegan con sus conjuros preparados
// (existen, son de su clase y no pasan del máximo), y siguen ahí después de pasar por «Mis personajes».
//   python3 -m http.server 8765 &   (desde la raíz del repo)
//   SDK=/ruta/sdk.js node tools/probar-pregenerados.js      (SDK: ver tools/probar-guia.js)
const { chromium } = require("playwright"); const fs = require("fs"); const assert = require("assert/strict");
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 600, height: 860 }, serviceWorkers: "block" }), errores = [];
  p.on("pageerror", (e) => errores.push(e.message));
  await p.route(/cdn\.jsdelivr\.net\/npm\/@owlbear-rodeo/, (r) => r.fulfill({ contentType: "application/javascript", body: fs.readFileSync(process.env.SDK, "utf8") }));
  await p.route(/fonts\.(googleapis|gstatic)|supabase/, (r) => r.abort());
  await p.goto("http://localhost:8765/hojas.html?demo&sin-guia&lang=es&rol=gm&prueba#d20");
  await p.waitForFunction(() => window.__personajes?.lista().some((x) => x.nombre === "Pip Zarzamora"), null, { timeout: 15000 });
  for (const [nombre, trucos, conjuros, saca] of [["Teo Pergamino", 3, 6, "Proyectil mágico"], ["Dorna Yunque", 3, 6, "Curar heridas"]]) {
    await p.evaluate(() => { document.getElementById("mr-menu").hidden = false; document.querySelector("#mr-menu [data-mr-pj]").click(); });
    const id = await p.evaluate((n) => window.__personajes.lista().find((x) => x.nombre === n).id, nombre);
    await p.click(`[data-mr-pj-abrir="${id}"]`); await p.waitForTimeout(400);
    await p.evaluate(() => [...document.querySelectorAll("button,a")].find((x) => x.textContent.trim() === "Conjuros").click()); await p.waitForTimeout(400);
    const r = await p.evaluate(() => ({ cab: document.querySelector(".mr-prep-cab").textContent, solo: document.querySelector("[data-mr-solo-prep]").checked,
      mal: !!document.querySelector(".mr-exceso"), marcados: [...document.querySelectorAll("[data-mr-prep].on")].map((x) => x.dataset.mrPrep), grupos: [...document.querySelectorAll(".mr-gtit small")].map((x) => +x.textContent.split(" de ")[0]) }));
    assert.match(r.cab, new RegExp(`${conjuros} de ${conjuros}`), nombre); assert.equal(r.mal, false); assert.equal(r.solo, true);
    assert.equal(r.marcados.length, trucos + conjuros, `${nombre}: ${r.marcados}`); assert.equal(r.grupos[0], trucos); assert(r.marcados.includes(saca));
    // La lista llega abierta: se puede quitar uno.
    await p.click(`[data-mr-prep="${saca}"]`); await p.waitForTimeout(150);
    assert.equal(await p.locator(`[data-mr-prep="${saca}"].on`).count(), 0, "debe poder cambiarse");
    console.log("ok", nombre, r.marcados.join(", "));
    if (process.env.FOTOS) await p.screenshot({ path: `${process.env.FOTOS}/${nombre.split(" ")[0]}.png` });
  }
  assert.deepEqual(errores, []); await b.close(); console.log("ok pregenerados");
})().catch((e) => { console.error(e); process.exit(1); });
