import {iconNode} from './icons.js';
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
const pad=n=>String(n).padStart(2,'0');
const K=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const P=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d);};
const pane=()=>document.querySelector('main.cal-full');
const monthEl=()=>pane()?.querySelector('.cal-month');
const mode=()=>pane()?.querySelector('.cal-body')?.dataset.mode||'month';
const isOpen=()=>document.body.dataset.calendar==='open'&&pane()&&!pane().hidden;
/* popup: show the calendar name only once */
function dedupe(p){
 const cal=p.querySelector('.ep-cal'),chip=cal?.querySelector('.ep-chip'),name=cal?.querySelector('span:not(.ep-chip)');
 if(!chip||!name)return;
 const a=norm(chip.textContent),b=norm(name.textContent);
 if(a&&b&&(a===b||a.includes(b)||b.includes(a)))chip.remove();
}
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1&&n.classList.contains('ev-pop'))dedupe(n);}).observe(document.body,{childList:true});
/* big calendar <-> mini calendar view sync */
let ignoreUntil=0,lastKey=null,lastEmit='',lastWk='',timer=0;
const emit=key=>{if(!key||key===lastEmit)return;lastEmit=key;lastKey=key;document.dispatchEvent(new CustomEvent('enkidu:cal-view',{detail:{key}}));};
function topKey(){
 const m=monthEl(),g=m?.querySelector('.cal-grid');if(!g||!g.children.length)return null;
 const rh=g.firstElementChild.offsetHeight||120,n=g.children.length;
 const r=Math.min(Math.floor(n/7)-1,Math.max(0,Math.floor((m.scrollTop+rh*.5)/rh)));
 return g.children[r*7+3]?.dataset.day||null;
}
function toRow(key,tries=0){
 const p=pane(),m=monthEl();if(!p||!m)return;
 const cell=m.querySelector('.cal-grid .cal-cell[data-day="'+key+'"]');
 if(cell){const dow=m.querySelector('.cal-dow');ignoreUntil=Date.now()+900;m.scrollTop=Math.max(0,cell.offsetTop-(dow?dow.offsetHeight:0));return;}
 if(tries>3)return;
 const cur=topKey();if(!cur)return;
 const a=P(cur),b=P(key),diff=(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth();
 const btn=p.querySelector('.cal-nav [data-shift="'+(diff<0?-1:1)+'"]');
 ignoreUntil=Date.now()+1200;
 for(let i=0;i<Math.min(Math.abs(diff)||1,240)&&btn;i++)btn.click();
 setTimeout(()=>toRow(key,tries+1),150);
}
async function toWeek(key,md){
 const p=pane(),days=()=>[...p.querySelectorAll('.wk-dh')].map(b=>b.dataset.day),ds=days();
 if(!ds.length||ds.includes(key))return;
 const step=md==='day'?1:7,diff=Math.round((P(key)-P(ds[0]))/86400000),k=Math.floor(diff/step),btn=p.querySelector('.cal-nav [data-shift="'+(k<0?-1:1)+'"]');
 ignoreUntil=Date.now()+1200;
 for(let i=0;i<Math.min(Math.abs(k),400)&&btn;i++)btn.click();
}
function apply(key){
 if(!isOpen()||!key)return;
 if(mode()==='month')toRow(key);else toWeek(key,mode());
}
const todayKey=()=>K(new Date());
document.addEventListener('enkidu:minical-view',e=>{
 let key=e.detail?.key;if(!key)return;
 if(e.detail.open&&key.slice(0,7)===todayKey().slice(0,7))key=todayKey();
 lastKey=key;lastEmit=key;apply(key);
});
document.addEventListener('enkidu:minical-pick',e=>{
 const key=e.detail?.key;if(!key)return;
 lastKey=key;lastEmit=key;
 if(key===todayKey())setTimeout(()=>{if(isOpen()&&mode()==='month')toRow(key);},260);
});
const later=()=>{const k=lastKey||todayKey();apply(k);requestAnimationFrame(()=>apply(k));};
new MutationObserver(()=>{if(document.body.dataset.calendar==='open')later();}).observe(document.body,{attributes:true,attributeFilter:['data-calendar']});
const mEl=monthEl();
if(mEl)mEl.addEventListener('scroll',()=>{
 if(Date.now()<ignoreUntil||mode()!=='month'||!isOpen())return;
 clearTimeout(timer);timer=setTimeout(()=>{if(Date.now()<ignoreUntil)return;emit(topKey());},120);
},{passive:true});
const body=pane()?.querySelector('.cal-body');
if(body)new MutationObserver(()=>{
 if(mode()==='month'||!isOpen())return;
 clearTimeout(timer);timer=setTimeout(()=>{
  const first=pane().querySelector('.wk-dh')?.dataset.day;
  if(!first||first===lastWk)return;lastWk=first;
  if(Date.now()<ignoreUntil)return;emit(first);
 },120);
}).observe(body,{childList:true,subtree:true});
/* top bar date (sidebar collapsed) jumps to today like the mini calendar title */
document.addEventListener('click',e=>{if(e.target.closest?.('.tb-date'))document.querySelector('.mc [data-act=today]')?.click();});
/* view selector as an icon in the top bar */
let vmenu=null;
const closeV=()=>{vmenu?.remove();vmenu=null;};
function openView(btn){
 if(vmenu){closeV();return;}
 const seg=[...(pane()?.querySelectorAll('.cal-seg button')||[])];
 const m=document.createElement('div');m.className='ctx-menu ctx2 view-menu';m.setAttribute('role','menu');
 const h=document.createElement('h3');h.textContent='Zobrazen\u00ed kalend\u00e1\u0159e';m.append(h);
 for(const s of seg){
  const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitemradio');
  const on=s.getAttribute('aria-pressed')==='true';b.setAttribute('aria-checked',String(on));
  if(on)b.append(iconNode('check'));else{const sp=document.createElement('span');sp.style.cssText='display:inline-block;width:1rem;flex:none';b.append(sp);}
  b.append(document.createTextNode(s.textContent.trim()));b.disabled=s.disabled;
  b.onclick=()=>{closeV();s.click();};m.append(b);
 }
 m.style.left='0px';m.style.top='0px';document.body.append(m);vmenu=m;
 const r=btn.getBoundingClientRect(),w=m.offsetWidth;
 m.style.left=Math.max(8,Math.min(r.right-w,innerWidth-w-8))+'px';m.style.top=(r.bottom+4)+'px';
 m.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
}
function mkView(){
 const r=document.querySelector('.tb-r'),s=r?.querySelector('button[aria-label="Hledat"]');
 if(!r||!s||r.querySelector('.tb-view'))return;
 const b=document.createElement('button');b.type='button';b.className='tb-ic tb-view';b.title='Zobrazen\u00ed kalend\u00e1\u0159e';b.setAttribute('aria-label','Zobrazen\u00ed kalend\u00e1\u0159e');b.setAttribute('aria-haspopup','menu');
 b.append(iconNode('week'));r.insertBefore(b,s);b.onclick=()=>openView(b);
}
mkView();new MutationObserver(mkView).observe(document.body,{childList:true,subtree:true});
document.addEventListener('pointerdown',e=>{if(vmenu&&!vmenu.contains(e.target)&&!e.target.closest?.('.tb-view'))closeV();},true);
document.addEventListener('keydown',e=>{if(vmenu&&e.key==='Escape')closeV();});
addEventListener('resize',closeV);
new MutationObserver(()=>{if(document.body.dataset.calendar!=='open')closeV();}).observe(document.body,{attributes:true,attributeFilter:['data-calendar']});

/* sidebar projects / labels dragged onto the calendar */
let navDrag=null,overEl=null;
const clearOver=()=>{overEl?.removeAttribute('data-drop-over');overEl=null;};
const dayCell=t=>t?.closest?.('.cal-cell[data-day],.wk-col[data-day],.wk-adcell[data-day]');
const chipOf=t=>t?.closest?.('.cal-chip[data-id],.wk-chip[data-id]');
const say=t=>{const s=document.getElementById('status');if(s){s.textContent='';s.textContent=t;}};
const fmtDay=k=>new Intl.DateTimeFormat('cs-CZ',{weekday:'short',day:'numeric',month:'numeric'}).format(P(k));
function mkDrag(){for(const r of document.querySelectorAll('nav [data-ctx=label]:not([draggable]),nav [data-ctx=project]:not([draggable])'))r.draggable=true;}
document.addEventListener('dragstart',e=>{
 const r=e.target?.closest?.('nav [data-ctx=project],nav [data-ctx=label]');
 if(!r){navDrag=null;return;}
 navDrag={kind:r.dataset.ctx,name:String(r.dataset.name||'').replace(/^@/,'')};
 try{e.dataTransfer.setData('text/plain','enkidu-nav:'+navDrag.kind+':'+navDrag.name);e.dataTransfer.effectAllowed='copyMove';}catch{}
},true);
document.addEventListener('dragover',e=>{
 if(!navDrag||!isOpen())return;
 const el=navDrag.kind==='label'?chipOf(e.target):dayCell(e.target);
 if(!el){clearOver();return;}
 e.preventDefault();e.dataTransfer.dropEffect='move';
 if(el!==overEl){clearOver();overEl=el;el.setAttribute('data-drop-over','');}
},true);
document.addEventListener('dragend',()=>{navDrag=null;clearOver();},true);
document.addEventListener('drop',async e=>{
 if(!navDrag||!isOpen())return;const src=navDrag;
 if(src.kind==='project'){
  const c=dayCell(e.target);if(!c)return;
  e.preventDefault();e.stopPropagation();clearOver();navDrag=null;quickTask(c.dataset.day,src.name,e.clientX,e.clientY);
 }else{
  const ch=chipOf(e.target);if(!ch)return;
  e.preventDefault();e.stopPropagation();clearOver();navDrag=null;await toggleTag(ch.dataset.id,src.name);
 }
},true);
async function toggleTag(id,name){
 const a=window.enkidu,t=a?.tasks?.().find(x=>String(x.id)===String(id));if(!t)return;
 const k=n=>String(n).replace(/^@/,'').trim().toLocaleLowerCase('cs');
 const has=(t.tags||[]).some(x=>k(x)===k(name));
 const tags=has?(t.tags||[]).filter(x=>k(x)!==k(name)):[...(t.tags||[]),name];
 try{await a.patch(t,{tags});say((has?'\u0160t\u00edtek @'+name+' odebr\u00e1n':'\u0160t\u00edtek @'+name+' p\u0159id\u00e1n')+' u \u00fakolu \u201e'+t.title+'\u201c.');await a.reload?.();document.dispatchEvent(new Event('close'));}
 catch{say('\u0160t\u00edtek se nepoda\u0159ilo zm\u011bnit.');}
}
let qf=null;
const closeQ=()=>{qf?.remove();qf=null;};
document.addEventListener('pointerdown',e=>{if(qf&&!qf.contains(e.target))closeQ();},true);
function quickTask(day,project,x,y){
 closeQ();
 const f=document.createElement('form');f.className='cal-quick';
 const h=document.createElement('h4');h.textContent='Nov\u00fd \u00fakol v projektu '+project+' na '+fmtDay(day);
 const row=document.createElement('div');row.className='row';
 const inp=document.createElement('input');inp.type='text';inp.maxLength=300;inp.placeholder='N\u00e1zev \u00fakolu';inp.setAttribute('aria-label','N\u00e1zev \u00fakolu');
 const ok=document.createElement('button');ok.type='submit';ok.textContent='P\u0159idat';row.append(inp,ok);f.append(h,row);
 document.body.append(f);qf=f;
 const w=f.offsetWidth,hh=f.offsetHeight;f.style.left=Math.max(8,Math.min(x,innerWidth-w-8))+'px';f.style.top=Math.max(8,Math.min(y,innerHeight-hh-8))+'px';
 inp.focus();
 f.onsubmit=async ev=>{
  ev.preventDefault();const title=inp.value.trim();if(!title)return;ok.disabled=true;
  try{
   const a=window.enkidu,pos=Math.max(0,...a.tasks().map(t=>t.position??0))+1024;
   await a.save({title,day,project,section:'',recurrence:'',position:pos,bodyMarkdown:'',done:false,tags:[],priority:4,parentId:null});
   await a.reload();document.dispatchEvent(new Event('close'));say('\u00dakol \u201e'+title+'\u201c p\u0159id\u00e1n v projektu '+project+' na '+fmtDay(day)+'.');
  }catch{say('\u00dakol se nepoda\u0159ilo ulo\u017eit.');}
  closeQ();
 };
 f.addEventListener('keydown',ev=>{if(ev.key==='Escape'){ev.stopPropagation();closeQ();}});
}
document.addEventListener('enkidu:cal-goto',e=>{const k=e.detail?.key;if(!k)return;lastKey=k;lastEmit=k;setTimeout(()=>apply(k),140);});
function tbTitles(){for(const b of document.querySelectorAll('.tb-cat:not([title])')){const t=b.querySelector('span')?.textContent;if(t){b.title=t;b.setAttribute('aria-label',t);}}}
mkDrag();tbTitles();new MutationObserver(()=>{mkDrag();tbTitles();}).observe(document.body,{childList:true,subtree:true});

/* day popup: today badge, drop the calendar name / location from event rows */
const sideEl=()=>document.querySelector('.cal-full .cal-side');
function tidySide(){
 const s=sideEl();if(!s)return;
 const cell=document.querySelector('.cal-cell[data-selected]');
 s.toggleAttribute('data-today',!!cell&&cell.hasAttribute('data-today'));
 for(const sp of s.querySelectorAll('.ev-item .sub:not([data-t])')){
  sp.dataset.t='';
  const keep=sp.textContent.split(' \u00b7 ').filter(x=>x.includes(' \u2013 '));
  if(keep.length)sp.textContent=keep.join(' \u00b7 ');else sp.remove();
 }
}
{let raf=0;const s=sideEl();if(s)new MutationObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(tidySide);}).observe(s,{childList:true,subtree:true});}
document.addEventListener('click',()=>setTimeout(tidySide,30),true);
