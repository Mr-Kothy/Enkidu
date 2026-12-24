const CSS=`.fab{display:grid!important;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;transition:transform .2s,box-shadow .2s}
.fab.dragging{transition:none;cursor:grabbing;box-shadow:0 12px 30px rgb(0 0 0/.5);z-index:50}
.enkidu-layout nav .add-task{display:none}
.enkidu-layout main:not(.cal-full){padding-bottom:6rem}`;
const style=document.createElement('style');style.textContent=CSS;document.head.append(style);
const fab=document.querySelector('.fab');
if(fab){
 fab.title='Přidat úkol (přetažením na den v kalendáři přidáš úkol k tomu dni)';
 let st=null,suppress=false,over=null;
 const cellAt=(x,y)=>{for(const n of document.elementsFromPoint(x,y)){const c=n.closest?.('.cal-cell');if(c)return c;}return null;};
 const clear=()=>{over?.removeAttribute('data-over');over=null;};
 fab.addEventListener('pointerdown',e=>{if(e.button!==0)return;st={x:e.clientX,y:e.clientY,moved:false,id:e.pointerId};try{fab.setPointerCapture(e.pointerId);}catch{}});
 fab.addEventListener('pointermove',e=>{
  if(!st)return;const dx=e.clientX-st.x,dy=e.clientY-st.y;
  if(!st.moved){if(Math.hypot(dx,dy)<8)return;st.moved=true;fab.classList.add('dragging');}
  fab.style.transform='translate('+dx+'px,'+dy+'px) scale(1.12)';
  const c=cellAt(e.clientX,e.clientY);if(c!==over){clear();over=c;over?.setAttribute('data-over','');}
 });
 const end=e=>{
  if(!st)return;const s=st;st=null;
  try{fab.releasePointerCapture(s.id);}catch{}
  if(!s.moved)return;
  suppress=true;setTimeout(()=>{suppress=false;},0);
  const c=cellAt(e.clientX,e.clientY);clear();
  fab.classList.remove('dragging');fab.style.transform='';
  if(c&&e.type==='pointerup')document.dispatchEvent(new CustomEvent('enkidu:fab-drop',{detail:{day:c.dataset.day,x:e.clientX,y:e.clientY}}));
 };
 fab.addEventListener('pointerup',end);fab.addEventListener('pointercancel',end);
 fab.addEventListener('click',e=>{if(suppress){e.stopImmediatePropagation();e.preventDefault();}},true);
}
