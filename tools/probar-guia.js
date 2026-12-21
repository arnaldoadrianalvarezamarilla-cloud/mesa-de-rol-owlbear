// Prueba de la guía de primera vez: en cada paso, la caja no tapa el elemento iluminado
// ni las pestañas fijas (abajo en el celular). Uso:
//   python3 -m http.server 8765 &   (desde la raíz del repo)
//   SDK=/ruta/sdk.js node tools/probar-guia.js
// SDK = @owlbear-rodeo/sdk@3.1.0 empaquetado con esbuild en un solo archivo ESM.
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();let fallas=0;
for (const [w,h,url,tag] of [[390,760,'hojas.html?demo&rol=jugador&movil#d20','movil'],[600,410,'hojas.html?demo#d20','corto'],[600,860,'hojas.html?demo#d20','alto']]){
const p=await b.newPage({viewport:{width:w,height:h}});
await p.route(/cdn\.jsdelivr\.net\/npm\/@owlbear-rodeo/,r=>r.fulfill({contentType:'application/javascript',body:fs.readFileSync(process.env.SDK,'utf8')}));
await p.route(/fonts\.(googleapis|gstatic)|supabase/,r=>r.abort());
await p.goto('http://localhost:8765/'+url);await p.waitForTimeout(2500);
await p.evaluate(()=>window.__guia?.abrir());await p.waitForTimeout(400);
for(let k=1;k<=14;k++){
 const o=await p.evaluate(()=>{const c=document.querySelector('.mr-guia-caja').getBoundingClientRect(),hu=document.querySelector('.mr-guia-hueco'),t=document.querySelector('.mr-tabs')?.getBoundingClientRect();const hr=hu.style.display==='none'?null:hu.getBoundingClientRect();
 const solapa=(a,b)=>a&&b&&a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom;
 const tabsFijas=t&&getComputedStyle(document.querySelector('.mr-tabs')).position==='fixed';
 return {t:document.querySelector('#mr-guia-t').textContent,hueco:solapa(c,hr),tabs:tabsFijas&&solapa(c,t)}});
 if(o.hueco||o.tabs){fallas++;console.log(tag,k,o.t,JSON.stringify(o));}
 const n=await p.$('[data-mr-guia-sig]');if(!n)break;await n.click();await p.waitForTimeout(350);}
await p.close();}
console.log('fallas',fallas);process.exitCode=fallas?1:0;await b.close()})();
