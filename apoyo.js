// Apoyos entre jugadores (0.36): Bendecir, Guía, Resistencia e Inspiración bárdica.
// Quien lo lanza elige en una ventana a quién se lo da; a quien lo recibe le aparece en su hoja
// y el dado se suma solo a su siguiente tirada que corresponda (ataque, salvación o prueba).
// Bendecir dura mientras quien lo lanzó siga concentrado; los demás se gastan al usarse.
const CANAL = "rodeo.mesaderol.hojas/apoyo";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Math.random().toString(36).slice(2, 9);
const yLista = (l) => (l.length > 1 ? `${l.slice(0, -1).join(", ")} y ${l[l.length - 1]}` : l[0] || "");
const QUE = { ataque: "tiradas de ataque", salv: "salvaciones", prueba: "pruebas de característica y habilidad" };

function dadoBardo(D) {
  const mc = Array.isArray(D.mcNiv) && D.mcNiv.length ? D.mcNiv : Array(D.nivel || 1).fill(D.clase);
  const nv = mc.filter((k) => k === "bardo").length;
  return nv >= 15 ? "1d12" : nv >= 10 ? "1d10" : nv >= 5 ? "1d8" : "1d6";
}
// tipo → cómo funciona. conc: conjuro de concentración que lo mantiene.
export const TIPOS = {
  bendicion: { n: "Bendición", icono: "✨", max: 3, conc: "Bendecir", dado: () => "1d4", aplica: () => ["ataque", "salv"], usos: 0 },
  guia: { n: "Guía", icono: "🧭", max: 1, conc: "Guía", dado: () => "1d4", aplica: () => ["prueba"], usos: 1 },
  resistencia: { n: "Resistencia", icono: "🛡️", max: 1, conc: "Resistencia", dado: () => "1d4", aplica: (ed) => (ed === "2014" ? ["salv"] : []), usos: 1,
    nota: (ed) => (ed === "2014" ? "" : "Resta 1d4 al daño que recibas: pulsa «Usar» cuando te dañen.") },
  inspiracion: { n: "Inspiración bárdica", icono: "🎵", max: 1, dado: dadoBardo, aplica: () => ["ataque", "salv", "prueba"], usos: 1 },
};
const PROTO = { "Bendición": "bendicion", "Inspiración bárdica": "inspiracion" }; // acciones del prototipo
const CONJ = { Bendecir: "bendicion", "Guía": "guia", Resistencia: "resistencia" };

let OBR = null, avisar = () => {}, yo = "", miNombre = "";
let dados = []; // apoyos que di yo y dependen de mi concentración: { id, conc, para }
let pend = null; // ventana abierta: { tipo, dado, max, alDar }

const H = () => window.__hojas;
const lista = (D) => (Array.isArray(D.apoyos) ? D.apoyos : []);

// ---------- Recibir ----------
function recibir(a) {
  const D = H().getD(), t = TIPOS[a.tipo]; if (!t) return;
  if (lista(D).some((x) => x.id === a.id)) return;
  const nuevo = { id: a.id, tipo: a.tipo, dado: a.dado, de: a.de, aplica: t.aplica(D.edicion), usos: t.usos };
  // Un mismo tipo no se acumula: el nuevo sustituye al anterior.
  H().setD({ ...D, apoyos: [...lista(D).filter((x) => x.tipo !== a.tipo), nuevo] });
  avisar(`${a.de} te da ${t.n}: +${a.dado}${nuevo.aplica.length ? ` a tus ${yLista(nuevo.aplica.map((k) => QUE[k]))}` : ""}.`);
}
function quitar(id, motivo) {
  const D = H().getD(), a = lista(D).find((x) => x.id === id); if (!a) return;
  H().setD({ ...D, apoyos: lista(D).filter((x) => x.id !== id) });
  if (motivo) avisar(`${TIPOS[a.tipo]?.n || "Apoyo"} ${motivo}.`);
}

// ---------- Aplicar a una tirada ----------
// tipo: "ataque" | "salv" | "prueba". Tira el dado de cada apoyo que toque y avisa del total.
async function aplicar(tipo, total, etiqueta) {
  const D = H().getD(), vale = lista(D).filter((a) => (a.aplica || []).includes(tipo));
  if (!vale.length || !window.__tirarNotacionBase) return 0;
  let extra = 0;
  for (const a of vale) {
    const r = await window.__tirarNotacionBase(a.dado, `${TIPOS[a.tipo].icono} ${TIPOS[a.tipo].n} (de ${a.de}) · ${etiqueta}`);
    extra += +r?.total || 0;
  }
  const D2 = H().getD();
  H().setD({ ...D2, apoyos: lista(D2).map((a) => (vale.some((v) => v.id === a.id) && a.usos ? { ...a, usos: a.usos - 1 } : a)).filter((a) => a.usos !== 0 || !TIPOS[a.tipo].usos) });
  if (total != null) avisar(`${etiqueta}: ${total} + ${extra} de ${vale.map((a) => TIPOS[a.tipo].n).join(" y ")} = ${total + extra}.`);
  return extra;
}
const tipoDeEtiqueta = (l) => (/salvaci/i.test(l) ? "salv" : /ataque/i.test(l) ? "ataque" : /da[ñn]o|cura|pg|dado de golpe/i.test(l) ? null : "prueba");

