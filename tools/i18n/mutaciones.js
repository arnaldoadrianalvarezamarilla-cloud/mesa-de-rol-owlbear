// Cuenta cambios del DOM en reposo (para detectar bucles de traducción). Uso: SDK=... node mutaciones.js es|en
const { chromium } = require("playwright"); const fs = require("fs");
const SDK = fs.readFileSync(process.env.SDK, "utf8");
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 420, height: 860 } });
  await p.route(/cdn\.jsdelivr\.net\/npm\/@owlbear-rodeo/, (r) => r.fulfill({ contentType: "application/javascript", body: SDK }));
  await p.route(/fonts|supabase|pollinations/, (r) => r.abort());
  await p.goto(`http://localhost:8765/hojas.html?demo&sin-guia&rol=gm&lang=${process.argv[2]}#d20`);
  await p.waitForTimeout(3000);
  const r = await p.evaluate(() => new Promise((res) => {
    const c = {}; const o = new MutationObserver((l) => l.forEach((m) => { const k = m.type + ":" + (m.target.id || m.target.className || m.target.nodeName || "").toString().slice(0, 30) + (m.attributeName ? "@" + m.attributeName : ""); c[k] = (c[k] || 0) + 1; }));
    o.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true });
    setTimeout(() => { o.disconnect(); res(c); }, 2000);
  }));
  console.log(process.argv[2], JSON.stringify(r));
  await b.close();
})();
