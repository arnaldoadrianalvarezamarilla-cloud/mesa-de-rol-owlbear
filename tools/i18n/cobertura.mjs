// Lista los textos en español que el traductor aún no sabe pasar al inglés.
// Uso: node tools/i18n/cobertura.mjs estaticos.json textos.json > faltan.json
import fs from "fs";
globalThis.location = { search: "" };
Object.defineProperty(globalThis, "navigator", { value: { language: "es" }, configurable: true });
globalThis.window = {};
const { t, cargarDiccionario } = await import("../../idioma.js");
cargarDiccionario(await import("../../idioma-en.js"));

const RUIDO = /^([#.\[]|M[\d.]|rodeo\.|mesa-de-rol|mr-|data-|https?:)|^[\w.-]+$|[{}<>=;]|^[\d\s#+\-−×/.,:()d%]+$/;
const ES = /[áéíóúñ¿¡]|\b(de|del|el|la|los|las|tu|tus|con|para|una|un|que|en|sin|por|más|se|al|y|es)\b/;
const todos = new Set();
for (const f of process.argv.slice(2)) {
  const d = JSON.parse(fs.readFileSync(f, "utf8"));
  for (const s of Array.isArray(d) ? d : Object.keys(d)) todos.add(String(s).trim());
}
const faltan = [];
for (const s of todos) {
  if (!s || s.length < 2 || RUIDO.test(s) || !/[a-záéíóúñ]{3}/i.test(s)) continue;
  const r = t(s);
  if (r === s && ES.test(s)) faltan.push(s);
  else if (r !== s && ES.test(r.replace(/«[^»]*»/g, ""))) faltan.push(s); // a medias
}
faltan.sort((a, b) => a.length - b.length || a.localeCompare(b));
console.log(JSON.stringify(faltan, null, 0));
console.error("faltan", faltan.length, "de", todos.size);
