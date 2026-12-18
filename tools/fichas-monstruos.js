// Genera img/fichas/m/<id>.png (y variantes por skin) para cada criatura del bestiario.
// Siluetas: Game-icons.net (CC BY 3.0, https://game-icons.net), vía el paquete npm @iconify-json/game-icons.
// Uso: node tools/fichas-monstruos.js <ruta a icons.json de @iconify-json/game-icons>
//  → escribe /tmp/siluetas/<id>.png (silueta blanca 512 px); luego tools/fichas_monstruos.py arma las fichas.
const fs = require("fs");
const { chromium } = require("playwright");
const ICONO = {
  bandit: "bandit", "bandit-captain": "pirate-captain", cultist: "cultist", "cult-fanatic": "warlock-hood", guard: "visored-helm",
  veteran: "brutal-helm", thug: "brute", scout: "robin-hood-hat", spy: "spy", priest: "sun-priest", mage: "wizard-face",
  acolyte: "prayer", noble: "jewel-crown", knight: "black-knight-helm", berserker: "barbarian", assassin: "hooded-assassin",
  goblin: "goblin-head", hobgoblin: "goblin", bugbear: "bear-face", kobold: "horned-reptile", orc: "orc-head", gnoll: "hyena-head",
  lizardfolk: "lizardman", skeleton: "skeleton", zombie: "shambling-zombie", ghoul: "raise-zombie", ghast: "death-skull",
  wight: "crowned-skull", specter: "spectre", shadow: "shadow-follower", mummy: "mummy-head", "vampire-spawn": "female-vampire",
  "giant-rat": "rat", "giant-spider": "spider-alt", wolf: "wolf-head", "dire-wolf": "direwolf", worg: "wolf-howl",
  "brown-bear": "bear-head", "black-bear": "polar-bear", "giant-wasp": "wasp-sting", "swarm-of-rats": "rat", stirge: "amber-mosquito",
  ogre: "ogre", troll: "troll", "hill-giant": "giant", owlbear: "owl", minotaur: "minotaur", "gelatinous-cube": "transparent-slime",
  mimic: "mimic-chest", imp: "imp", quasit: "imp-laugh", "hell-hound": "hound", "green-dragon-wyrmling": "dragon-head",
  "red-dragon-wyrmling": "spiked-dragon-head", "white-dragon-wyrmling": "dragon-breath", wyvern: "wyvern", manticore: "lion",
  gargoyle: "gargoyle", doppelganger: "duality-mask", harpy: "harpy", basilisk: "rattlesnake", wraith: "grim-reaper",
};
(async () => {
  const set = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
  fs.mkdirSync("/tmp/siluetas", { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 600, height: 600 } });
  await p.setContent('<body style="margin:0;background:transparent"><div id="c"></div></body>');
  for (const [id, n] of Object.entries(ICONO)) {
    const ic = set.icons[n]; if (!ic) throw new Error("Falta icono " + n);
    const w = ic.width || set.width || 512, h = ic.height || set.height || 512;
    await p.evaluate(([body, w, h]) => { document.getElementById("c").innerHTML = `<svg id="s" xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 ${w} ${h}" style="display:block;color:#fff">${body}</svg>`; }, [ic.body, w, h]);
    await (await p.$("#s")).screenshot({ path: `/tmp/siluetas/${id}.png`, omitBackground: true });
  }
  await b.close(); console.log(Object.keys(ICONO).length + " siluetas");
})();
