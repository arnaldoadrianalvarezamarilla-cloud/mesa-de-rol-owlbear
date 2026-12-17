// Mesa de rol: servidor (Supabase Edge Function «api»).
//
// Rutas (todas bajo https://TU-PROYECTO.supabase.co/functions/v1/api):
//   GET    /login?estado=<sha256 hex>   → manda a Patreon para iniciar sesión
//   GET    /callback                     → Patreon vuelve aquí; crea la cuenta y la sesión
//   GET    /yo                           → datos de la cuenta (nivel, límites)
//   POST   /salir                        → cierra la sesión
//   GET    /personajes                   → lista de personajes en la nube
//   GET    /personajes/:id               → un personaje completo
//   POST   /personajes                   → guarda uno nuevo
//   PUT    /personajes/:id               → actualiza uno
//   DELETE /personajes/:id               → lo borra
//   GET    /personajes/:id/versiones     → copias anteriores (solo Héroe y Leyenda)
//   GET    /personajes/:id/versiones/:v  → una copia completa
//   POST   /webhook                      → avisos de Patreon (altas, cambios y bajas)
//   GET    /clave                        → clave pública para comprobar permisos de sala
//   POST   /sala {sala}                  → permiso firmado de sala premium (solo máster Héroe o Leyenda)
//   POST   /sugerencias                  → errores y sugerencias desde la extensión (sin sesión)
//
// Inicio de sesión sin cookies (la extensión vive en un iframe de Owlbear):
// la extensión inventa un secreto S, abre /login con estado = sha256(S) y espera.
// Al volver de Patreon se guarda la sesión con token_hash = estado; desde ese momento
// la extensión usa S como token (Authorization: Bearer S). S nunca viaja por Patreon.

import { createClient } from "npm:@supabase/supabase-js@2";
import { createHmac } from "node:crypto";
import {
  configDesdeEntorno, firmaValida, membresiaDeIdentidad, membresiaDeMiembro, Nivel, NIVELES, nivelDe,
} from "./niveles.ts";
import { firmarPermiso, nuevoPar, salaValida } from "./firma.ts";

const env = (k: string) => Deno.env.get(k);
const SUPABASE_URL = env("SUPABASE_URL")!;
function claveServidor(): string {
  const legado = env("SUPABASE_SERVICE_ROLE_KEY");
  if (legado) return legado;
  try { return Object.values(JSON.parse(env("SUPABASE_SECRET_KEYS") || "{}"))[0] as string; } catch { return ""; }
}
const db = createClient(SUPABASE_URL, claveServidor(), { auth: { persistSession: false } });

const CLIENT_ID = env("PATREON_CLIENT_ID") || "";
const CLIENT_SECRET = env("PATREON_CLIENT_SECRET") || "";
const WEBHOOK_SECRET = env("PATREON_WEBHOOK_SECRET") || "";
const URL_PUBLICA = (env("URL_PUBLICA") || `${SUPABASE_URL}/functions/v1/api`).replace(/\/$/, "");
const REDIRECT_URI = `${URL_PUBLICA}/callback`;
// Página (en GitHub Pages) que ve el usuario al terminar: Supabase no sirve HTML desde sus funciones.
const PAGINA_FIN = env("PAGINA_FIN") || "https://arnaldoadrianalvarezamarilla-cloud.github.io/mesa-de-rol-owlbear/cuenta-lista.html";
const ORIGEN = env("ORIGEN_PERMITIDO") || "*";
const CFG = configDesdeEntorno(env);
const MAX_BYTES_PERSONAJE = 200_000;

const cors = {
  "Access-Control-Allow-Origin": ORIGEN,
  "Access-Control-Allow-Headers": "authorization, content-type",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
};
const json = (datos: unknown, status = 200) =>
  new Response(JSON.stringify(datos), { status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } });
const error = (mensaje: string, status: number) => json({ error: mensaje }, status);
const redirigir = (url: string) => new Response(null, { status: 302, headers: { Location: url } });

