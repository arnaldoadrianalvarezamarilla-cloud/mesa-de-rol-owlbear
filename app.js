import OBR from "https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm";
import { EJEMPLO, TEMAS, fixTemplate, value, formula } from "./sheet.js";
import { createDiceBridge } from "./dice.js";

// Guardado local del navegador (cada jugador guarda sus hojas y su personaje).
const KEY = "mesaderol-hojas-v1";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } };
const S = load() || { tpls: [structuredClone(EJEMPLO)], cur: 0, chars: {} };
const save = () => localStorage.setItem(KEY, JSON.stringify(S));

const $ = (q) => document.querySelector(q);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const T = () => S.tpls[S.cur] || S.tpls[0];
const C = () => (S.chars[T().id] ||= { v: {}, box: {} });

function render() {
  const t = T(), c = C(), th = TEMAS[t.tema] || TEMAS.noche;
  for (const k of ["bg", "ink", "ac", "card"]) document.documentElement.style.setProperty(`--${k}`, th[k]);
  $("#tpl").innerHTML = S.tpls.map((x, i) => `<option value="${i}" ${i === S.cur ? "selected" : ""}>${esc(x.nombre)}</option>`).join("");
  $("#hoja").innerHTML = t.secs.map((s) => `<section><h2>${esc(s.t)}</h2>${sec(t, c, s)}</section>`).join("");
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
  const t = T(), c = C(), first = t.secs.find((s) => s.tipo === "texto")?.items[0];
  return (first && c.v[first.id]) || "";
}

OBR.onReady(async () => {
  const dice = createDiceBridge(OBR, {
    onLog: (e, mine) => {
      addLog(e);
      if (!mine) OBR.notification.show(`${e.personaje || e.jugador}: ${e.etiqueta} → ${e.resultado}`, "INFO");
    },
  });
  const ok = await dice.checkDicePlus();
  $("#estado").textContent = ok ? "Dice+ conectado" : "Dado interno";
  $("#estado").classList.toggle("on", ok);

  async function tirar(etiqueta, valor) {
    try {
      const e = await dice.roll(T(), { etiqueta, valor, target: $("#target").value, personaje: nombrePersonaje() });
      if (e.via !== "Dice+") OBR.notification.show(`${etiqueta}: ${e.resultado}`, "SUCCESS");
    } catch (err) {
      OBR.notification.show(err.message, "ERROR");
    }
  }

  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b) return;
    const t = T(), c = C();
    if (b.dataset.punto) { const n = +b.dataset.n; c.v[b.dataset.punto] = value(t, c, b.dataset.punto) === n ? n - 1 : n; }
    else if (b.dataset.caja) { const n = +b.dataset.n; c.box[b.dataset.caja] = (c.box[b.dataset.caja] || 0) === n ? n - 1 : n; }
    else if (b.dataset.tirar) { const it = t.secs.flatMap((s) => s.items || []).find((i) => i.id === b.dataset.tirar); return tirar(it.n, value(t, c, it.id)); }
    else if (b.dataset.accion) { const it = t.secs.flatMap((s) => s.items || []).find((i) => i.id === b.dataset.accion); return tirar(it.n, formula(t, c, it).total); }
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
      S.tpls.splice(S.cur, 1); S.cur = 0;
    }
    else return;
    save(); render();
  });

  document.addEventListener("input", (ev) => {
    const id = ev.target.dataset.v;
    if (!id) return;
    C().v[id] = ev.target.value;
    save();
    // Recalcula fórmulas de acciones sin perder el foco del campo.
    document.querySelectorAll("[data-accion]").forEach((b) => {
      const it = T().secs.flatMap((s) => s.items || []).find((i) => i.id === b.dataset.accion);
      b.parentElement.querySelector("small").textContent = formula(T(), C(), it).txt;
    });
  });
  $("#tpl").addEventListener("change", (ev) => { S.cur = +ev.target.value; save(); render(); });

  render();
});
