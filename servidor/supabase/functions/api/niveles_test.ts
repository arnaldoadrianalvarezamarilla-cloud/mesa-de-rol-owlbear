import { assertEquals } from "jsr:@std/assert@1";
import { createHmac } from "node:crypto";
import { firmaValida, membresiaDeIdentidad, membresiaDeMiembro, nivelDe } from "./niveles.ts";

const cfg = { campana: "111", tiersHeroe: ["10"], tiersLeyenda: ["20"], admins: ["999"] };
const miembro = (estado: string, centavos: number, tiers: string[], campana = "111") => ({
  type: "member",
  attributes: { patron_status: estado, currently_entitled_amount_cents: centavos },
  relationships: { campaign: { data: { id: campana } }, currently_entitled_tiers: { data: tiers.map((id) => ({ id, type: "tier" })) }, user: { data: { id: "5" } } },
});

Deno.test("niveles por tier", () => {
  assertEquals(nivelDe(membresiaDeMiembro(miembro("active_patron", 300, ["10"])), cfg), "heroe");
  assertEquals(nivelDe(membresiaDeMiembro(miembro("active_patron", 600, ["20"])), cfg), "leyenda");
});
Deno.test("sin pago activo o de otra campaña = aventurero", () => {
  assertEquals(nivelDe(membresiaDeMiembro(miembro("declined_patron", 600, ["20"])), cfg), "aventurero");
  assertEquals(nivelDe(membresiaDeMiembro(miembro("active_patron", 600, ["20"], "222")), cfg), "aventurero");
  assertEquals(nivelDe(null, cfg), "aventurero");
});
Deno.test("sin tiers configurados decide por monto", () => {
  const c = { ...cfg, tiersHeroe: [], tiersLeyenda: [] };
  assertEquals(nivelDe(membresiaDeMiembro(miembro("active_patron", 300, [])), c), "heroe");
  assertEquals(nivelDe(membresiaDeMiembro(miembro("active_patron", 100, [])), c), "aventurero");
});
Deno.test("admin siempre leyenda", () => assertEquals(nivelDe(null, cfg, "999"), "leyenda"));
Deno.test("identidad elige la campaña correcta", () => {
  const id = { data: { id: "5" }, included: [miembro("active_patron", 600, ["20"], "222"), miembro("active_patron", 300, ["10"]), { type: "tier", id: "10" }] };
  assertEquals(nivelDe(membresiaDeIdentidad(id, "111"), cfg), "heroe");
});
Deno.test("firma HMAC-MD5", () => {
  const cuerpo = '{"data":{}}';
  const f = createHmac("md5", "secreto").update(cuerpo).digest("hex");
  assertEquals(firmaValida(f.toUpperCase(), f), true);
  assertEquals(firmaValida("00" + f.slice(2), f), false);
  assertEquals(firmaValida(null, f), false);
});
