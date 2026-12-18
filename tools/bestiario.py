# Uso: python3 tools/bestiario.py <5e-SRD-Monsters.json de 5e-bits/5e-database (2014)> bestiario-datos.js
import json, re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bestiario_es import *
d = {x['index']: x for x in json.load(open(sys.argv[1]))}
L = LISTA
def m_(ft): # "30 ft." -> "9 m"
    n = int(re.match(r"\d+", ft).group()); v = n * 0.3
    return (("%g" % v).replace(".", ",")) + " m"
def vd(c): return {0.125: "1/8", 0.25: "1/4", 0.5: "1/2"}.get(c, str(int(c)))
def res(lst):
    out = []
    for s in lst:
        if s.startswith("bludgeoning, piercing, and slashing"):
            t = "contundente, perforante y cortante de ataques no mágicos"
            if "silvered" in s: t += " (salvo armas plateadas)"
            if "adamantine" in s: t += " (salvo adamantina)"
            out.append(t)
        else: out.append(DANO[s])
    return ", ".join(out)
falta = []
R = []
for i in L:
    m = d[i]; o = {"id": i, "n": NOMBRES[i]}
    tipo = m['type']; o["tipo"] = TIPOS.get(tipo) or falta.append(tipo)
    o["tam"] = TAM[m['size']]; o["celdas"] = CELDAS[m['size']]
    o["ca"] = m['armor_class'][0]['value']; o["pg"] = m['hit_points']; o["dg"] = m['hit_points_roll'].replace(" ", "")
    o["vel"] = ", ".join(((VEL[k] + " ") if VEL[k] else "") + m_(v) + (" (flota)" if k == "fly" and m['speed'].get('hover') else "") for k, v in m['speed'].items() if k != "hover")
    o["ab"] = [m[k] for k in ("strength", "dexterity", "constitution", "intelligence", "wisdom", "charisma")]
    sv, sk = [], []
    for p in m['proficiencies']:
        nm = p['proficiency']['name']; val = p['value']; s = ("+" if val >= 0 else "−") + str(abs(val))
        if nm.startswith("Saving Throw: "): sv.append(SALV[nm[14:]] + " " + s)
        else: sk.append(HAB[nm[7:]] + " " + s)
    if sv: o["salv"] = ", ".join(sv)
    if sk: o["hab"] = ", ".join(sk)
    if m['damage_vulnerabilities']: o["vul"] = res(m['damage_vulnerabilities'])
    if m['damage_resistances']: o["resi"] = res(m['damage_resistances'])
    if m['damage_immunities']: o["inm"] = res(m['damage_immunities'])
    if m['condition_immunities']: o["inmc"] = ", ".join(COND[c['name']] for c in m['condition_immunities'])
    se = [SENT[k] + " " + m_(v) for k, v in m['senses'].items() if k != "passive_perception"]
    se.append("Percepción pasiva %d" % m['senses']['passive_perception']); o["sen"] = ", ".join(se)
    o["idi"] = IDIOMAS[m['languages']]
    o["vd"] = vd(m['challenge_rating']); o["xp"] = m['xp']
    ra = []
    for a in m.get('special_abilities', []):
        k = a['name']; t = RASGO_M.get(i + "|" + k) or RASGO.get(k)
        if not t: falta.append(i + "|T|" + k); continue
        ra.append(list(t))
    if ra: o["rasgos"] = ra
    acc = []
    for a in m['actions'] + [dict(x, reac=1) for x in m.get('reactions', [])]:
        k = a['name']; e = {"n": ACC.get(k) or falta.append(k)}
        if k == "Multiattack": e["x"] = MULTI[i]; acc.append(e); continue
        key = i + "|" + k
        if a.get("reac"): e["reac"] = 1
        if 'attack_bonus' in a and k != "Web":
            e["at"] = a['attack_bonus']
            desc = a['desc']
            e["cac"] = 0 if desc.startswith("Ranged") else 1
            r = re.search(r"reach (\d+) ft", desc); g = re.search(r"range (\d+)/(\d+) ft", desc)
            alc = []
            if r: alc.append("alcance " + m_(r.group(1)))
            if g: alc.append("distancia %s/%s" % (m_(g.group(1))[:-2], m_(g.group(2))))
            e["alc"] = ", ".join(alc)
            dd = []
            for x in a.get('damage', []):
                if 'damage_dice' not in x: continue
                dd.append([x['damage_dice'].replace(" ", ""), DANO[x['damage_type']['index']]])
            # versátiles: el primer bloque es una elección
            if not dd and a.get('damage') and 'from' in a['damage'][0]:
                opts = a['damage'][0]['from']['options']; x = opts[0]['damage_dice'] if 'damage_dice' in opts[0] else None
                if x: dd.append([x.replace(" ", ""), DANO[opts[0]['damage_type']['index']]])
            if not dd: falta.append("SIN DAÑO " + key)
            e["dano"] = dd
        if key in EXTRA:
            if EXTRA[key]: e["x"] = EXTRA[key]
        elif 'attack_bonus' not in a or k == "Web":
            falta.append("SIN TEXTO " + key)
        if key in DADOS_SALV: e["salv"] = list(DADOS_SALV[key])
        acc.append(e)
    o["acc"] = acc
    R.append(o)
if falta: print("FALTA", falta); sys.exit(1)
js = "// Bestiario del máster: criaturas del SRD 5.1 (CC-BY-4.0, Wizards of the Coast), números del SRD\n// y textos resumidos con palabras propias. Generado con tools/bestiario.py.\nexport const MONSTRUOS = [\n" + ",\n".join(json.dumps(o, ensure_ascii=False, separators=(",", ":")) for o in R) + "\n];\n"
open(sys.argv[2], "w").write(js); print(len(R), len(js))
