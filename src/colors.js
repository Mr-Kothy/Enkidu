import {getColor} from './prefs.js';
const nav=document.querySelector('.enkidu-layout nav');
const set=(el,c)=>{if(!el)return;if(c)el.style.color=c;else el.style.removeProperty('color');};
function paint(){
 if(nav)for(const r of nav.querySelectorAll('.proj-row[data-ctx=project]'))set(r.querySelector('.name'),getColor('p',r.dataset.name));
 for(const h of document.querySelectorAll('.section-head h2')){const t=h.textContent;if(t.startsWith('# '))set(h,getColor('p',t.slice(2)));}
 const list=document.getElementById('tasks'),h1=document.querySelector('main>h1');
 if(h1)set(h1,list?.dataset.view==='project'?getColor('p',h1.textContent.trim()):'');
 for(const ch of document.querySelectorAll('.ov-chip[data-id=project]')){const n=ch.textContent.split(' / ')[0].trim();set(ch,n&&n!=='Inbox'?getColor('p',n):'');}
 for(const b of document.querySelectorAll('.ov-menu button')){const t=b.firstChild?.nodeValue||'';if(t.startsWith('# '))set(b,getColor('p',t.slice(2).trim()));}
}
let raf=0;
const queue=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint();});};
new MutationObserver(queue).observe(document.body,{childList:true,subtree:true});
setInterval(paint,2000);paint();
