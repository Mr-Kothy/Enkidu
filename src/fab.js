const CSS=`.fab{display:grid!important;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;transition:transform .2s,box-shadow .2s}
.fab.dragging{transition:none;cursor:grabbing;box-shadow:0 12px 30px rgb(0 0 0/.5);z-index:50}
.enkidu-layout nav .add-task{display:none}
.enkidu-layout main:not(.cal-full){padding-bottom:6rem}`;
const style=document.createElement('style');style.textContent=CSS;document.head.append(style);
let fab=null;
const api=()=>window.enkidu;
const dayKey=()=>{const d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-');};
function targetAt(x,y){
 for(const n of document.elementsFromPoint(x,y)){
  if(n===fab||fab.contains(n))continue;
  let el=n.closest?.('.cal-cell,.wk-col,.wk-adcell');if(el)return {el,kind:'day',day:el.dataset.day,attr:'data-over'};
  el=n.closest?.('li.task[data-drop=task]');if(el){const tk=api()?.tasks().find(x=>String(x.id)===el.dataset.id);if(tk)return {el,kind:'subtask',task:tk,attr:'data-drop-over'};}
  el=n.closest?.('[data-ctx=label]');if(el)return {el,kind:'label',name:el.dataset.name,attr:'data-drop-over'};
  el=n.closest?.('[data-ctx=project]');if(el)return {el,kind:'project',name:el.dataset.name,attr:'data-drop-over'};
  el=n.closest?.('nav [data-drop=inbox]');if(el)return {el,kind:'inbox',attr:'data-drop-over'};
  el=n.closest?.('nav [data-drop=today]');if(el)return {el,kind:'today',attr:'data-drop-over'};
  el=n.closest?.('[data-drop=section]');if(el)return {el,kind:'section',project:el.dataset.project||'',section:el.dataset.section||'',attr:'data-drop-over'};
  if(n.closest?.('main:not(.cal-full)')){const L=document.getElementById('tasks');if(L?.dataset.drop==='section')return {el:L,kind:'section',project:L.dataset.project||'',section:'',attr:'data-drop-over'};if(L?.dataset.view==='today')return {el:L,kind:'today',attr:'data-drop-over'};}
 }
 return null;
}
async function createTask(title,extra){
 const a=api(),all=a.tasks(),pos=Math.max(0,...all.map(t=>t.position??0))+1024;
 await a.save({title,day:'',project:'',section:'',recurrence:'',position:pos,bodyMarkdown:'',done:false,tags:[],priority:4,parentId:null,...extra});
 await a.reload();
}
let quick=null,toastEl=null,toastTimer=0;
function openTarget(t){
 const sel=t.kind==='label'?'[data-ctx=label]':t.kind==='project'?'[data-ctx=project]':null;
 const row=sel&&[...document.querySelectorAll(sel)].find(r=>r.dataset.name===t.name);
 (row?.querySelector('button')||[...document.querySelectorAll('nav>button')].find(b=>b.querySelector('.name')?.textContent==='Inbox'))?.click();
}
function toast(msg,t){
 toastEl?.remove();clearTimeout(toastTimer);
 const el=document.createElement('div');el.className='fab-toast';el.setAttribute('role','status');
 const s=document.createElement('span');s.textContent=msg;el.append(s);
 if(t&&(t.kind==='label'||t.kind==='project')){const b=document.createElement('button');b.type='button';b.textContent='Zobrazit';b.onclick=()=>{openTarget(t);el.remove();};el.append(b);}
 document.body.append(el);toastEl=el;toastTimer=setTimeout(()=>{el.remove();},7000);
}
const closeQuick=()=>{quick?.remove();quick=null;};
function describe(t){
 if(t.kind==='subtask')return 'jako podúkol „'+t.task.title+'“';
 if(t.kind==='label')return 'se štítkem @'+t.name;
 if(t.kind==='project')return 'v projektu '+t.name;
 if(t.kind==='inbox')return 'do Inboxu';
 if(t.kind==='today')return 'na dnes';
 return t.section?'v oddílu '+t.section:(t.project?'v projektu '+t.project:'do Inboxu');
}
function extraOf(t){
 if(t.kind==='subtask')return {parentId:t.task.id,project:t.task.project||'',section:t.task.section||''};
 if(t.kind==='label')return {tags:[t.name]};
 if(t.kind==='project')return {project:t.name};
 if(t.kind==='today')return {day:dayKey()};
 if(t.kind==='section')return {project:t.project,section:t.section};
 return {};
}
function quickAdd(t,x,y){
 closeQuick();
 const f=document.createElement('form');f.className='cal-quick';
 const h=document.createElement('h4');h.textContent='Nový úkol '+describe(t);
 const row=document.createElement('div');row.className='row';
 const inp=document.createElement('input');inp.type='text';inp.maxLength=300;inp.placeholder='Název úkolu';inp.setAttribute('aria-label','Název úkolu');
 const ok=document.createElement('button');ok.type='submit';ok.textContent='Přidat';row.append(inp,ok);f.append(h,row);
 document.body.append(f);quick=f;
 const w=f.offsetWidth,hh=f.offsetHeight;f.style.left=Math.max(8,Math.min(x,innerWidth-w-8))+'px';f.style.top=Math.max(8,Math.min(y,innerHeight-hh-8))+'px';
 inp.focus();
 f.onsubmit=async e=>{e.preventDefault();const title=inp.value.trim();if(!title)return;ok.disabled=true;try{await createTask(title,extraOf(t));toast('Úkol „'+title+'“ přidán '+describe(t)+'.',t);}catch{toast('Úkol se nepodařilo uložit.');}closeQuick();};
 f.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();closeQuick();}});
}
document.addEventListener('pointerdown',e=>{if(quick&&!quick.contains(e.target)&&!e.target.closest?.('.fab')){closeQuick();window.enkiduSwallow?.(e);}},true);
function initFab(){
fab=document.querySelector('.fab');if(!fab)return false;
 fab.title='Přidat úkol (přetažením na den, projekt nebo štítek ho rovnou vytvoří tam)';
 let st=null,suppress=false,over=null;
 const clear=()=>{if(over){over.el.removeAttribute(over.attr);over=null;}};
 fab.addEventListener('pointerdown',e=>{if(e.button!==0)return;st={x:e.clientX,y:e.clientY,moved:false,id:e.pointerId};try{fab.setPointerCapture(e.pointerId);}catch{}});
 fab.addEventListener('pointermove',e=>{
  if(!st)return;const dx=e.clientX-st.x,dy=e.clientY-st.y;
  if(!st.moved){if(Math.hypot(dx,dy)<8)return;st.moved=true;fab.classList.add('dragging');closeQuick();}
  fab.style.transform='translate('+dx+'px,'+dy+'px) scale(1.12)';
  const t=targetAt(e.clientX,e.clientY);
  if((t?.el||null)!==(over?.el||null)){clear();if(t){over=t;t.el.setAttribute(t.attr,'');}}
 });
 const end=e=>{
  if(!st)return;const s=st;st=null;
  try{fab.releasePointerCapture(s.id);}catch{}
  if(!s.moved)return;
  suppress=true;setTimeout(()=>{suppress=false;},0);
  const t=targetAt(e.clientX,e.clientY);clear();
  fab.classList.remove('dragging');fab.style.transform='';
  if(!t||e.type!=='pointerup')return;
  if(t.kind==='day')document.dispatchEvent(new CustomEvent('enkidu:fab-drop',{detail:{day:t.day,x:e.clientX,y:e.clientY}}));
  else quickAdd(t,e.clientX,e.clientY);
 };
 fab.addEventListener('pointerup',end);fab.addEventListener('pointercancel',end);
 fab.addEventListener('click',e=>{if(suppress){e.stopImmediatePropagation();e.preventDefault();}},true);
 return true;
}
if(!initFab()){let n=0;const t=setInterval(()=>{if(initFab()||++n>200)clearInterval(t);},150);}
