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
  "const pgMax=()=>{const c=cl(),m=md(D.ab.con),t=D.dgTiradas||[],mn=mcNiv();let s=c.dg+m;for(let i=1;i<D.nivel;i++){const g=(CL[mn[i]]||c).dg;s+=((window.__mesa||{}).casa?.pgMax?g:(t[i]||g/2+1))+m}return Math.max(1,s)};")
# Las 12 clases del SRD: el puente deja las que faltan en window.__clasesExtra.
s = cambiar(s, "const D0={nombre:'Ilsa Ventisca'", "Object.assign(CL,window.__clasesExtra||{});\nconst D0={nombre:'Ilsa Ventisca'")
# Espacios de lanzador completo hasta nivel 20 (el prototipo llegaba a 5).
s = cambiar(s, "const SLOTS=[[],[2],[3],[4,2],[4,3],[4,3,2]];",
  "const SLOTS=[[],[2],[3],[4,2],[4,3],[4,3,2],[4,3,3],[4,3,3,1],[4,3,3,2],[4,3,3,3,1],[4,3,3,3,2],[4,3,3,3,2,1],[4,3,3,3,2,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1,1],[4,3,3,3,3,1,1,1,1],[4,3,3,3,3,2,1,1,1],[4,3,3,3,3,2,2,1,1]];")
# Espacios usados: la lista puede ser más corta que los niveles de espacio (nivel 4+).
s = cambiar(s, "if(D.usados[i]<sl[i]){k=i;break}", "if((D.usados[i]||0)<sl[i]){k=i;break}")
s = cambiar(s, "D.usados[k]++;nota=", "D.usados[k]=(D.usados[k]||0)+1;nota=")
# Espacios de conjuro: reglas 2014/2024 y multiclase (niveles de lanzador sumados; brujo aparte).
s = cambiar(s, "const slots=()=>cl().cast?SLOTS[D.nivel]:[];",
  "const slots=()=>{const ks=mcKs();if(ks.length<2)return cl().cast?(((D.edicion==='2014'&&cl().slots2014)||cl().slots||SLOTS)[D.nivel]||[]):[];"
  "const n={};for(const k of mcNiv())n[k]=(n[k]||0)+1;let lv=0;"
  "for(const k in n){const c=CL[k];if(!c||!c.cast||k==='brujo')continue;lv+=c.slots?(D.edicion==='2014'?Math.floor(n[k]/2):Math.ceil(n[k]/2)):n[k]}"
  "const r=(SLOTS[lv]||[]).slice();if(n.brujo&&CL.brujo&&CL.brujo.slots)(CL.brujo.slots[n.brujo]||[]).forEach((x,i)=>{r[i]=(r[i]||0)+x});return Array.from(r,x=>x||0)};")
# Multiclase: D.mcNiv guarda la clase tomada en cada nivel; acciones de todas las clases.
s = cambiar(s, "const cl=()=>CL[D.clase]||CL.mago;",
  "const cl=()=>CL[D.clase]||CL.mago;\n"
  "const mcNiv=()=>Array.isArray(D.mcNiv)&&D.mcNiv.length===D.nivel&&D.mcNiv[0]===D.clase?D.mcNiv:Array(D.nivel).fill(D.clase);\n"
  "const mcKs=()=>[...new Set(mcNiv())].filter(k=>CL[k]);\n"
  "const acts=()=>mcKs().flatMap(k=>CL[k].acts).filter(a=>a.lv==null);")  # los conjuros van en la pestaña Conjuros de la extensión
s = cambiar(s, "const cm=()=>cl().cast?md(D.ab[cl().cast]):0;", "const castCl=()=>mcKs().map(k=>CL[k]).find(x=>x.cast);const cm=()=>castCl()?md(D.ab[castCl().cast]):0;")
s = cambiar(s, "${c.acts.map(actCard).join('')}", "${acts().map(actCard).join('')}")
s = cambiar(s, "case 'usar':usar(cl().acts[+b.dataset.i]);break;", "case 'usar':usar(acts()[+b.dataset.i]);break;")
s = cambiar(s, "<h3>${c.cast?'Conjuros y acciones':'Acciones y rasgos'}</h3>", "<h3>${castCl()?'Conjuros y acciones':'Acciones y rasgos'}</h3>")
# Sin marcas registradas en el catálogo.
s = cambiar(s, "'Para D&D 5e y afines'", "'Para la 5.ª edición (SRD) y afines'")
# Última tirada de cada sistema, para el registro público de la sala.
s = cambiar(s, "window.__hojas={getD:", "window.__hojas={info:()=>({slots:slots(),pb:pb(),mc:mcKs(),mcNiv:mcNiv(),pgMax:pgMax(),ca:caF(cl(),md(D.ab.des)),skN:Object.fromEntries(SK.map(x=>[x[0],x[1]])),sv:Object.fromEntries(AB.map(([k])=>[k,md(D.ab[k])+(cl().saves.includes(k)?pb():0)]))}),ultimo:sis=>{try{"
  "if(sis==='d20'){const l=D.log[0];return l&&{pj:D.nombre,t:l.t,x:l.x,n:l.b}}"
  "if(sis==='pf'){const l=P.log[0];return l&&{pj:P.nombre,t:l.t,x:l.x+(l.g!=null?' '+DEG[l.g]+'.':''),n:l.b}}"
  "if(sis==='vamp'||sis==='lobo'){const G=GS[sis],l=G.last;return l&&{pj:G.nombre,t:l.t,x:(l.ds.length?'['+l.ds.map(d=>d.v).join(' ')+'] '+l.tot+' éxitos contra '+l.dif+': ':'')+(l.o||l.pre||''),n:l.tot}}"
  "if(sis==='apoc'){const l=A.last;return l&&{pj:A.nombre,t:l.n,x:l.d?'2d6 ['+l.d.join(' ')+'] '+sg(l.m)+' = '+l.t:l.x,n:l.t}}"
  "}catch(e){}return null},getD:")
