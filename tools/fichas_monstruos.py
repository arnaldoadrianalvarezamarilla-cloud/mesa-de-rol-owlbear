"""Arma las fichas por criatura: marco del tipo (img/fichas/[skin/]<tipo>.png) + silueta de /tmp/siluetas/<id>.png.
Uso: node tools/fichas-monstruos.js <icons.json> && python3 tools/fichas_monstruos.py
Siluetas de Game-icons.net (CC BY 3.0)."""
import json, re, subprocess
from pathlib import Path
from PIL import Image, ImageDraw

RAIZ = Path(__file__).resolve().parent.parent
FICHA = {"Humanoide": "humanoide", "No muerto": "no-muerto", "Bestia": "bestia", "Monstruosidad": "monstruosidad", "Gigante": "gigante",
         "Dragón": "dragon", "Infernal": "infernal", "Cieno": "cieno", "Elemental": "elemental", "Enjambre de bestias diminutas": "enjambre"}
SKINS = {"": "#f2e6c9", "pergamino": "#482c10", "forja": "#cba44b"}
datos = json.loads(subprocess.check_output(["node", "-e", "import('./bestiario-datos.js').then(m=>console.log(JSON.stringify(m.MONSTRUOS.map(x=>[x.id,x.tipo]))))"], cwd=RAIZ))
for sk, color in SKINS.items():
    base = RAIZ / "img/fichas" / sk if sk else RAIZ / "img/fichas"
    (base / "m").mkdir(parents=True, exist_ok=True)
    for mid, tipo in datos:
        marco = Image.open(base / f"{FICHA.get(tipo, 'otro')}.png").convert("RGBA")
        fondo = marco.getpixel((128, 60))
        d = ImageDraw.Draw(marco)
        d.ellipse((128 - 90, 128 - 90, 128 + 90, 128 + 90), fill=fondo)
        sil = Image.open(f"/tmp/siluetas/{mid}.png").convert("RGBA").resize((158, 158), Image.LANCZOS)
        capa = Image.new("RGBA", sil.size, color); capa.putalpha(sil.getchannel("A"))
        marco.alpha_composite(capa, (128 - 79, 128 - 79))
        marco.save(base / "m" / f"{mid}.png")
print(len(datos) * len(SKINS), "fichas")
