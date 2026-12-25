const nav=document.querySelector('.enkidu-layout nav');
if(nav){
const FLAGS={dashboard:'dashboard',calendar:'calendar',notes:'notes',habits:'habits',journal:'journal'};
const catOf=()=>Object.keys(FLAGS).find(k=>document.body.dataset[FLAGS[k]]==='open')||'todo';
const memo={todo:null,proj:null};
const scrolled=new Map();
let lastProj=null,cur=catOf();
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
const rowBtn=r=>r?.querySelector('button:not(.more-btn):not(.fold-toggle)');
function findTodo(d){
 if(d.kind==='inbox')return nav.querySelector(':scope>button[data-drop=inbox]');
 if(d.kind==='project')return rowBtn([...nav.querySelectorAll('[data-ctx=project]')].find(r=>r.dataset.name===d.label));
 if(d.kind==='label')return rowBtn([...nav.querySelectorAll('[data-ctx=label]')].find(r=>String(r.dataset.name).replace(/^@/,'')===d.label));
 return [...nav.querySelectorAll('button')].find(b=>b.querySelector('.name')?.textContent===d.label);
}
function hookPd(){
 const pd=window.enkiduProjectDash;
 if(!pd||pd.__cm)return;
 pd.__cm=1;const o=pd.open;pd.open=function(n){lastProj=n;return o.apply(this,arguments);};
}
setInterval(()=>{
 hookPd();
 const c=catOf();
 if(c==='todo'){const v=window.enkiduView?.get?.();if(v&&v.kind)memo.todo={kind:v.kind,label:v.label};}
 else if(c==='dashboard'){const pd=window.enkiduProjectDash;memo.proj=pd?.isOpen?.()?lastProj:null;}
 if(c!==cur){
  cur=c;
  setTimeout(()=>restoreScroll(c),350);setTimeout(()=>restoreScroll(c),900);
 }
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
}
