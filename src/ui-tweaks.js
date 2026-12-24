import {getNote,setNote,getCalView} from './prefs.js';
const list=document.getElementById('tasks');
const main=document.querySelector('main');
const h1=main?.querySelector('h1');
const CSS=`#tasks .task-grip{position:absolute;inset-inline-start:-1.5rem;top:.6rem;width:1.3rem;height:1.5rem;display:grid;place-items:center;color:var(--muted);cursor:grab;opacity:0;border-radius:var(--r);touch-action:none;transition:opacity .12s;font-size:.95rem;line-height:1;letter-spacing:-.2rem;user-select:none;-webkit-user-select:none}
#tasks .task:hover>.task-grip,#tasks .task-grip:hover{opacity:.9}
@media(hover:none){#tasks .task-grip{opacity:.45}}
@media(max-width:700px){#tasks .task-grip{inset-inline-start:-1.15rem}}
#tasks .task[data-drag]{cursor:default}
.proj-note{margin:-.4rem 0 1rem}
.proj-note .pn-view{cursor:text;padding:.25rem .4rem;border-radius:var(--r);min-height:1.7rem}
.proj-note .pn-view:hover{background:var(--side)}
.proj-note .pn-view[data-empty]{color:var(--muted)}
.proj-note .pn-view p{margin:.2rem 0}.proj-note .pn-view ul{margin:.2rem 0;padding-inline-start:1.2rem}.proj-note .pn-view h3,.proj-note .pn-view h4,.proj-note .pn-view h5{margin:.5rem 0 .2rem}
.proj-note textarea{width:100%;min-height:5rem;resize:vertical}
.proj-note .pn-actions{display:flex;gap:.5rem;justify-content:flex-end;margin-top:.4rem}
.proj-note .pn-actions button{background:transparent;color:var(--ink);border:1px solid var(--line);padding:.3rem .8rem}
.proj-note .pn-actions .pn-save{background:var(--accent);color:var(--bg);border-color:transparent}
.cal-body{position:relative;grid-template-columns:minmax(0,1fr) var(--side-w,19rem)!important}
.cal-body[data-mode=day]>.split{display:none}
.split{position:absolute;top:0;bottom:0;width:8px;cursor:col-resize;z-index:6;touch-action:none}
.split:hover,.split[data-active]{background:color-mix(in srgb,var(--accent) 35%,transparent)}
.cal-body>.split{right:calc(var(--side-w,19rem) - 4px)}
.cal-week{position:relative}
.cal-week>.split{right:calc(var(--dy-w,24rem) - 4px)}
.cal-week.day-mode .dy-side{flex:0 0 var(--dy-w,24rem);min-width:0}
.cal-week.day-mode .wk-scroll{flex:1 1 0}
@media(max-width:900px){.cal-body{grid-template-columns:minmax(0,1fr)!important}.cal-body>.split{display:none}}
@media(max-width:700px){.cal-week>.split{display:none}.cal-week.day-mode .dy-side{flex:none}}`;
const style=document.createElement('style');style.textContent=CSS;document.head.append(style);
/* grips: tasks are draggable only by their handle */
function grips(){
 if(!list)return;
 for(const li of list.querySelectorAll('li.task')){
  li.draggable=false;
  if(li.querySelector(':scope>.task-grip'))continue;
  const g=document.createElement('span');g.className='task-grip';g.textContent='\u22ee\u22ee';g.title='P\u0159et\u00e1hnout';g.setAttribute('aria-hidden','true');
  const on=()=>{li.draggable=true;},off=()=>{li.draggable=false;};
  g.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;on();});
  g.addEventListener('pointerup',off);g.addEventListener('pointercancel',off);
  li.addEventListener('dragend',off);
  li.append(g);
 }
}
document.addEventListener('touchstart',e=>{
 const t=e.target;if(!(t instanceof Element))return;
 const li=t.closest('#tasks li.task');
 if(li&&li.dataset.drag&&!t.closest('.task-grip')){li.dataset.dragOff=li.dataset.drag;delete li.dataset.drag;}
},{capture:true,passive:true});
const restoreDrag=()=>setTimeout(()=>list?.querySelectorAll('li.task[data-drag-off]').forEach(li=>{li.dataset.drag=li.dataset.dragOff;delete li.dataset.dragOff;}),0);
document.addEventListener('touchend',restoreDrag,true);document.addEventListener('touchcancel',restoreDrag,true);
/* project note */
function inline(parent,text){
 const re=/(`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g;let start=0;
 for(const m of text.matchAll(re)){
  const tok=m[0],bold=tok.startsWith('**'),edge=bold?2:1;
  parent.append(text.slice(start,m.index));
  const n=document.createElement(bold?'strong':tok.startsWith('`')?'code':'em');n.textContent=tok.slice(edge,-edge);parent.append(n);start=m.index+tok.length;
 }
 parent.append(text.slice(start));
}
function md(target,text){
 target.replaceChildren();let ul=null;
 for(const line of text.split(/\r?\n/)){
  const it=line.match(/^\s*[-*] (.+)$/);
  if(it){if(!ul){ul=document.createElement('ul');target.append(ul);}const li=document.createElement('li');inline(li,it[1]);ul.append(li);continue;}
  ul=null;if(!line.trim())continue;
  const h=line.match(/^(#{1,3}) (.+)$/);
  const n=document.createElement(h?'h'+(h[1].length+2):'p');inline(n,h?h[2]:line);target.append(n);
 }
}
const noteBox=document.createElement('div');noteBox.className='proj-note';noteBox.hidden=true;
let curProj=null,editing=false;
function mountNote(){
 if(!main||!h1)return;
 const anchor=main.querySelector(':scope>.view-sub')||h1;
 if(noteBox.previousElementSibling!==anchor)anchor.after(noteBox);
}
function startEdit(){
 const proj=curProj;editing=true;noteBox.replaceChildren();
 const ta=document.createElement('textarea');ta.value=getNote(proj);ta.placeholder='Popis projektu v Markdownu\u2026';ta.setAttribute('aria-label','Popis projektu');
 const act=document.createElement('div');act.className='pn-actions';
 const no=document.createElement('button');no.type='button';no.textContent='Zru\u0161it';
 const ok=document.createElement('button');ok.type='button';ok.className='pn-save';ok.textContent='Ulo\u017eit';
 const done=save=>{if(save)setNote(proj,ta.value);editing=false;renderNote();};
 no.onclick=()=>done(false);ok.onclick=()=>done(true);
 ta.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();done(false);}else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();done(true);}});
 act.append(no,ok);noteBox.append(ta,act);ta.focus();
}
function renderNote(){
 mountNote();
 const proj=list?.dataset.view==='project'?list.dataset.project:'';
 noteBox.hidden=!proj;
 if(!proj){curProj=null;editing=false;return;}
 if(editing&&curProj===proj)return;
 curProj=proj;editing=false;
 const text=getNote(proj),v=document.createElement('div');v.className='pn-view';v.tabIndex=0;v.title='Klikni pro \u00fapravu';
 if(text.trim())md(v,text);else{v.dataset.empty='';v.textContent='P\u0159idat popis projektu (Markdown)\u2026';}
 v.onclick=startEdit;v.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();startEdit();}};
 noteBox.replaceChildren(v);
}
/* label title without @ */
function stripAt(){
 if(!h1||list?.dataset.view!=='label')return;
 const w=document.createTreeWalker(h1,NodeFilter.SHOW_TEXT);let n;
 while((n=w.nextNode()))if(n.data.startsWith('@'))n.data=n.data.slice(1);
}
if(list){
 new MutationObserver(()=>{grips();renderNote();stripAt();}).observe(list,{childList:true});
 grips();renderNote();stripAt();
}
if(h1)new MutationObserver(stripAt).observe(h1,{childList:true,characterData:true,subtree:true});
/* hide empty description in task detail */
function watchDetail(){
 const view=document.querySelector('dialog .td-view');if(!view)return false;
 new MutationObserver(()=>{const d=view.querySelector('.td-desc');if(d&&d.querySelector('div')?.textContent==='Zat\u00edm bez popisu.')d.hidden=true;}).observe(view,{childList:true});
 return true;
}
if(!watchDetail()){let n=0;const t=setInterval(()=>{if(watchDetail()||++n>40)clearInterval(t);},500);}
/* resizable side panels */
const SKEY='enkidu-side-w',DKEY='enkidu-dy-w';
function attach(host,varHost,varName,key,min){
 if(host.querySelector(':scope>.split'))return;
 const h=document.createElement('div');h.className='split';h.setAttribute('role','separator');h.setAttribute('aria-orientation','vertical');h.title='P\u0159eta\u017een\u00edm zm\u011bn\u00ed\u0161 \u0161\u00ed\u0159ku';
 host.append(h);
 h.addEventListener('pointerdown',e=>{
  e.preventDefault();try{h.setPointerCapture(e.pointerId);}catch{}h.dataset.active='';
  const move=ev=>{const r=host.getBoundingClientRect(),w=Math.max(min,Math.min(r.right-ev.clientX,r.width*0.7));varHost.style.setProperty(varName,Math.round(w)+'px');};
  const up=()=>{h.removeEventListener('pointermove',move);h.removeEventListener('pointerup',up);h.removeEventListener('pointercancel',up);h.removeAttribute('data-active');try{localStorage.setItem(key,varHost.style.getPropertyValue(varName));}catch{}};
  h.addEventListener('pointermove',move);h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up);
 });
}
function saved(key,host,varName){try{const v=localStorage.getItem(key);if(v&&/^\d+px$/.test(v))host.style.setProperty(varName,v);}catch{}}
let bodyDone=false,weekDone=false;
const poll=setInterval(()=>{
 const body=document.querySelector('main.cal-full .cal-body');
 if(body&&!bodyDone){bodyDone=true;saved(SKEY,body,'--side-w');attach(body,body,'--side-w',SKEY,220);}
 const wkEl=document.querySelector('main.cal-full .cal-week');
 if(wkEl&&!weekDone){
  weekDone=true;saved(DKEY,wkEl,'--dy-w');
  const ensure=()=>{if(wkEl.classList.contains('day-mode')&&wkEl.querySelector(':scope>.dy-side'))attach(wkEl,wkEl,'--dy-w',DKEY,240);else wkEl.querySelector(':scope>.split')?.remove();};
  new MutationObserver(ensure).observe(wkEl,{childList:true,attributes:true,attributeFilter:['class']});ensure();
 }
 if(bodyDone&&weekDone)clearInterval(poll);
},400);
setTimeout(()=>clearInterval(poll),60000);

