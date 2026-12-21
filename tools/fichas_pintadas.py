"""Fichas pintadas: toma imágenes cuadradas <id>.png/.jpg/.webp de una carpeta y arma
img/fichas/[skin/]m/<id>.png con el aro de cada skin (color del tipo en la skin normal).
Uso: python3 tools/fichas_pintadas.py <carpeta>"""
import json, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw

RAIZ = Path(__file__).resolve().parent.parent
FICHA = {"Humanoide": "humanoide", "No muerto": "no-muerto", "Bestia": "bestia", "Monstruosidad": "monstruosidad", "Gigante": "gigante",
         "Dragón": "dragon", "Infernal": "infernal", "Cieno": "cieno", "Elemental": "elemental", "Enjambre de bestias diminutas": "enjambre"}
R_ARTE = 104  # radio de la pintura (el aro del marco queda por encima)
datos = dict(json.loads(subprocess.check_output(["node", "-e", "import('./bestiario-datos.js').then(m=>console.log(JSON.stringify(m.MONSTRUOS.map(x=>[x.id,x.tipo]))))"], cwd=RAIZ)))
carpeta = Path(sys.argv[1]); hechas = 0
for f in sorted(carpeta.iterdir()):
    mid = f.stem.lower()
    if mid not in datos or f.suffix.lower() not in (".png", ".jpg", ".jpeg", ".webp"): continue
    arte = Image.open(f).convert("RGBA"); l = min(arte.size)
    arte = arte.crop(((arte.width - l) // 2, (arte.height - l) // 2, (arte.width + l) // 2, (arte.height + l) // 2)).resize((2 * R_ARTE, 2 * R_ARTE), Image.LANCZOS)
    m = Image.new("L", arte.size, 0); ImageDraw.Draw(m).ellipse((0, 0, 2 * R_ARTE - 1, 2 * R_ARTE - 1), fill=255); arte.putalpha(m)
    for sk in ("", "pergamino", "forja"):
        base = RAIZ / "img/fichas" / sk if sk else RAIZ / "img/fichas"
        marco = Image.open(base / f"{FICHA.get(datos[mid], 'otro')}.png").convert("RGBA")
        aro = marco.copy(); h = Image.new("L", aro.size, 255); ImageDraw.Draw(h).ellipse((128 - R_ARTE + 2, 128 - R_ARTE + 2, 128 + R_ARTE - 2, 128 + R_ARTE - 2), fill=0)
        aro.putalpha(Image.composite(aro.getchannel("A"), Image.new("L", aro.size, 0), h))
        out = Image.new("RGBA", (256, 256)); out.alpha_composite(arte, (128 - R_ARTE, 128 - R_ARTE)); out.alpha_composite(aro)
        (base / "m").mkdir(parents=True, exist_ok=True); out.save(base / "m" / f"{mid}.png")
    hechas += 1
print(hechas, "criaturas con ficha pintada")
