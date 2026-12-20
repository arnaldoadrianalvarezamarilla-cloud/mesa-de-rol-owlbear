import OBR from "https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm";
import { EJEMPLO, TEMAS, MOTORES, fixTemplate, value, formula, numericItems, uid } from "./sheet.js?v=0.38.1";
import { createDiceBridge } from "./dice.js?v=0.38.1";

const KEY = "mesaderol-hojas-v1";
const ROOM_KEY = "rodeo.mesaderol.hojas/datos";
const TIPOS = { texto: "Texto libre", puntos: "Puntos", numeros: "Números", contador: "Casillas", acciones: "Acciones y poderes" };

const $ = (q) => document.querySelector(q);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clone = (o) => JSON.parse(JSON.stringify(o));

// ---------- Guardado ----------
// Dentro de Owlbear la hoja vive en un iframe de otro dominio. Algunos navegadores
// (Brave, Safari, Chrome con cookies de terceros bloqueadas) no dejan usar localStorage ahí.
// Si falla, se guarda en los datos de la sala de Owlbear, separado por jugador.
let S = { tpls: [clone(EJEMPLO)], cur: 0, chars: {}, modo: "jugar" };
let storage = "memoria";
let playerKey = "";

function localOk() {
  try { localStorage.setItem(KEY + "-test", "1"); localStorage.removeItem(KEY + "-test"); return true; } catch { return false; }
}

async function loadState() {
  if (localOk()) {
    storage = "navegador";
    try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && Array.isArray(d.tpls) && d.tpls.length) S = d; } catch {}
    return;
  }
  storage = "sala";
  const meta = await OBR.room.getMetadata();
  const all = meta[ROOM_KEY] || {};
  if (all[playerKey] && Array.isArray(all[playerKey].tpls)) S = all[playerKey];
}

let saveTimer;
function save() {
  S.tpls.forEach((t) => fixTemplate(t));
  if (storage === "navegador") {
    try { localStorage.setItem(KEY, JSON.stringify(S)); return flag("Guardado"); }
    catch { storage = "sala"; }
  }
  if (storage === "sala") {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      try {
        const meta = await OBR.room.getMetadata();
        const all = { ...(meta[ROOM_KEY] || {}), [playerKey]: S };
        const size = new Blob([JSON.stringify(all)]).size;
        if (size > 15000) return flag("Sin espacio en la sala: exporta tus hojas", true);
        await OBR.room.setMetadata({ [ROOM_KEY]: all });
        flag("Guardado en la sala");
      } catch (e) { flag("No se pudo guardar: " + e.message, true); }
    }, 400);
  }
}

function flag(txt, error = false) {
  const el = $("#guardado");
  el.textContent = txt;
  el.classList.toggle("err", error);
}

const T = () => S.tpls[S.cur] || S.tpls[0];
const C = () => ((S.chars ||= {})[T().id] ||= { v: {}, box: {} });

// ---------- Vista Jugar ----------
function render() {
  const t = T(), c = C(), th = TEMAS[t.tema] || TEMAS.noche;
  for (const k of ["bg", "ink", "ac", "card"]) document.documentElement.style.setProperty(`--${k}`, th[k]);
  $("#tpl").innerHTML = S.tpls.map((x, i) => `<option value="${i}" ${i === S.cur ? "selected" : ""}>${esc(x.nombre)}</option>`).join("");
  document.querySelectorAll("[data-modo]").forEach((b) => b.classList.toggle("pri", b.dataset.modo === S.modo));
  $("#tirada").hidden = S.modo !== "jugar";
  $("#hoja").innerHTML = S.modo === "jugar"
    ? t.secs.map((s) => `<section><h2>${esc(s.t)}</h2>${sec(t, c, s)}</section>`).join("")
    : diseno(t);
}

