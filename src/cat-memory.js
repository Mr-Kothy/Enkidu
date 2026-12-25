import {catOf,findTodo,lastProject} from './nav-util.js';
const memo={todo:null,proj:null};
const scrolled=new Map();
let cur=catOf();
document.addEventListener('scroll',e=>{
 const c=catOf();let el=e.target;
 if(el===document)el=document.scrollingElement;
 if(!(el instanceof Element))return;
 if(!scrolled.has(c))scrolled.set(c,new Map());
 scrolled.get(c).set(el,el.scrollTop);
},true);
function restoreScroll(c){
 const m=scrolled.get(c);if(!m)return;
 for(const [el,v] of m)if(el.isConnected&&Math.abs(el.scrollTop-v)>2)el.scrollTop=v;
}
setInterval(()=>{
 const c=catOf();
 if(c==='todo'){const v=window.enkiduView?.get?.();if(v&&v.kind)memo.todo={kind:v.kind,label:v.label};}
 else if(c==='dashboard')memo.proj=window.enkiduProjectDash?.isOpen?.()?lastProject():null;
 if(c!==cur){cur=c;setTimeout(()=>restoreScroll(c),350);setTimeout(()=>restoreScroll(c),900);}
},200);
window.addEventListener('click',e=>{
 const b=e.target.closest?.('.tb-cat');
 if(!b)return;
 const id=b.dataset.cat,c=catOf();
 if(id==='todo'&&c!=='todo'&&memo.todo){
  const btn=findTodo(memo.todo);
  if(btn){e.preventDefault();e.stopImmediatePropagation();btn.click();}
 }else if(id==='dashboard'&&c!=='dashboard'&&memo.proj){
  const p=memo.proj;
  setTimeout(()=>window.enkiduProjectDash?.open?.(p),300);
 }
},true);