// Envuelve la función de tiradas: tras cada 1d20 suma los apoyos que toquen.
let envuelto = false;
function envolver() {
  const f = window.__tirarNotacion; if (!f || f.__apoyo || envuelto) return;
  envuelto = true; // una sola vez: si otro módulo envuelve después, nos sigue llamando
  window.__tirarNotacionBase = f;
  const g = async (n, l = "") => {
    const r = await f(n, l);
    const es20 = /^1d20/i.test(String(n).replace(/\s+/g, "")), tipo = es20 ? tipoDeEtiqueta(l) : null;
    if (tipo && !/^(✨|🧭|🛡️|🎵)/.test(l)) { const x = await aplicar(tipo, r.total, l); if (x) return { ...r, total: r.total + x, apoyo: x }; }
    return r;
  };
  g.__apoyo = true; g.__sesion = f.__sesion; window.__tirarNotacion = g;
}
// Tiradas del prototipo (habilidades, salvaciones, acciones): puente.js llama a esto al terminar.
async function trasTirada(b) {
  const u = H().ultimo?.("d20"); if (!u || !b) return;
  if (b.dataset.a === "tirar") { const t = tipoDeEtiqueta(b.dataset.l || u.t || ""); if (t) await aplicar(t, u.n, u.t || b.dataset.l); }
  else if (b.dataset.a === "usar" && /ataque/i.test(u.x || "")) await aplicar("ataque", null, u.t);
}
// Acciones sin dados del prototipo (Bendición, Inspiración bárdica): abren la ventana.
function trasUsar(b) {
  const u = H().ultimo?.("d20"); if (!b || b.dataset.a !== "usar" || !u) return;
  const k = PROTO[u.t]; if (k) elegir(k);
}

