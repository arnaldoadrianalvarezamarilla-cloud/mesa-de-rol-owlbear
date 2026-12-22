// Prueba la versión en inglés: abre páginas con ?lang=en, saca capturas y lista
// los textos visibles que siguen en español. Uso:
//   SDK=/ruta/sdk.js node tools/i18n/probar-en.js [salida-dir]
const { chromium } = require("playwright");
const fs = require("fs");
const SDK = fs.readFileSync(process.env.SDK, "utf8");
const OUT = process.argv[2] || "/home/user/capturas-en";
fs.mkdirSync(OUT, { recursive: true });
const ES = /[áéíóúñ¿¡]|\b(de|del|el|la|los|las|tu|tus|con|para|una|uno|que|en|sin|por|más|nivel|tirada|hoja)\b/i;

async function restos(p) {
  return p.evaluate((re) => {
    const r = new RegExp(re, "i"), out = new Set();
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const el = n.parentElement;
      if (!el || el.closest("script,style,textarea,[data-no-traducir]")) continue;
      if (!el.offsetParent && getComputedStyle(el).position !== "fixed") continue;
      const s = n.nodeValue.trim();
      if (s.length > 1 && r.test(s)) out.add(s.slice(0, 120));
    }
    return [...out];
  }, ES.source);
}

(async () => {
  const b = await chromium.launch();
  const todo = {};
  const casos = [
    ["d20-jugador", "hojas.html?demo&sin-guia&lang=en#d20", 420],
    ["d20-master", "hojas.html?demo&sin-guia&rol=gm&lang=en#d20", 420],
    ["guia", "hojas.html?demo&rol=gm&lang=en#d20", 420],
    ["portada", "index.html?lang=en", 1100],
    ["es-igual", "hojas.html?demo&sin-guia&lang=es#d20", 420],
  ];
  for (const [nombre, url, ancho] of casos) {
    const p = await b.newPage({ viewport: { width: ancho, height: 860 } });
    p.on("pageerror", (e) => console.log(nombre, "ERR", e.message.slice(0, 200)));
    await p.route(/cdn\.jsdelivr\.net\/npm\/@owlbear-rodeo/, (r) => r.fulfill({ contentType: "application/javascript", body: SDK }));
    await p.route(/fonts|supabase|pollinations/, (r) => r.abort());
    const t0 = Date.now();
    await p.goto("http://localhost:8765/" + url);
    await p.waitForTimeout(2500);
    const ms = Date.now() - t0;
    await p.screenshot({ path: `${OUT}/${nombre}.png` });
    todo[nombre] = await restos(p);
    console.log(nombre, "ms", ms, "restos", todo[nombre].length);
    if (nombre === "d20-master") {
      await p.click("#mr-sis").catch(() => {});
      await p.waitForTimeout(600);
      await p.screenshot({ path: `${OUT}/menu.png` });
      todo.menu = await restos(p);
      // Ver que no haya bucles: contar mutaciones en 2 s quieto.
      const muts = await p.evaluate(() => new Promise((res) => {
        let c = 0; const o = new MutationObserver((l) => (c += l.length));
        o.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true });
        setTimeout(() => { o.disconnect(); res(c); }, 2000);
      }));
      console.log("mutaciones en reposo (2 s):", muts);
      const boton = await p.$("[data-mr-idioma]");
      console.log("botón idioma:", boton ? await boton.innerText() : "NO");
    }
    await p.close();
  }
  fs.writeFileSync(`${OUT}/restos.json`, JSON.stringify(todo, null, 1));
  await b.close();
})();
