// Recorre la extensión en modo demo y junta todos los textos visibles y atributos en textos.json.
// Uso: python3 -m http.server 8765 &  (desde la raíz)   SDK=/ruta/sdk.js node tools/i18n/colectar.js
const {chromium}=require('playwright');const fs=require('fs');
const SDK=fs.readFileSync(process.env.SDK,'utf8');
const INIT=fs.readFileSync(__dirname+'/init.js','utf8');
const BASE='http://localhost:8765/';
const todo=new Set();
async function pagina(b,url,acc,w=600,h=860){const p=await b.newPage({viewport:{width:w,height:h}});
 await p.addInitScript(INIT);
 await p.route(/cdn\.jsdelivr\.net\/npm\/@owlbear-rodeo/,r=>r.fulfill({contentType:'application/javascript',body:SDK}));
 await p.route(/fonts\.(googleapis|gstatic)|supabase/,r=>r.abort());
 p.on('pageerror',()=>{});
 try{await p.goto(BASE+url);await p.waitForTimeout(1800);if(acc)await acc(p);}catch(e){console.error('err',url,e.message.slice(0,100))}
 try{const t=await p.evaluate(()=>[...window.__T]);t.forEach(x=>todo.add(x));}catch(e){}
 fs.writeFileSync(process.env.SALIDA||(__dirname+'/textos.json'),JSON.stringify([...todo].sort()));console.error('ok',url,todo.size);
 await p.close();}
async function opciones(b){const p=await b.newPage();
 await p.route(/cdn\.jsdelivr\.net\/npm\/@owlbear-rodeo/,r=>r.fulfill({contentType:'application/javascript',body:SDK}));
 await p.route(/fonts|supabase/,r=>r.abort());
 await p.goto(BASE+'hojas.html?lang='+(process.env.IDIOMA||'es')+'&demo&sin-guia&rol=gm#d20');await p.waitForTimeout(1800);await p.click('#mr-sis');await p.waitForTimeout(400);
 const a=await p.evaluate(()=>[...document.querySelectorAll('#mr-menu button')].map(x=>[...x.attributes].map(y=>y.name).find(n=>n.startsWith('data-mr'))).filter(Boolean));
 await p.close();return a}
(async()=>{const b=await chromium.launch();
 const sis=['d20','pf','vamp','apoc','inicio','editor'];
 for(const rol of ['jugador','gm'])for(const s of sis)await pagina(b,'hojas.html?lang='+(process.env.IDIOMA||'es')+'&demo&sin-guia&rol='+rol+'#'+s);
 await pagina(b,'hojas.html?lang='+(process.env.IDIOMA||'es')+'&demo#d20',async p=>{await p.evaluate(()=>window.__guia&&window.__guia.abrir());for(let k=0;k<16;k++){const n=await p.$('[data-mr-guia-sig]');if(!n)break;await n.click();await p.waitForTimeout(300)}});
 const attrs=await opciones(b);console.error('opciones',attrs.length);
 for(const rol of ['gm'])for(const a of attrs){await pagina(b,'hojas.html?lang='+(process.env.IDIOMA||'es')+'&demo&sin-guia&rol='+rol+'#d20',async p=>{
   await p.click('#mr-sis');await p.waitForTimeout(300);const n=await p.$('#mr-menu ['+a+']');if(!n)return;await n.click();await p.waitForTimeout(900);
   const bs=await p.$$('.mr-capa-caja button, [role=tab], .mr-capa button');
   for(const x of bs.slice(0,12)){const t=(await x.textContent())||'';if(/borrar|eliminar|quitar|salir|cerrar sesi/i.test(t))continue;try{await x.click({timeout:250});await p.waitForTimeout(80)}catch(e){}}
 });}
 await pagina(b,'hojas.html?lang='+(process.env.IDIOMA||'es')+'&demo&sin-guia#d20',async p=>{await p.click('#mr-sis');await p.click('#mr-menu [data-mr-crear]');await p.waitForTimeout(700);
  for(let k=0;k<30;k++){const bs=await p.$$('.mr-cr button, [class*=crea] button');for(const x of bs.slice(0,8)){try{await x.click({timeout:300})}catch(e){}}await p.waitForTimeout(150);}});
 await pagina(b,'hojas.html?lang='+(process.env.IDIOMA||'es')+'&demo&sin-guia#d20',async p=>{const bs=await p.$$('#d20 button');for(const x of bs.slice(0,120)){try{await x.click({timeout:300});await p.waitForTimeout(60)}catch(e){}}});
 await pagina(b,'index.html?lang='+(process.env.IDIOMA||'es')+'');
 await pagina(b,'hojas.html?lang='+(process.env.IDIOMA||'es')+'&demo&sin-guia&movil&rol=jugador#d20',null,390,760);
 fs.writeFileSync(process.env.SALIDA||(__dirname+'/textos.json'),JSON.stringify([...todo].sort()));console.error('total',todo.size);await b.close()})();
