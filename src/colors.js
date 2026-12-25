import {getColor} from './prefs.js';
function paint(){
 for(const p of document.querySelectorAll('.proj[style*="color"]')){const c=p.style.color;if(c){p.style.setProperty('--pc',c);p.style.removeProperty('color');}}
 for(const ch of document.querySelectorAll('.ov-chip[data-id=project]')){
  const n=ch.textContent.split(' / ')[0].trim(),c=n&&n!=='Inbox'?getColor('p',n):'',ic=ch.querySelector('.ic');
  if(ic){if(c)ic.style.color=c;else ic.style.removeProperty('color');}
 }
}
let raf=0;
const queue=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint();});};
new MutationObserver(queue).observe(document.body,{childList:true,subtree:true});
setInterval(paint,2000);paint();