async function sha256Hex(texto: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
const fin = (params: Record<string, string>) => redirigir(`${PAGINA_FIN}?${new URLSearchParams(params)}`);

// ---------- Sesión ----------
interface Usuario { id: string; nombre: string; nivel: Nivel; patreon_id: string }
async function usuarioDeSesion(req: Request): Promise<Usuario | null> {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (token.length < 32 || token.length > 128) return null;
  const { data } = await db.from("sesiones")
    .select("expira, usuarios(id, nombre, nivel, patreon_id)")
    .eq("token_hash", await sha256Hex(token)).maybeSingle();
  if (!data || new Date(data.expira) < new Date()) return null;
  return data.usuarios as unknown as Usuario;
}

// ---------- Patreon: inicio de sesión ----------
function login(url: URL): Response {
  const estado = url.searchParams.get("estado") || "";
  if (!/^[0-9a-f]{64}$/.test(estado)) return error("estado inválido", 400);
  if (!CLIENT_ID) return error("Falta PATREON_CLIENT_ID en el servidor", 500);
  const q = new URLSearchParams({
    response_type: "code", client_id: CLIENT_ID, redirect_uri: REDIRECT_URI,
    scope: "identity identity.memberships", state: estado,
  });
  return redirigir(`https://www.patreon.com/oauth2/authorize?${q}`);
}

async function callback(url: URL): Promise<Response> {
  const code = url.searchParams.get("code");
  const estado = url.searchParams.get("state") || "";
  if (!code || !/^[0-9a-f]{64}$/.test(estado)) return fin({ ok: "0", motivo: "Patreon no devolvió el permiso." });

  const tok = await fetch("https://www.patreon.com/api/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code, grant_type: "authorization_code", client_id: CLIENT_ID, client_secret: CLIENT_SECRET, redirect_uri: REDIRECT_URI,
    }),
  });
  if (!tok.ok) { console.error("token", tok.status, await tok.text()); return fin({ ok: "0", motivo: "Patreon rechazó el inicio de sesión." }); }
  const { access_token } = await tok.json();

  const q = new URLSearchParams({
    "include": "memberships,memberships.currently_entitled_tiers,memberships.campaign",
    "fields[user]": "full_name",
    "fields[member]": "patron_status,currently_entitled_amount_cents",
  });
  const r = await fetch(`https://www.patreon.com/api/oauth2/v2/identity?${q}`, { headers: { Authorization: `Bearer ${access_token}` } });
  if (!r.ok) { console.error("identity", r.status, await r.text()); return fin({ ok: "0", motivo: "No se pudo leer tu cuenta de Patreon." }); }
  const identidad = await r.json();
  const patreonId = String(identidad?.data?.id || "");
  if (!patreonId) return fin({ ok: "0", motivo: "Patreon no devolvió tu usuario." });
  const nombre = String(identidad?.data?.attributes?.full_name || "").slice(0, 80);
  const m = membresiaDeIdentidad(identidad, CFG.campana);
  const nivel = nivelDe(m, CFG, patreonId);
  // El token de Patreon no se guarda: solo hacía falta para leer quién es y su nivel.

  const { data: u, error: e1 } = await db.from("usuarios").upsert({
    patreon_id: patreonId, nombre, nivel, patreon_estado: m?.estado ?? null, centavos: m?.centavos ?? 0,
    actualizado: new Date().toISOString(),
  }, { onConflict: "patreon_id" }).select("id").single();
  if (e1 || !u) { console.error(e1); return fin({ ok: "0", motivo: "Error guardando la cuenta." }); }

  const { error: e2 } = await db.from("sesiones").insert({ token_hash: estado, usuario_id: u.id });
  if (e2) { console.error(e2); return fin({ ok: "0", motivo: "Este enlace de inicio ya se usó. Vuelve a intentarlo desde la extensión." }); }
  return fin({ ok: "1", nombre: nombre.split(" ")[0] || "", nivel: NIVELES[nivel].nombre });
}

// ---------- Patreon: avisos (webhook) ----------
async function webhook(req: Request): Promise<Response> {
  if (!WEBHOOK_SECRET) return error("Falta PATREON_WEBHOOK_SECRET", 500);
  const cuerpo = await req.text();
  const calculada = createHmac("md5", WEBHOOK_SECRET).update(cuerpo).digest("hex");
  if (!firmaValida(req.headers.get("x-patreon-signature"), calculada)) return error("firma inválida", 401);

  const evento = req.headers.get("x-patreon-event") || "";
  const datos = JSON.parse(cuerpo);
  const miembro = datos?.data;
  const patreonId = String(miembro?.relationships?.user?.data?.id || "");
  if (!patreonId) return json({ ok: true, ignorado: "sin usuario" });

  const m = membresiaDeMiembro(miembro);
  const borrado = evento.endsWith(":delete");
  const nivel: Nivel = borrado ? nivelDe(null, CFG, patreonId) : nivelDe(m, CFG, patreonId);
  // Solo se actualiza a quien ya tiene cuenta; el resto recibe su nivel al iniciar sesión.
  await db.from("usuarios").update({
    nivel, patreon_estado: borrado ? "former_patron" : m.estado, centavos: borrado ? 0 : m.centavos,
    actualizado: new Date().toISOString(),
  }).eq("patreon_id", patreonId);
  await db.from("eventos_patreon").insert({ evento, patreon_id: patreonId, nivel });
  return json({ ok: true });
}

