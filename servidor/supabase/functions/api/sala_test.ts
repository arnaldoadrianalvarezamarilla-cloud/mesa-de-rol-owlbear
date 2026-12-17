import { assertEquals } from "jsr:@std/assert@1";
import { firmarPermiso, nuevoPar, salaValida } from "./firma.ts";

// Misma comprobación que hace la extensión (sala.js): ECDSA P-256 + SHA-256 sobre la carga en base64url.
const deB64u = (t: string) => Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(t.length / 4) * 4, "=")), (c) => c.charCodeAt(0));
async function verificar(p: { t: string; f: string }, publica: JsonWebKey, sala: string, ahora = Date.now()) {
  const clave = await crypto.subtle.importKey("jwk", publica, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
  if (!(await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, clave, deB64u(p.f), new TextEncoder().encode(p.t)))) return null;
  const c = JSON.parse(new TextDecoder().decode(deB64u(p.t)));
  return c.s === sala && c.e * 1000 >= ahora ? c.n : null;
}

Deno.test("el permiso firmado vale para su sala y su clave", async () => {
  const par = await nuevoPar(), otro = await nuevoPar();
  const p = await firmarPermiso(par.privada, "OQSV2eOC66G5", "heroe");
  assertEquals(await verificar(p, par.publica, "OQSV2eOC66G5"), "heroe");
  assertEquals(await verificar(p, par.publica, "OTRA_SALA_1"), null);
  assertEquals(await verificar(p, otro.publica, "OQSV2eOC66G5"), null);
  assertEquals(await verificar(p, par.publica, "OQSV2eOC66G5", Date.now() + 8 * 86400e3), null);
});
Deno.test("ids de sala válidos", () => {
  assertEquals(salaValida("OQSV2eOC66G5"), true);
  assertEquals(salaValida("a b"), false);
  assertEquals(salaValida(""), false);
  assertEquals(salaValida("x".repeat(65)), false);
});
