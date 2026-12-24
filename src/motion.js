const list=document.getElementById('tasks'), heading=document.querySelector('main h1');
if(list&&heading){
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 let seen=null, title=heading.textContent, replay=false;
 new MutationObserver(()=>{
  const rows=[...list.querySelectorAll('li.task')], ids=new Set(rows.map(r=>r.dataset.id)), now=heading.textContent;
  if(seen&&!reduce.matches){
   if(now!==title){list.classList.remove('view-enter');void list.offsetWidth;list.classList.add('view-enter');}
   else for(const r of rows)if(!seen.has(r.dataset.id))r.dataset.new='';
  }
  seen=ids;title=now;
 }).observe(list,{childList:true});
 list.addEventListener('animationend',e=>{if(e.target===list)list.classList.remove('view-enter');});
 list.addEventListener('change',e=>{
  const box=e.target;
  if(replay||reduce.matches||!box.matches?.('.check'))return;
  const li=box.closest('li.task');if(!li)return;
  e.stopImmediatePropagation();
  li.dataset.leaving='';
  setTimeout(()=>{replay=true;try{box.dispatchEvent(new Event('change',{bubbles:true}));}finally{replay=false;}},230);
 },true);
}
document.addEventListener('gesturestart',e=>e.preventDefault());
const meta=document.querySelector('meta[name=viewport]');
if(meta){
 const locked='width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1,user-scalable=no';
 const reset=()=>{meta.content='width=device-width,initial-scale=1';requestAnimationFrame(()=>{meta.content=locked;});};
 reset();
 const vv=window.visualViewport;
 if(vv)vv.addEventListener('resize',()=>{if(vv.scale>1.01)reset();});
 addEventListener('orientationchange',reset);
 addEventListener('pageshow',e=>{if(e.persisted)reset();});
}
