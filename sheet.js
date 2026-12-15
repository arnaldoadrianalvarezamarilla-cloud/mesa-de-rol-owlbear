// Lógica pura de hojas: sin Owlbear ni DOM, para poder probarla aparte.
// El formato de plantilla es el mismo que exporta el editor de hojas de Mesa de rol.

export const uid = () => Math.random().toString(36).slice(2, 9);

export const MOTORES = {
  d20: "D20 · 1d20 + mod contra dificultad",
  reserva: "Pool d10 · cuenta éxitos (Nd10>=6)",
  m2d6: "PbtA · 2d6 + mod (10+, 7–9, 6−)",
  d100: "Percentil · 1d100 bajo el valor",
};

export const TEMAS = {
  noche: { bg: "#12141a", ink: "#ece9e1", ac: "#7d9cff", card: "#1c1f28" },
  sangre: { bg: "#0f0a0b", ink: "#eee0cf", ac: "#c81830", card: "#1d1315" },
  bosque: { bg: "#f3f1e9", ink: "#1c261f", ac: "#2e6b4a", card: "#ffffff" },
  hielo: { bg: "#0e1a22", ink: "#e6f2f6", ac: "#3fa7c4", card: "#16262f" },
  papel: { bg: "#fbfbf8", ink: "#161616", ac: "#c2361a", card: "#ffffff" },
  lavanda: { bg: "#f4f1fa", ink: "#221c33", ac: "#6a4bc4", card: "#ffffff" },
};

const TIPOS = ["texto", "puntos", "numeros", "contador", "acciones"];

export const EJEMPLO = {
  id: "ejemplo",
  nombre: "Mi sistema de ejemplo",
  motor: "reserva",
  umbral: 6,
  dif: 2,
  tema: "noche",
  fuente: "serif",
  secs: [
    { id: "s1", tipo: "texto", t: "Identidad", items: [{ id: "nm", n: "Nombre" }, { id: "cp", n: "Concepto" }] },
    { id: "s2", tipo: "puntos", t: "Atributos", max: 5, items: [{ id: "a1", n: "Cuerpo" }, { id: "a2", n: "Mente" }, { id: "a3", n: "Alma" }] },
    { id: "s3", tipo: "puntos", t: "Habilidades", max: 5, items: [{ id: "h1", n: "Lucha" }, { id: "h2", n: "Saber" }, { id: "h3", n: "Engaño" }] },
    { id: "s4", tipo: "contador", t: "Salud", max: 7 },
    {
      id: "s5", tipo: "acciones", t: "Poderes", items: [
        { id: "p1", n: "Golpe certero", desc: "Un ataque guiado por el instinto.", a: "a1", b: "h1", m: 1 },
        { id: "p2", n: "Leer intenciones", desc: "Descubres qué quiere de verdad alguien.", a: "a3", b: "h2", m: 0 },
      ],
    },
  ],
};

// Normaliza una plantilla importada (misma regla que el editor).
export function fixTemplate(T) {
  if (!T || typeof T !== "object" || Array.isArray(T)) throw new Error("La hoja no es un objeto JSON.");
  T.id = String(T.id || uid());
  T.nombre = String(T.nombre || "Hoja");
  if (!MOTORES[T.motor]) T.motor = "d20";
  T.umbral = +T.umbral || 6;
  T.dif = +T.dif || (T.motor === "d20" ? 10 : 2);
  if (!TEMAS[T.tema]) T.tema = "noche";
  T.secs = (Array.isArray(T.secs) ? T.secs : [])
    .filter((s) => s && TIPOS.includes(s.tipo))
    .map((s) => {
      const o = { id: String(s.id || uid()), tipo: s.tipo, t: String(s.t || "") };
      if (s.tipo === "puntos" || s.tipo === "contador") o.max = Math.min(12, Math.max(1, +s.max || 5));
      if (s.tipo !== "contador")
        o.items = (Array.isArray(s.items) ? s.items : []).map((i) => ({
          id: String(i.id || uid()),
          n: String(i.n || ""),
          ...(s.tipo === "acciones" ? { desc: String(i.desc || ""), a: String(i.a || ""), b: String(i.b || ""), m: +i.m || 0 } : {}),
        }));
      return o;
    });
  return T;
}

