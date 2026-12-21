const { chromium } = require('playwright'); const fs = require('fs');
// Dibuja los PNG de ícono y pantalla de inicio desde assets/rolario-app.svg (logo del PR 19).
// Uso: npm run iconos  (luego capacitor-assets reparte los tamaños de Android e iOS)
const dir = process.argv[2]; const svg = fs.readFileSync(dir + '/rolario-app.svg', 'utf8');
const sinFondo = svg.replace(/<rect[^>]*\/>/, '');
const variantes = {
  'icon-only.png': [1024, svg.replace('rx="112"', 'rx="0"'), null],
  'icon-foreground.png': [1024, sinFondo.replace(/(<path)/, '<g transform="translate(256 256) scale(0.8) translate(-256 -256)">$1').replace('</svg>', '</g></svg>'), null],
  'icon-background.png': [1024, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#b3261e"/></svg>', null],
  'splash.png': [2732, sinFondo.replace(/(<path)/, '<rect x="-2000" y="-2000" width="4512" height="4512" fill="#b3261e"/><g transform="translate(256 256) scale(0.35) translate(-256 -256)">$1').replace('</svg>', '</g></svg>'), null],
};
variantes['splash-dark.png'] = variantes['splash.png'];
(async () => {
  const b = await chromium.launch();
  for (const [nombre, [px, s]] of Object.entries(variantes)) {
    const p = await b.newPage({ viewport: { width: px, height: px }, deviceScaleFactor: 1 });
    await p.setContent(`<html><body style="margin:0;background:transparent">${s.replace('<svg ', `<svg width="${px}" height="${px}" preserveAspectRatio="xMidYMid slice" `)}</body></html>`);
    await p.screenshot({ path: dir + '/' + nombre, omitBackground: true }); await p.close();
  }
  await b.close();
})();
