"""Genera hojas.html (hojas por sistema dentro de Owlbear) a partir del prototipo.

Uso: python3 tools/construir-hojas.py RUTA/AL/prototipo/index.html
El prototipo se sigue desarrollando aparte; este script le aplica los cambios mínimos
para Owlbear (dados por Dice+, guardado en sala, nombres de sistemas) y falla si
alguno ya no encaja, para no publicar una copia rota.
"""
import sys, pathlib

src = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8")
out = pathlib.Path(__file__).resolve().parent.parent / "hojas.html"

def cambiar(s, viejo, nuevo, cuenta=1):
    n = s.count(viejo)
    if n != cuenta:
        sys.exit(f"No encaja (aparece {n} veces, se esperaban {cuenta}): {viejo[:70]}")
    return s.replace(viejo, nuevo)

s = src
# Dados: todas las hojas tiran con r(n); se pasa por el puente.
s = cambiar(s, "const r=n=>1+Math.floor(Math.random()*n);", "const r=n=>window.__dado(n);")
# Guardado: el puente decide si usar localStorage o los datos de la sala.
s = cambiar(s, "localStorage.getItem(k)", "window.__almacen.getItem(k)")
s = cambiar(s, "localStorage.setItem(k,JSON.stringify(v))", "window.__almacen.setItem(k,JSON.stringify(v))")
# Nombres de sistemas al estilo de Dice+ (por mecánica de dados).
s = cambiar(s, "const PLAY=[['d20','Fantasía heroica'],['pf','Fantasía táctica'],['vamp','Tinieblas: sangre'],['lobo','Tinieblas: luna'],['apoc','Mundo arrasado'],['editor','Editor de hojas']];",
              "const PLAY=[['d20','D20 Heroico'],['pf','D20 Táctico'],['vamp','Pool d10 · Sangre'],['lobo','Pool d10 · Luna'],['apoc','PbtA 2d6'],['editor','Editor de hojas']];")
s = cambiar(s, "const MOT={d20:'d20 + valor contra dificultad',reserva:'Reserva de d10: suma de valores',m2d6:'2d6 + valor (10+, 7–9, 6−)',d100:'d100 igual o menor que el valor'};",
              "const MOT={d20:'D20 · 1d20 + mod contra dificultad',reserva:'Pool d10 · cuenta éxitos (Nd10>=6)',m2d6:'PbtA · 2d6 + mod (10+, 7–9, 6−)',d100:'Percentil · 1d100 bajo el valor'};")
# Ganchos para ensayar y deshacer una acción (dentro del bloque del prototipo).
s = cambiar(s, "addEventListener('hashchange',()=>show(location.hash.slice(1)));\nshow(location.hash.slice(1));\n}",
  "addEventListener('hashchange',()=>show(location.hash.slice(1)));\nshow(location.hash.slice(1));\n"
  "window.__hojas={snap:()=>JSON.stringify({D,P,GS,A,EZ,PR}),restore:t=>{const o=JSON.parse(t);D=o.D;P=o.P;GS.vamp=o.GS.vamp;GS.lobo=o.GS.lobo;A=o.A;EZ=o.EZ;for(const k of Object.keys(PR))delete PR[k];Object.assign(PR,o.PR);save();render()}};\n}")
# El prototipo arranca cuando el puente ya preparó dados y guardado.
s = cambiar(s, "<script>\n{", '<script type="text/plain" id="proto">\n{')
barra = '''<div id="mr-barra">
  <a href="./index.html" title="Hojas propias simples">← Mis hojas</a>
  <span id="mr-estado" class="mr-pill">Conectando…</span>
  <select id="mr-target" aria-label="Quién ve la tirada"><option value="everyone">Toda la mesa</option><option value="dm">Máster y yo</option><option value="self">Solo yo</option></select>
  <button id="mr-grande" type="button">Abrir en grande</button>
  <span id="mr-guardado" aria-live="polite"></span>
</div>
<style>
#mr-barra{position:sticky;top:0;z-index:50;display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:6px 10px;background:#15161b;color:#eee;font:13px system-ui,sans-serif;border-bottom:1px solid #333}
#mr-barra a{color:#9fb4ff}#mr-barra select,#mr-barra button{font:inherit;background:#23252d;color:#eee;border:1px solid #444;border-radius:5px;padding:3px 6px}
.mr-pill{border:1px solid #555;border-radius:99px;padding:1px 8px}.mr-pill.on{border-color:#7d9cff;color:#9fb4ff}
#mr-guardado{opacity:.7}#mr-guardado.err{color:#ff6b6b;opacity:1}[hidden]{display:none!important}
body.mr-tirando{cursor:progress}body.mr-tirando::after{content:"Tirando en Dice+…";position:fixed;right:12px;bottom:12px;background:#15161b;color:#fff;padding:6px 10px;border-radius:6px;font:13px system-ui;z-index:60}
</style>
<script type="module" src="./puente.js"></script>
'''
# La barra va al principio del body para que quede visible arriba.
i = s.index("<body"); j = s.index(">", i) + 1
s = s[:j] + "\n" + barra + s[j:]
out.write_text(s, encoding="utf-8")
print("hojas.html generado:", out, len(s), "bytes")