export const numericItems = (T) =>
  T.secs.filter((s) => s.tipo === "puntos" || s.tipo === "numeros").flatMap((s) => s.items.map((i) => ({ ...i, tipo: s.tipo })));

export function value(T, C, id) {
  const v = C.v[id];
  if (v != null && v !== "") return +v || 0;
  const s = T.secs.find((s) => s.items && s.items.some((i) => i.id === id));
  return s && s.tipo === "puntos" ? 1 : T.motor === "d100" ? 40 : 0;
}

const sg = (n) => (n < 0 ? `− ${-n}` : `+ ${n}`);

export function formula(T, C, it) {
  const ids = [it.a, it.b].filter(Boolean);
  const name = (id) => (numericItems(T).find((x) => x.id === id) || { n: "?" }).n;
  const total = ids.reduce((s, id) => s + value(T, C, id), 0) + (+it.m || 0);
  const txt = (ids.length ? ids.map(name).join(" + ") : "Sin valores") + (+it.m ? " " + sg(+it.m) : "") + ` = ${total}`;
  return { total, txt };
}

// Notación de dados estándar para el motor (la que se manda a Dice+).
export function notation(T, val) {
  const mod = val ? `${val < 0 ? "-" : "+"}${Math.abs(val)}` : "";
  if (T.motor === "d20") return `1d20${mod}`;
  if (T.motor === "reserva") return `${Math.max(1, val)}d10`;
  if (T.motor === "m2d6") return `2d6${mod}`;
  return "1d100";
}

// Lee los dados que devuelve Dice+ (result.groups[].dice[].value, solo los que cuentan).
export function diceFromDicePlus(result) {
  const groups = (result && result.groups) || [];
  return groups.flatMap((g) => (g.dice || []).filter((d) => d.kept !== false).map((d) => +d.value));
}

// Interpreta dados ya tirados según las reglas del motor.
export function interpret(T, val, dice) {
  if (T.motor === "d20") {
    const d = dice[0], t = d + val;
    return {
      dados: [d],
      resultado: t >= T.dif ? "Éxito" : "Fallo",
      detalle: `d20 ${d} ${sg(val)} = ${t} contra ${T.dif}${d === 20 ? " · 20 natural" : d === 1 ? " · 1 natural" : ""}.`,
    };
  }
  if (T.motor === "reserva") {
    const ds = [...dice].sort((a, b) => b - a), s = ds.filter((x) => x >= T.umbral).length;
    return { dados: ds, resultado: s >= T.dif ? "Éxito" : "Fallo", detalle: `${s} éxitos de ${T.dif} necesarios (${T.umbral}+ en cada dado).` };
  }
  if (T.motor === "m2d6") {
    const t = dice[0] + dice[1] + val;
    return {
      dados: dice.slice(0, 2),
      resultado: t >= 10 ? "10+ Éxito total" : t >= 7 ? "7–9 Éxito con coste" : "6− Fallo",
      detalle: `${dice[0]} + ${dice[1]} ${sg(val)} = ${t}.`,
    };
  }
  const d = dice[0];
  return {
    dados: [d],
    resultado: d === 100 ? "Pifia" : d <= Math.floor(val / 5) ? "Éxito extremo" : d <= Math.floor(val / 2) ? "Éxito difícil" : d <= val ? "Éxito" : "Fallo",
    detalle: `d100: ${d} contra ${val}%.`,
  };
}

const r = (n) => 1 + Math.floor(Math.random() * n);

// Dado interno, para cuando Dice+ no está en la sala.
export function localDice(T, val) {
  if (T.motor === "d20") return [r(20)];
  if (T.motor === "reserva") return Array.from({ length: Math.max(1, val) }, () => r(10));
  if (T.motor === "m2d6") return [r(6), r(6)];
  return [r(100)];
}
