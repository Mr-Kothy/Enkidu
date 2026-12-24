import './app.js';
import {dayKey} from './sidebar.js';
import {iconNode} from './icons.js';
import {nextOccurrence} from './recurrence.js';
import {getColor} from './prefs.js';
import {taskTime} from './task-time.js';
const CSS=`html .enkidu-layout main.cal-full{max-width:none;margin:0;padding:0;height:100vh;display:flex;flex-direction:column;min-width:0;min-height:0}
.cal-bar{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem .9rem;padding:.7rem 1.1rem;border-bottom:1px solid var(--line)}
.cal-title{margin:0;font-size:1.5rem;letter-spacing:-.02em;font-weight:500;min-width:11rem}.cal-title b{font-weight:700}.cal-title span{color:var(--accent)}.cal-title::first-letter{text-transform:uppercase}
.cal-nav{display:flex;border:1px solid var(--line);border-radius:99px;overflow:hidden;background:var(--card)}.cal-nav button{border:0;border-radius:0;background:transparent;padding:.35rem .8rem}.cal-nav button+button{border-inline-start:1px solid var(--line)}.cal-nav button:hover{background:var(--side)}
.cal-seg{display:flex;border:1px solid var(--line);border-radius:99px;overflow:hidden;background:var(--card);padding:.15rem;gap:.1rem}.cal-seg button{border:0;border-radius:99px;background:transparent;padding:.25rem .8rem;color:var(--muted)}.cal-seg button[aria-pressed=true]{background:var(--side);color:var(--ink);font-weight:600;box-shadow:0 0 0 1px var(--line)}.cal-seg button:disabled{opacity:.45;cursor:default}
.cal-spacer{flex:1}
.cal-search{width:12rem;border-radius:99px!important;padding:.35rem .8rem!important}
.cal-toggle{display:flex;align-items:center;gap:.4rem;font-size:.85rem;color:var(--muted);white-space:nowrap}
.cal-tags{display:flex;flex-wrap:wrap;gap:.35rem;padding:.5rem 1.1rem;border-bottom:1px solid var(--line)}
.cal-tags:empty{display:none}
.cal-tag{display:inline-flex;align-items:center;gap:.4rem;padding:.12rem .6rem;border-radius:99px;font-size:.8rem;background:transparent}
.cal-tag i{width:.55rem;height:.55rem;border-radius:50%;background:var(--c)}
.cal-tag[aria-pressed=true]{background:color-mix(in srgb,var(--c) 22%,transparent);border-color:var(--c)}
.cal-body{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) 19rem}
.cal-month{display:flex;flex-direction:column;min-height:0;min-width:0;overflow-y:auto;overscroll-behavior:contain}
.cal-dow{position:sticky;top:0;z-index:5;background:var(--bg);flex:none;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));font-size:.8rem;color:var(--muted);text-transform:uppercase;letter-spacing:.03em;border-bottom:1px solid var(--line)}
.cal-dow span{padding:.5rem .6rem;text-align:end}
.cal-grid{flex:none;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));grid-auto-rows:var(--row-h,7.5rem)}
.cal-cell{min-width:0;min-height:0;overflow:hidden;border-inline-end:1px solid var(--line);border-bottom:1px solid var(--line);padding:.2rem .35rem .25rem;display:flex;flex-direction:column;gap:.1rem;cursor:pointer}
.cal-cell:nth-child(7n){border-inline-end:0}
.cal-cell[data-alt]{background:color-mix(in srgb,var(--ink) 5%,transparent)}
.cal-cell[data-mt]{border-top:2px solid color-mix(in srgb,var(--ink) 55%,transparent)}
.cal-cell[data-ml]{border-inline-start:2px solid color-mix(in srgb,var(--ink) 55%,transparent)}
.cal-cell[data-first] .cal-num{background:color-mix(in srgb,var(--accent) 22%,transparent);color:var(--accent);font-weight:700}
.cal-cell[data-today] .cal-num{background:var(--accent);color:var(--bg);font-weight:700}
.cal-cell[data-selected]{background:color-mix(in srgb,var(--accent) 9%,transparent);box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--accent) 70%,transparent)}
.cal-cell[data-over]{background:color-mix(in srgb,var(--accent) 22%,transparent);box-shadow:inset 0 0 0 2px var(--accent)}
.cal-num{align-self:flex-end;font-size:.95rem;min-width:1.7rem;height:1.7rem;display:grid;place-items:center;border-radius:99px;padding:0 .35rem;flex:none}
.cal-cell[data-today] .cal-num{background:var(--accent);color:var(--bg);font-weight:700}
.cal-list{display:flex;flex-direction:column;gap:.05rem;min-height:0}
.cal-chip{display:flex;align-items:center;gap:.4rem;width:100%;text-align:start;border:0;border-radius:.3rem;padding:.08rem .2rem;font-size:.82rem;line-height:1.35;background:transparent;color:var(--ink);flex:none}
.cal-chip:hover{background:var(--side)}
.cal-chip .d{width:.85rem;height:.85rem;border-radius:50%;border:2px solid var(--c);flex:none;box-sizing:border-box;cursor:pointer;background:color-mix(in srgb,var(--c) 10%,transparent)}.cal-chip .d:hover{background:color-mix(in srgb,var(--c) 35%,transparent)}
.cal-chip .t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cal-chip .tm{color:var(--muted);font-size:.74rem;flex:none;font-variant-numeric:tabular-nums}
.cal-chip[data-done]{opacity:.55}.cal-chip[data-done] .t{text-decoration:line-through}.cal-chip[data-done] .d{background:var(--c) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 12.5 4 4 8-9'/%3E%3C/svg%3E") center/80% no-repeat}
.cal-more{font-size:.76rem;color:var(--muted);padding-inline:.2rem;flex:none}
.cal-side{border-inline-start:1px solid var(--line);padding:1rem 1rem 6rem;overflow:auto;background:var(--side);min-width:0}
.cal-side h3{margin:0;font-size:1.05rem}.cal-side h3::first-letter{text-transform:uppercase}.cal-side .sub{margin:.1rem 0 .8rem;color:var(--muted);font-size:.85rem}
.cal-day{list-style:none;padding:0;margin:0 0 .8rem}
.cal-day li{display:grid;grid-template-columns:auto minmax(0,1fr);gap:.2rem .6rem;align-items:start;padding:.45rem 0;border-bottom:1px solid var(--line)}
.cal-day input[type=checkbox]{margin:.25rem 0 0}
.cal-day .t{border:0;background:transparent;padding:0;text-align:start;overflow-wrap:anywhere}
.cal-day .tm{color:var(--muted);margin-inline-end:.4rem;font-variant-numeric:tabular-nums}
.cal-day li[data-done] .t{text-decoration:line-through;opacity:.6}
.cal-day .tg{grid-column:2;display:flex;flex-wrap:wrap;gap:.1rem .5rem;font-size:.78rem}
.cal-add{display:flex;gap:.4rem;margin:0}.cal-add input{flex:1}
.cal-status{margin:0;padding:.3rem 1.1rem;font-size:.85rem;color:var(--muted)}.cal-status:empty{display:none}
.cal-quick{position:fixed;z-index:70;width:min(20rem,calc(100vw - 1rem));margin:0;padding:.7rem;background:var(--card);border:1px solid var(--line);border-radius:var(--r-lg);box-shadow:0 10px 30px rgb(0 0 0/.35);display:grid;gap:.5rem;animation:pop-in .14s ease-out}
.cal-quick h4{margin:0;font-size:.85rem;color:var(--muted);font-weight:600}.cal-quick .row{display:flex;gap:.4rem}.cal-quick input{flex:1}
@media(max-width:900px){.cal-body{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto}.cal-side{border-inline-start:0;border-top:1px solid var(--line);max-height:42vh;padding-bottom:5rem}}
@media(max-width:700px){html .enkidu-layout main.cal-full{height:calc(100dvh - 3.2rem);min-height:0}.cal-grid{grid-auto-rows:5rem}.cal-list{flex-direction:row;flex-wrap:wrap;gap:.2rem}.cal-chip{width:.6rem;height:.6rem;padding:0;border-radius:50%;background:var(--c)}.cal-chip .t,.cal-chip .tm,.cal-chip .d{display:none}.cal-more{display:none}.cal-bar{padding:.6rem .8rem}.cal-tags{padding:.5rem .8rem}.cal-seg,.cal-search{display:none}}`;
const style=document.createElement('style');style.textContent=CSS;document.head.append(style);
const main=document.querySelector('main'), nav=document.querySelector('.enkidu-layout nav'), menu=nav.closest('details');
const pane=document.createElement('main');pane.className='cal-full';pane.hidden=true;
pane.innerHTML='<div class="cal-bar"><h2 class="cal-title" aria-live="polite"></h2><div class="cal-nav"><button type="button" data-shift="-1" aria-label="Předchozí měsíc">‹</button><button type="button" data-today>Dnes</button><button type="button" data-shift="1" aria-label="Další měsíc">›</button></div><span class="cal-spacer"></span><div class="cal-seg" role="group" aria-label="Zobrazení"><button type="button" disabled title="Připravujeme">Den</button><button type="button" disabled title="Připravujeme">Týden</button><button type="button" aria-pressed="true">Měsíc</button><button type="button" disabled title="Připravujeme">Čtvrtletí</button><button type="button" disabled title="Připravujeme">Rok</button></div><input class="cal-search" type="search" placeholder="Hledat" aria-label="Hledat v kalendáři" autocomplete="off"><label class="cal-toggle"><input type="checkbox" data-done> Hotové</label></div><div class="cal-tags" role="group" aria-label="Filtr podle štítků"></div><div class="cal-body"><div class="cal-month"><div class="cal-dow"></div><div class="cal-grid" role="grid"></div></div><div class="cal-side" role="complementary" aria-label="Vybraný den"></div></div><p class="cal-status" role="status"></p>';
main.after(pane);
const tab=document.createElement('button');tab.type='button';
const tabIcon=document.createElement('span');tabIcon.className='ico';tabIcon.setAttribute('aria-hidden','true');tabIcon.append(iconNode('calendar'));
const tabName=document.createElement('span');tabName.className='name';tabName.textContent='Kalendář';
tab.append(tabIcon,tabName);
const $=s=>pane.querySelector(s);
const monthEl=$('.cal-month'),dowEl=$('.cal-dow'),titleEl=$('.cal-title'),tagsEl=$('.cal-tags'),gridEl=$('.cal-grid'),sideEl=$('.cal-side'),statusEl=$('.cal-status'),doneBox=$('[data-done]'),searchEl=$('.cal-search');
$('.cal-dow').replaceChildren(...['Po','Út','St','Čt','Pá','So','Ne'].map(n=>{const s=document.createElement('span');s.textContent=n;return s;}));
const KEY='enkidu-cal';
let st={tags:[],done:false};try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');if(v&&typeof v==='object')st={tags:Array.isArray(v.tags)?v.tags.filter(x=>typeof x==='string'):[],done:!!v.done};}catch{}
const saveSt=()=>{try{localStorage.setItem(KEY,JSON.stringify(st));}catch{}};
let month=new Date(),selected=dayKey(),visible=false,drag=null,quick=null;
month=new Date(month.getFullYear(),month.getMonth(),1);
doneBox.checked=st.done;
const api=()=>window.enkidu;
const norm=v=>String(v).replace(/^@/,'').trim().toLocaleLowerCase('cs');
const tagName=v=>String(v).replace(/^@/,'').trim();
const tagColor=name=>getColor('t',name)||'';
const PRIO=['#d1453b','#eb8909','#246fe0'];
const colorOf=t=>{for(const x of t.tags||[]){const c=tagColor(tagName(x));if(c)return c;}return (t.tags||[]).length?'var(--tagc)':(PRIO[(t.priority??4)-1]||'var(--muted)');};
const fmtDay=(key,o)=>{const [y,m,d]=key.split('-').map(Number);return new Intl.DateTimeFormat('cs-CZ',o).format(new Date(y,m-1,d));};
const q=()=>searchEl.value.trim().toLocaleLowerCase('cs');
const matches=t=>{
 if(q()&&!String(t.title).toLocaleLowerCase('cs').includes(q()))return false;
 if(!st.tags.length)return true;const tags=(t.tags||[]).map(norm);return tags.length?tags.some(x=>st.tags.includes(x)):st.tags.includes('');
};
const byTime=(x,y)=>(x.done-y.done)||(taskTime(x)||'99:99').localeCompare(taskTime(y)||'99:99')||((x.priority??4)-(y.priority??4))||((x.position??0)-(y.position??0));
function dated(){
 const a=api();if(!a)return new Map();
 const by=new Map();
 for(const t of a.tasks()){if(!t.day||(t.done&&!st.done)||!matches(t))continue;if(!by.has(t.day))by.set(t.day,[]);by.get(t.day).push(t);}
 for(const l of by.values())l.sort(byTime);
 return by;
}
function renderTags(){
 const a=api();tagsEl.replaceChildren();if(!a)return;
 const seen=new Map();let none=0;
 for(const t of a.tasks()){if(t.done&&!st.done)continue;const tg=t.tags||[];if(!tg.length)none++;for(const x of tg){const k=norm(x);if(k&&!seen.has(k))seen.set(k,tagName(x));}}
 const mk=(key,label,color)=>{const b=document.createElement('button');b.type='button';b.className='cal-tag';b.style.setProperty('--c',color||'var(--muted)');b.setAttribute('aria-pressed',String(st.tags.includes(key)));const i=document.createElement('i');b.append(i,document.createTextNode(label));b.onclick=()=>{st.tags=st.tags.includes(key)?st.tags.filter(x=>x!==key):[...st.tags,key];saveSt();renderAll();};tagsEl.append(b);};
 for(const [k,name] of [...seen].sort((x,y)=>x[1].localeCompare(y[1],'cs')))mk(k,name,tagColor(name)||'var(--tagc)');
 if(none&&seen.size)mk('','Bez štítku','var(--muted)');
 if(st.tags.length){const c=document.createElement('button');c.type='button';c.className='cal-tag';c.textContent='Zrušit filtr';c.onclick=()=>{st.tags=[];saveSt();renderAll();};tagsEl.append(c);}
}
function chip(t){
 const b=document.createElement('button');b.type='button';b.className='cal-chip';
 const d=document.createElement('i');d.className='d';d.setAttribute('role','checkbox');d.setAttribute('aria-checked',String(!!t.done));d.setAttribute('aria-label',(t.done?'Znovu otevřít: ':'Dokončit: ')+t.title);
 const tt=document.createElement('span');tt.className='t';tt.textContent=t.title;b.append(d,tt);
 const time=taskTime(t);if(time){const tm=document.createElement('span');tm.className='tm';tm.textContent=time;b.append(tm);}
 b.title=(time?time+'  ':'')+t.title+((t.tags||[]).length?'  ·  '+t.tags.map(tagName).join(', '):'');
 b.style.setProperty('--c',colorOf(t));if(t.done)b.dataset.done='';b.draggable=true;b.dataset.id=String(t.id);
 d.onclick=async e=>{
  e.stopPropagation();e.preventDefault();const a=api();
  try{
   if(!t.done&&t.recurrence){let next='';try{next=nextOccurrence(t.recurrence,t.day,dayKey());}catch{}if(next){await a.patch(t,{day:next});say('Opakující se úkol posunut na '+fmtDay(next,{day:'numeric',month:'long'})+'.');renderAll();return;}}
   await a.patch(t,{done:!t.done});
  }catch{say('Úkol se nepodařilo uložit.');}
  renderAll();
 };
 b.onclick=e=>{e.stopPropagation();select(t.day);api()?.openDetail(t);};
 b.ondragstart=e=>{drag=t;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','enkidu-task:'+t.id);};
 b.ondragend=()=>{drag=null;gridEl.querySelectorAll('[data-over]').forEach(c=>c.removeAttribute('data-over'));};
 return b;
}
const MS=3;
let anchor=new Date(month),wS=-2,wE=10,pendingScroll=null,focusMonth=null;
const rowH=()=>gridEl.firstElementChild?.offsetHeight||120;
const rangeStart=()=>{const f=new Date(anchor.getFullYear(),anchor.getMonth()+wS,1);return new Date(f.getFullYear(),f.getMonth(),1-(f.getDay()+6)%7);};
const rangeEnd=()=>{const l=new Date(anchor.getFullYear(),anchor.getMonth()+wE+1,0);return new Date(l.getFullYear(),l.getMonth(),l.getDate()+6-(l.getDay()+6)%7);};
function setTitleFor(m){
 titleEl.replaceChildren();const b=document.createElement('b');b.textContent=new Intl.DateTimeFormat('cs-CZ',{month:'long'}).format(m);const yr=document.createElement('span');yr.textContent=String(m.getFullYear());titleEl.append(b,' ',yr);
}
function renderGrid(){
 const keep=monthEl.scrollTop,by=dated(),today=dayKey(),s=rangeStart(),e=rangeEnd(),total=Math.round((e-s)/86400000)+1;
 if(!focusMonth)focusMonth=new Date(month);
 gridEl.replaceChildren();
 const frag=document.createDocumentFragment();
 for(let i=0;i<total;i++){
  const d=new Date(s.getFullYear(),s.getMonth(),s.getDate()+i),key=dayKey(d),cell=document.createElement('div');
  cell.className='cal-cell';cell.setAttribute('role','gridcell');cell.dataset.day=key;
  if(key===today)cell.dataset.today='';if(key===selected)cell.dataset.selected='';
  if(d.getMonth()%2)cell.dataset.alt='';if(d.getDate()===1)cell.dataset.first='';
  if(key<today)cell.dataset.past='';
  if(i>=7&&new Date(d.getFullYear(),d.getMonth(),d.getDate()-7).getMonth()!==d.getMonth())cell.dataset.mt='';
  if(i%7>0&&new Date(d.getFullYear(),d.getMonth(),d.getDate()-1).getMonth()!==d.getMonth())cell.dataset.ml='';
  const num=document.createElement('span');num.className='cal-num';num.textContent=d.getDate()===1?d.getDate()+'. '+new Intl.DateTimeFormat('cs-CZ',{month:'short'}).format(d):String(d.getDate());
  const list=document.createElement('div');list.className='cal-list';
  for(const t of by.get(key)||[])list.append(chip(t));
  cell.append(num,list);
  cell.onclick=()=>select(key);
  cell.ondblclick=ev=>quickAdd(key,ev.clientX,ev.clientY);
  cell.ondragover=ev=>{if(!drag)return;ev.preventDefault();ev.dataTransfer.dropEffect='move';cell.dataset.over='';};
  cell.ondragleave=()=>cell.removeAttribute('data-over');
  cell.ondrop=async ev=>{if(!drag)return;ev.preventDefault();cell.removeAttribute('data-over');const t=drag;drag=null;if(t.day===key)return;try{await api().patch(t,{day:key});say('Úkol přesunut na '+fmtDay(key,{day:'numeric',month:'long'})+'.');}catch{say('Úkol se nepodařilo přesunout.');}renderAll();};
  frag.append(cell);
 }
 gridEl.append(frag);
 setTitleFor(focusMonth);
 if(pendingScroll){const t=pendingScroll;pendingScroll=null;scrollToMonth(t,false);}else monthEl.scrollTop=keep;
 fit();
}
function scrollToMonth(m,smooth){
 const key=dayKey(new Date(m.getFullYear(),m.getMonth(),1)),idx=[...gridEl.children].findIndex(c=>c.dataset.day===key);
 if(idx<0)return;
 const top=Math.floor(idx/7)*rowH();
 if(smooth)monthEl.scrollTo({top,behavior:'smooth'});else monthEl.scrollTop=top;
}
let scrollRaf=0;
function onScroll(){
 if(scrollRaf||!visible)return;
 scrollRaf=requestAnimationFrame(()=>{
  scrollRaf=0;
  const rh=rowH(),n=gridEl.children.length;if(!n)return;
  const r=Math.min(Math.floor(n/7)-1,Math.max(0,Math.floor((monthEl.scrollTop+rh*0.5)/rh)));
  const cell=gridEl.children[r*7+3];
  if(cell){const [y,m]=cell.dataset.day.split('-').map(Number);if(!focusMonth||focusMonth.getFullYear()!==y||focusMonth.getMonth()!==m-1){focusMonth=new Date(y,m-1,1);month=new Date(focusMonth);setTitleFor(focusMonth);}}
  if(monthEl.scrollTop<rh*3&&wS>-120){
   const topKey=gridEl.children[r*7].dataset.day,off=monthEl.scrollTop-r*rh;
   wS-=MS;renderGrid();
   const idx=[...gridEl.children].findIndex(c=>c.dataset.day===topKey);
   if(idx>=0)monthEl.scrollTop=Math.floor(idx/7)*rh+off;
  }else if(monthEl.scrollTop+monthEl.clientHeight>monthEl.scrollHeight-rh*3&&wE<240){
   wE+=MS;renderGrid();
  }
 });
}
monthEl.addEventListener('scroll',onScroll,{passive:true});
function fit(){
 if(!visible||matchMedia('(max-width:700px)').matches)return;
 for(const cell of gridEl.children){
  const list=cell.querySelector('.cal-list'),chips=[...list.querySelectorAll('.cal-chip')];list.querySelector('.cal-more')?.remove();
  chips.forEach(c=>{c.hidden=false;});if(!chips.length)continue;
  const avail=cell.clientHeight-cell.querySelector('.cal-num').offsetHeight-8,row=(chips[0].offsetHeight||22)+1,cap=Math.max(1,Math.floor(avail/row));
  if(chips.length<=cap)continue;
  const shown=Math.max(1,cap-1);chips.slice(shown).forEach(c=>{c.hidden=true;});
  const more=document.createElement('div');more.className='cal-more';more.textContent=(chips.length-shown)+' dalších…';list.append(more);
 }
}
function say(t){statusEl.textContent=t;}
async function addTask(title,day){
 const a=api(),all=a.tasks(),pos=Math.max(0,...all.map(t=>t.position??0))+1024;
 const tags=st.tags.filter(Boolean).map(k=>{for(const t of all)for(const x of t.tags||[])if(norm(x)===k)return tagName(x);return k;});
 await a.save({title,day,project:'',section:'',recurrence:'',position:pos,bodyMarkdown:'',done:false,tags,priority:4,parentId:null});
 await a.reload();
}
function closeQuick(){quick?.remove();quick=null;}
function quickAdd(key,x,y){
 closeQuick();select(key);
 const f=document.createElement('form');f.className='cal-quick';
 const h=document.createElement('h4');h.textContent='Nový úkol · '+fmtDay(key,{weekday:'long',day:'numeric',month:'long'});
 const row=document.createElement('div');row.className='row';
 const inp=document.createElement('input');inp.type='text';inp.maxLength=300;inp.placeholder='Název úkolu';inp.setAttribute('aria-label','Název úkolu');
 const ok=document.createElement('button');ok.type='submit';ok.textContent='Přidat';row.append(inp,ok);f.append(h,row);
 document.body.append(f);quick=f;
 const w=f.offsetWidth,hh=f.offsetHeight;f.style.left=Math.max(8,Math.min(x,innerWidth-w-8))+'px';f.style.top=Math.max(8,Math.min(y,innerHeight-hh-8))+'px';
 inp.focus();
 f.onsubmit=async e=>{e.preventDefault();const title=inp.value.trim();if(!title)return;ok.disabled=true;try{await addTask(title,key);say('Úkol přidán.');}catch{say('Úkol se nepodařilo uložit.');}closeQuick();renderAll();};
 f.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();closeQuick();}});
}
document.addEventListener('pointerdown',e=>{if(quick&&!quick.contains(e.target))closeQuick();},true);
document.addEventListener('enkidu:fab-drop',e=>{if(!visible)return;const {day,x,y}=e.detail;if(day)quickAdd(day,x,y);});
function renderSide(){
 const a=api();sideEl.replaceChildren();if(!a)return;
 const h=document.createElement('h3');h.textContent=fmtDay(selected,{weekday:'long',day:'numeric',month:'long'});
 const items=(dated().get(selected))||[];
 const sub=document.createElement('p');sub.className='sub';sub.textContent=items.length?items.length+' '+(items.length===1?'úkol':items.length<5?'úkoly':'úkolů'):'Žádné úkoly';
 const ul=document.createElement('ul');ul.className='cal-day';
 for(const t of items){
  const li=document.createElement('li');if(t.done)li.dataset.done='';
  const box=document.createElement('input');box.type='checkbox';box.checked=t.done;box.setAttribute('aria-label',(t.done?'Znovu otevřít: ':'Dokončit: ')+t.title);
  box.onchange=async()=>{box.disabled=true;try{if(box.checked&&t.recurrence){let next='';try{next=nextOccurrence(t.recurrence,t.day,dayKey());}catch{}if(next){await a.patch(t,{day:next});say('Opakující se úkol posunut na '+fmtDay(next,{day:'numeric',month:'long'})+'.');renderAll();return;}}await a.patch(t,{done:box.checked});}catch{box.checked=t.done;say('Úkol se nepodařilo uložit.');}renderAll();};
  const wrap=document.createElement('span');const time=taskTime(t);
  if(time){const tm=document.createElement('span');tm.className='tm';tm.textContent=time;wrap.append(tm);}
  const title=document.createElement('button');title.type='button';title.className='t';title.textContent=t.title;title.onclick=()=>a.openDetail(t);wrap.append(title);
  li.append(box,wrap);
  if((t.tags||[]).length){const tg=document.createElement('div');tg.className='tg';for(const x of t.tags){const s=document.createElement('span');s.textContent='@'+tagName(x);s.style.color=tagColor(tagName(x))||'var(--tagc)';tg.append(s);}li.append(tg);}
  ul.append(li);
 }
 const form=document.createElement('form');form.className='cal-add';
 const inp=document.createElement('input');inp.type='text';inp.maxLength=300;inp.placeholder='Přidat úkol na tento den';inp.setAttribute('aria-label','Nový úkol na '+fmtDay(selected,{day:'numeric',month:'long'}));
 const go=document.createElement('button');go.type='submit';go.textContent='Přidat';
 form.append(inp,go);
 form.onsubmit=async e=>{
  e.preventDefault();const title=inp.value.trim();if(!title)return;go.disabled=true;
  try{await addTask(title,selected);say('Úkol přidán.');}catch{say('Úkol se nepodařilo uložit.');}
  renderAll();
 };
 sideEl.append(h,sub,ul,form);
}
function select(key){selected=key;gridEl.querySelectorAll('[data-selected]').forEach(c=>c.removeAttribute('data-selected'));gridEl.querySelector('[data-day="'+key+'"]')?.setAttribute('data-selected','');renderSide();}
function renderAll(){if(!visible)return;renderTags();renderGrid();renderSide();}
function shiftMonth(n){
 const t=new Date((focusMonth||month).getFullYear(),(focusMonth||month).getMonth()+n,1);
 const k=(t.getFullYear()-anchor.getFullYear())*12+t.getMonth()-anchor.getMonth();
 focusMonth=t;month=new Date(t);
 if(k<wS+2||k>wE-2){if(k<wS+2)wS=k-3;if(k>wE-2)wE=k+4;pendingScroll=t;renderAll();}
 else{setTitleFor(t);scrollToMonth(t,true);}
}
pane.querySelectorAll('[data-shift]').forEach(b=>{b.onclick=()=>shiftMonth(Number(b.dataset.shift));});
pane.querySelector('[data-today]').onclick=()=>{const n=new Date();month=new Date(n.getFullYear(),n.getMonth(),1);anchor=new Date(month);focusMonth=new Date(month);wS=-2;wE=10;selected=dayKey();pendingScroll=new Date(month);renderAll();};
doneBox.onchange=()=>{st.done=doneBox.checked;saveSt();renderAll();};
searchEl.addEventListener('input',()=>renderAll());
document.addEventListener('keydown',e=>{
 if(!visible||e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input,textarea,select,[contenteditable],dialog')||document.querySelector('dialog[open]'))return;
 if(e.key==='PageUp'){e.preventDefault();shiftMonth(-1);}else if(e.key==='PageDown'){e.preventDefault();shiftMonth(1);}else if(e.key.toLowerCase()==='t'){e.preventDefault();pane.querySelector('[data-today]').click();}
});
document.addEventListener('close',()=>{if(visible)setTimeout(renderAll,50);},true);
new ResizeObserver(()=>{if(visible)fit();}).observe(gridEl);
function decorate(){
 if(!tab.isConnected)nav.append(tab);
 if(visible){nav.querySelectorAll('[aria-current]').forEach(b=>{if(b!==tab)b.removeAttribute('aria-current');});tab.setAttribute('aria-current','page');}
}
new MutationObserver(decorate).observe(nav,{childList:true});decorate();
function show(open){
 visible=open;main.hidden=open;pane.hidden=!open;document.body.dataset.calendar=open?'open':'';
 if(!open){tab.removeAttribute('aria-current');closeQuick();}
 if(open){decorate();pendingScroll=new Date(focusMonth||month);renderAll();if(matchMedia('(max-width:700px)').matches){menu.open=false;menu.querySelector('summary').focus();}}
}
nav.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b!==tab&&!b.classList.contains('more-btn')&&visible)show(false);},true);
tab.onclick=()=>show(true);