function sec(t, c, s) {
  if (s.tipo === "texto")
    return `<div class="grid">${s.items.map((i) => `<label class="tx">${esc(i.n)}<input data-v="${esc(i.id)}" value="${esc(c.v[i.id])}"></label>`).join("")}</div>`;
  if (s.tipo === "puntos")
    return s.items.map((i) => {
      const v = value(t, c, i.id);
      return `<div class="stat"><button class="nm" data-tirar="${esc(i.id)}" title="Tirar ${esc(i.n)}">${esc(i.n)}</button><span class="dots">${Array.from({ length: s.max }, (_, k) =>
        `<button class="${k < v ? "on" : ""}" data-punto="${esc(i.id)}" data-n="${k + 1}" aria-label="${esc(i.n)} ${k + 1}"></button>`).join("")}</span></div>`;
    }).join("");
  if (s.tipo === "numeros")
    return s.items.map((i) => `<div class="stat"><button class="nm" data-tirar="${esc(i.id)}">${esc(i.n)}</button><input class="num" type="number" data-v="${esc(i.id)}" value="${esc(c.v[i.id])}" placeholder="${value(t, c, i.id)}"></div>`).join("");
  if (s.tipo === "contador") {
    const n = c.box[s.id] || 0;
    return `<div class="boxes">${Array.from({ length: s.max }, (_, k) => `<button class="${k < n ? "on" : ""}" data-caja="${esc(s.id)}" data-n="${k + 1}" aria-label="${esc(s.t)} ${k + 1}"></button>`).join("")}</div>`;
  }
  return s.items.map((i) => `<div class="act"><div><h3>${esc(i.n)}</h3>${i.desc ? `<p>${esc(i.desc)}</p>` : ""}<small>${esc(formula(t, c, i).txt)}</small></div><button class="pri" data-accion="${esc(i.id)}">Tirar</button></div>`).join("");
}

// ---------- Vista Diseñar ----------
const opt = (pairs, cur) => pairs.map(([v, n]) => `<option value="${esc(v)}" ${String(v) === String(cur) ? "selected" : ""}>${esc(n)}</option>`).join("");

function diseno(t) {
  const nums = [["", "—"], ...numericItems(t).map((i) => [i.id, i.n])];
  const head = `<section><h2>Hoja</h2>
    <label class="tx">Nombre de la hoja<input data-d="nombre" value="${esc(t.nombre)}"></label>
    <div class="grid">
      <label class="tx">Motor de tiradas<select data-d="motor">${opt(Object.entries(MOTORES), t.motor)}</select></label>
      <label class="tx">Tema<select data-d="tema">${opt(Object.keys(TEMAS).map((k) => [k, k[0].toUpperCase() + k.slice(1)]), t.tema)}</select></label>
      ${t.motor === "d20" || t.motor === "reserva" ? `<label class="tx">${t.motor === "d20" ? "Dificultad" : "Éxitos necesarios"}<input type="number" data-d="dif" value="${t.dif}"></label>` : ""}
      ${t.motor === "reserva" ? `<label class="tx">Éxito desde (en cada d10)<input type="number" min="2" max="10" data-d="umbral" value="${t.umbral}"></label>` : ""}
    </div></section>`;
  const secs = t.secs.map((s, si) => `<section class="ds"><div class="row">
      <input data-s="${si}" data-f="t" value="${esc(s.t)}" aria-label="Título de la sección" class="grow">
      <span class="pill">${TIPOS[s.tipo]}</span>
      ${s.max != null ? `<label class="hint">máx <input class="num" type="number" min="1" max="12" data-s="${si}" data-f="max" value="${s.max}"></label>` : ""}
      <button data-up="${si}" title="Subir" aria-label="Subir sección">↑</button>
      <button data-delsec="${si}" title="Quitar sección" aria-label="Quitar sección">✕</button></div>
      ${(s.items || []).map((it, ii) => s.tipo === "acciones"
        ? `<div class="dact"><div class="row"><input class="grow" data-s="${si}" data-i="${ii}" data-f="n" value="${esc(it.n)}" aria-label="Nombre del poder"><button data-delit="${si}:${ii}" aria-label="Quitar">✕</button></div>
           <textarea data-s="${si}" data-i="${ii}" data-f="desc" placeholder="Qué hace">${esc(it.desc)}</textarea>
           <div class="row"><select data-s="${si}" data-i="${ii}" data-f="a" aria-label="Primer valor">${opt(nums, it.a)}</select> +
           <select data-s="${si}" data-i="${ii}" data-f="b" aria-label="Segundo valor">${opt(nums, it.b)}</select> +
           <input class="num" type="number" data-s="${si}" data-i="${ii}" data-f="m" value="${it.m}" aria-label="Modificador"></div></div>`
        : `<div class="row"><input class="grow" data-s="${si}" data-i="${ii}" data-f="n" value="${esc(it.n)}" aria-label="Nombre del campo"><button data-delit="${si}:${ii}" aria-label="Quitar">✕</button></div>`).join("")}
      ${s.tipo !== "contador" ? `<button data-addit="${si}">+ ${s.tipo === "acciones" ? "Poder" : "Campo"}</button>` : ""}
    </section>`).join("");
  const add = `<section><h2>Añadir sección</h2><div class="row"><select id="nuevotipo" class="grow">${opt(Object.entries(TIPOS), "puntos")}</select><button data-addsec class="pri">Añadir</button></div>
    <div class="row" style="margin-top:8px"><button data-nueva>Hoja nueva en blanco</button><button data-dup>Duplicar esta hoja</button></div></section>
    <section><h2>Copia de seguridad</h2><p class="hint">Copia este texto para guardarlo fuera o pasárselo a tu grupo.</p><textarea readonly id="exp">${esc(JSON.stringify(t))}</textarea></section>`;
  return head + secs + add;
}

