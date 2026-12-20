// Importar personajes (0.38, pedido de la comunidad): desde D&D Beyond (enlace o .json) o desde un PDF
// rellenable (la hoja oficial de 5.ª edición o el PDF que exporta D&D Beyond). El resultado es un
// personaje nuevo de esta extensión (☰ → Mis personajes); se revisa y se ajusta con «Editar personaje».
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const norm = (s) => String(s ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
let avisar = () => {}, estado = "", previa = null;

const CLASES = { barbarian: "barbaro", barbaro: "barbaro", bard: "bardo", bardo: "bardo", cleric: "clerigo", clerigo: "clerigo", druid: "druida", druida: "druida",
  fighter: "guerrero", guerrero: "guerrero", monk: "monje", monje: "monje", paladin: "paladin", ranger: "explorador", explorador: "explorador",
  rogue: "picaro", picaro: "picaro", sorcerer: "hechicero", hechicero: "hechicero", warlock: "brujo", brujo: "brujo", wizard: "mago", mago: "mago" };
const ESPECIES = { human: "Humano", elf: "Elfo", dwarf: "Enano", halfling: "Mediano", dragonborn: "Dracónido", gnome: "Gnomo", tiefling: "Tiflin", halforc: "Semiorco",
  halfelf: "Semielfo", orc: "Orco", goliath: "Goliat", aasimar: "Aasimar" };
const HAB = { acrobatics: "acro", athletics: "atle", arcana: "arca", deception: "enga", history: "hist", insight: "insi", intimidation: "inti", investigation: "inve",
  medicine: "medi", nature: "natu", perception: "perc", persuasion: "pers", religion: "reli", sleightofhand: "mano", stealth: "sigi", survival: "supe",
  acrobacias: "acro", atletismo: "atle", arcanos: "arca", engano: "enga", historia: "hist", perspicacia: "insi", intimidacion: "inti", investigacion: "inve",
  medicina: "medi", naturaleza: "natu", percepcion: "perc", juegodemanos: "mano", sigilo: "sigi", supervivencia: "supe" };
const AB = ["fue", "des", "con", "int", "sab", "car"];
const NOMBRE = { barbaro: "Bárbaro", bardo: "Bardo", clerigo: "Clérigo", druida: "Druida", guerrero: "Guerrero", monje: "Monje", paladin: "Paladín", explorador: "Explorador", picaro: "Pícaro", hechicero: "Hechicero", brujo: "Brujo", mago: "Mago" };
const AB_EN = { strength: 0, dexterity: 1, constitution: 2, intelligence: 3, wisdom: 4, charisma: 5 };
const DANO = { slashing: "cortante", piercing: "perforante", bludgeoning: "contundente", fire: "fuego", cold: "frío", lightning: "relámpago", thunder: "trueno", acid: "ácido", poison: "veneno", necrotic: "necrótico", radiant: "radiante", force: "fuerza", psychic: "psíquico" };
// Primero el nombre exacto; si no, el más largo que coincida al final («Half-Elf» es Semielfo, no Elfo).
const especieDe = (t) => { const k = norm(t); if (ESPECIES[k]) return ESPECIES[k]; const en = Object.keys(ESPECIES).sort((a, b) => b.length - a.length).find((e) => k.endsWith(e)); return en ? ESPECIES[en] : String(t || "").slice(0, 40); };
let lecturaPdf = 0;
const pb = (nv) => 2 + Math.floor((Math.max(1, nv) - 1) / 4);
const md = (v) => Math.floor((v - 10) / 2);
const sg = (n) => (n >= 0 ? "+" : "") + n;
const uid = () => Math.random().toString(36).slice(2, 10);

// "Fighter 3 / Rogue 2", "Guerrero 3" → [{k:"guerrero", nv:3}, …]
function clasesDeTexto(t) {
  const out = []; for (const m of String(t || "").matchAll(/([A-Za-zÁÉÍÓÚáéíóúñÑ]+)[^0-9/]*?(\d+)/g)) { const k = CLASES[norm(m[1])]; if (k) out.push({ k, nv: +m[2] }); }
  return out;
}
function armarHoja({ nombre, especie, clases, ab, sk, dano = 0, tmp = 0, edicion, armas = [], equipo = [], notas = [], monedas = null, trasfondo = "" }) {
  clases = clases.length ? clases : [{ k: "guerrero", nv: 1 }];
  const nivel = Math.max(1, Math.min(20, clases.reduce((q, c) => q + c.nv, 0)));
  const mcNiv = clases.length > 1 ? clases.flatMap((c) => Array(c.nv).fill(c.k)) : undefined;
  const hoja = { nombre: String(nombre || "Personaje importado").slice(0, 60), especie: especie || "", clase: clases[0].k, nivel, edicion: edicion || "2024",
    ab: Object.fromEntries(AB.map((k, i) => [k, Math.max(1, Math.min(30, +ab[i] || 10))])), sk: [...new Set(sk)], dano: Math.max(0, dano || 0), tmp: Math.max(0, tmp || 0),
    usados: [0, 0, 0, 0, 0, 0, 0, 0, 0], rec: [], log: [], ...(mcNiv ? { mcNiv } : {}) };
  const extra = { trasfondo: trasfondo ? { trasfondo: String(trasfondo).slice(0, 120) } : {}, inventario: { equipo: equipo.map((o) => ({ id: uid(), nombre: String(o.nombre).slice(0, 80), cant: Math.max(1, +o.cant || 1), nota: "", equipado: !!o.equipado })), otras: "", ...(monedas ? { monedas } : {}) },
    armas: armas.map((a) => ({ nombre: String(a.nombre).slice(0, 60), ataque: a.ataque ?? "", dano: a.dano || "", tipo: a.tipo || "", props: a.props || "" })),
    grupos: notas.length ? [{ id: uid(), nombre: "Importado", tipo: "Otro", desc: "Rasgos y notas traídos de la hoja original. Revísalos y muévelos a su grupo.", rasgos: notas.slice(0, 60).map(([n, d]) => ({ id: uid(), nombre: String(n).slice(0, 80), sub: "", desc: String(d || "").slice(0, 1200), usos: 0, recarga: "—" })) }] : [] };
  return { hoja, extra };
}

// ---------- D&D Beyond (JSON del servicio de personajes) ----------
function desdeBeyond(j, edicion) {
  const c = j?.data || j; if (!c || !Array.isArray(c.stats)) throw new Error("Ese JSON no parece un personaje de D&D Beyond.");
  const mods = Object.values(c.modifiers || {}).flat().filter(Boolean);
  const ab = [0, 1, 2, 3, 4, 5].map((i) => {
    const id = i + 1, ov = c.overrideStats?.find((s) => s.id === id)?.value; if (ov) return ov;
    const base = c.stats.find((s) => s.id === id)?.value || 10, bon = c.bonusStats?.find((s) => s.id === id)?.value || 0;
    const sub = Object.keys(AB_EN)[i] + "-score";
    return base + bon + mods.filter((m) => m.type === "bonus" && m.subType === sub).reduce((q, m) => q + (+m.value || 0), 0);
  });
  const sk = mods.filter((m) => m.type === "proficiency" || m.type === "expertise").map((m) => HAB[norm(m.subType)]).filter(Boolean);
  const clases = (c.classes || []).sort((a, b) => (b.isStartingClass ? 1 : 0) - (a.isStartingClass ? 1 : 0)).map((k) => { const nom = k.definition?.name, cl = CLASES[norm(nom)]; if (!cl) throw new Error(`La clase «${nom || "sin nombre"}» no está en la extensión (solo las 12 del SRD).`); return { k: cl, nv: +k.level || 1 }; });
  const nivel = clases.reduce((q, x) => q + x.nv, 0) || 1, prof = pb(nivel);
  const armas = [], equipo = [];
  for (const it of c.inventory || []) {
    const d = it.definition || {}; if (!d.name) continue;
    equipo.push({ nombre: d.name, cant: it.quantity || 1, equipado: !!it.equipped });
    if (d.damage?.diceString && d.filterType === "Weapon") {
      const fin = (d.properties || []).some((p) => /finesse/i.test(p.name)), dist = d.attackType === 2;
      const m = dist ? md(ab[1]) : fin ? Math.max(md(ab[0]), md(ab[1])) : md(ab[0]);
      armas.push({ nombre: d.name, ataque: String(m + prof), dano: d.damage.diceString + (m ? sg(m) : ""), tipo: DANO[norm(d.damageType)] || d.damageType || "", props: (d.properties || []).map((p) => p.name).join(", ") });
    }
  }
  const notas = [];
  for (const k of c.classes || []) for (const f of k.classFeatures || []) if (f.definition?.name && (f.definition.requiredLevel || 1) <= k.level) notas.push([f.definition.name, (f.definition.snippet || f.definition.description || "").replace(/<[^>]+>/g, "").slice(0, 600)]);
  for (const f of c.feats || []) if (f.definition?.name) notas.push([f.definition.name, (f.definition.snippet || f.definition.description || "").replace(/<[^>]+>/g, "").slice(0, 600)]);
  if (c.notes?.backstory) notas.push(["Historia", String(c.notes.backstory).slice(0, 1200)]);
  const cur = c.currencies || {};
  return armarHoja({ nombre: c.name, especie: especieDe(c.race?.baseRaceName || c.race?.fullName), clases, ab, sk, dano: c.removedHitPoints, tmp: c.temporaryHitPoints, edicion,
    armas, equipo, notas, trasfondo: c.background?.definition?.name || "", monedas: { pc: +cur.cp || 0, pp: +cur.sp || 0, pe: +cur.ep || 0, po: +cur.gp || 0, ppt: +cur.pp || 0 } });
}

// ---------- PDF rellenable ----------
async function camposPdf(buf) {
  const { PDFDocument } = await import("https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/+esm");
  const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
  const out = {};
  for (const f of doc.getForm().getFields()) {
    const n = f.getName(); let v = "";
    try { v = typeof f.getText === "function" ? f.getText() || "" : typeof f.isChecked === "function" ? (f.isChecked() ? "✔" : "") : typeof f.getSelected === "function" ? String(f.getSelected() || "") : ""; } catch {}
    out[norm(n)] = v;
  }
  if (!Object.keys(out).length) throw new Error("Ese PDF no tiene campos rellenables (¿es un escaneo o una imagen?).");
  return out;
}
// Casillas de competencia de la hoja oficial (5E_CharacterSheet_Fillable): Check Box 23…40.
const CASILLAS = { 23: "acro", 25: "arca", 26: "atle", 27: "enga", 28: "hist", 29: "insi", 30: "inti", 31: "inve", 32: "medi", 33: "natu", 34: "perc", 36: "pers", 37: "reli", 38: "mano", 39: "sigi", 40: "supe" };
function desdePdf(f, edicion) {
  const v = (...ks) => { for (const k of ks) { const x = f[norm(k)]; if (x) return x; } return ""; };
  const num = (...ks) => parseInt(String(v(...ks)).replace(/[^\d-]/g, ""), 10);
  const ab = [["STR", "FUE", "Fuerza"], ["DEX", "DES", "Destreza"], ["CON", "Constitucion"], ["INT", "Inteligencia"], ["WIS", "SAB", "Sabiduria"], ["CHA", "CAR", "Carisma"]].map((ks) => num(...ks) || 10);
  const sk = Object.entries(CASILLAS).filter(([n]) => f[norm("Check Box " + n)]).map(([, k]) => k);
  for (const [nombre, k] of Object.entries(HAB)) { const x = f[norm(nombre + "Prof")] || f[norm(nombre + "Check")]; if (x) sk.push(k); }
  const pgMax = num("HPMax", "PGMax"), pgAct = num("HPCurrent", "PGActuales");
  const armas = [];
  for (const [n, a, d] of [["Wpn Name", "Wpn1 AtkBonus", "Wpn1 Damage"], ["Wpn Name 2", "Wpn2 AtkBonus", "Wpn2 Damage"], ["Wpn Name 3", "Wpn3 AtkBonus", "Wpn3 Damage"]]) {
    const nom = v(n); if (!nom) continue;
    const dn = /(\d+d\d+(?:\s*[+-]\s*\d+)?)/i.exec(v(d))?.[1]?.replace(/\s+/g, "") || "", tp = Object.entries(DANO).find(([en]) => norm(v(d)).includes(en))?.[1] || "";
    armas.push({ nombre: nom, ataque: String(parseInt(v(a).replace(/[^\d-]/g, ""), 10) || ""), dano: dn, tipo: tp });
  }
  const equipo = String(v("Equipment", "Equipo")).split(/\n|,/).map((x) => x.trim()).filter(Boolean).slice(0, 40).map((nombre) => ({ nombre, cant: 1 }));
  const notas = [["Rasgos y aptitudes", v("Features and Traits", "Features & Traits", "FeaturesTraits1")], ["Rasgos de personalidad", v("PersonalityTraits", "PersonalityTraits ")], ["Ideales", v("Ideals")], ["Vínculos", v("Bonds")], ["Defectos", v("Flaws")]].filter(([, d]) => d);
  const nombre = v("CharacterName", "CharacterName 2", "Nombre", "NombrePersonaje");
  if (!nombre && !num("STR", "FUE")) throw new Error("No reconozco este PDF: usa la hoja oficial rellenable de 5.ª edición o el PDF que exporta D&D Beyond.");
  return armarHoja({ nombre, especie: especieDe(v("Race", "Race ", "Especie", "Raza")), clases: clasesDeTexto(v("ClassLevel", "Class Level", "ClaseNivel", "Clase")), ab, sk,
    dano: pgMax && Number.isFinite(pgAct) ? pgMax - pgAct : 0, edicion, armas, equipo, notas, trasfondo: v("Background", "Trasfondo") });
}

// ---------- Ventana ----------
function capa() {
  let c = document.getElementById("mr-imp-capa");
  if (!c) { c = document.createElement("div"); c.id = "mr-imp-capa"; c.className = "mr-capa"; c.hidden = true; document.body.appendChild(c); }
  return c;
}
const ED = () => document.querySelector("[data-mr-imp-ed]")?.value || "2024";
function pintar() {
  const p = previa?.hoja;
  capa().innerHTML = `<div class="mr-ventana mr-imp" role="dialog" aria-label="Importar personaje"><div class="mr-pj-cab"><h2>📥 Importar personaje</h2><button type="button" data-mr-imp-cerrar aria-label="Cerrar">✕</button></div>
    <label class="mr-campo"><span>Reglas del personaje</span><select data-mr-imp-ed><option value="2024">2024 (SRD 5.2)</option><option value="2014" ${ED() === "2014" ? "selected" : ""}>2014 (SRD 5.1)</option></select></label>
    <h3>Desde D&amp;D Beyond</h3>
    <p class="mr-nota">El personaje tiene que ser público (en D&amp;D Beyond: Editar → Preferencias → Privacidad → Público).</p>
    <div class="mr-fila"><input data-mr-imp-url placeholder="https://www.dndbeyond.com/characters/12345678" style="flex:1"><button type="button" data-mr-imp-ddb>Traer</button></div>
    <details><summary>Si no funciona: pegar el JSON</summary>
      <p class="mr-nota">Abre <span data-mr-imp-json-url>character-service.dndbeyond.com/character/v5/character/<b>TU-NÚMERO</b></span> en otra pestaña, copia todo el texto y pégalo aquí.</p>
      <textarea data-mr-imp-json rows="4" placeholder='{"id":…,"success":true,"data":{…}}'></textarea><button type="button" data-mr-imp-json-ok>Leer el JSON</button></details>
    <h3>Desde un PDF rellenable</h3>
    <p class="mr-nota">La hoja oficial de 5.ª edición rellenada en el ordenador, o el PDF que descarga D&amp;D Beyond.</p>
    <input type="file" accept="application/pdf,.pdf" data-mr-imp-pdf>
    ${estado ? `<p class="mr-cta-msg" aria-live="polite">${esc(estado)}</p>` : ""}
    ${p ? `<div class="mr-imp-previa"><h3>${esc(p.nombre)}</h3><p>${esc(p.especie || "—")} · ${esc(p.mcNiv ? [...new Set(p.mcNiv)].map((k) => `${NOMBRE[k]} ${p.mcNiv.filter((x) => x === k).length}`).join(" / ") : `${NOMBRE[p.clase]} ${p.nivel}`)} · reglas ${esc(p.edicion)}</p>
      <p><small>${AB.map((k) => `${k.toUpperCase()} ${p.ab[k]}`).join(" · ")}</small></p>
      <p><small>${p.sk.length} competencias · ${previa.extra.armas.length} armas · ${previa.extra.inventario.equipo.length} objetos · ${previa.extra.grupos[0]?.rasgos.length || 0} rasgos y notas</small></p>
      <div class="mr-fila"><button type="button" class="mr-dc-ok" data-mr-imp-crear>Crear este personaje</button></div>
      <p class="mr-nota">Los nombres que vienen en inglés quedan como están. Después revisa la hoja con «Editar personaje» (PG máximos, conjuros y rasgos de clase).</p></div>` : ""}</div>`;
  capa().hidden = false;
}
const idDe = (t) => /(\d{5,})/.exec(String(t || ""))?.[1] || "";
async function traerDdb(url) {
  const id = idDe(url); if (!id) throw new Error("Pega el enlace del personaje (termina en un número).");
  const r = await fetch(`https://character-service.dndbeyond.com/character/v5/character/${id}`, { headers: { accept: "application/json" } });
  if (!r.ok) throw new Error(r.status === 403 || r.status === 404 ? "D&D Beyond no lo deja ver: ¿el personaje es público?" : `D&D Beyond respondió ${r.status}.`);
  return r.json();
}

export function iniciarImportar(o = {}) {
  avisar = o.avisar || avisar;
  window.__menuExtra = window.__menuExtra || [];
  window.__menuExtra.push(() => (document.body.dataset.sys === "d20" ? `<button data-mr-importar>📥 Importar personaje (D&amp;D Beyond, PDF)</button>` : ""));
  document.addEventListener("click", async (ev) => {
    const t = ev.target;
    if (t.closest("[data-mr-importar]")) { document.getElementById("mr-menu")?.setAttribute("hidden", ""); estado = ""; previa = null; return pintar(); }
    if (!capa().contains(t)) return;
    if (t === capa() || t.closest("[data-mr-imp-cerrar]")) { capa().hidden = true; return; }
    if (t.closest("[data-mr-imp-ddb]")) {
      const url = document.querySelector("[data-mr-imp-url]")?.value, ed = ED();
      estado = "Pidiendo el personaje a D&D Beyond…"; pintar();
      try { previa = desdeBeyond(await traerDdb(url), ed); estado = ""; }
      catch (e) { previa = null; estado = (e instanceof TypeError ? "El navegador no deja leer D&D Beyond desde aquí." : e.message) + " Usa «pegar el JSON» de abajo."; }
      pintar(); const d = capa().querySelector("details"); if (d && !previa) { d.open = true; const s = capa().querySelector("[data-mr-imp-json-url]"); const id = idDe(url); if (s && id) s.innerHTML = `<a href="https://character-service.dndbeyond.com/character/v5/character/${id}" target="_blank" rel="noopener">character-service.dndbeyond.com/character/v5/character/${id}</a>`; }
      return;
    }
    if (t.closest("[data-mr-imp-json-ok]")) {
      try { previa = desdeBeyond(JSON.parse(document.querySelector("[data-mr-imp-json]").value), ED()); estado = ""; }
      catch (e) { previa = null; estado = e instanceof SyntaxError ? "Ese texto no es JSON: copia todo, desde la primera llave." : e.message; }
      return pintar();
    }
    if (t.closest("[data-mr-imp-crear]") && previa) {
      const pj = window.__personajes; if (!pj?.importarHoja) return;
      try { const n = pj.importarHoja(previa.hoja, previa.extra); capa().hidden = true; avisar(`«${n}» importado. Revísalo con «Editar personaje».`); previa = null; }
      catch (e) { estado = e.message || String(e); pintar(); }
    }
  });
  document.addEventListener("change", async (ev) => {
    const f = ev.target.closest?.("[data-mr-imp-pdf]"); if (!f?.files?.[0]) return;
    estado = "Leyendo el PDF…"; const ed = ED(), turno = ++lecturaPdf; pintar();
    let r = null, err = "";
    try { r = desdePdf(await camposPdf(await f.files[0].arrayBuffer()), ed); } catch (e) { err = e.message || "No pude leer ese PDF."; }
    if (turno !== lecturaPdf) return; // se eligió otro PDF mientras tanto: gana el último
    previa = r; estado = err; pintar();
  });
}
// Para pruebas
export const _prueba = { desdeBeyond, desdePdf, clasesDeTexto };
