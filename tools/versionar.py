"""Pone ?v=<versión del manifest> a todos los archivos propios que cargan las páginas.

GitHub Pages deja los archivos en caché unos 10 minutos y Owlbear/el navegador pueden
guardarlos más; con la versión en la URL, cada publicación obliga a bajar los nuevos.
Uso (antes de cada commit de publicación): python3 tools/versionar.py
"""
import json, pathlib, re

raiz = pathlib.Path(__file__).resolve().parent.parent
v = json.loads((raiz / "manifest.json").read_text(encoding="utf-8"))["version"]

patron = re.compile(r'((?:from |import\(|src=|href=)["\']\./[A-Za-z0-9_-]+\.(?:js|css|html))(?:\?v=[^"\']*)?(["\'])')
for f in [*raiz.glob("*.js"), *raiz.glob("*.html")]:
    s = f.read_text(encoding="utf-8")
    n = patron.sub(lambda m: f"{m.group(1)}?v={v}{m.group(2)}", s)
    if n != s:
        f.write_text(n, encoding="utf-8")

# Páginas que abre Owlbear por ruta absoluta (menú contextual en fondo.js).
f = raiz / "fondo.js"
s = f.read_text(encoding="utf-8")
n = re.sub(r'(/mesa-de-rol-owlbear/[A-Za-z0-9_-]+\.html)(?:\?v=[^"\']*)?(["\'])', rf'\1?v={v}\2', s)
if n != s:
    f.write_text(n, encoding="utf-8")

m = raiz / "manifest.json"
s = m.read_text(encoding="utf-8")
s = re.sub(r'("(?:popover|background_url)": "/mesa-de-rol-owlbear/(?:hojas|fondo)\.html)(?:\?v=[^"]*)?"', rf'\1?v={v}"', s)
m.write_text(s, encoding="utf-8")
print("Versión en URLs:", v)