// ---------- Personajes ----------
const VERSIONES_MAX = 10, VERSIONES_CADA_MIN = 10;

// Antes de sobrescribir, guarda la copia vieja (Héroe y Leyenda), como mucho una cada 10 minutos y 10 por personaje.
async function guardarVersion(u: Usuario, id: string) {
  if (u.nivel === "aventurero") return;
  const { data: viejo } = await db.from("personajes").select("nombre, datos").eq("usuario_id", u.id).eq("id", id).maybeSingle();
  if (!viejo) return;
  const { data: ult } = await db.from("personaje_versiones").select("creada").eq("personaje_id", id)
    .order("creada", { ascending: false }).limit(1).maybeSingle();
  if (ult && Date.now() - new Date(ult.creada).getTime() < VERSIONES_CADA_MIN * 60_000) return;
  await db.from("personaje_versiones").insert({ personaje_id: id, usuario_id: u.id, nombre: viejo.nombre, datos: viejo.datos });
  const { data: todas } = await db.from("personaje_versiones").select("id").eq("personaje_id", id)
    .order("creada", { ascending: false });
  const sobran = (todas || []).slice(VERSIONES_MAX).map((x: { id: string }) => x.id);
  if (sobran.length) await db.from("personaje_versiones").delete().in("id", sobran);
}

async function versiones(req: Request, u: Usuario, id: string, vid: string | null): Promise<Response> {
  if (req.method !== "GET") return error("Ruta no encontrada", 404);
  if (u.nivel === "aventurero") return error("El historial de versiones en la nube es para Héroe y Leyenda.", 402);
  if (vid) {
    if (!/^[0-9a-f-]{36}$/.test(vid)) return error("id inválido", 400);
    const { data } = await db.from("personaje_versiones").select("id, nombre, datos, motivo, creada")
      .eq("usuario_id", u.id).eq("personaje_id", id).eq("id", vid).maybeSingle();
    return data ? json(data) : error("No existe", 404);
  }
  const { data } = await db.from("personaje_versiones").select("id, nombre, motivo, creada")
    .eq("usuario_id", u.id).eq("personaje_id", id).order("creada", { ascending: false });
  return json({ versiones: data || [] });
}

async function personajes(req: Request, u: Usuario, id: string | null): Promise<Response> {
  const metodo = req.method;
  if (metodo === "GET" && !id) {
    const { data } = await db.from("personajes").select("id, nombre, sistema, actualizado")
      .eq("usuario_id", u.id).order("actualizado", { ascending: false });
    return json({ personajes: data || [] });
  }
  if (metodo === "GET" && id) {
    const { data } = await db.from("personajes").select("id, nombre, sistema, datos, actualizado")
      .eq("usuario_id", u.id).eq("id", id).maybeSingle();
    return data ? json(data) : error("No existe", 404);
  }
  if (metodo === "DELETE" && id) {
    await db.from("personajes").delete().eq("usuario_id", u.id).eq("id", id);
    return json({ ok: true });
  }
  if (metodo === "POST" || (metodo === "PUT" && id)) {
    const texto = await req.text();
    if (texto.length > MAX_BYTES_PERSONAJE) return error("El personaje es demasiado grande", 413);
    let p: { nombre?: string; sistema?: string; datos?: unknown };
    try { p = JSON.parse(texto); } catch { return error("JSON inválido", 400); }
    if (!p.datos || typeof p.datos !== "object") return error("Faltan datos", 400);
    const fila = {
      nombre: String(p.nombre || "Sin nombre").slice(0, 80),
      sistema: String(p.sistema || "d20").slice(0, 20),
      datos: p.datos,
      actualizado: new Date().toISOString(),
    };
    if (metodo === "PUT") {
      await guardarVersion(u, id!);
      const { data } = await db.from("personajes").update(fila).eq("usuario_id", u.id).eq("id", id!).select("id").maybeSingle();
      return data ? json({ id: data.id }) : error("No existe", 404);
    }
    const { count } = await db.from("personajes").select("id", { count: "exact", head: true }).eq("usuario_id", u.id);
    const limite = NIVELES[u.nivel].personajesNube;
    if ((count || 0) >= limite) {
      return error(`Tu nivel (${NIVELES[u.nivel].nombre}) guarda hasta ${limite} personajes en la nube.`, 402);
    }
    const { data, error: e } = await db.from("personajes").insert({ ...fila, usuario_id: u.id }).select("id").single();
    if (e) { console.error(e); return error("No se pudo guardar", 500); }
    return json({ id: data.id }, 201);
  }
  return error("Ruta no encontrada", 404);
}