/* toast: every action message goes to a single notification at the top center */
const TCSS=`#status,.cal-status{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;padding:0!important;margin:-1px!important;border:0!important}
.toast{position:fixed;inset:auto;top:.9rem;left:50%;transform:translateX(-50%);margin:0;max-width:min(26rem,calc(100vw - 2rem));padding:.55rem 1.1rem;border:1px solid var(--line);border-radius:99px;background:var(--card);color:var(--ink);box-shadow:0 8px 24px rgb(0 0 0/.35);font-size:.9rem;text-align:center;z-index:200;animation:toast-in .16s ease-out}
@keyframes toast-in{from{opacity:0;transform:translate(-50%,-6px)}to{opacity:1;transform:translateX(-50%)}}
@media(min-width:701px){.enkidu-layout:not([data-collapsed]){grid-template-columns:var(--nav-w,17rem) minmax(0,1fr)}.nav-split{position:fixed;top:0;bottom:0;left:calc(var(--nav-w,17rem) - 4px);width:8px;cursor:col-resize;z-index:6;touch-action:none}.nav-split:hover,.nav-split[data-active]{background:color-mix(in srgb,var(--accent) 35%,transparent)}.enkidu-layout[data-collapsed]>.nav-split{display:none}}
@media(max-width:700px){.nav-split{display:none}}`;
const tstyle=document.createElement('style');tstyle.textContent=TCSS;document.head.append(tstyle);
const toast=document.createElement('div');toast.className='toast';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');toast.setAttribute('popover','manual');toast.hidden=true;document.body.append(toast);
let toastTimer=0;
function showToast(text){
 const a=document.querySelector('.enkidu-layout aside');
 toast.style.top=(innerWidth<=700&&a?Math.round(a.getBoundingClientRect().bottom+8):14)+'px';
 toast.textContent=text;toast.hidden=false;
 try{if(!toast.matches(':popover-open'))toast.showPopover();}catch{}
 clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>{try{toast.hidePopover();}catch{}toast.hidden=true;},3200);
}
const wired=new WeakSet();
function wire(){
 for(const el of document.querySelectorAll('#status,.cal-status')){
  if(wired.has(el))continue;wired.add(el);
  new MutationObserver(()=>{const t=el.textContent.trim();if(t)showToast(t);}).observe(el,{childList:true,characterData:true,subtree:true});
 }
}
wire();
let wn=0;const wt=setInterval(()=>{wire();if(++wn>40)clearInterval(wt);},500);
/* mobile date exactly centered */
function centerDate(){
 const d=document.querySelector('.mob-date'),a=d?.closest('aside');if(!d||!a)return;
 if(innerWidth>700){d.style.left='';return;}
 if(getComputedStyle(a).position==='static')a.style.position='relative';
 d.style.left=Math.round(innerWidth/2-a.getBoundingClientRect().left)+'px';
}
addEventListener('resize',centerDate);centerDate();
let cn=0;const ct=setInterval(()=>{centerDate();if(++cn>20)clearInterval(ct);},500);
/* resizable navigation sidebar */
const layout=document.querySelector('.enkidu-layout');
if(layout){
 try{const v=localStorage.getItem('enkidu-nav-w');if(v&&/^\d+px$/.test(v))layout.style.setProperty('--nav-w',v);}catch{}
 const h=document.createElement('div');h.className='nav-split';h.setAttribute('role','separator');h.setAttribute('aria-orientation','vertical');h.title='P\u0159eta\u017een\u00edm zm\u011bn\u00ed\u0161 \u0161\u00ed\u0159ku panelu';
 layout.append(h);
 h.addEventListener('pointerdown',e=>{
  e.preventDefault();try{h.setPointerCapture(e.pointerId);}catch{}h.dataset.active='';
  const move=ev=>{const w=Math.max(180,Math.min(ev.clientX,Math.min(560,innerWidth*0.5)));layout.style.setProperty('--nav-w',Math.round(w)+'px');};
  const up=()=>{h.removeEventListener('pointermove',move);h.removeEventListener('pointerup',up);h.removeEventListener('pointercancel',up);h.removeAttribute('data-active');try{localStorage.setItem('enkidu-nav-w',layout.style.getPropertyValue('--nav-w'));}catch{}};
  h.addEventListener('pointermove',move);h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up);
 });
}

