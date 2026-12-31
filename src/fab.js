const CSS=`.fab{display:grid!important;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;transition:transform .2s,box-shadow .2s}
.fab.dragging{transition:none;cursor:grabbing;box-shadow:0 12px 30px rgb(0 0 0/.5);z-index:50}
.fab-hint{position:fixed;z-index:60;pointer-events:none;max-width:min(18rem,calc(100vw - 1.5rem));padding:.35rem .75rem;border-radius:99px;background:var(--card);color:var(--muted);border:1px solid var(--line);box-shadow:0 6px 18px rgb(0 0 0/.3);font-size:.82rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:background .12s,color .12s,border-color .12s}
.fab-hint[data-on]{background:var(--accent);color:var(--bg);border-color:transparent;font-weight:600}
[data-drop-over],[data-fab-over]{outline:2px solid var(--accent);outline-offset:-2px;background-color:color-mix(in srgb,var(--accent) 16%,transparent)!important;border-radius:var(--r)}
.enkidu-layout nav .add-task{display:none}
.enkidu-layout main:not(.cal-full){padding-bottom:6rem}`;
const style=document.createElement('style');style.textContent=CSS;document.head.append(style);
let fab=null;
const api=()=>window.enkidu;
const pad=n=>String(n).padStart(2,'0');
const dayKey=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());};
const fmtDay=k=>{const [y,m,d]=k.split('-').map(Number);return new Intl.DateTimeFormat('cs-CZ',{weekday:'short',day:'numeric',month:'numeric'}).format(new Date(y,m-1,d));};
const CATS={notes:'Pozn\u00e1mky',journal:'Den\u00edk',habits:'N\u00e1vyky',todo:'Inbox'};
const isOpen=k=>document.body.dataset[k]==='open';
const ctxKind=()=>isOpen('notes')?'cnote':isOpen('journal')?'cjournal':isOpen('habits')?'chabit':'';
function targetAt(x,y){
 for(const n of document.elementsFromPoint(x,y)){
  if(n===fab||fab.contains(n)||n.closest?.('.fab-hint'))continue;
  let el=n.closest?.('.cal-cell,.wk-col,.wk-adcell');if(el)return {el,kind:'day',day:el.dataset.day,attr:'data-over'};
  el=n.closest?.('.mc-d[data-day]');if(el)return isOpen('journal')?{el,kind:'jday',day:el.dataset.day,attr:'data-fab-over'}:{el,kind:'mday',day:el.dataset.day,attr:'data-fab-over'};
  el=n.closest?.('.tb-cat,nav>button');
  if(el){const c=el.dataset.cat,nm=el.querySelector?.('.name')?.textContent;
   if(c==='notes'||nm===CATS.notes)return {el,kind:'newnote',attr:'data-fab-over'};
   if(c==='journal'||nm===CATS.journal)return {el,kind:'journal',attr:'data-fab-over'};
   if(c==='habits'||nm===CATS.habits)return {el,kind:'newhabit',attr:'data-fab-over'};}
  el=n.closest?.('li.task[data-drop=task],.kb-card');if(el){const tk=api()?.tasks().find(x=>String(x.id)===el.dataset.id);if(tk)return {el,kind:'subtask',task:tk,attr:'data-drop-over'};}
  el=n.closest?.('.kb-col');if(el)return el.dataset.day?{el,kind:'mday',day:el.dataset.day,attr:'data-drop-over'}:{el,kind:'section',project:el.dataset.project||'',section:el.dataset.section||'',attr:'data-drop-over'};
  el=n.closest?.('[data-ctx=label]');if(el){const ck=ctxKind();return ck?{el,kind:ck,pr:'',tag:String(el.dataset.name||'').replace(/^@/,''),attr:'data-drop-over'}:{el,kind:'label',name:el.dataset.name,attr:'data-drop-over'};}
  el=n.closest?.('[data-ctx=project]');if(el){const ck=ctxKind();return ck?{el,kind:ck,pr:el.dataset.name,tag:'',attr:'data-drop-over'}:{el,kind:'project',name:el.dataset.name,attr:'data-drop-over'};}
  el=n.closest?.('nav [data-drop=inbox]');if(el){const ck=ctxKind();return ck?{el,kind:ck,pr:'',tag:'',attr:'data-drop-over'}:{el,kind:'inbox',attr:'data-drop-over'};}
  el=n.closest?.('nav [data-drop=today]');if(el)return {el,kind:'today',attr:'data-drop-over'};
  el=n.closest?.('[data-drop=section]');if(el)return {el,kind:'section',project:el.dataset.project||'',section:el.dataset.section||'',attr:'data-drop-over'};
  el=n.closest?.('main.habits-full:not([hidden])');if(el)return {el,kind:'newhabit',attr:'data-fab-over'};
  el=n.closest?.('main.notes-full:not([hidden])');if(el)return {el,kind:isOpen('journal')?'journal':'newnote',attr:'data-fab-over'};
  if(n.closest?.('main:not(.cal-full)')){const L=document.getElementById('tasks');if(L?.dataset.drop==='section')return {el:L,kind:'section',project:L.dataset.project||'',section:'',attr:'data-drop-over'};if(L?.dataset.view==='today')return {el:L,kind:'today',attr:'data-drop-over'};}
 }
 return null;
}
async function createTask(title,extra){
 const a=api(),all=a.tasks(),pos=Math.max(0,...all.map(t=>t.position??0))+1024;
 await a.save({title,day:'',project:'',section:'',recurrence:'',position:pos,bodyMarkdown:'',done:false,tags:[],priority:4,parentId:null,...extra});
 await a.reload();
}
let quick=null;
function toast(msg){const s=document.getElementById('status');if(!s)return;s.textContent='';s.textContent=msg;}
const closeQuick=()=>{quick?.remove();quick=null;};
function describe(t){
 if(t.kind==='subtask')return 'jako pod\u00fakol \u201e'+t.task.title+'\u201c';
 if(t.kind==='label')return 'se \u0161t\u00edtkem @'+t.name;
 if(t.kind==='project')return 'v projektu '+t.name;
 if(t.kind==='inbox')return 'do Inboxu';
 if(t.kind==='today')return 'na dnes';
 if(t.kind==='day'||t.kind==='mday')return 'na '+fmtDay(t.day);
 return t.section?'v odd\u00edlu '+t.section:(t.project?'v projektu '+t.project:'do Inboxu');
}
const CK={cnote:'Nov\u00e1 pozn\u00e1mka',cjournal:'Z\u00e1znam z dne\u0161ka',chabit:'Nov\u00fd n\u00e1vyk'};
const CKIND={cnote:'note',cjournal:'journal',chabit:'habit'};
function hintText(t){
 if(!t)return 'Pus\u0165 na den, projekt, \u0161t\u00edtek nebo kategorii';
 if(t.kind==='newnote')return 'Nov\u00e1 pozn\u00e1mka';
 if(t.kind==='journal')return 'Dne\u0161n\u00ed z\u00e1znam den\u00edku';
 if(t.kind==='jday')return 'Z\u00e1znam den\u00edku: '+fmtDay(t.day);
 if(t.kind==='newhabit')return 'Nov\u00fd n\u00e1vyk';
 if(CK[t.kind])return CK[t.kind]+(t.tag?' se \u0161t\u00edtkem #'+t.tag+' v Inboxu':(t.pr?' v projektu '+t.pr:' v Inboxu'));
 return 'Nov\u00fd \u00fakol '+describe(t);
}
function extraOf(t){
 if(t.kind==='subtask')return {parentId:t.task.id,project:t.task.project||'',section:t.task.section||''};
 if(t.kind==='label')return {tags:[t.name]};
 if(t.kind==='project')return {project:t.name};
 if(t.kind==='today')return {day:dayKey()};
 if(t.kind==='mday')return {day:t.day};
 if(t.kind==='section')return {project:t.project,section:t.section};
 return {};
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function openTab(name){const b=[...document.querySelectorAll('.enkidu-layout nav>button')].find(c=>c.querySelector('.name')?.textContent===name);b?.click();await wait(160);}
async function createEntry(t){
 if(t.kind==='newnote'){if(!isOpen('notes'))await openTab(CATS.notes);document.querySelector('main.notes-full:not([hidden]) .nt-new')?.click();toast('Nov\u00e1 pozn\u00e1mka vytvo\u0159ena.');}
 else if(t.kind==='journal'){if(!isOpen('journal'))await openTab(CATS.journal);document.querySelector('main.notes-full:not([hidden]) .nt-new')?.click();toast('Z\u00e1znam den\u00edku otev\u0159en.');}
 else if(t.kind==='jday'){t.el.click();toast('Z\u00e1znam den\u00edku: '+fmtDay(t.day)+'.');}
 else if(CK[t.kind]){document.dispatchEvent(new CustomEvent('enkidu:fab-create',{detail:{kind:CKIND[t.kind],pr:t.pr,tag:t.tag}}));if(t.kind!=='chabit')toast(CK[t.kind]+(t.tag?' se \u0161t\u00edtkem #'+t.tag+' v Inboxu':(t.pr?' v projektu '+t.pr:' v Inboxu'))+'.');}
 else if(t.kind==='newhabit'){if(!isOpen('habits'))await openTab(CATS.habits);document.querySelector('main.habits-full:not([hidden]) .hb-round')?.click();}
}
function quickAdd(t,x,y){
 closeQuick();
 const f=document.createElement('form');f.className='cal-quick';
 const h=document.createElement('h4');h.textContent='Nov\u00fd \u00fakol '+describe(t);
 const row=document.createElement('div');row.className='row';
 const inp=document.createElement('input');inp.type='text';inp.maxLength=300;inp.placeholder='N\u00e1zev \u00fakolu';inp.setAttribute('aria-label','N\u00e1zev \u00fakolu');
 const ok=document.createElement('button');ok.type='submit';ok.textContent='P\u0159idat';row.append(inp,ok);f.append(h,row);
 document.body.append(f);quick=f;
 const w=f.offsetWidth,hh=f.offsetHeight;f.style.left=Math.max(8,Math.min(x,innerWidth-w-8))+'px';f.style.top=Math.max(8,Math.min(y,innerHeight-hh-8))+'px';
 inp.focus();
 f.onsubmit=async e=>{e.preventDefault();const title=inp.value.trim();if(!title)return;ok.disabled=true;try{await createTask(title,extraOf(t));toast('\u00dakol \u201e'+title+'\u201c p\u0159id\u00e1n '+describe(t)+'.');}catch{toast('\u00dakol se nepoda\u0159ilo ulo\u017eit.');}closeQuick();};
 f.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();closeQuick();}});
}
document.addEventListener('pointerdown',e=>{if(quick&&!quick.contains(e.target)&&!e.target.closest?.('.fab')){closeQuick();window.enkiduSwallow?.(e);}},true);
function initFab(){
fab=document.querySelector('.fab');if(!fab)return false;
 fab.title='P\u0159idat (p\u0159eta\u017een\u00edm na den, projekt, \u0161t\u00edtek nebo kategorii ho rovnou vytvo\u0159\u00ed tam)';
 let st=null,suppress=false,over=null,hint=null;
 const clear=()=>{if(over){over.el.removeAttribute(over.attr);over=null;}};
 const endHint=()=>{hint?.remove();hint=null;};
 fab.addEventListener('pointerdown',e=>{if(e.button!==0)return;st={x:e.clientX,y:e.clientY,moved:false,id:e.pointerId};try{fab.setPointerCapture(e.pointerId);}catch{}});
 fab.addEventListener('pointermove',e=>{
  if(!st)return;const dx=e.clientX-st.x,dy=e.clientY-st.y;
  if(!st.moved){if(Math.hypot(dx,dy)<8)return;st.moved=true;fab.classList.add('dragging');closeQuick();hint=document.createElement('div');hint.className='fab-hint';document.body.append(hint);}
  fab.style.transform='translate('+dx+'px,'+dy+'px) scale(1.12)';
  const t=targetAt(e.clientX,e.clientY);
  if((t?.el||null)!==(over?.el||null)){clear();if(t){over=t;t.el.setAttribute(t.attr,'');}try{navigator.vibrate?.(t?12:0);}catch{}}
  if(hint){
   hint.textContent=hintText(t);if(t)hint.setAttribute('data-on','');else hint.removeAttribute('data-on');
   const w=hint.offsetWidth;hint.style.left=Math.max(8,Math.min(e.clientX-w/2,innerWidth-w-8))+'px';hint.style.top=Math.max(8,e.clientY-(fab.offsetHeight/2+44))+'px';
  }
 });
 const end=e=>{
  if(!st)return;const s=st;st=null;
  try{fab.releasePointerCapture(s.id);}catch{}
  if(!s.moved)return;
  suppress=true;setTimeout(()=>{suppress=false;},0);
  const t=targetAt(e.clientX,e.clientY);clear();endHint();
  fab.classList.remove('dragging');fab.style.transform='';
  if(!t||e.type!=='pointerup')return;
  if(t.kind==='day')document.dispatchEvent(new CustomEvent('enkidu:fab-drop',{detail:{day:t.day,x:e.clientX,y:e.clientY}}));
  else if(t.kind==='newnote'||t.kind==='journal'||t.kind==='jday'||t.kind==='newhabit'||CK[t.kind])createEntry(t);
  else quickAdd(t,e.clientX,e.clientY);
 };
 fab.addEventListener('pointerup',end);fab.addEventListener('pointercancel',end);
 fab.addEventListener('click',e=>{if(suppress){e.stopImmediatePropagation();e.preventDefault();}},true);
 return true;
}
if(!initFab()){let n=0;const t=setInterval(()=>{if(initFab()||++n>200)clearInterval(t);},150);}