const NUEVA = {
  texto: () => ({ id: uid(), tipo: "texto", t: "Notas", items: [{ id: uid(), n: "Campo" }] }),
  puntos: () => ({ id: uid(), tipo: "puntos", t: "Atributos", max: 5, items: [{ id: uid(), n: "Atributo" }] }),
  numeros: () => ({ id: uid(), tipo: "numeros", t: "Valores", items: [{ id: uid(), n: "Valor" }] }),
  contador: () => ({ id: uid(), tipo: "contador", t: "Salud", max: 6 }),
  acciones: () => ({ id: uid(), tipo: "acciones", t: "Poderes", items: [{ id: uid(), n: "Poder", desc: "", a: "", b: "", m: 0 }] }),
};

// ---------- Registro de tiradas ----------
function addLog(e) {
  const log = $("#log");
  log.querySelector("p.hint")?.remove();
  const umbral = e.dados.length > 2 ? T().umbral : 0;
  const div = document.createElement("div");
  div.className = "ent";
  div.innerHTML = `<b>${esc(e.personaje || e.jugador)}</b> · ${esc(e.etiqueta)} <span class="hint">(${esc(e.notacion)}, ${esc(e.via)})</span><div class="dice">${e.dados.map((d) => `<span class="${umbral && d < umbral ? "miss" : ""}">${d}</span>`).join("")} <b>${esc(e.resultado)}</b></div><div class="hint">${esc(e.detalle)}</div>`;
  log.prepend(div);
  while (log.children.length > 20) log.lastChild.remove();
}

function nombrePersonaje() {
  const first = T().secs.find((s) => s.tipo === "texto")?.items[0];
  return (first && C().v[first.id]) || "";
}

