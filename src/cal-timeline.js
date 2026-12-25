import {getColor,getCalView} from './prefs.js';
import {taskTime,taskDuration} from './task-time.js';
import {iconNode} from './icons.js';
const api=()=>window.enkidu,cals=()=>window.enkiduCalendars;
const pad=n=>String(n).padStart(2,'0');
const keyOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parseKey=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d);};
const hm=d=>pad(d.getHours())+':'+pad(d.getMinutes());
const fmt=m=>pad(Math.floor(m/60))+':'+pad(m%60);
const toMin=s=>{const m=String(s).match(/^(\d{1,2}):(\d{2})$/);return m?Number(m[1])*60+Number(m[2]):null;};
const norm=v=>String(v).replace(/^@/,'').trim().toLocaleLowerCase('cs');
const PRIO=['#d1453b','#eb8909','#246fe0'];
const colorOf=t=>{for(const x of t.tags||[]){const c=getColor('t',String(x).replace(/^@/,'').trim());if(c)return c;}return (t.tags||[]).length?'var(--tagc)':(PRIO[(t.priority??4)-1]||'var(--muted)');};
const lastDate=o=>new Date(Math.max(o.start.getTime(),o.end.getTime()-1));
const isMulti=o=>keyOf(o.start)!==keyOf(lastDate(o));
const calState=()=>{try{const v=JSON.parse(localStorage.getItem('enkidu-cal')||'{}');return {tags:Array.isArray(v.tags)?v.tags:[],done:!!v.done};}catch{return {tags:[],done:false};}};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
const PPM=1.25,LANE=26,MAXCHIPS=3;
const CSS=`.cal-tl{display:none;grid-column:1;grid-row:1;min-width:0;min-height:0;overflow:auto;position:relative}
.cal-body[data-mode=week][data-tlh] .cal-week{display:none!important}
.cal-body[data-mode=week][data-tlh] .cal-tl{display:block}
.tl-grid{display:grid;grid-template-columns:10.5rem var(--tl-w);min-width:max-content}
.tl-corner,.tl-hours{position:sticky;top:0;z-index:5;background:var(--bg);border-bottom:1px solid var(--line);height:1.7rem}
.tl-corner{left:0;z-index:7}
.tl-hours{position:sticky;top:0}
.tl-hours span{position:absolute;top:.3rem;transform:translateX(-50%);font-size:.7rem;color:var(--muted);font-variant-numeric:tabular-nums}
.tl-lab{position:sticky;left:0;z-index:4;background:var(--bg);border-bottom:1px solid var(--line);border-inline-end:1px solid var(--line);padding:.35rem .45rem;min-width:0;display:flex;flex-direction:column;gap:.2rem}
.tl-lab[data-selected]{background:color-mix(in srgb,var(--accent) 9%,var(--bg))}
.tl-dh{display:flex;align-items:center;gap:.4rem;border:0;background:transparent;padding:0;color:var(--muted);font-size:.8rem;text-transform:uppercase;letter-spacing:.03em;text-align:start}
.tl-dh b{display:inline-grid;place-items:center;min-width:1.7rem;height:1.7rem;border-radius:99px;font-size:1rem;color:var(--ink);text-transform:none}
.tl-lab[data-today] .tl-dh b{background:var(--accent);color:var(--bg)}
.tl-chip{display:flex;align-items:center;gap:.35rem;width:100%;border:0;background:transparent;color:var(--ink);padding:.05rem .15rem;border-radius:.3rem;font-size:.76rem;line-height:1.3;text-align:start;min-width:0}
.tl-chip:hover{background:var(--side)}
.tl-chip .d{width:.6rem;height:.6rem;border-radius:50%;border:2px solid var(--c);flex:none;box-sizing:border-box}
.tl-chip .b{width:.22rem;align-self:stretch;border-radius:2px;background:var(--c);flex:none}
.tl-chip .t{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.tl-chip[data-done] .t{text-decoration:line-through;opacity:.6}
.tl-more{font-size:.7rem;color:var(--faint,var(--muted));padding-inline-start:.15rem}
.tl-row{position:relative;border-bottom:1px solid var(--line)}
.tl-row[data-selected]{background:color-mix(in srgb,var(--accent) 6%,transparent)}
.tl-blk{position:absolute;box-sizing:border-box;border-radius:.35rem;padding:.1rem .4rem;font-size:.76rem;line-height:1.3;overflow:hidden;border-left:3px solid var(--c);background:color-mix(in srgb,var(--c) 26%,var(--bg));color:var(--ink);text-align:start;cursor:pointer;white-space:nowrap;display:flex;align-items:center;gap:.4rem}
.tl-blk[data-ev]{background:color-mix(in srgb,var(--c) 34%,var(--bg))}
.tl-blk[data-done]{opacity:.55;text-decoration:line-through}
.tl-blk .t{overflow:hidden;text-overflow:ellipsis;font-weight:600;min-width:0}
.tl-blk .tm{color:var(--faint,var(--muted));font-size:.7rem;font-variant-numeric:tabular-nums;flex:none;opacity:.85}
.tl-now{position:absolute;top:0;bottom:0;width:2px;background:#d1453b;z-index:2;pointer-events:none}
.tb button.tb-orient[hidden]{display:none!important}
.tb .tb-orient[aria-pressed=true]{background:color-mix(in srgb,var(--accent) 18%,transparent);color:var(--accent)}`;
function boot(){
 const pane=document.querySelector('main.cal-full'),body=pane?.querySelector('.cal-body'),wkRoot=pane?.querySelector('.cal-week');
 if(!(pane&&body&&wkRoot))return false;
 const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
 const root=el('div','cal-tl');wkRoot.after(root);
 let on=true;try{on=localStorage.getItem('enkidu-wk-h')!=='0';}catch{}
 let lastFirst='';
 const applyFlag=()=>body.toggleAttribute('data-tlh',on);applyFlag();
 const searchQ=()=>(pane.querySelector('.cal-search')?.value||'').trim().toLocaleLowerCase('cs');
 function weekTasks(keys,q,s){
  const a=api();if(!a)return new Map();
  const by=new Map(),set=new Set(keys);
  for(const t of a.tasks()){
   if(!t.day||!set.has(t.day)||(t.done&&!s.done))continue;
   if(q&&!String(t.title).toLocaleLowerCase('cs').includes(q))continue;
   if(s.tags.length){const tg=(t.tags||[]).map(norm);if(!(tg.length?tg.some(x=>s.tags.includes(x)):s.tags.includes('')))continue;}
   if(!by.has(t.day))by.set(t.day,[]);by.get(t.day).push(t);
  }
  return by;
 }
 function taskMenu(t,x,y){
  const p=document.createElement('li');p.className='task';p.dataset.id=String(t.id);p.style.cssText='position:fixed;left:-9999px;top:0';document.body.append(p);
  p.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:x,clientY:y}));p.remove();
 }
 function render(){
  if(!on||body.dataset.mode!=='week'||pane.hidden)return;
  const keys=[...wkRoot.querySelectorAll('.wk-dh[data-day]')].map(b=>b.dataset.day);
  if(!keys.length)return;
  const v=getCalView(),R0=v.only?v.start*60:0,R1=v.only?v.end*60:1440,W=Math.round((R1-R0)*PPM);
  const first=parseKey(keys[0]),end=new Date(first.getFullYear(),first.getMonth(),first.getDate()+keys.length);
  const by=cals()?.byDay?cals().byDay(first,end):new Map(),q=searchQ(),tasksBy=weekTasks(keys,q,calState());
  const today=keyOf(new Date()),sel=wkRoot.querySelector('.wk-dh[data-selected]')?.dataset.day;
  const keepL=root.scrollLeft;
  root.replaceChildren();
  const grid=el('div','tl-grid');grid.style.setProperty('--tl-w',W+'px');
  const corner=el('div','tl-corner'),hours=el('div','tl-hours');
  for(let h=Math.ceil(R0/60);h*60<=R1;h++){const s=el('span','',pad(h)+':00');s.style.left=((h*60-R0)*PPM)+'px';hours.append(s);}
  grid.append(corner,hours);
  const wdF=new Intl.DateTimeFormat('cs-CZ',{weekday:'short'});
  for(const k of keys){
   const d=parseKey(k),lab=el('div','tl-lab'),row=el('div','tl-row');
   lab.dataset.day=k;row.dataset.day=k;
   if(k===today)lab.dataset.today='';
   if(k===sel){lab.dataset.selected='';row.dataset.selected='';}
   const dh=el('button','tl-dh');dh.type='button';dh.append(document.createTextNode(wdF.format(d)));dh.append(el('b','',String(d.getDate())));
   dh.onclick=()=>{pane.querySelector('.cal-cell[data-day="'+k+'"]')?.click();root.querySelectorAll('[data-selected]').forEach(x=>x.removeAttribute('data-selected'));lab.dataset.selected='';row.dataset.selected='';};
   lab.append(dh);
   const chips=[],items=[];
   for(const o of by.get(k)||[]){
    if(q&&!o.title.toLocaleLowerCase('cs').includes(q))continue;
    if(o.allDay||isMulti(o))chips.push({ev:o});
    else{const s=o.start.getHours()*60+o.start.getMinutes();let e=o.end>o.start?o.end.getHours()*60+o.end.getMinutes():s+30;if(e<=s)e=Math.min(1440,s+30);e=Math.max(e,s+20);if(e>R0&&s<R1)items.push({s,e,ev:o});}
   }
   for(const t of tasksBy.get(k)||[]){
    const tm=taskTime(t),s0=tm?toMin(tm):null;
    if(s0!==null&&s0>=R0&&s0<R1)items.push({s:s0,e:Math.min(R1,s0+taskDuration(t)),t});
    else chips.push({t});
   }
   chips.slice(0,MAXCHIPS).forEach(c=>{
    const b=el('button','tl-chip');b.type='button';
    if(c.ev){b.style.setProperty('--c',c.ev.color||'var(--accent)');b.append(el('i','b'),el('span','t',c.ev.title));b.onclick=e=>{e.stopPropagation();window.enkiduEventPopup?.(c.ev,b);};b.oncontextmenu=ev=>{ev.preventDefault();ev.stopPropagation();window.enkiduEventMenu?.(c.ev,ev.clientX,ev.clientY);};}
    else{b.style.setProperty('--c',colorOf(c.t));if(c.t.done)b.dataset.done='';b.append(el('i','d'),el('span','t',c.t.title));b.onclick=()=>api()?.openDetail(c.t);b.oncontextmenu=ev=>{ev.preventDefault();ev.stopPropagation();taskMenu(c.t,ev.clientX,ev.clientY);};}
    lab.append(b);
   });
   if(chips.length>MAXCHIPS)lab.append(el('span','tl-more','+ '+(chips.length-MAXCHIPS)+' dal\u0161\u00edch'));
   items.sort((x,y)=>x.s-y.s||y.e-x.e);
   const ends=[];
   for(const it of items){let l=ends.findIndex(e=>e<=it.s);if(l<0)l=ends.length;ends[l]=it.e;it.lane=l;}
   const lanes=Math.max(1,ends.length);
   row.style.height=(lanes*LANE+8)+'px';row.style.backgroundImage='repeating-linear-gradient(to right,transparent 0,transparent '+(60*PPM-1)+'px,var(--line) '+(60*PPM-1)+'px,var(--line) '+(60*PPM)+'px)';
   row.style.backgroundPosition=((R0%60)?-(R0%60)*PPM:0)+'px 0';
   for(const it of items){
    const b=el('div','tl-blk'),cs=Math.max(it.s,R0),ce=Math.min(it.e,R1);
    b.style.left=((cs-R0)*PPM)+'px';b.style.width=Math.max((ce-cs)*PPM-2,36)+'px';b.style.top=(4+it.lane*LANE)+'px';b.style.height=(LANE-3)+'px';
    const t=el('span','t'),tm=el('span','tm');
    if(it.ev){b.dataset.ev='';b.style.setProperty('--c',it.ev.color||'var(--accent)');t.textContent=it.ev.title;tm.textContent=hm(it.ev.start)+'\u2013'+hm(it.ev.end);b.onclick=e=>{e.stopPropagation();window.enkiduEventPopup?.(it.ev,b);};b.oncontextmenu=ev=>{ev.preventDefault();ev.stopPropagation();window.enkiduEventMenu?.(it.ev,ev.clientX,ev.clientY);};}
    else{b.style.setProperty('--c',colorOf(it.t));if(it.t.done)b.dataset.done='';t.textContent=it.t.title;tm.textContent=fmt(it.s)+'\u2013'+fmt(it.e);b.onclick=()=>api()?.openDetail(it.t);b.oncontextmenu=ev=>{ev.preventDefault();ev.stopPropagation();taskMenu(it.t,ev.clientX,ev.clientY);};}
    b.append(t,tm);row.append(b);
   }
   if(k===today){const n=new Date(),nm=n.getHours()*60+n.getMinutes();if(nm>=R0&&nm<R1){const l=el('div','tl-now');l.style.left=((nm-R0)*PPM)+'px';row.append(l);}}
   grid.append(lab,row);
  }
  root.append(grid);
  if(lastFirst!==keys[0]||!keepL){const n=new Date(),base=keys.includes(today)?Math.max(R0,n.getHours()*60-60):Math.max(R0,7*60);root.scrollLeft=(base-R0)*PPM;}
  else root.scrollLeft=keepL;
  lastFirst=keys[0];
 }
 new MutationObserver(render).observe(wkRoot,{childList:true});
 new MutationObserver(()=>{syncBtn();render();}).observe(body,{attributes:true,attributeFilter:['data-mode']});
 document.addEventListener('enkidu:calendars',render);
 const search=document.querySelector('.tb button[aria-label="Hledat"]');
 let btn=null;
 function syncBtn(){if(btn)btn.hidden=!(document.body.dataset.calendar==='open'&&body.dataset.mode==='week');}
 if(search){
  btn=el('button','tb-ic tb-orient');btn.type='button';btn.append(iconNode('week'));btn.title='T\u00fdden: vodorovn\u011b / svisle';btn.setAttribute('aria-label','T\u00fdden: vodorovn\u011b / svisle');btn.setAttribute('aria-pressed',String(on));
  btn.onclick=()=>{on=!on;try{localStorage.setItem('enkidu-wk-h',on?'1':'0');}catch{}applyFlag();btn.setAttribute('aria-pressed',String(on));if(on)render();};
  search.before(btn);
  new MutationObserver(syncBtn).observe(document.body,{attributes:true,attributeFilter:['data-calendar']});
  syncBtn();
 }
 render();
 return true;
}
let tries=0;
const iv=setInterval(()=>{if(boot()||++tries>60)clearInterval(iv);},400);
