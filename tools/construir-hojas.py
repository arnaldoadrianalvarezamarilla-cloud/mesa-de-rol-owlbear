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
  "window.__hojas={getD:()=>clone(D),setD:o=>{D=Object.assign(clone(D0),o);save();render()},snap:()=>JSON.stringify({D,P,GS,A,EZ,PR}),restore:t=>{const o=JSON.parse(t);D=o.D;P=o.P;GS.vamp=o.GS.vamp;GS.lobo=o.GS.lobo;A=o.A;EZ=o.EZ;for(const k of Object.keys(PR))delete PR[k];Object.assign(PR,o.PR);save();render()}};\n}")
# Puntos de golpe: si el creador o la subida de nivel guardaron tiradas de dado de golpe, se usan.
s = cambiar(s, "const pgMax=()=>{const c=cl(),m=md(D.ab.con);return Math.max(1,c.dg+m+(D.nivel-1)*(c.dg/2+1+m))};",
  "const pgMax=()=>{const c=cl(),m=md(D.ab.con),t=D.dgTiradas||[];let s=c.dg+m;for(let i=1;i<D.nivel;i++)s+=(t[i]||c.dg/2+1)+m;return Math.max(1,s)};")
# Las 12 clases del SRD: el puente deja las que faltan en window.__clasesExtra.
s = cambiar(s, "const D0={nombre:'Ilsa Ventisca'", "Object.assign(CL,window.__clasesExtra||{});\nconst D0={nombre:'Ilsa Ventisca'")
s = cambiar(s, "const slots=()=>cl().cast?SLOTS[D.nivel]:[];", "const slots=()=>cl().cast?(((D.edicion==='2014'&&cl().slots2014)||cl().slots||SLOTS)[D.nivel]||[]):[];")
# Sin marcas registradas en el catálogo.
s = cambiar(s, "'Para D&D 5e y afines'", "'Para la 5.ª edición (SRD) y afines'")
# Última tirada de cada sistema, para el registro público de la sala.
s = cambiar(s, "window.__hojas={getD:", "window.__hojas={ultimo:sis=>{try{"
  "if(sis==='d20'){const l=D.log[0];return l&&{pj:D.nombre,t:l.t,x:l.x,n:l.b}}"
  "if(sis==='pf'){const l=P.log[0];return l&&{pj:P.nombre,t:l.t,x:l.x+(l.g!=null?' '+DEG[l.g]+'.':''),n:l.b}}"
  "if(sis==='vamp'||sis==='lobo'){const G=GS[sis],l=G.last;return l&&{pj:G.nombre,t:l.t,x:(l.ds.length?'['+l.ds.map(d=>d.v).join(' ')+'] '+l.tot+' éxitos contra '+l.dif+': ':'')+(l.o||l.pre||''),n:l.tot}}"
  "if(sis==='apoc'){const l=A.last;return l&&{pj:A.nombre,t:l.n,x:l.d?'2d6 ['+l.d.join(' ')+'] '+sg(l.m)+' = '+l.t:l.x,n:l.t}}"
  "}catch(e){}return null},getD:")
# El prototipo arranca cuando el puente ya preparó dados y guardado.
s = cambiar(s, "<script>\n{", '<script type="text/plain" id="proto">\n{')
barra = '''<div id="mr-barra">
  <button id="mr-sis" type="button" aria-haspopup="true" title="Elegir sistema">☰ <span id="mr-sis-nombre">Sistema</span> ▾</button>
  <div id="mr-menu" hidden></div>
  <select id="mr-target" aria-label="Quién ve la tirada" title="Quién ve la tirada"><option value="everyone">Toda la mesa</option><option value="dm">Máster y yo</option><option value="self">Solo yo</option></select>
  <span id="mr-estado" class="mr-pill" title="Con qué se tiran los dados">…</span>
  <button id="mr-grande" type="button" title="Abrir en una ventana grande">⤢</button>
  <span id="mr-guardado" aria-live="polite"></span>
</div>
<link rel="stylesheet" href="./extension.css">
<script type="module" src="./puente.js"></script>
'''
# La barra va al principio del body para que quede visible arriba.
i = s.index("<body"); j = s.index(">", i) + 1
s = s[:j] + "\n" + barra + s[j:]
out.write_text(s, encoding="utf-8")
print("hojas.html generado:", out, len(s), "bytes")

# Versiona las URLs de los archivos propios (caché de GitHub Pages).
import subprocess
subprocess.run([sys.executable, str(pathlib.Path(__file__).resolve().parent / "versionar.py")], check=True)
