// Unión de lo que hay en este dispositivo con la copia de la nube (guiones y campañas del máster).
// Compara las dos partes con lo último que se sincronizó («base»: id → huella), elemento por elemento:
// si cambió un solo lado, gana ese; si cambiaron los dos, se conservan ambos (el de aquí, como copia).
// Sin dependencias: se prueba con node tools/probar-sincronia.mjs.

// La base de datos puede devolver las claves en otro orden, así que la huella las ordena.
const canon = (v) => (Array.isArray(v) ? `[${v.map(canon).join()}]` : v && typeof v === "object" ? `{${Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => JSON.stringify(k) + ":" + canon(v[k])).join()}}` : JSON.stringify(v ?? null));
export function huella(v) {
  const t = canon(v); let a = 5381, b = 52711;
  for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = (a * 33) ^ c; b = (b * 31 + c) | 0; }
  return `${(a >>> 0).toString(36)}-${(b >>> 0).toString(36)}-${t.length}`;
}
export const huellas = (l) => Object.fromEntries(l.map((x) => [x.id, huella(x)]));

export function unir(aqui, nube, base = {}, { nuevoId = () => Math.random().toString(36).slice(2, 9), sufijo = " (copia de este dispositivo)" } = {}) {
  const res = [], enNube = new Map(nube.map((x) => [x.id, x])), vistos = new Set(); let copias = 0;
  for (const x of aqui) {
    vistos.add(x.id);
    const y = enNube.get(x.id), hx = huella(x), b = base[x.id];
    if (!y) { if (b !== hx) res.push(x); continue; }     // borrado en la nube: se va, salvo que aquí haya cambiado o sea nuevo
    const hy = huella(y);
    if (hx === hy || b === hy) res.push(x);              // iguales, o solo cambió aquí
    else if (b === hx) res.push(y);                      // solo cambió en la nube
    else { copias++; res.push(y, { ...x, id: nuevoId(), n: String(x.n || "").slice(0, 60) + sufijo }); }
  }
  for (const y of nube) if (!vistos.has(y.id) && base[y.id] !== huella(y)) res.push(y); // nuevo en la nube; si no cambió, se borró aquí
  return { lista: res, copias };
}