OBR.onReady(async () => {
  playerKey = await OBR.player.getId();
  await loadState();
  flag(storage === "navegador" ? "Se guarda en este navegador" : "Se guarda en la sala");

  const dice = createDiceBridge(OBR, {
    onLog: (e, mine) => {
      addLog(e);
      if (!mine) OBR.notification.show(`${e.personaje || e.jugador}: ${e.etiqueta} → ${e.resultado}`, "INFO");
    },
  });
  dice.checkDicePlus().then((ok) => {
    $("#estado").textContent = ok ? "Dice+ conectado" : "Dado interno";
    $("#estado").classList.toggle("on", ok);
  });

  async function tirar(etiqueta, valor) {
    try {
      const e = await dice.roll(T(), { etiqueta, valor, target: $("#target").value, personaje: nombrePersonaje() });
      if (e.via !== "Dice+") OBR.notification.show(`${etiqueta}: ${e.resultado}`, "SUCCESS");
    } catch (err) { OBR.notification.show(err.message, "ERROR"); }
  }

  const items = () => T().secs.flatMap((s) => s.items || []);

  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b) return;
    const t = T(), c = C(), d = b.dataset;
    if (d.modo) { S.modo = d.modo; }
    else if (d.punto) { const n = +d.n; c.v[d.punto] = value(t, c, d.punto) === n ? n - 1 : n; }
    else if (d.caja) { const n = +d.n; c.box[d.caja] = (c.box[d.caja] || 0) === n ? n - 1 : n; }
    else if (d.tirar) { const it = items().find((i) => i.id === d.tirar); return tirar(it.n, value(t, c, it.id)); }
    else if (d.accion) { const it = items().find((i) => i.id === d.accion); return tirar(it.n, formula(t, c, it).total); }
    else if (d.addsec !== undefined) { t.secs.push(NUEVA[$("#nuevotipo").value]()); }
    else if (d.delsec) { if (!confirmar(b)) return; t.secs.splice(+d.delsec, 1); }
    else if (d.up) { const i = +d.up; if (i > 0) [t.secs[i - 1], t.secs[i]] = [t.secs[i], t.secs[i - 1]]; }
    else if (d.addit) { const s = t.secs[+d.addit]; s.items.push(s.tipo === "acciones" ? { id: uid(), n: "Poder nuevo", desc: "", a: "", b: "", m: 0 } : { id: uid(), n: "Campo nuevo" }); }
    else if (d.delit) { const [si, ii] = d.delit.split(":").map(Number); t.secs[si].items.splice(ii, 1); }
    else if (d.nueva !== undefined) { S.tpls.push({ id: uid(), nombre: "Hoja nueva", motor: "d20", umbral: 6, dif: 10, tema: "papel", secs: [NUEVA.texto()] }); S.cur = S.tpls.length - 1; S.modo = "disenar"; }
    else if (d.dup !== undefined) { const n = clone(t); n.id = uid(); n.nombre += " (copia)"; S.tpls.push(n); S.cur = S.tpls.length - 1; }
    else if (b.id === "importar") {
      try {
        const nt = fixTemplate(JSON.parse($("#json").value));
        const i = S.tpls.findIndex((x) => x.id === nt.id);
        if (i >= 0) S.tpls[i] = nt; else S.tpls.push(nt);
        S.cur = i >= 0 ? i : S.tpls.length - 1;
        $("#json").value = "";
        OBR.notification.show(`Hoja «${nt.nombre}» importada.`, "SUCCESS");
      } catch (err) { OBR.notification.show(`No se pudo importar: ${err.message}`, "ERROR"); return; }
    }
    else if (b.id === "borrar") {
      if (S.tpls.length <= 1) return OBR.notification.show("Tiene que quedar al menos una hoja.", "WARNING");
      if (!confirmar(b)) return;
      S.tpls.splice(S.cur, 1); S.cur = 0;
    }
    else return;
    save(); render();
  });

  // Borrar pide un segundo clic (sin ventanas emergentes, que Owlbear bloquea).
  function confirmar(b) {
    if (b.dataset.armado) return true;
    b.dataset.armado = "1"; const txt = b.textContent; b.textContent = "¿Seguro?";
    setTimeout(() => { delete b.dataset.armado; b.textContent = txt; }, 2500);
    return false;
  }

  // Cambios en campos: se guardan sin redibujar para no perder el foco.
  document.addEventListener("input", (ev) => {
    const el = ev.target, d = el.dataset, t = T();
    if (d.v) { C().v[d.v] = el.value; }
    else if (d.d) { t[d.d] = el.type === "number" ? +el.value : el.value; if (d.d === "nombre") $("#tpl").options[S.cur].text = el.value; }
    else if (d.s) {
      const s = t.secs[+d.s], target = d.i != null ? s.items[+d.i] : s;
      target[d.f] = el.type === "number" ? +el.value : el.value;
    }
    else return;
    save();
    if (S.modo === "jugar") document.querySelectorAll("[data-accion]").forEach((b) => {
      const it = items().find((i) => i.id === b.dataset.accion);
      b.parentElement.querySelector("small").textContent = formula(T(), C(), it).txt;
    });
  });
  // Cambios de selects que alteran la forma de la hoja: redibujar.
  document.addEventListener("change", (ev) => {
    const d = ev.target.dataset;
    if (ev.target.id === "tpl") { S.cur = +ev.target.value; save(); return render(); }
    if (d.d === "motor" || d.d === "tema" || d.f === "max" || d.f === "a" || d.f === "b") { save(); render(); }
  });

  render();
});