/* month view: number of weeks visible at once */
function applyRows(){
 const monthEl=document.querySelector('main.cal-full .cal-month'),grid=monthEl?.querySelector('.cal-grid'),dow=monthEl?.querySelector('.cal-dow');
 if(!grid||!dow||monthEl.closest('main')?.hidden)return;
 if(innerWidth<=700){grid.style.removeProperty('--row-h');return;}
 const h=monthEl.clientHeight-dow.offsetHeight;if(h<=0)return;
 const want=Math.max(64,Math.floor(h/getCalView().weeks))+'px';
 if(grid.style.getPropertyValue('--row-h')===want)return;
 const old=grid.firstElementChild?.offsetHeight||120,r=monthEl.scrollTop/old;
 grid.style.setProperty('--row-h',want);
 monthEl.scrollTop=r*(grid.firstElementChild?.offsetHeight||parseFloat(want));
}
let rowsDone=false;
const rowsPoll=setInterval(()=>{
 const monthEl=document.querySelector('main.cal-full .cal-month'),grid=monthEl?.querySelector('.cal-grid');
 if(monthEl&&grid&&!rowsDone){
  rowsDone=true;
  new ResizeObserver(applyRows).observe(monthEl);
  new MutationObserver(applyRows).observe(grid,{childList:true});
  applyRows();clearInterval(rowsPoll);
 }
},300);
setTimeout(()=>clearInterval(rowsPoll),60000);
document.addEventListener('enkidu:calview',applyRows);
