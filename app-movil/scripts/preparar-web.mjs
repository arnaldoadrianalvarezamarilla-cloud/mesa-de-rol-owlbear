// Copia la hoja web (la misma de la extensión de Owlbear) a www/ para empaquetarla con Capacitor.
//  · Excluye lo que no va en el teléfono (servidor, herramientas, capturas, documentación).
//  · Empaqueta el SDK de Owlbear y pdf-lib dentro de la app (vendor/), así la app no depende de
//    cdn.jsdelivr.net y abre sin conexión.
//  · Pone una portada (index.html) que abre la hoja en modo celular, sin Owlbear.
// Uso: npm run preparar   (lo llaman también npm run android / npm run ios)
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const aqui = dirname(fileURLToPath(import.meta.url));
const app = join(aqui, "..");
const raiz = join(app, "..");
const www = join(app, "www");

const FUERA = new Set(["app-movil", "servidor", "tools", "node_modules", "capturas", ".git", ".github", "ejemplos-impresion"]);
const EXT_FUERA = new Set([".md", ".py", ".mp4"]);
const fuera = (nombre) => FUERA.has(nombre) || nombre.startsWith("captura") || nombre.startsWith(".") || EXT_FUERA.has(extname(nombre));

rmSync(www, { recursive: true, force: true });
mkdirSync(www, { recursive: true });
for (const n of readdirSync(raiz)) {
  if (fuera(n)) continue;
  cpSync(join(raiz, n), join(www, n), { recursive: true, filter: (src) => !fuera(src.split(/[\\/]/).pop()) });
}

// Librerías que la web baja de jsdelivr: aquí van dentro de la app.
const vendor = join(www, "vendor");
mkdirSync(vendor, { recursive: true });
const LIBS = {
  "https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm": ["@owlbear-rodeo/sdk", "obr-sdk.js"],
  "https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/+esm": ["pdf-lib", "pdf-lib.js"],
};
for (const [, [pkg, archivo]] of Object.entries(LIBS)) {
  await build({ stdin: { contents: `export * from "${pkg}"; import * as m from "${pkg}"; const d = m["def" + "ault"]; export default (d ?? m);`, resolveDir: app },
    bundle: true, format: "esm", minify: true, outfile: join(vendor, archivo), logLevel: "warning" });
}
let cambiados = 0;
for (const n of readdirSync(www)) {
  const ruta = join(www, n);
  if (!statSync(ruta).isFile() || ![".js", ".html"].includes(extname(n))) continue;
  let txt = readFileSync(ruta, "utf8"), antes = txt;
  for (const [url, [, archivo]] of Object.entries(LIBS)) txt = txt.split(url).join(`./vendor/${archivo}`);
  if (txt !== antes) { writeFileSync(ruta, txt); cambiados++; }
}

// Portada de la app: abre la hoja del jugador en modo celular (sin Owlbear, se guarda en el teléfono).
writeFileSync(join(www, "index.html"), `<!doctype html>
<html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#1b1d24"><title>Mesa de rol</title>
<style>html,body{margin:0;height:100%;background:#1b1d24}</style>
<script>location.replace("./hojas.html?demo&rol=jugador&movil&app");</script>
</head><body></body></html>
`);
console.log(`www/ listo (${readdirSync(www).length} entradas, ${cambiados} archivos apuntan a vendor/).`);
