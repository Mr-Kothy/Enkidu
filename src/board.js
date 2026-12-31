import {getColor} from './prefs.js';
import {iconNode} from './icons.js';
import {nextOccurrence} from './recurrence.js';
import {taskTime} from './task-time.js';
import {dayInfo,dayK} from './task-row.js';
const list=document.getElementById('tasks'),main=list?.closest('main');
if(list&&main){
const KEY='enkidu-board',api=()=>window.enkidu;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
const store=()=>{try{const v=JSON.parse(localStorage.getItem(KEY));return v&&typeof v==='object'?v:{};}catch{return {};}};
const view=()=>window.enkiduView?.get?.();
function scope(){
 const v=view();if(!v)return null;
 if(v.kind==='inbox')return {key:'inbox',name:'',mode:'sec'};
 if(v.kind==='project'&&v.label)return {key:'p:'+v.label,name:v.label,mode:'sec'};
 if(v.kind==='nextweek')return {key:'nextweek',name:'',mode:'week'};
 return null;
}
const isOn=sc=>!!(sc&&store()[sc.key]);
const pad=n=>String(n).padStart(2,'0');
const keyOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const hm=d=>pad(d.getHours())+':'+pad(d.getMinutes());
const toMin=s=>{const m=String(s||'').match(/^(\d{1,2}):(\d{2})$/);return m?Number(m[1])*60+Number(m[2]):null;};
const CSS=`html body .enkidu-layout main.kb-on{max-width:none}
html body .enkidu-layout main.kb-on:has(>#tasks){padding-inline-start:1.4rem}
main.kb-on>#tasks{display:none}
.kb{display:flex;gap:.9rem;align-items:flex-start;overflow-x:auto;padding:.5rem .2rem 4rem;margin-top:.4rem;scroll-snap-type:x proximity}
.kb[hidden]{display:none}
.kb-col{flex:0 0 min(19rem,84vw);display:flex;flex-direction:column;gap:.5rem;padding:.55rem;border-radius:var(--r-lg);background:var(--side);scroll-snap-align:start;transition:outline-color .15s ease,background-color .15s ease}
.kb[data-mode=week] .kb-col{flex:1 0 12.5rem;min-width:12.5rem}
.kb-hd{display:flex;align-items:baseline;gap:.5rem;padding:.2rem .35rem;font-weight:650;font-size:.98rem}
.kb-hd::first-letter{text-transform:uppercase}
.kb-hd .n{color:var(--muted);font-weight:500;font-size:.85rem;margin-inline-start:auto}
.kb-hd[data-quiet]{color:var(--muted);font-weight:500}
.kb-col[data-today] .kb-hd{color:var(--accent)}
.kb-list{display:flex;flex-direction:column;gap:.5rem;min-height:3.2rem;max-height:calc(100vh - 15rem);overflow-y:auto;padding:.1rem}
.kb-empty{color:var(--muted);font-size:.85rem;text-align:center;padding:.9rem .4rem;border:1px dashed var(--line);border-radius:var(--r)}
.kb-card{--p:var(--muted);display:grid;grid-template-columns:auto minmax(0,1fr);gap:.6rem;align-items:start;padding:.65rem .75rem;border:1px solid var(--line);border-radius:.7rem;background:var(--card);box-shadow:0 1px 2px rgb(0 0 0/.08);cursor:grab;transition:transform .16s ease,box-shadow .18s ease,border-color .15s ease,opacity .15s ease,background-color .15s ease}
.kb-card[data-priority='1']{--p:light-dark(#d1453b,#ff7066)}
.kb-card[data-priority='2']{--p:light-dark(#eb8909,#ff9a14)}
.kb-card[data-priority='3']{--p:light-dark(#246fe0,#5297ff)}
.kb-card[data-new]{animation:task-in .26s ease-out both}
.kb-card[data-leaving]{overflow:hidden;pointer-events:none;animation:task-out .24s ease-in forwards}
.kb-card[data-drag]{opacity:.4}
.kb-card[data-sub-over]{outline:2px solid var(--accent);outline-offset:1px;background:color-mix(in srgb,var(--accent) 10%,var(--card))}
.kb-card[data-ev]{display:block;cursor:pointer;border-left:3px solid var(--c,var(--accent));background:color-mix(in srgb,var(--c,var(--accent)) 12%,var(--card));padding:.5rem .7rem}
.kb-card[data-ev] .kb-time{color:var(--muted);font-size:.78rem;font-variant-numeric:tabular-nums}
.kb-card[data-ev] .kb-title{font-weight:600;font-size:.92rem}
.kb-card[data-ev] .kb-sub{color:var(--muted);font-size:.76rem}
@media(hover:hover){.kb-card:hover{transform:translateY(-1px);box-shadow:0 4px 12px rgb(0 0 0/.18);border-color:color-mix(in srgb,var(--ink) 20%,var(--line))}}
.kb-card:active{cursor:grabbing}
.kb-card[data-ev]:active{cursor:pointer}
.kb-ck{width:1.25rem;height:1.25rem;min-height:0;margin-top:.1rem;padding:0;border-radius:50%;border:2px solid var(--p);background:color-mix(in srgb,var(--p) 10%,transparent);transition:background-color .15s ease,transform .18s cubic-bezier(.3,1.6,.5,1)}
.kb-ck:hover{background:color-mix(in srgb,var(--p) 35%,transparent);transform:scale(1.12)}
.kb-ck:active{transform:scale(.85)}
.kb-title{line-height:1.35;overflow-wrap:anywhere}
.kb-meta{display:flex;flex-wrap:wrap;gap:.2rem .6rem;margin-top:.3rem;font-size:.78rem;color:var(--muted);align-items:center}
.kb-meta>span{display:inline-flex;align-items:center;gap:.25rem}
.kb-meta .ic{width:.95em;height:.95em}
.kb-meta .due[data-state=today]{color:var(--ok,#299438)}
.kb-meta .due[data-state=overdue]{color:var(--danger,#d1453b)}
.kb-meta .kb-tag{padding:.02rem .45rem;border-radius:99px;background:color-mix(in srgb,currentColor 14%,transparent);color:var(--tagc,var(--muted))}
.kb-ind{height:3px;border-radius:2px;background:var(--accent);margin:-.2rem 0;flex:none}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
const board=el('div','kb');board.hidden=true;main.append(board);
let sigPrev='',dragged=null,drop=null,ind=null,navOver=null;
const chip=(cls,text,ic)=>{const e=el('span',cls);if(ic)e.append(iconNode(ic));if(text)e.append(text);return e;};
const say=t=>api()?.say?.(t);
function weekDays(){
 const n=new Date(),dow=(n.getDay()+6)%7,s=new Date(n.getFullYear(),n.getMonth(),n.getDate()+7-dow);
 return [...Array(7)].map((_,i)=>new Date(s.getFullYear(),s.getMonth(),s.getDate()+i));
}
const dayFmt=new Intl.DateTimeFormat('cs-CZ',{weekday:'long',day:'numeric',month:'numeric'});
function kidsOf(all){
 const kids=new Map();
 for(const t of all){if(!t.parentId)continue;const p=kids.get(t.parentId)||{done:0,total:0};p.total++;if(t.done)p.done++;kids.set(t.parentId,p);}
 return kids;
}
function data(sc){
 const a=api();if(!a)return null;
 const all=a.tasks(),kids=kidsOf(all);
 if(sc.mode==='week'){
  const days=weekDays(),keys=days.map(keyOf),set=new Set(keys);
  const mine=all.filter(t=>!t.done&&t.day&&set.has(t.day)),ids=new Set(mine.map(t=>t.id));
  const top=mine.filter(t=>!(t.parentId&&ids.has(t.parentId)));
  let by=new Map();
  try{by=window.enkiduCalendars?.byDay?.(days[0],new Date(days[6].getFullYear(),days[6].getMonth(),days[6].getDate()+1))||new Map();}catch{}
  const cols=days.map((d,i)=>{
   const k=keys[i],items=[];
   for(const t of top.filter(x=>x.day===k)){const m=toMin(taskTime(t));items.push({t,key:m!=null?m:2000+(t.position??0)/1e6});}
   for(const o of by.get(k)||[]){
    const allDay=o.allDay||keyOf(o.start)!==keyOf(new Date(Math.max(o.start.getTime(),o.end.getTime()-1)));
    items.push({o,key:allDay?-1:o.start.getHours()*60+o.start.getMinutes()-.5});
   }
   items.sort((x,y)=>x.key-y.key);
   return {name:dayFmt.format(d),day:k,items,today:k===keyOf(new Date())};
  });
  return {cols,kids,week:true};
 }
 const mine=all.filter(t=>(t.project||'')===sc.name&&!t.done),ids=new Set(mine.map(t=>t.id));
 const top=mine.filter(t=>!(t.parentId&&ids.has(t.parentId)));
 const secs=(a.sections?.()||[]).filter(s=>s.project===sc.name).sort((x,y)=>(x.position??0)-(y.position??0)).map(s=>s.name);
 const extra=[...new Set(top.map(t=>t.section||'').filter(s=>s&&!secs.includes(s)))];
 const cols=[{name:''},...[...secs,...extra].map(n=>({name:n}))];
 for(const c of cols)c.items=top.filter(t=>(t.section||'')===c.name).sort((x,y)=>(x.position??0)-(y.position??0)).map(t=>({t}));
 return {cols,kids,week:false};
}
async function complete(t,c){
 const a=api(),today=dayK();
 c.dataset.leaving='';
 await new Promise(r=>setTimeout(r,220));
 try{
  if(t.recurrence){
   let next='';try{next=nextOccurrence(t.recurrence,t.day,today);}catch{}
   if(next){await a.patch(t,{day:next});say('Opakující se úkol posunut na '+dayInfo(next,today).text+'.');delete c.dataset.leaving;return;}
  }
  await a.patch(t,{done:true});say('Úkol přesunut do Hotové.');
 }catch{delete c.dataset.leaving;say('Úkol se nepodařilo uložit.');}
}
function card(t,kids,today,fresh,showDay){
 const c=el('div','kb-card');c.dataset.id=String(t.id);c.dataset.priority=String(t.priority??4);c.draggable=true;c.tabIndex=0;
 if(fresh)c.dataset.new='';
 const ck=el('button','kb-ck');ck.type='button';ck.setAttribute('aria-label','Dokončit: '+t.title);ck.draggable=false;
 const body=el('div','kb-body'),meta=el('div','kb-meta'),time=taskTime(t);
 if(t.day&&!showDay){const info=dayInfo(t.day,today),due=chip('due',info.text,'calendar');if(info.state)due.dataset.state=info.state;if(time)due.append(' · '+time);meta.append(due);}
 else if(time)meta.append(chip('due',time,'clock'));
 if(t.recurrence){const r=chip('rec','','repeat');r.title=t.recurrence;meta.append(r);}
 const sub=kids.get(t.id);if(sub)meta.append(chip('sub',sub.done+'/'+sub.total,'subtask'));
 for(const tag of t.tags||[]){const nm=String(tag).replace(/^@/,''),tg=chip('kb-tag',nm),col=getColor('t',nm);if(col)tg.style.color=col;meta.append(tg);}
 if(showDay&&t.project)meta.append(chip('',t.project,'hash'));
 body.append(el('div','kb-title',t.title));if(meta.childNodes.length)body.append(meta);
 c.append(ck,body);
 ck.onclick=e=>{e.stopPropagation();complete(t,c);};
 c.onclick=()=>{if(!dragged)api()?.openDetail(t);};
 c.onkeydown=e=>{if(e.key==='Enter'&&e.target===c)api()?.openDetail(t);};
 return c;
}
function evCard(o){
 const c=el('div','kb-card');c.dataset.ev='1';c.draggable=false;c.tabIndex=0;c.style.setProperty('--c',o.color||'var(--accent)');
 const multi=keyOf(o.start)!==keyOf(new Date(Math.max(o.start.getTime(),o.end.getTime()-1)));
 c.append(el('div','kb-time',o.allDay?'celý den':multi?'více dní':hm(o.start)+'–'+hm(o.end)),el('div','kb-title',o.title));
 if(o.calendar)c.append(el('div','kb-sub',o.calendar));
 c.onclick=e=>{e.stopPropagation();window.enkiduEventPopup?.(o,c);};
 c.oncontextmenu=e=>{e.preventDefault();window.enkiduEventMenu?.(o,e.clientX,e.clientY);};
 return c;
}
function render(){
 if(dragged)return;
 const sc=scope();if(!sc||!isOn(sc))return;
 const d=data(sc);if(!d)return;
 const today=dayK();
 const sig=sc.key+'|'+today+'|'+JSON.stringify(d.cols.map(c=>[c.name,c.items.map(i=>{if(i.o)return ['e',i.o.uid,i.o.start.getTime(),i.o.end.getTime(),i.o.title,i.o.color];const t=i.t,k=d.kids.get(t.id);return [t.id,t.title,t.priority,t.day,taskTime(t),t.recurrence,(t.tags||[]).join(','),k?k.done+'/'+k.total:'',t.position];})]));
 if(sig===sigPrev&&board.childElementCount)return;
 const had=new Set([...board.querySelectorAll('.kb-card:not([data-ev])')].map(x=>x.dataset.id)),first=!sigPrev||!board.childElementCount;
 const sl=board.scrollLeft,sts=[...board.querySelectorAll('.kb-list')].map(l=>l.scrollTop);
 board.replaceChildren();board.dataset.mode=d.week?'week':'sec';
 d.cols.forEach((c,i)=>{
  const col=el('section','kb-col');
  if(d.week){col.dataset.day=c.day;if(c.today)col.dataset.today='';}
  else{col.dataset.project=sc.name;col.dataset.section=c.name;}
  const hd=el('div','kb-hd'),nm=el('span','',c.name||(d.cols.length>1?'Bez sekce':''));
  if(!c.name)hd.dataset.quiet='';
  hd.append(nm,el('span','n',String(c.items.length)));
  if(!c.name&&d.cols.length===1)hd.hidden=true;
  const l=el('div','kb-list');
  for(const it of c.items)l.append(it.o?evCard(it.o):card(it.t,d.kids,today,!first&&!had.has(String(it.t.id)),d.week));
  if(!c.items.length)l.append(el('div','kb-empty',d.week?'Nic naplánováno':'Přetažni sem úkol'));
  col.append(hd,l);board.append(col);
  if(sts[i])l.scrollTop=sts[i];
 });
 board.scrollLeft=sl;sigPrev=sig;
}
let raf=0;
const later=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(render);};
function sync(){
 const sc=scope(),on=isOn(sc);
 main.classList.toggle('kb-on',on);board.hidden=!on;
 if(on)later();else sigPrev='';
}
new MutationObserver(later).observe(list,{childList:true});
document.addEventListener('enkidu:calendars',later);
setInterval(sync,400);
const clearInd=()=>{ind?.remove();ind=null;board.querySelectorAll('[data-sub-over]').forEach(x=>x.removeAttribute('data-sub-over'));drop=null;};
const clearNav=()=>{navOver?.removeAttribute('data-drop-over');navOver=null;};
function navTarget(n){
 let e=n.closest?.('nav [data-ctx=project]');if(e)return {el:e,kind:'project',name:e.dataset.name};
 e=n.closest?.('nav [data-ctx=label]');if(e)return {el:e,kind:'label',name:String(e.dataset.name).replace(/^@/,'')};
 e=n.closest?.('nav [data-drop=inbox]');if(e)return {el:e,kind:'inbox'};
 e=n.closest?.('nav [data-drop=today]');if(e)return {el:e,kind:'today'};
 return null;
}
board.addEventListener('dragstart',e=>{
 const c=e.target.closest?.('.kb-card');if(!c||c.dataset.ev){if(c)e.preventDefault();return;}
 dragged=api()?.tasks().find(t=>String(t.id)===c.dataset.id)||null;
 if(!dragged){e.preventDefault();return;}
 e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','enkidu-task:'+dragged.id);
 requestAnimationFrame(()=>c.setAttribute('data-drag',''));
});
const endDrag=()=>{dragged=null;clearInd();clearNav();sigPrev='';board.querySelectorAll('[data-drag]').forEach(x=>x.removeAttribute('data-drag'));later();};
board.addEventListener('dragend',endDrag);
document.addEventListener('dragover',e=>{
 if(!dragged)return;
 const nt=navTarget(e.target);
 if(nt){e.preventDefault();e.dataTransfer.dropEffect='move';clearInd();if(navOver!==nt.el){clearNav();navOver=nt.el;nt.el.setAttribute('data-drop-over','');}return;}
 clearNav();
 const col=e.target.closest?.('.kb-col');
 if(!col||!board.contains(col)){clearInd();return;}
 e.preventDefault();e.dataTransfer.dropEffect='move';
 const cards=[...col.querySelectorAll('.kb-card')].filter(c=>c.dataset.id!==String(dragged.id));
 let idx=cards.length,sub=null;
 for(let i=0;i<cards.length;i++){
  const r=cards[i].getBoundingClientRect();
  if(e.clientY<r.top+r.height*.28){idx=i;break;}
  if(e.clientY<r.bottom-r.height*.28){if(!cards[i].dataset.ev)sub=cards[i];else idx=i;break;}
 }
 clearInd();drop={col,idx,sub};
 if(sub)sub.setAttribute('data-sub-over','');
 else{
  ind=el('div','kb-ind');const l=col.querySelector('.kb-list');
  l.querySelector('.kb-empty')?.remove();
  l.insertBefore(ind,cards[idx]||null);
 }
});
document.addEventListener('drop',async e=>{
 if(!dragged)return;
 const a=api(),t=dragged,nt=navTarget(e.target),sc=scope(),d=drop;
 e.preventDefault();
 try{
  if(nt){
   if(nt.kind==='project')await a.patch(t,{project:nt.name,section:'',parentId:null});
   else if(nt.kind==='inbox')await a.patch(t,{project:'',section:'',parentId:null});
   else if(nt.kind==='today')await a.patch(t,{day:dayK()});
   else if(nt.kind==='label')await a.patch(t,{tags:[...new Set([...(t.tags||[]),nt.name])]});
   say('Úkol přesunut.');
  }else if(d&&sc){
   if(d.sub){
    const p=a.tasks().find(x=>String(x.id)===d.sub.dataset.id);
    if(p&&p.id!==t.id){await a.patch(t,{parentId:p.id,project:p.project||'',section:p.section||''});say('Podúkol vytvořen.');}
   }else{
    const cardsAll=[...d.col.querySelectorAll('.kb-card')].filter(c=>c.dataset.id!==String(t.id));
    const taskAt=c=>c&&!c.dataset.ev?a.tasks().find(x=>String(x.id)===c.dataset.id):null;
    let pv=null,nx=null;
    for(let i=d.idx-1;i>=0;i--){const x=taskAt(cardsAll[i]);if(x){pv=x;break;}}
    for(let i=d.idx;i<cardsAll.length;i++){const x=taskAt(cardsAll[i]);if(x){nx=x;break;}}
    const prev=pv?.position,next=nx?.position;
    const pos=prev!=null&&next!=null?(prev+next)/2:prev!=null?prev+1024:next!=null?next-1024:1024;
    if(sc.mode==='week')await a.patch(t,{day:d.col.dataset.day,position:pos});
    else await a.patch(t,{project:sc.name,section:d.col.dataset.section||'',position:pos});
    say('Úkol přesunut.');
   }
  }
 }catch{say('Úkol se nepodařilo přesunout.');}
 endDrag();
});
window.enkiduBoard={
 available:()=>!!scope(),
 isOn:()=>isOn(scope()),
 set(on){
  const sc=scope();if(!sc)return;
  const s=store();if(on)s[sc.key]=1;else delete s[sc.key];
  try{localStorage.setItem(KEY,JSON.stringify(s));}catch{}
  sigPrev='';sync();
 }
};
}
