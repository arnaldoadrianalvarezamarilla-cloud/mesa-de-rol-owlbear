// Se inyecta en cada página de prueba: junta todos los textos y atributos visibles que aparecen.
(()=>{window.__T=new Set();const A=['title','placeholder','aria-label','alt','data-tip'];
const vis=n=>{if(n.nodeType===3){const t=n.nodeValue.trim();if(t&&/[A-Za-zÁÉÍÓÚáéíóúñÑ]/.test(t)&&!(n.parentNode&&/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)))__T.add(t);return}
 if(n.nodeType!==1)return;if(/^(SCRIPT|STYLE)$/.test(n.nodeName))return;
 for(const a of A){const v=n.getAttribute&&n.getAttribute(a);if(v&&/[A-Za-z]/.test(v))__T.add(v.trim())}
 if(n.nodeName==='INPUT'&&/button|submit/.test(n.type)&&n.value)__T.add(n.value.trim());
 for(const c of n.childNodes)vis(c)};
const ob=new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData'||m.type==='attributes')vis(m.target);else m.addedNodes.forEach(vis)}});
document.addEventListener('DOMContentLoaded',()=>{vis(document.body);ob.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:A})});
window.alert=m=>__T.add(String(m));window.confirm=m=>{__T.add(String(m));return false};window.prompt=m=>{__T.add(String(m));return null};})();