# 0.17: anillo de vida, PG temporales, daño/curación rápidos, descansos, recursos de clase y ventaja.
s = cambiar(s, """   <div class="card"><div class="hpt"><h3>Puntos de golpe</h3><b>${cur}<small> / ${hp}</small></b></div>
    <div class="bar2${cur<=hp/4?' low':''}"><i style="width:${cur/hp*100}%"></i></div>
    <div class="hpc"><input id="d-hpn" type="number" min="1" value="5" aria-label="Cantidad"><button data-a="dano">Daño</button><button data-a="cura">Curar</button><button class="ghost" data-a="descanso">Descanso largo</button></div>
   </div>""", """   <div class="card mr-vida"><div class="hpt"><h3>Puntos de golpe</h3></div>
    <div class="mr-vida-c">${window.__anillo?window.__anillo(cur,hp,D.tmp||0):`<b>${cur} / ${hp}</b>`}
    <div class="mr-vida-ctl">
     <div class="hpc"><input id="d-hpn" type="number" min="1" value="5" aria-label="Cantidad"><button data-a="dano">Daño</button><button data-a="cura">Curar</button><button class="ghost" data-a="tmp" title="Puntos de golpe temporales: se pierden primero y no se suman entre sí">PG temp.</button></div>
     <div class="mr-rapidos"><button class="ghost" data-a="dano" data-n="1">−1</button><button class="ghost" data-a="dano" data-n="5">−5</button><button class="ghost" data-a="cura" data-n="1">+1</button><button class="ghost" data-a="cura" data-n="5">+5</button></div>
     <div class="mr-descansos"><button class="ghost" type="button" data-mr-dcorto>☕ Descanso corto</button><button class="ghost" type="button" data-mr-dlargo>🌙 Descanso largo</button></div>
    </div></div>
    ${cur<=0&&window.__muerteHtml?window.__muerteHtml(D):''}${D.conc&&window.__concHtml?window.__concHtml(D):''}${window.__apoyosHtml?window.__apoyosHtml(D):''}
   </div>
   ${window.__recursosHtml?window.__recursosHtml(D,mcNiv()):''}${window.__tokenHtml?window.__tokenHtml(D):''}${window.__avanceHtml?window.__avanceHtml(D):''}""")
s = cambiar(s, "case 'dano':case 'cura':{const n=Math.max(0,+$('#d-hpn').value||0);D.dano=a==='dano'?Math.min(pgMax(),D.dano+n):Math.max(0,D.dano-n);logD(a==='dano'?'Recibes daño':'Te curas',`${n} PG.`,null);break}",
  "case 'dano':case 'cura':{const n=Math.max(0,+(b.dataset.n||$('#d-hpn').value)||0);let tx=`${n} PG.`;"
  "if(a==='dano'){const a0=D.dano>=pgMax(),t=Math.min(D.tmp||0,n),q=n-t;D.tmp=(D.tmp||0)-t;D.dano=Math.min(pgMax(),D.dano+q);if(t)tx+=` ${t} los absorben tus PG temporales.`;"
  "if(q>0){if(a0){D.muerte=D.muerte||{e:0,f:0};D.muerte.f=Math.min(3,(D.muerte.f||0)+1);tx+=' Estás a 0 PG: cuenta como un fallo de salvación de muerte.'}else if(D.dano>=pgMax()){D.muerte={e:0,f:0};tx+=' ¡Caes a 0 PG!'}"
  "if(D.conc){if(D.dano>=pgMax()){tx+=` Pierdes la concentración en ${D.conc}.`;D.conc=''}else D.concPend=q}}}"
  "else{if(n>0&&D.dano>=pgMax())D.muerte={e:0,f:0};D.dano=Math.max(0,D.dano-n)}"
  "logD(a==='dano'?'Recibes daño':'Te curas',tx,null);break}\n"
  "  case 'tmp':{const n=Math.max(0,+$('#d-hpn').value||0);D.tmp=Math.max(D.tmp||0,n);logD('PG temporales',`Tienes ${D.tmp} PG temporales (no se suman: queda el mayor).`,null);break}")
