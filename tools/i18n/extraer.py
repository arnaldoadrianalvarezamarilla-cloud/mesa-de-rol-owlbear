#!/usr/bin/env python3
"""Saca de los .js y .html las cadenas en español que pueden verse en pantalla.

Uso: python3 tools/i18n/extraer.py > tools/i18n/estaticos.json
Junta: literales "..." y '...' con letras, y trozos de texto entre etiquetas dentro de plantillas `...`.
Los ${...} se reemplazan por # para que encajen con las PLANTILLAS de idioma-en.js.
"""
import json, re, sys, pathlib

RAIZ = pathlib.Path(__file__).resolve().parents[2]
SALTAR = {"idioma.js", "idioma-en.js", "sw.js", "obr-demo.js"}
LETRA = re.compile(r"[A-Za-zÁÉÍÓÚáéíóúñÑ]")
ES = re.compile(r"[áéíóúñ¿¡ÁÉÍÓÚÑ]|\b(el|la|los|las|de|del|un|una|y|o|que|en|con|por|para|tu|su|al|se|no|es)\b", re.I)


def limpio(s):
    s = s.strip()
    if not s or len(s) < 2 or not LETRA.search(s):
        return None
    if re.fullmatch(r"[\w.\-/]+\.(js|css|png|svg|jpg|html|json)(\?.*)?", s):
        return None
    if re.fullmatch(r"[a-z0-9_\-]+", s) and not ES.search(s):  # ids, claves
        return None
    if re.search(r"^(https?:|data:|#[0-9a-f]{3,6}$|rgba?\(|var\(--)", s):
        return None
    if re.search(r"[{};=]|=>|\bfunction\b|\$\(|querySelector", s):
        return None
    return s


def de_js(txt, out):
    # literales simples
    for m in re.finditer(r'"((?:[^"\\\n]|\\.)*)"|\'((?:[^\'\\\n]|\\.)*)\'', txt):
        s = m.group(1) if m.group(1) is not None else m.group(2)
        s = s.encode().decode("unicode_escape", "ignore") if "\\u" in s else s.replace('\\"', '"').replace("\\'", "'")
        if "<" in s and ">" in s:
            de_html(s, out)
            continue
        s = limpio(s)
        if s:
            out.add(s)
    # plantillas
    for m in re.finditer(r"`((?:[^`\\]|\\.)*)`", txt, re.S):
        s = m.group(1)
        s = re.sub(r"\$\{(?:[^{}]|\{[^{}]*\})*\}", "#", s)
        de_html(s, out)


def de_html(s, out):
    s = re.sub(r"<!--.*?-->", "", s, flags=re.S)
    for a in re.finditer(r'(?:title|placeholder|aria-label|alt)="([^"]*)"', s):
        x = limpio(a.group(1))
        if x:
            out.add(x)
    for t in re.split(r"<[^>]*>", s):
        x = limpio(re.sub(r"\s+", " ", t))
        if x:
            out.add(x)


def main():
    out = set()
    for f in sorted(RAIZ.glob("*.js")) + sorted(RAIZ.glob("*.html")):
        if f.name in SALTAR:
            continue
        txt = f.read_text(encoding="utf-8")
        if f.suffix == ".html":
            for sc in re.findall(r"<script[^>]*>(.*?)</script>", txt, re.S):
                de_js(sc, out)
            de_html(re.sub(r"<(script|style)[^>]*>.*?</\1>", "", txt, flags=re.S), out)
        else:
            de_js(txt, out)
    json.dump(sorted(out), sys.stdout, ensure_ascii=False, indent=0)


main()
