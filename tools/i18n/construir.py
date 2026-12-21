#!/usr/bin/env python3
"""Arma idioma-en.js a partir de las traducciones.

- tools/i18n/es.json: lista de textos en español (índice → texto), salida de extraer.py + colectar.js.
- tools/i18n/en/*.tsv: «índice<TAB>traducción». Lo que no aparece no se traduce.
- tools/i18n/extra.tsv: «español<TAB>inglés» para agregar a mano textos nuevos sin tocar los índices.
En español e inglés, «#» marca un valor que cambia (número, nombre…), en el mismo orden.
Uso: python3 tools/i18n/construir.py
"""
import json, pathlib, re

AQUI = pathlib.Path(__file__).resolve().parent
RAIZ = AQUI.parents[1]


def cargar():
    es = json.loads((AQUI / "es.json").read_text(encoding="utf-8"))
    pares = {}
    for f in sorted((AQUI / "en").glob("*.tsv")):
        for n, linea in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
            if not linea.strip():
                continue
            i, _, en = linea.partition("\t")
            if not en:
                raise SystemExit(f"{f.name}:{n}: falta la traducción")
            k = es[int(i)]
            pares[k] = en.replace("\\n", "\n")
    extra = AQUI / "extra.tsv"
    if extra.exists():
        for linea in extra.read_text(encoding="utf-8").splitlines():
            if linea.strip() and not linea.startswith("//"):
                a, _, b = linea.partition("\t")
                pares[a.replace("\\n", "\n")] = b.replace("\\n", "\n")
    return pares


def main():
    pares = cargar()
    EN, PL = {}, {}
    avisos = 0
    for k, v in pares.items():
        k2 = k.replace("⏎", "\n")
        if "#" in k2:
            if k2.count("#") != v.count("#"):
                print("ojo, distinta cantidad de #:", repr(k2), "→", repr(v))
                avisos += 1
            PL[k2] = v
        else:
            EN[k2] = v
    js = (
        "// Traducciones al inglés de Rolario. ARCHIVO GENERADO: no editar a mano.\n"
        "// Fuente: tools/i18n (es.json + en/*.tsv + extra.tsv). Regenerar con: python3 tools/i18n/construir.py\n"
        "// EN: textos exactos. PLANTILLAS: «#» es un valor que cambia (número, nombre…), en el mismo orden.\n"
        "// REGLAS: [expresión, función] para frases armadas con piezas.\n"
        f"export const EN = {json.dumps(EN, ensure_ascii=False, indent=0, sort_keys=True)};\n"
        f"export const PLANTILLAS = {json.dumps(PL, ensure_ascii=False, indent=0, sort_keys=True)};\n"
        + (AQUI / "reglas.js").read_text(encoding="utf-8")
    )
    (RAIZ / "idioma-en.js").write_text(js, encoding="utf-8")
    print(f"idioma-en.js: {len(EN)} textos, {len(PL)} plantillas, {avisos} avisos")


main()
