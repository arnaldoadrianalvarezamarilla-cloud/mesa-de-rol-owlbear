// Puente de tiradas con Owlbear Rodeo.
// 1) Si Dice+ está en la sala, le pide la tirada por su API de broadcast (dados 3D, todos los ven).
// 2) Si no, tira con el dado interno y avisa a la sala por un canal propio.
// Recibe el objeto OBR por parámetro para poder probarlo con un simulador.

import { notation, interpret, localDice, diceFromDicePlus, uid } from "./sheet.js?v=0.28.0";

export const SOURCE = "rodeo.mesaderol.hojas";
const CH_LOG = `${SOURCE}/tirada`;

// Cliente mínimo de Dice+: comprobar si está y pedir una tirada en notación estándar.
// Devuelve los valores de los dados en el orden de los grupos de la notación.
export function createDicePlusClient(OBR, { readyTimeout = 1000, rollTimeout = 20000 } = {}) {
  const pending = new Map();
  OBR.broadcast.onMessage(`${SOURCE}/roll-result`, ({ data }) => {
    const p = data && pending.get(data.rollId);
    if (!p) return;
    pending.delete(data.rollId); clearTimeout(p.timer);
    p.resolve(diceFromDicePlus(data.result));
  });
  OBR.broadcast.onMessage(`${SOURCE}/roll-error`, ({ data }) => {
    const p = data && pending.get(data.rollId);
    if (!p) return;
    pending.delete(data.rollId); clearTimeout(p.timer);
    p.reject(new Error(data.error || "Dice+ no pudo tirar."));
  });
  function check() {
    const requestId = uid();
    return new Promise((resolve) => {
      const timer = setTimeout(() => { off(); resolve(false); }, readyTimeout);
      const off = OBR.broadcast.onMessage("dice-plus/isReady", ({ data }) => {
        if (data && data.requestId === requestId && data.ready) { clearTimeout(timer); off(); resolve(true); }
      });
      OBR.broadcast.sendMessage("dice-plus/isReady", { requestId, timestamp: Date.now() }, { destination: "ALL" });
    });
  }
  async function roll(diceNotation, target = "everyone") {
    const player = { id: await OBR.player.getId(), name: await OBR.player.getName() };
    const rollId = uid() + uid();
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { pending.delete(rollId); reject(new Error("Dice+ no respondió a tiempo.")); }, rollTimeout);
      pending.set(rollId, { resolve, reject, timer });
      OBR.broadcast.sendMessage("dice-plus/roll-request", {
        rollId, playerId: player.id, playerName: player.name, rollTarget: target,
        diceNotation, showResults: true, timestamp: Date.now(), source: SOURCE,
      }, { destination: "ALL" });
    });
  }
  return { check, roll };
}

export function createDiceBridge(OBR, { onLog, readyTimeout = 1000, rollTimeout = 15000 } = {}) {
  const pending = new Map();
  let dicePlus = false;

  // Resultado de Dice+: solo atendemos los rollId que pedimos nosotros.
  OBR.broadcast.onMessage(`${SOURCE}/roll-result`, ({ data }) => {
    const p = data && pending.get(data.rollId);
    if (!p) return;
    pending.delete(data.rollId);
    clearTimeout(p.timer);
    p.resolve(diceFromDicePlus(data.result));
  });
  OBR.broadcast.onMessage(`${SOURCE}/roll-error`, ({ data }) => {
    const p = data && pending.get(data.rollId);
    if (!p) return;
    pending.delete(data.rollId);
    clearTimeout(p.timer);
    p.reject(new Error(data.error || "Dice+ no pudo tirar."));
  });

  // Interpretación de la tirada (éxito, fallo...) que llega de cualquier jugador.
  OBR.broadcast.onMessage(CH_LOG, ({ data }) => onLog && onLog(data, false));

  async function checkDicePlus() {
    const requestId = uid();
    dicePlus = await new Promise((resolve) => {
      const timer = setTimeout(() => { off(); resolve(false); }, readyTimeout);
      const off = OBR.broadcast.onMessage("dice-plus/isReady", ({ data }) => {
        if (data && data.requestId === requestId && data.ready) { clearTimeout(timer); off(); resolve(true); }
      });
      OBR.broadcast.sendMessage("dice-plus/isReady", { requestId, timestamp: Date.now() }, { destination: "ALL" });
    });
    return dicePlus;
  }

  function askDicePlus(diceNotation, target, player) {
    const rollId = uid() + uid();
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { pending.delete(rollId); reject(new Error("Dice+ no respondió a tiempo.")); }, rollTimeout);
      pending.set(rollId, { resolve, reject, timer });
      OBR.broadcast.sendMessage(
        "dice-plus/roll-request",
        {
          rollId,
          playerId: player.id,
          playerName: player.name,
          rollTarget: target, // everyone | self | dm | gm_only
          diceNotation,
          showResults: true,
          timestamp: Date.now(),
          source: SOURCE,
        },
        { destination: "ALL" }
      );
    });
  }

  // Tira una acción de la hoja y devuelve la entrada del registro.
  async function roll(T, { etiqueta, valor, target = "everyone", personaje = "" }) {
    const player = { id: await OBR.player.getId(), name: await OBR.player.getName() };
    const diceNotation = notation(T, valor);
    let dados, via = "interno";
    if (dicePlus) {
      try {
        dados = await askDicePlus(diceNotation, target, player);
        via = "Dice+";
      } catch (e) {
        OBR.notification.show(`${e.message} Uso el dado interno.`, "WARNING");
      }
    }
    if (!dados || !dados.length) dados = localDice(T, valor);
    const entry = {
      id: uid(),
      jugador: player.name,
      personaje,
      etiqueta,
      notacion: diceNotation,
      via,
      target,
      ...interpret(T, valor, dados),
    };
    // Todos ven el resultado si la tirada es pública; si no, solo quien tira.
    const destination = target === "everyone" ? "REMOTE" : "LOCAL";
    if (destination === "REMOTE") OBR.broadcast.sendMessage(CH_LOG, entry, { destination });
    onLog && onLog(entry, true);
    return entry;
  }

  return { checkDicePlus, roll, get dicePlus() { return dicePlus; } };
}