// ---------- Permiso de sala premium ----------
async function claveFirma(): Promise<{ privada: JsonWebKey; publica: JsonWebKey }> {
  const leer = async () => (await db.from("claves_firma").select("privada, publica").eq("id", 1).maybeSingle()).data;
  const actual = await leer();
  if (actual) return actual;
  const par = await nuevoPar();
  await db.from("claves_firma").upsert({ id: 1, ...par }, { onConflict: "id", ignoreDuplicates: true });
  const guardada = await leer(); // por si dos peticiones la crearon a la vez, vale la que quedó guardada
  if (!guardada) throw new Error("No se pudo guardar la clave de firma");
  return guardada;
}

// ---------- Rutas ----------
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const url = new URL(req.url);
  // La ruta llega como /api/... (nombre de la función delante).
  const partes = url.pathname.replace(/^.*?\/api(?=\/|$)/, "").split("/").filter(Boolean);
  const [ruta, id = null, sub = null, vid = null] = partes;
  try {
    if (req.method === "GET" && ruta === "login") return login(url);
    if (req.method === "GET" && ruta === "callback") return await callback(url);
    if (req.method === "POST" && ruta === "webhook") return await webhook(req);
    if (req.method === "GET" && ruta === "clave") return json({ publica: (await claveFirma()).publica });
    if (req.method === "POST" && ruta === "sugerencias") {
      const b = await req.json().catch(() => null);
      const corta = (v: unknown, n: number) => String(v ?? "").slice(0, n);
      const tipo = ["error", "sugerencia", "otro"].includes(b?.tipo) ? b.tipo : "otro", texto = corta(b?.texto, 3000).trim();
      if (texto.length < 5) return error("Escribe un poco más", 400);
      const { error: e } = await db.from("sugerencias").insert({ tipo, texto, contacto: corta(b?.contacto, 120) || null, version: corta(b?.version, 20), detalles: corta(b?.detalles, 500) });
      if (e) { console.error(e); return error("No se pudo guardar", 500); }
      return json({ ok: true });
    }

    const u = await usuarioDeSesion(req);
    if (!u) return error("Sin sesión", 401);
    if (req.method === "GET" && ruta === "yo") {
      const { count } = await db.from("personajes").select("id", { count: "exact", head: true }).eq("usuario_id", u.id);
      return json({ nombre: u.nombre, nivel: u.nivel, nivelNombre: NIVELES[u.nivel].nombre, limite: NIVELES[u.nivel].personajesNube, personajes: count || 0 });
    }
    if (req.method === "POST" && ruta === "sala") {
      // El máster (Héroe o Leyenda) pide el permiso de su sala; los jugadores lo comprueban con la clave pública.
      if (u.nivel === "aventurero") return error("Tu nivel (Aventurero) no desbloquea salas. Apoya en Patreon como Héroe o Leyenda.", 402);
      const b = await req.json().catch(() => null);
      if (!salaValida(b?.sala)) return error("Sala inválida", 400);
      const permiso = await firmarPermiso((await claveFirma()).privada, b.sala, u.nivel);
      return json(permiso);
    }
    if (req.method === "POST" && ruta === "salir") {
      const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
      await db.from("sesiones").delete().eq("token_hash", await sha256Hex(token));
      return json({ ok: true });
    }
    if (ruta === "personajes") {
      if (id && !/^[0-9a-f-]{36}$/.test(id)) return error("id inválido", 400);
      if (id && sub === "versiones") return await versiones(req, u, id, vid);
      return await personajes(req, u, id);
    }
    return error("Ruta no encontrada", 404);
  } catch (e) {
    console.error(e);
    return error("Error del servidor", 500);
  }
});