// ---------- Ventana para elegir a quién ----------
function capa() {
  let c = document.getElementById("mr-apoyo-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-apoyo-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
export async function elegir(tipo, opts = {}) {
  const t = TIPOS[tipo]; if (!t) return;
  const D = H().getD(), dado = t.dado(D), max = opts.max || t.max;
  let jug = [];
  try { jug = (await OBR.party.getPlayers()).filter((p) => p.id !== yo); } catch {}
  pend = { tipo, dado, max, alDar: opts.alDar };
  const yoMismo = tipo !== "inspiracion"; // la inspiración bárdica es para otros
  capa().innerHTML = `<div class="mr-ventana mr-apoyo" role="dialog" aria-label="Dar ${esc(t.n)}">
    <h2>${t.icono} ¿A quién le das ${esc(t.n)}?</h2>
    <p>Suma <b>+${esc(dado)}</b>${t.aplica(D.edicion).length ? ` a sus ${yLista(t.aplica(D.edicion).map((k) => QUE[k]))}` : ""}${t.conc ? " mientras mantengas la concentración" : ""}. Elige hasta <b>${max}</b>.</p>
    <div class="mr-apoyo-l">${yoMismo ? `<label><input type="checkbox" value="__yo"> ${esc(D.nombre || "Yo")} (tú)</label>` : ""}
      ${jug.map((p) => `<label><input type="checkbox" value="${esc(p.id)}"> ${esc(p.name)}${p.role === "GM" ? " <small>(máster)</small>" : ""}</label>`).join("") || (yoMismo ? "" : "<p class='mr-nota'>No hay más jugadores conectados.</p>")}</div>
    <p class="mr-nota" id="mr-apoyo-msg"></p>
    <div class="mr-fila"><button type="button" class="mr-dc-ok" data-mr-apoyo-ok>Dar ${esc(t.n)}</button><button type="button" data-mr-apoyo-x>Cancelar</button></div></div>`;
  capa().hidden = false;
}
async function confirmar() {
  const c = capa(), marcados = [...c.querySelectorAll("input:checked")].map((i) => i.value), msg = c.querySelector("#mr-apoyo-msg");
  if (!marcados.length) { msg.textContent = "Marca al menos a una persona."; return; }
  if (marcados.length > pend.max) { msg.textContent = `Como mucho ${pend.max}.`; return; }
  const D = H().getD(), t = TIPOS[pend.tipo], a = { a: "dar", id: uid(), tipo: pend.tipo, dado: pend.dado, de: D.nombre || miNombre || "Un aliado" };
  const otros = marcados.filter((x) => x !== "__yo");
  if (otros.length) await OBR.broadcast.sendMessage(CANAL, { ...a, para: otros });
  if (marcados.includes("__yo")) recibir(a);
  if (t.conc) dados.push({ id: a.id, conc: t.conc, para: otros });
  pend.alDar?.();
  const nombres = [...c.querySelectorAll("input:checked")].map((i) => i.parentElement.textContent.trim().replace(/\s*\((tú|máster)\)$/, ""));
  avisar(`Das ${t.n} (+${a.dado}) a ${nombres.join(", ")}.`);
  c.hidden = true; pend = null;
}
// Si dejo de concentrarme en el conjuro, el apoyo se acaba para todos.
function vigilar() {
  if (!dados.length) return;
  const conc = H().getD().conc || "";
  for (const d of dados.filter((x) => x.conc !== conc)) {
    if (d.para.length) OBR.broadcast.sendMessage(CANAL, { a: "fin", id: d.id, para: d.para }).catch(() => {});
    quitar(d.id, "termina: ya no te concentras");
  }
  dados = dados.filter((x) => x.conc === conc);
}

// ---------- Tarjeta en la hoja (dentro de la de «En el mapa» no: va sola, solo si hay apoyos) ----------
export function apoyosHtml(D) {
  const l = lista(D); if (!l.length) return "";
  return `<div class="mr-apoyos">${l.map((a) => { const t = TIPOS[a.tipo] || { n: a.tipo, icono: "✨" }, nota = t.nota?.(D.edicion);
    return `<div class="mr-apoyo-chip"><span>${t.icono} <b>${esc(t.n)}</b> +${esc(a.dado)} <small>de ${esc(a.de)}${(a.aplica || []).length ? ` · se suma sola a tus ${yLista(a.aplica.map((k) => QUE[k]))}` : ""}${nota ? ` · ${esc(nota)}` : ""}</small></span>
      <button type="button" class="ghost" data-mr-apoyo-usar="${esc(a.id)}" title="Tirar el dado ahora">Usar</button><button type="button" class="ghost" data-mr-apoyo-quitar="${esc(a.id)}" aria-label="Quitar">✕</button></div>`; }).join("")}</div>`;
}
async function usarAhora(id) {
  const D = H().getD(), a = lista(D).find((x) => x.id === id); if (!a) return;
  const t = TIPOS[a.tipo], r = await window.__tirarNotacionBase?.(a.dado, `${t.icono} ${t.n} (de ${a.de})`);
  if (r) avisar(`${t.n}: +${r.total}${a.tipo === "resistencia" && D.edicion !== "2014" ? " de daño menos" : ""}.`);
  if (t.usos) quitar(id);
}

export function iniciarApoyo(obr, o = {}) {
  OBR = obr; avisar = o.avisar || avisar;
  window.__apoyosHtml = apoyosHtml;
  window.__apoyo = { elegir, conjuro: (n) => CONJ[n] || null, aplicar };
  window.__trasTirada = trasTirada;
  window.__trasUsar = trasUsar;
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-mr-apoyo-ok],[data-mr-apoyo-x],[data-mr-apoyo-usar],[data-mr-apoyo-quitar],[data-mr-apoyo-dar]"); if (!b) return;
    const d = b.dataset;
    if (d.mrApoyoOk !== undefined) confirmar().catch((e) => avisar(String(e.message || e)));
    else if (d.mrApoyoX !== undefined) { capa().hidden = true; pend = null; }
    else if (d.mrApoyoUsar) usarAhora(d.mrApoyoUsar);
    else if (d.mrApoyoQuitar) quitar(d.mrApoyoQuitar);
    else if (d.mrApoyoDar) {
      const rec = d.rec, D = H().getD(), max = +d.max || 0, gast = +(D.recursos || {})[rec] || 0;
      if (max && gast >= max) return avisar("No te quedan usos. Se recupera con un descanso.");
      elegir(d.mrApoyoDar, { alDar: () => { const D2 = H().getD(); H().setD({ ...D2, recursos: { ...(D2.recursos || {}), [rec]: (+(D2.recursos || {})[rec] || 0) + 1 } }); } });
    }
  });
  OBR.onReady(async () => {
    try { yo = await OBR.player.getId(); miNombre = await OBR.player.getName(); } catch {}
    OBR.broadcast.onMessage(CANAL, (ev) => {
      const m = ev.data || {}; if (!Array.isArray(m.para) || !m.para.includes(yo)) return;
      if (m.a === "dar") recibir(m);
      else if (m.a === "fin") quitar(m.id, `de ${m.de || "tu aliado"} termina`);
    });
    setTimeout(envolver, 2500); setInterval(() => { envolver(); vigilar(); }, 1000);
  });
}