s = cambiar(s, "case 'descanso':D.dano=0;", "case 'descanso':D.dano=0;D.tmp=0;")
s = cambiar(s, "case 'tirar':{const d=r(20),m=+b.dataset.m;logD(b.dataset.l,`d20 ${d} ${sg(m)}", "case 'tirar':{const d=r(20),m=+b.dataset.m,nv=window.__notaV?window.__notaV():'';logD(b.dataset.l,`d20 ${d}${nv} ${sg(m)}")
s = cambiar(s, "const m=atkMod(a),d=r(20),crit=d===20,", "const m=atkMod(a),d=r(20),nv=window.__notaV?window.__notaV():'',crit=d===20,")
s = cambiar(s, "b=d+m;x=`d20 ${d} ${sg(m)} = ${d+m} para impactar", "b=d+m;x=`d20 ${d}${nv} ${sg(m)} = ${d+m} para impactar")
# 0.27: el crítico sigue la regla de la mesa (SRD: dados dobles; doble: daño total x2; max: máximo de los dados + tirada normal).
s = cambiar(s, "crit=d===20,dm=dice(a.d,crit?2:1),wm=a.arma?md(D.ab[a.ab]):0,t=Math.max(1,dm.t+wm);", "crit=d===20,rc=(window.__mesa||{}).critico||'srd',dm=dice(a.d,crit&&rc==='srd'?2:1),wm=a.arma?md(D.ab[a.ab]):0,mx=(a.d.match(/\\d*d\\d+/g)||[]).reduce((q,y)=>{const[c,n]=y.split('d');return q+(+c||1)*+n},0);let t=Math.max(1,dm.t+wm);if(crit&&rc==='doble')t*=2;if(crit&&rc==='max')t+=mx;")
s = cambiar(s, "${crit?' (crítico, dados de daño dobles)'", "${crit?(rc==='doble'?' (crítico: daño doble)':rc==='max'?` (crítico: ${mx} del máximo + la tirada)`:' (crítico, dados de daño dobles)')")
# 0.19: la iniciativa se tira desde la hoja y va al orden de turnos de Owlbear.
s = cambiar(s, '<div class="st"><span>Iniciativa</span><b>${sg(dm)}</b></div>', '<button type="button" class="st mr-ini" data-a="tirar" data-l="Iniciativa" data-m="${dm}" data-ini="1" title="Tirar iniciativa y ponerla en el orden de turnos"><span>Iniciativa 🎲</span><b>${sg(dm)}</b></button>')
# 0.20: la CA sale del equipo del inventario (armadura, escudo) si lo hay; si no, de la clase.
s = cambiar(s, "c.ca(dm)", "caF(c,dm)", 4)
s = cambiar(s, "const cl=()=>CL[D.clase]||CL.mago;", "const cl=()=>CL[D.clase]||CL.mago;\nconst caF=(c,dm)=>{const v=window.__caEquipo?window.__caEquipo(D):null;return v??c.ca(dm)};")
# El prototipo arranca cuando el puente ya preparó dados y guardado.
s = cambiar(s, "<script>\n{", '<script type="text/plain" id="proto">\n{')
barra = '''<div id="mr-barra">
  <button id="mr-sis" type="button" aria-haspopup="true" title="Elegir sistema">☰ <span id="mr-sis-nombre">Sistema</span> ▾</button>
  <div id="mr-menu" hidden></div>
  <select id="mr-target" aria-label="Quién ve la tirada" title="Quién ve la tirada"><option value="everyone">Toda la mesa</option><option value="dm">Máster y yo</option><option value="self">Solo yo</option></select>
  <select id="mr-ventaja" aria-label="Ventaja o desventaja" title="Ventaja o desventaja en la próxima tirada de d20 (vuelve a normal después)"><option value="0">Normal</option><option value="1">Ventaja</option><option value="-1">Desventaja</option></select>
  <button id="mr-libre-btn" type="button" title="Tirada libre (por ejemplo 2d6+3)">🎲+</button>
  <form id="mr-libre" hidden><input id="mr-libre-n" placeholder="Tirada libre: 2d6+3" autocomplete="off" aria-label="Tirada libre"><button type="submit">Tirar</button></form>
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
