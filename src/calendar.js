import './app.js';
import {dayKey} from './sidebar.js';
import {iconNode} from './icons.js';
import {nextOccurrence} from './recurrence.js';
import {getColor} from './prefs.js';
const CSS=`html .enkidu-layout main.cal-full{max-width:none;margin:0;padding:0;height:100vh;display:flex;flex-direction:column;min-width:0;min-height:0}
.cal-bar{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem .8rem;padding:.8rem 1.1rem;border-bottom:1px solid var(--line)}
.cal-title{margin:0;font-size:1.35rem;letter-spacing:-.02em;min-width:10rem}.cal-title::first-letter,.cal-side h3::first-letter{text-transform:uppercase}
.cal-nav{display:flex;gap:.3rem}.cal-nav button{padding:.3rem .7rem}
.cal-spacer{flex:1}
.cal-toggle{display:flex;align-items:center;gap:.4rem;font-size:.85rem;color:var(--muted)}
.cal-tags{display:flex;flex-wrap:wrap;gap:.35rem;padding:.55rem 1.1rem;border-bottom:1px solid var(--line)}
.cal-tags:empty{display:none}
.cal-tag{display:inline-flex;align-items:center;gap:.4rem;padding:.15rem .6rem;border-radius:99px;font-size:.82rem;background:transparent}
.cal-tag i{width:.6rem;height:.6rem;border-radius:50%;background:var(--c)}
.cal-tag[aria-pressed=true]{background:color-mix(in srgb,var(--c) 22%,transparent);border-color:var(--c)}
.cal-body{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) 19rem}
.cal-month{display:flex;flex-direction:column;min-height:0;min-width:0}
.cal-dow{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));border-bottom:1px solid var(--line);font-size:.75rem;color:var(--muted);text-transform:uppercase}
.cal-dow span{padding:.4rem .5rem}
.cal-grid{flex:1;min-height:0;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));grid-auto-rows:minmax(0,1fr)}
.cal-cell{min-width:0;min-height:0;overflow:hidden;border-inline-end:1px solid var(--line);border-bottom:1px solid var(--line);padding:.25rem .3rem;display:flex;flex-direction:column;gap:.15rem;cursor:pointer}
.cal-cell[data-other]{background:color-mix(in srgb,var(--side) 70%,transparent);color:var(--muted)}
.cal-cell[data-selected]{box-shadow:inset 0 0 0 2px var(--accent)}
.cal-cell[data-over]{background:color-mix(in srgb,var(--accent) 14%,transparent)}
.cal-num{align-self:flex-start;font-size:.8rem;min-width:1.5rem;height:1.5rem;display:grid;place-items:center;border-radius:99px;padding:0 .3rem;flex:none}
.cal-cell[data-today] .cal-num{background:var(--accent);color:var(--bg);font-weight:700}
.cal-list{display:flex;flex-direction:column;gap:.15rem;min-height:0}
.cal-chip{display:block;width:100%;text-align:start;border:0;border-radius:.3rem;padding:.05rem .35rem;font-size:.78rem;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:color-mix(in srgb,var(--c) 18%,transparent);border-inline-start:3px solid var(--c);color:var(--ink);flex:none}
.cal-chip[data-done]{opacity:.55;text-decoration:line-through}
.cal-more{font-size:.74rem;color:var(--muted);padding-inline:.35rem;flex:none}
.cal-side{border-inline-start:1px solid var(--line);padding:1rem;overflow:auto;background:var(--side);min-width:0}
.cal-side h3{margin:0;font-size:1.05rem}.cal-side .sub{margin:.1rem 0 .8rem;color:var(--muted);font-size:.85rem}
.cal-day{list-style:none;padding:0;margin:0 0 .8rem}
.cal-day li{display:grid;grid-template-columns:auto minmax(0,1fr);gap:.2rem .6rem;align-items:start;padding:.45rem 0;border-bottom:1px solid var(--line)}
.cal-day input[type=checkbox]{margin:.25rem 0 0}
.cal-day .t{border:0;background:transparent;padding:0;text-align:start;overflow-wrap:anywhere}
.cal-day li[data-done] .t{text-decoration:line-through;opacity:.6}
.cal-day .tg{grid-column:2;display:flex;flex-wrap:wrap;gap:.1rem .5rem;font-size:.78rem}
.cal-add{display:flex;gap:.4rem;margin:0}.cal-add input{flex:1}
.cal-status{margin:0;padding:.3rem 1.1rem;font-size:.85rem;color:var(--muted)}.cal-status:empty{display:none}
@media(max-width:900px){.cal-body{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto}.cal-side{border-inline-start:0;border-top:1px solid var(--line);max-height:42vh}}
@media(max-width:700px){html .enkidu-layout main.cal-full{height:auto;min-height:calc(100dvh - 3.2rem)}.cal-grid{grid-auto-rows:minmax(4rem,auto)}.cal-list{flex-direction:row;flex-wrap:wrap}.cal-chip{width:.55rem;height:.55rem;padding:0;border:0;border-radius:50%;font-size:0;background:var(--c)}.cal-more{display:none}.cal-bar{padding:.6rem .8rem}.cal-tags{padding:.5rem .8rem}}`;
const style=document.createElement('style');style.textContent=CSS;document.head.append(style);
const main=document.querySelector('main'), nav=document.querySelector('.enkidu-layout nav'), menu=nav.closest('details');
const pane=document.createElement('main');pane.className='cal-full';pane.hidden=true;
pane.innerHTML='<div class="cal-bar"><h2 class="cal-title" aria-live="polite"></h2><div class="cal-nav"><button type="button" data-shift="-1" aria-label="Předchozí měsíc">‹</button><button type="button" data-today>Dnes</button><button type="button" data-shift="1" aria-label="Další měsíc">›</button></div><span class="cal-spacer"></span><label class="cal-toggle"><input type="checkbox" data-done> Zobrazit hotové</label></div><div class="cal-tags" role="group" aria-label="Filtr podle štítků"></div><div class="cal-body"><div class="cal-month"><div class="cal-dow"></div><div class="cal-grid" role="grid"></div></div><aside class="cal-side" aria-label="Vybraný den"></aside></div><p class="cal-status" role="status"></p>';
main.after(pane);
const tab=document.createElement('button');tab.type='button';
const tabIcon=document.createElement('span');tabIcon.className='ico';tabIcon.setAttribute('aria-hidden','true');tabIcon.append(iconNode('calendar'));
const tabName=document.createElement('span');tabName.className='name';tabName.textContent='Kalendář';
tab.append(tabIcon,tabName);
const $=s=>pane.querySelector(s);
const titleEl=$('.cal-title'),tagsEl=$('.cal-tags'),gridEl=$('.cal-grid'),sideEl=$('.cal-side'),statusEl=$('.cal-status'),doneBox=$('[data-done]');
$('.cal-dow').replaceChildren(...['Po','Út','St','Čt','Pá','So','Ne'].map(n=>{const s=document.createElement('span');s.textContent=n;return s;}));
const KEY='enkidu-cal';
let st={tags:[],done:false};try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');if(v&&typeof v==='object')st={tags:Array.isArray(v.tags)?v.tags.filter(x=>typeof x==='string'):[],done:!!v.done};}catch{}
const saveSt=()=>{try{localStorage.setItem(KEY,JSON.stringify(st));}catch{}};
let month=new Date(),selected=dayKey(),visible=false,drag=null;
month=new Date(month.getFullYear(),month.getMonth(),1);
doneBox.checked=st.done;
const api=()=>window.enkidu;
const norm=v=>String(v).replace(/^@/,'').trim().toLocaleLowerCase('cs');
const tagName=v=>String(v).replace(/^@/,'').trim();
const tagColor=name=>getColor('t',name)||'';
const PRIO=['#d1453b','#eb8909','#246fe0'];
const colorOf=t=>{for(const x of t.tags||[]){const c=tagColor(tagName(x));if(c)return c;}return (t.tags||[]).length?'var(--tagc)':(PRIO[(t.priority??4)-1]||'var(--muted)');};
const fmtDay=(key,o)=>{const [y,m,d]=key.split('-').map(Number);return new Intl.DateTimeFormat('cs-CZ',o).format(new Date(y,m-1,d));};
const matches=t=>{if(!st.tags.length)return true;const tags=(t.tags||[]).map(norm);return tags.length?tags.some(x=>st.tags.includes(x)):st.tags.includes('');};
function dated(){
 const a=api();if(!a)return new Map();
 const by=new Map();
 for(const t of a.tasks()){if(!t.day||(t.done&&!st.done)||!matches(t))continue;if(!by.has(t.day))by.set(t.day,[]);by.get(t.day).push(t);}
 for(const l of by.values())l.sort((x,y)=>(x.done-y.done)||((x.priority??4)-(y.priority??4))||((x.position??0)-(y.position??0)));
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
 const b=document.createElement('button');b.type='button';b.className='cal-chip';b.textContent=t.title;b.title=t.title+((t.tags||[]).length?'  ·  '+t.tags.map(tagName).join(', '):'');
 b.style.setProperty('--c',colorOf(t));if(t.done)b.dataset.done='';b.draggable=true;b.dataset.id=String(t.id);
 b.onclick=e=>{e.stopPropagation();select(t.day);api()?.openDetail(t);};
 b.ondragstart=e=>{drag=t;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','enkidu-task:'+t.id);};
 b.ondragend=()=>{drag=null;gridEl.querySelectorAll('[data-over]').forEach(c=>c.removeAttribute('data-over'));};
 return b;
}
function renderGrid(){
 const y=month.getFullYear(),m=month.getMonth(),offset=(new Date(y,m,1).getDay()+6)%7,count=new Date(y,m+1,0).getDate(),weeks=Math.ceil((offset+count)/7),by=dated(),today=dayKey();
 titleEl.textContent=new Intl.DateTimeFormat('cs-CZ',{month:'long',year:'numeric'}).format(month);
 gridEl.style.gridTemplateRows='';gridEl.replaceChildren();
 for(let i=0;i<weeks*7;i++){
  const d=new Date(y,m,1-offset+i),key=dayKey(d),cell=document.createElement('div');
  cell.className='cal-cell';cell.setAttribute('role','gridcell');cell.dataset.day=key;
  if(d.getMonth()!==m)cell.dataset.other='';if(key===today)cell.dataset.today='';if(key===selected)cell.dataset.selected='';
  const num=document.createElement('span');num.className='cal-num';num.textContent=d.getDate()===1?d.getDate()+'. '+new Intl.DateTimeFormat('cs-CZ',{month:'short'}).format(d):String(d.getDate());
  const list=document.createElement('div');list.className='cal-list';
  for(const t of by.get(key)||[])list.append(chip(t));
  cell.append(num,list);
  cell.onclick=()=>select(key);
  cell.ondblclick=()=>sideEl.querySelector('input[type=text]')?.focus();
  cell.ondragover=e=>{if(!drag)return;e.preventDefault();e.dataTransfer.dropEffect='move';cell.dataset.over='';};
  cell.ondragleave=()=>cell.removeAttribute('data-over');
  cell.ondrop=async e=>{if(!drag)return;e.preventDefault();cell.removeAttribute('data-over');const t=drag;drag=null;if(t.day===key)return;try{await api().patch(t,{day:key});say('Úkol přesunut na '+fmtDay(key,{day:'numeric',month:'long'})+'.');}catch{say('Úkol se nepodařilo přesunout.');}renderAll();};
  gridEl.append(cell);
 }
 fit();
}
function fit(){
 if(!visible||matchMedia('(max-width:700px)').matches)return;
 for(const cell of gridEl.children){
  const list=cell.querySelector('.cal-list'),chips=[...list.querySelectorAll('.cal-chip')];list.querySelector('.cal-more')?.remove();
  chips.forEach(c=>{c.hidden=false;});if(!chips.length)continue;
  const avail=cell.clientHeight-cell.querySelector('.cal-num').offsetHeight-8,row=(chips[0].offsetHeight||21)+2,cap=Math.max(1,Math.floor(avail/row));
  if(chips.length<=cap)continue;
  const shown=Math.max(1,cap-1);chips.slice(shown).forEach(c=>{c.hidden=true;});
  const more=document.createElement('div');more.className='cal-more';more.textContent='+ '+(chips.length-shown)+' dalších';list.append(more);
 }
}
function say(t){statusEl.textContent=t;}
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
  const title=document.createElement('button');title.type='button';title.className='t';title.textContent=t.title;title.onclick=()=>a.openDetail(t);
  li.append(box,title);
  if((t.tags||[]).length){const tg=document.createElement('div');tg.className='tg';for(const x of t.tags){const s=document.createElement('span');s.textContent='@'+tagName(x);s.style.color=tagColor(tagName(x))||'var(--tagc)';tg.append(s);}li.append(tg);}
  ul.append(li);
 }
 const form=document.createElement('form');form.className='cal-add';
 const inp=document.createElement('input');inp.type='text';inp.maxLength=300;inp.placeholder='Přidat úkol na tento den';inp.setAttribute('aria-label','Nový úkol na '+fmtDay(selected,{day:'numeric',month:'long'}));
 const go=document.createElement('button');go.type='submit';go.textContent='Přidat';
 form.append(inp,go);
 form.onsubmit=async e=>{
  e.preventDefault();const title=inp.value.trim();if(!title)return;go.disabled=true;
  try{
   const all=a.tasks(),pos=Math.max(0,...all.map(t=>t.position??0))+1024;
   const tags=st.tags.filter(Boolean).map(k=>{for(const t of all)for(const x of t.tags||[])if(norm(x)===k)return tagName(x);return k;});
   await a.save({title,day:selected,project:'',section:'',recurrence:'',position:pos,bodyMarkdown:'',done:false,tags,priority:4,parentId:null});
   await a.reload();say('Úkol přidán.');
  }catch{say('Úkol se nepodařilo uložit.');}
  renderAll();
 };
 sideEl.append(h,sub,ul,form);
}
function select(key){selected=key;gridEl.querySelectorAll('[data-selected]').forEach(c=>c.removeAttribute('data-selected'));gridEl.querySelector('[data-day="'+key+'"]')?.setAttribute('data-selected','');renderSide();}
function renderAll(){if(!visible)return;renderTags();renderGrid();renderSide();}
function shiftMonth(n){month=new Date(month.getFullYear(),month.getMonth()+n,1);renderAll();}
pane.querySelectorAll('[data-shift]').forEach(b=>{b.onclick=()=>shiftMonth(Number(b.dataset.shift));});
pane.querySelector('[data-today]').onclick=()=>{const n=new Date();month=new Date(n.getFullYear(),n.getMonth(),1);selected=dayKey();renderAll();};
doneBox.onchange=()=>{st.done=doneBox.checked;saveSt();renderAll();};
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
 if(!open)tab.removeAttribute('aria-current');
 if(open){decorate();renderAll();if(matchMedia('(max-width:700px)').matches){menu.open=false;menu.querySelector('summary').focus();}}
}
nav.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b!==tab&&!b.classList.contains('more-btn')&&visible)show(false);},true);
tab.onclick=()=>show(true);
