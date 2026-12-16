// Reglas de los niveles de suscripción. Sin dependencias: se pueden probar con `deno test`.

export type Nivel = "aventurero" | "heroe" | "leyenda";

export const NIVELES: Record<Nivel, { nombre: string; personajesNube: number }> = {
  aventurero: { nombre: "Aventurero", personajesNube: 3 },
  heroe: { nombre: "Héroe", personajesNube: 25 },
  leyenda: { nombre: "Leyenda", personajesNube: 200 },
};

export interface Membresia {
  campana: string | null;   // id de la campaña de Patreon
  estado: string | null;    // patron_status: active_patron, declined_patron, former_patron
  centavos: number;         // currently_entitled_amount_cents
  niveles: string[];        // ids de los tiers que tiene ahora
}

export interface ConfigNiveles {
  campana: string;          // PATREON_CAMPAIGN_ID
  tiersHeroe: string[];     // PATREON_TIERS_HEROE (ids separados por coma)
  tiersLeyenda: string[];   // PATREON_TIERS_LEYENDA
  admins: string[];         // PATREON_ADMIN_IDS: ids de usuario de Patreon que siempre son Leyenda
}

const lista = (s: string | undefined) => (s || "").split(",").map((x) => x.trim()).filter(Boolean);

export function configDesdeEntorno(env: (k: string) => string | undefined): ConfigNiveles {
  return {
    campana: env("PATREON_CAMPAIGN_ID") || "",
    tiersHeroe: lista(env("PATREON_TIERS_HEROE")),
    tiersLeyenda: lista(env("PATREON_TIERS_LEYENDA")),
    admins: lista(env("PATREON_ADMIN_IDS")),
  };
}

/** Decide el nivel a partir de la membresía en TU campaña. Sin membresía activa = Aventurero. */
export function nivelDe(m: Membresia | null, cfg: ConfigNiveles, patreonId = ""): Nivel {
  if (patreonId && cfg.admins.includes(patreonId)) return "leyenda";
  if (!m || m.estado !== "active_patron") return "aventurero";
  if (cfg.campana && m.campana && m.campana !== cfg.campana) return "aventurero";
  if (m.niveles.some((t) => cfg.tiersLeyenda.includes(t))) return "leyenda";
  if (m.niveles.some((t) => cfg.tiersHeroe.includes(t))) return "heroe";
  // Sin ids de tiers configurados (o tier nuevo): se decide por lo que paga.
  if (m.centavos >= 600) return "leyenda";
  if (m.centavos >= 300) return "heroe";
  return "aventurero";
}

// ---------- Lectura de respuestas JSON:API de Patreon ----------
// deno-lint-ignore no-explicit-any
type Json = any;

/** Membresía desde un recurso «member» (aviso del webhook o elemento de /identity). */
export function membresiaDeMiembro(miembro: Json): Membresia {
  const a = miembro?.attributes || {};
  const r = miembro?.relationships || {};
  return {
    campana: r.campaign?.data?.id ?? null,
    estado: a.patron_status ?? null,
    centavos: Number(a.currently_entitled_amount_cents) || 0,
    niveles: (r.currently_entitled_tiers?.data || []).map((t: Json) => String(t.id)),
  };
}

/** Busca, en la respuesta de /identity, la membresía de la campaña configurada. */
export function membresiaDeIdentidad(identidad: Json, campana: string): Membresia | null {
  const incluidos: Json[] = identidad?.included || [];
  const miembros = incluidos.filter((x) => x.type === "member").map(membresiaDeMiembro);
  if (!miembros.length) return null;
  return miembros.find((m) => !campana || m.campana === campana) ?? null;
}

/** Comprueba la firma X-Patreon-Signature (HMAC-MD5 en hex del cuerpo crudo). */
export function firmaValida(firmaHex: string | null, calculadaHex: string): boolean {
  if (!firmaHex) return false;
  const a = firmaHex.trim().toLowerCase(), b = calculadaHex.toLowerCase();
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
