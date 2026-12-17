// Permiso firmado de «sala premium»: lo pide el máster (Héroe o Leyenda) y lo guarda en los datos
// de su sala; los jugadores lo comprueban con la clave pública (ECDSA P-256 + SHA-256).
// Formato: { t: base64url(JSON de la carga), f: base64url(firma) }. La carga: { s: sala, n: nivel, e: caduca (s Unix) }.

export interface Carga { s: string; n: string; e: number }
export interface Permiso { t: string; f: string }

const enc = new TextEncoder();
export const b64u = (buf: ArrayBuffer | Uint8Array) => {
  const b = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = ""; for (const x of b) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

export async function nuevoPar() {
  const par = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  return {
    privada: await crypto.subtle.exportKey("jwk", par.privateKey),
    publica: await crypto.subtle.exportKey("jwk", par.publicKey),
  };
}

export const DIAS_PERMISO = 7;
export const salaValida = (s: unknown): s is string => typeof s === "string" && /^[A-Za-z0-9_-]{4,64}$/.test(s);

export async function firmarPermiso(privada: JsonWebKey, sala: string, nivel: string, ahora = Date.now()): Promise<Permiso & { caduca: number }> {
  const carga: Carga = { s: sala, n: nivel, e: Math.floor(ahora / 1000) + DIAS_PERMISO * 86400 };
  const t = b64u(enc.encode(JSON.stringify(carga)));
  const clave = await crypto.subtle.importKey("jwk", privada, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const f = b64u(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, clave, enc.encode(t)));
  return { t, f, caduca: carga.e };
}
