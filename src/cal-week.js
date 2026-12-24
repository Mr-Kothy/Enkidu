import {getColor,setSlot,getCalView} from './prefs.js';
import {taskTime,taskDuration} from './task-time.js';
let HOUR=48,N=7,R0=0,R1=1440;
const SNAP=15,LANE=22,GUT='3.2rem';
function boot(){
const pane=document.querySelector('main.cal-full');
const body=pane?.querySelector('.cal-body'),monthEl=pane?.querySelector('.cal-month'),titleEl=pane?.querySelector('.cal-title'),gridEl=pane?.querySelector('.cal-grid'),statusEl=pane?.querySelector('.cal-status');
if(!(pane&&body&&monthEl&&titleEl&&gridEl))return false;
const CSS=`.cal-toggle,.cal-search{display:none!important}
.cal-body:not([data-mode=week]):not([data-mode=day]) .cal-week{display:none}
.cal-body[data-mode=week] .cal-month,.cal-body[data-mode=day] .cal-month,.cal-body[data-mode=day] .cal-side{display:none}
.cal-body[data-mode=day] .cal-week{grid-column:1/-1}
.cal-week.day-mode{flex-direction:row;gap:0}
.cal-week.day-mode .wk-scroll{flex:1.6 1 0;min-width:0}
.dy-side{flex:1 1 0;min-width:15rem;overflow:auto;padding:.6rem .9rem;border-inline-start:1px solid var(--line)}
.dy-side h3{margin:.8rem 0 .3rem;font-size:.8rem;color:var(--muted);font-weight:650;text-transform:uppercase;letter-spacing:.04em}.dy-side h3:first-child{margin-top:.2rem}
.dy-item{display:grid;grid-template-columns:.25rem 4.8rem minmax(0,1fr);gap:.6rem;align-items:baseline;width:100%;text-align:start;border:0;background:transparent;padding:.4rem .2rem;border-radius:var(--r);color:var(--ink)}
.dy-item:hover{background:var(--side)}.dy-item .bar{align-self:stretch;border-radius:2px;background:var(--c,var(--accent))}.dy-item .tm{color:var(--muted);font-size:.82rem;font-variant-numeric:tabular-nums}.dy-item .t{overflow-wrap:anywhere}
.dy-task{display:grid;grid-template-columns:1.3rem 4.3rem minmax(0,1fr);gap:.6rem;align-items:center;padding:.35rem .2rem;border-radius:var(--r)}
.dy-task:hover{background:var(--side)}.dy-task .ck{width:1.2rem;height:1.2rem;padding:0;border-radius:50%;border:2px solid var(--c);background:color-mix(in srgb,var(--c) 12%,transparent)}
.dy-task[data-done] .ck{background:var(--c)}.dy-task[data-done] .t{text-decoration:line-through;opacity:.6}
.dy-task .t{border:0;background:transparent;padding:0;text-align:start;color:var(--ink);overflow-wrap:anywhere}.dy-task .tm{color:var(--muted);font-size:.82rem;font-variant-numeric:tabular-nums}
.dy-empty{color:var(--muted);font-size:.9rem;margin:.3rem .2rem}
@media(max-width:700px){.cal-week.day-mode{flex-direction:column}.dy-side{border-inline-start:0;border-top:1px solid var(--line)}}
.cal-month{grid-column:1;grid-row:1}
.cal-week{grid-column:1;grid-row:1;display:flex;flex-direction:column;min-height:0;min-width:0}
.wk-scroll{flex:1;min-height:0;overflow:auto;position:relative}
.wk-sticky{position:sticky;top:0;z-index:4;background:var(--bg);border-bottom:1px solid var(--line)}
.wk-row{display:grid;grid-template-columns:${GUT} minmax(0,1fr)}
.wk-cols{display:grid;grid-template-columns:repeat(var(--wk-n,7),minmax(0,1fr));position:relative}
.wk-gut{font-size:.7rem;color:var(--muted);position:relative}
.wk-dh{border:0;border-radius:0;background:transparent;padding:.45rem .3rem;text-align:center;color:var(--muted);font-size:.8rem;text-transform:uppercase;letter-spacing:.03em;border-inline-start:1px solid var(--line)}
.wk-dh b{display:inline-grid;place-items:center;min-width:1.9rem;height:1.9rem;border-radius:99px;font-size:1.05rem;color:var(--ink);margin-inline-start:.25rem;text-transform:none}
.wk-dh[data-today] b{background:var(--accent);color:var(--bg)}
.wk-dh[data-selected]{background:color-mix(in srgb,var(--accent) 9%,transparent)}
.wk-dh:hover{background:var(--side)}
.wk-adcell{display:flex;flex-direction:column;gap:.1rem;padding:.2rem .25rem;min-height:1.6rem;border-inline-start:1px solid var(--line);min-width:0}
.wk-adcell[data-over],.wk-col[data-over]{background-color:color-mix(in srgb,var(--accent) 14%,transparent)}
.wk-sp{flex:none}
.wk-layer{position:absolute;inset:0;pointer-events:none;z-index:2}
.wk-bar{position:absolute;pointer-events:auto;height:1.2rem;display:flex;align-items:center;gap:.4rem;padding:0 .45rem;border:0;border-radius:0;font-size:.76rem;line-height:1;color:var(--ink);text-align:start;white-space:nowrap;overflow:hidden;background:color-mix(in srgb,var(--c) 30%,transparent)}
.wk-bar:not([data-capl]){box-shadow:inset 3px 0 0 var(--c);border-start-start-radius:.5rem;border-end-start-radius:.5rem}
.wk-bar:not([data-capr]){border-start-end-radius:.5rem;border-end-end-radius:.5rem}
.wk-bar .t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}.wk-bar .tm{flex:none;color:var(--muted);font-size:.72rem}
.wk-chip{display:flex;align-items:center;gap:.4rem;width:100%;border:0;border-radius:.3rem;padding:.08rem .2rem;font-size:.8rem;line-height:1.35;background:transparent;color:var(--ink);text-align:start;cursor:grab;touch-action:none;flex:none}
.wk-chip:hover{background:var(--side)}
.wk-chip .d{width:.7rem;height:.7rem;border-radius:50%;border:2px solid var(--c);flex:none;box-sizing:border-box}
.wk-chip .t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wk-chip[data-done] .t{text-decoration:line-through;opacity:.6}
.wk-body{display:grid;grid-template-columns:${GUT} minmax(0,1fr)}
.wk-col{position:relative;border-inline-start:1px solid var(--line)}
.wk-hr{position:absolute;inset-inline-end:.4rem;transform:translateY(-50%)}
.wk-blk{position:absolute;box-sizing:border-box;border-radius:.35rem;padding:.12rem .35rem;font-size:.76rem;line-height:1.25;overflow:hidden;border-left:3px solid var(--c);background:color-mix(in srgb,var(--c) 24%,var(--bg));color:var(--ink);text-align:start;cursor:pointer;z-index:1}
.wk-blk[data-ev]{background:color-mix(in srgb,var(--c) 34%,var(--bg))}
.wk-blk[data-task]{cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}
.wk-blk[data-done]{opacity:.55}.wk-blk[data-done] .t{text-decoration:line-through}
.wk-blk .t{display:block;font-weight:600;overflow:hidden;text-overflow:ellipsis}
.wk-blk .tm{display:block;color:var(--muted);font-size:.7rem;font-variant-numeric:tabular-nums}
.wk-src{opacity:.3}
.wk-ghost{position:absolute;box-sizing:border-box;z-index:3;pointer-events:none;border:2px dashed var(--accent);border-radius:.35rem;background:color-mix(in srgb,var(--accent) 18%,transparent);font-size:.72rem;padding:.1rem .3rem;color:var(--ink);font-variant-numeric:tabular-nums}
.wk-rz{position:absolute;left:0;right:0;height:.5rem;cursor:ns-resize;z-index:2}.wk-rz.top{top:0}.wk-rz.bot{bottom:0}
.wk-now{position:absolute;left:0;right:0;height:2px;background:#d1453b;z-index:2;pointer-events:none}
.wk-now::before{content:'';position:absolute;left:-4px;top:-3px;width:8px;height:8px;border-radius:50%;background:#d1453b}
@media(max-width:700px){.wk-scroll{max-height:72vh}.wk-dh{font-size:.68rem;padding:.35rem .1rem}.wk-dh b{min-width:1.5rem;height:1.5rem;font-size:.9rem}}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
const root=document.createElement('div');root.className='cal-week';
monthEl.after(root);
const api=()=>window.enkidu,cals=()=>window.enkiduCalendars;
const pad=n=>String(n).padStart(2,'0');
const keyOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parseKey=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d);};
const hm=d=>pad(d.getHours())+':'+pad(d.getMinutes());
const fmt=min=>pad(Math.floor(min/60))+':'+pad(min%60);
const mondayOf=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate()-((d.getDay()+6)%7));
const startOf=d=>getCalView().from==='today'?new Date(d.getFullYear(),d.getMonth(),d.getDate()):mondayOf(d);
const toMin=s=>{const m=String(s).match(/^(\d{1,2}):(\d{2})$/);return m?Number(m[1])*60+Number(m[2]):null;};
const snap=m=>Math.round(m/SNAP)*SNAP;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const norm=v=>String(v).replace(/^@/,'').trim().toLocaleLowerCase('cs');
const say=t=>{if(statusEl)statusEl.textContent=t;};
const PRIO=['#d1453b','#eb8909','#246fe0'];
const colorOf=t=>{for(const x of t.tags||[]){const c=getColor('t',String(x).replace(/^@/,'').trim());if(c)return c;}return (t.tags||[]).length?'var(--tagc)':(PRIO[(t.priority??4)-1]||'var(--muted)');};
const lastDate=o=>new Date(Math.max(o.start.getTime(),o.end.getTime()-1));
const isMulti=o=>keyOf(o.start)!==keyOf(lastDate(o));
const ident=o=>o.calId+'|'+o.uid+'|'+o.start.getTime()+'|'+o.title;
let mode='month';try{const sm=localStorage.getItem('enkidu-cal-mode');if(sm==='week'||sm==='day')mode=sm;}catch{}
const wk=()=>mode==='week'||mode==='day';
const homeOf=d=>mode==='day'?new Date(d.getFullYear(),d.getMonth(),d.getDate()):startOf(d);
const step=()=>mode==='day'?1:7;
let weekStart=homeOf(new Date());
const calState=()=>{try{const v=JSON.parse(localStorage.getItem('enkidu-cal')||'{}');return {tags:Array.isArray(v.tags)?v.tags:[],done:!!v.done};}catch{return {tags:[],done:false};}};
const selectedKey=()=>pane.querySelector('.cal-cell[data-selected]')?.dataset.day||keyOf(new Date());
function weekTasks(keys){
 const a=api();if(!a)return new Map();
 const s=calState(),q=(pane.querySelector('.cal-search')?.value||'').trim().toLocaleLowerCase('cs'),by=new Map(),set=new Set(keys);
 for(const t of a.tasks()){
  if(!t.day||!set.has(t.day)||(t.done&&!s.done))continue;
  if(q&&!String(t.title).toLocaleLowerCase('cs').includes(q))continue;
  if(s.tags.length){const tg=(t.tags||[]).map(norm);if(!(tg.length?tg.some(x=>s.tags.includes(x)):s.tags.includes('')))continue;}
  if(!by.has(t.day))by.set(t.day,[]);by.get(t.day).push(t);
 }
 return by;
}
const dmF=new Intl.DateTimeFormat('cs-CZ',{day:'numeric',month:'long'});
function setTitle(){
 const a=weekStart,b=new Date(a.getFullYear(),a.getMonth(),a.getDate()+(mode==='day'?0:getCalView().days-1));
 const gen=d=>dmF.format(d).replace(/^\d+\.\s*/,'');
 const txt=a.getMonth()===b.getMonth()?a.getDate()+'.–'+b.getDate()+'. '+gen(b):a.getDate()+'. '+gen(a)+' – '+b.getDate()+'. '+gen(b);
 const bb=document.createElement('b');bb.textContent=mode==='day'?new Intl.DateTimeFormat('cs-CZ',{weekday:'long',day:'numeric',month:'long'}).format(a):txt;bb.dataset.wk='1';const yr=document.createElement('span');yr.textContent=String(b.getFullYear());
 titleEl.replaceChildren(bb,' ',yr);
}
new MutationObserver(()=>{if(wk()&&!titleEl.querySelector('[data-wk]'))setTitle();}).observe(titleEl,{childList:true});
function layoutCluster(items){
 items.sort((x,y)=>x.s-y.s||y.e-x.e);
 let cl=[],end=-1;
 const flush=()=>{const cols=[];for(const it of cl){let c=cols.findIndex(e=>e<=it.s);if(c<0)c=cols.length;cols[c]=it.e;it.col=c;}cl.forEach(it=>{it.n=cols.length;});cl=[];};
 for(const it of items){if(cl.length&&it.s>=end){flush();end=-1;}end=Math.max(end,it.e);cl.push(it);}
 flush();
}
function dropAt(x,y){
 for(const n of document.elementsFromPoint(x,y)){const c=n.closest?.('.wk-col,.wk-adcell');if(c&&root.contains(c))return c;}
 return null;
}
const minAt=(col,y)=>R0+(y-col.getBoundingClientRect().top)/HOUR*60;
async function commit(t,{day,time,dur}){
 const a=api();if(!a)return;
 try{
  setSlot(t.id,{time:time||'-',dur:dur||taskDuration(t)});
  if(day&&day!==t.day)await a.patch(t,{day});
  say(time&&time!=='-'?'Úkol naplánován na '+time+'.':'Úkol je bez času.');
 }catch{say('Úkol se nepodařilo uložit.');}
 render();
}
function taskMenu(t,x,y){
 const p=document.createElement('li');p.className='task';p.dataset.id=String(t.id);p.style.cssText='position:fixed;left:-9999px;top:0';document.body.append(p);
 p.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:x,clientY:y}));p.remove();
}
function bindTask(el,t,kind){
 el.addEventListener('contextmenu',ev=>{ev.preventDefault();ev.stopPropagation();taskMenu(t,ev.clientX,ev.clientY);});
 el.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.ctrlKey)return;
  const swallowed=e.timeStamp===window.enkiduClosedPtr;
  const h=e.target.closest?.('.wk-rz');
  const sx=e.clientX,sy=e.clientY,rect=el.getBoundingClientRect(),dur0=taskDuration(t),time0=taskTime(t);
  const start0=toMin(time0);
  try{el.setPointerCapture(e.pointerId);}catch{}
  let moved=false,ghost=null,over=null,res=null;
  const grab=kind==='block'&&!h?(sy-rect.top)/HOUR*60:0;
  const clearOver=()=>{over?.removeAttribute('data-over');over=null;};
  const mk=()=>{ghost=document.createElement('div');ghost.className='wk-ghost';};
  const move=ev=>{
   if(!moved){if(Math.hypot(ev.clientX-sx,ev.clientY-sy)<5)return;moved=true;if(!h){el.classList.add('wk-src');}mk();}
   if(h){
    const col=el.parentElement,m=snap(minAt(col,ev.clientY));
    let s=start0,d=dur0;
    if(h.classList.contains('bot')){d=clamp(m-start0,SNAP,R1-start0);}
    else{const end=start0+dur0;s=clamp(m,R0,end-SNAP);d=end-s;}
    res={time:fmt(s),dur:d};
    el.style.top=((s-R0)*HOUR/60)+'px';el.style.height=Math.max(d*HOUR/60,18)+'px';
    return;
   }
   const c=dropAt(ev.clientX,ev.clientY);
   if(c!==over){clearOver();ghost.remove();if(c){over=c;if(c.classList.contains('wk-adcell'))c.setAttribute('data-over','');else{c.append(ghost);}}}
   if(over&&over.classList.contains('wk-col')){
    const s=clamp(snap(minAt(over,ev.clientY)-grab),R0,R1-dur0);
    ghost.style.top=((s-R0)*HOUR/60)+'px';ghost.style.height=Math.max(dur0*HOUR/60,18)+'px';ghost.style.left='2px';ghost.style.right='2px';
    ghost.textContent=fmt(s)+'–'+fmt(s+dur0);
   }
  };
  const done=ev=>{
   el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',done);el.removeEventListener('pointercancel',done);
   try{el.releasePointerCapture(e.pointerId);}catch{}
   const cancel=ev.type==='pointercancel';
   const tgt=over;ghost?.remove();clearOver();el.classList.remove('wk-src');
   if(!moved){if(!cancel&&!h&&!swallowed)api()?.openDetail(t);return;}
   if(cancel){render();return;}
   if(h){commit(t,{time:res?.time||time0,dur:res?.dur||dur0});return;}
   if(!tgt){render();return;}
   const day=tgt.dataset.day;
   if(tgt.classList.contains('wk-col')){
    const s=clamp(snap(minAt(tgt,ev.clientY)-grab),R0,R1-dur0);
    commit(t,{day,time:fmt(s),dur:dur0});
   }else commit(t,{day,time:'-',dur:dur0});
  };
  el.addEventListener('pointermove',move);el.addEventListener('pointerup',done);el.addEventListener('pointercancel',done);
  if(h)e.stopPropagation();
 });
}
function render(){
 if(!wk()||pane.hidden)return;
 const keep=root.querySelector('.wk-scroll')?.scrollTop;
 root.replaceChildren();root.classList.toggle('day-mode',mode==='day');
 const v=getCalView();N=mode==='day'?1:v.days;R0=v.only?v.start*60:0;R1=v.only?v.end*60:1440;
 if(v.hours>0)HOUR=clamp(Math.floor(((root.clientHeight||600)-110)/v.hours),24,160);else HOUR=48;
 root.style.setProperty('--wk-n',String(N));
 const days=[...Array(N)].map((_,i)=>new Date(weekStart.getFullYear(),weekStart.getMonth(),weekStart.getDate()+i)),keys=days.map(keyOf),today=keyOf(new Date()),sel=selectedKey();
 const scroll=document.createElement('div');scroll.className='wk-scroll';
 const sticky=document.createElement('div');sticky.className='wk-sticky';
 const head=document.createElement('div');head.className='wk-row';head.append(document.createElement('div'));
 const hc=document.createElement('div');hc.className='wk-cols';
 const wdF=new Intl.DateTimeFormat('cs-CZ',{weekday:'short'});
 days.forEach((d,i)=>{
  const b=document.createElement('button');b.type='button';b.className='wk-dh';b.dataset.day=keys[i];
  if(keys[i]===today)b.dataset.today='';if(keys[i]===sel)b.dataset.selected='';
  b.append(document.createTextNode(wdF.format(d)));const n=document.createElement('b');n.textContent=String(d.getDate());b.append(n);
  b.onclick=()=>{pane.querySelector('.cal-cell[data-day="'+keys[i]+'"]')?.click();root.querySelectorAll('.wk-dh[data-selected]').forEach(x=>x.removeAttribute('data-selected'));b.dataset.selected='';};
  hc.append(b);
 });
 head.append(hc);sticky.append(head);
 const ad=document.createElement('div');ad.className='wk-row';const adg=document.createElement('div');adg.className='wk-gut';adg.style.cssText='font-size:.65rem;padding:.3rem .2rem;text-align:end';adg.textContent='celý den';
 const adc=document.createElement('div');adc.className='wk-cols';
 const cells=keys.map(k=>{const c=document.createElement('div');c.className='wk-adcell';c.dataset.day=k;adc.append(c);return c;});
 ad.append(adg,adc);sticky.append(ad);
 const bd=document.createElement('div');bd.className='wk-body';
 const gut=document.createElement('div');gut.className='wk-gut';gut.style.height=((R1-R0)*HOUR/60)+'px';
 for(let h=Math.ceil(R0/60);h*60<R1;h++){if(h*60===R0)continue;const l=document.createElement('span');l.className='wk-hr';l.style.top=((h*60-R0)*HOUR/60)+'px';l.textContent=pad(h)+':00';gut.append(l);}
 const bc=document.createElement('div');bc.className='wk-cols';
 const cols=keys.map(k=>{const c=document.createElement('div');c.className='wk-col';c.dataset.day=k;c.style.height=((R1-R0)*HOUR/60)+'px';c.style.backgroundImage='repeating-linear-gradient(to bottom,transparent 0,transparent '+(HOUR-1)+'px,var(--line) '+(HOUR-1)+'px,var(--line) '+HOUR+'px)';bc.append(c);return c;});
 bd.append(gut,bc);scroll.append(sticky,bd);root.append(scroll);
 const first=days[0],end=new Date(first.getFullYear(),first.getMonth(),first.getDate()+N);
 const items=keys.map(()=>[]),bars=[];
 const by=cals()?.byDay?cals().byDay(first,end):new Map();
 const q=(pane.querySelector('.cal-search')?.value||'').trim().toLocaleLowerCase('cs'),seen=new Set();
 for(const [k,list] of by)for(const o of list){
  if(q&&!o.title.toLocaleLowerCase('cs').includes(q))continue;
  const i=keys.indexOf(k);
  if(o.allDay||isMulti(o)){
   if(seen.has(ident(o)))continue;seen.add(ident(o));
   const sk=keyOf(o.start),ek=keyOf(lastDate(o));
   if(ek<keys[0]||sk>keys[N-1])continue;
   const a=sk<keys[0]?0:keys.indexOf(sk),b=ek>keys[N-1]?N-1:keys.indexOf(ek);
   bars.push({o,a,b,capL:sk<keys[0],capR:ek>keys[N-1]});
  }else if(i>=0){
   const s=o.start.getHours()*60+o.start.getMinutes();let e=o.end>o.start?o.end.getHours()*60+o.end.getMinutes():s+30;if(e<=s)e=Math.min(1440,s+30);
   {const e2=Math.max(e,s+20);if(e2<=R0||s>=R1)continue;items[i].push({s,e:e2,ev:o});}
  }
 }
 bars.sort((x,y)=>x.a-y.a||(y.b-y.a)-(x.b-x.a));
 const ends=[];for(const s of bars){let l=ends.findIndex(e=>e<s.a);if(l<0)l=ends.length;ends[l]=s.b;s.lane=l;}
 const lanes=ends.length,use=new Array(N).fill(0);
 for(const s of bars)for(let i=s.a;i<=s.b;i++)use[i]=Math.max(use[i],s.lane+1);
 const tbd=weekTasks(keys);
 keys.forEach((k,i)=>{
  const c=cells[i];
  if(use[i]){const sp=document.createElement('div');sp.className='wk-sp';sp.style.height=(use[i]*LANE)+'px';c.append(sp);}
  else if(lanes){const sp=document.createElement('div');sp.className='wk-sp';sp.style.height=(lanes*LANE)+'px';c.append(sp);}
  for(const t of tbd.get(k)||[]){
   const tm=taskTime(t),s0=tm?toMin(tm):null;
   if(s0!==null&&s0>=R0&&s0<R1){const d=taskDuration(t);items[i].push({s:s0,e:Math.min(R1,s0+d),t});}
   else{
    const b=document.createElement('button');b.type='button';b.className='wk-chip';b.style.setProperty('--c',colorOf(t));if(t.done)b.dataset.done='';
    const dd=document.createElement('i');dd.className='d';const tt=document.createElement('span');tt.className='t';tt.textContent=(s0!==null?tm+' ':'')+t.title;b.append(dd,tt);b.title=t.title+' – přetáhni na čas';
    bindTask(b,t,'chip');c.append(b);
   }
  }
 });
 if(bars.length){
  const layer=document.createElement('div');layer.className='wk-layer';adc.style.position='relative';
  for(const s of bars){
   const o=s.o,b=document.createElement('button');b.type='button';b.className='wk-bar';b.style.setProperty('--c',o.color||'var(--accent)');
   if(s.capL)b.dataset.capl='';if(s.capR)b.dataset.capr='';
   const l=s.capL?0:.3,r=s.capR?0:.3;
   b.style.top=(s.lane*LANE+3)+'px';b.style.left='calc('+(s.a*100/N)+'% + '+l+'rem)';b.style.width='calc('+((s.b-s.a+1)*100/N)+'% - '+(l+r)+'rem)';
   if(!o.allDay&&!s.capL){const x=document.createElement('span');x.className='tm';x.textContent=hm(o.start);b.append(x);}
   const t=document.createElement('span');t.className='t';t.textContent=o.title;b.append(t);
   if(!o.allDay&&!s.capR){const x=document.createElement('span');x.className='tm';x.textContent=hm(o.end);b.append(x);}
   b.onclick=e=>{e.stopPropagation();window.enkiduEventPopup?.(o,b);};b.oncontextmenu=ev=>{ev.preventDefault();ev.stopPropagation();window.enkiduEventMenu?.(o,ev.clientX,ev.clientY);};
   layer.append(b);
  }
  adc.append(layer);
 }
 keys.forEach((k,i)=>{
  const col=cols[i];layoutCluster(items[i]);
  for(const it of items[i]){
   const b=document.createElement(it.t?'div':'button');if(!it.t)b.type='button';
   b.className='wk-blk';
   const cs=Math.max(it.s,R0),ce=Math.min(it.e,R1);b.style.top=((cs-R0)*HOUR/60)+'px';b.style.height=Math.max((ce-cs)*HOUR/60-1,18)+'px';
   b.style.left='calc('+(it.col*100/it.n)+'% + 2px)';b.style.width='calc('+(100/it.n)+'% - 4px)';
   const t=document.createElement('span');t.className='t';const tm=document.createElement('span');tm.className='tm';
   if(it.ev){
    b.dataset.ev='';b.style.setProperty('--c',it.ev.color||'var(--accent)');t.textContent=it.ev.title;tm.textContent=hm(it.ev.start)+'–'+hm(it.ev.end);
    b.onclick=e=>{e.stopPropagation();window.enkiduEventPopup?.(it.ev,b);};b.oncontextmenu=ev=>{ev.preventDefault();ev.stopPropagation();window.enkiduEventMenu?.(it.ev,ev.clientX,ev.clientY);};
   }else{
    b.dataset.task='';b.style.setProperty('--c',colorOf(it.t));if(it.t.done)b.dataset.done='';
    t.textContent=it.t.title;tm.textContent=fmt(it.s)+'–'+fmt(it.e);
    const z1=document.createElement('span'),z2=document.createElement('span');z1.className='wk-rz top';z2.className='wk-rz bot';
    b.append(z1,z2);bindTask(b,it.t,'block');
   }
   b.prepend(t,tm);col.append(b);
  }
  if(k===today){const d=new Date(),nm=d.getHours()*60+d.getMinutes();if(nm>=R0&&nm<R1){const n=document.createElement('div');n.className='wk-now';n.style.top=((nm-R0)*HOUR/60)+'px';col.append(n);}}
 });
  if(mode==='day'){
  const sd=document.createElement('div');sd.className='dy-side';
  const evs=(by.get(keys[0])||[]).filter(o=>!q||o.title.toLocaleLowerCase('cs').includes(q));
  const h1=document.createElement('h3');h1.textContent='Události';sd.append(h1);
  if(!evs.length){const p=document.createElement('p');p.className='dy-empty';p.textContent='Žádné události.';sd.append(p);}
  for(const o of evs){
   const b=document.createElement('button');b.type='button';b.className='dy-item';b.style.setProperty('--c',o.color||'var(--accent)');
   const bar=document.createElement('span');bar.className='bar';const tmx=document.createElement('span');tmx.className='tm';tmx.textContent=o.allDay?'celý den':isMulti(o)?'více dní':hm(o.start)+'–'+hm(o.end);
   const tt=document.createElement('span');tt.className='t';tt.textContent=o.title;b.append(bar,tmx,tt);
   b.onclick=ev=>{ev.stopPropagation();window.enkiduEventPopup?.(o,b);};
   b.oncontextmenu=ev=>{ev.preventDefault();ev.stopPropagation();window.enkiduEventMenu?.(o,ev.clientX,ev.clientY);};
   sd.append(b);
  }
  const h2=document.createElement('h3');h2.textContent='Úkoly';sd.append(h2);
  const tl=[...(tbd.get(keys[0])||[])].sort((x,y)=>(taskTime(x)||'99:99').localeCompare(taskTime(y)||'99:99')||(x.position??0)-(y.position??0));
  if(!tl.length){const p=document.createElement('p');p.className='dy-empty';p.textContent='Žádné úkoly.';sd.append(p);}
  for(const t of tl){
   const r=document.createElement('div');r.className='dy-task';r.style.setProperty('--c',colorOf(t));if(t.done)r.dataset.done='';
   const ck=document.createElement('button');ck.type='button';ck.className='ck';ck.setAttribute('aria-label',(t.done?'Znovu otevřít: ':'Dokončit: ')+t.title);
   ck.onclick=async()=>{try{await api()?.patch(t,{done:!t.done});}catch{say('Úkol se nepodařilo uložit.');}};
   const tmx=document.createElement('span');tmx.className='tm';tmx.textContent=taskTime(t)||'';
   const tt=document.createElement('button');tt.type='button';tt.className='t';tt.textContent=t.title;tt.onclick=()=>api()?.openDetail(t);
   r.addEventListener('contextmenu',ev=>{ev.preventDefault();ev.stopPropagation();taskMenu(t,ev.clientX,ev.clientY);});
   r.append(ck,tmx,tt);sd.append(r);
  }
  root.append(sd);
 }
 scroll.scrollTop=keep!==undefined?keep:(keys.includes(today)?Math.max(0,((new Date().getHours()*60-R0)/60-1)*HOUR):Math.max(0,(7*60-R0)*HOUR/60));
}
const seg=[...pane.querySelectorAll('.cal-seg button')],segD=seg.find(b=>/^\s*Den\s*$/i.test(b.textContent)),segW=seg.find(b=>/Týden/i.test(b.textContent)),segM=seg.find(b=>/Měsíc/i.test(b.textContent));
function setMode(m){
 const prev=mode;
 mode=m;try{localStorage.setItem('enkidu-cal-mode',m);}catch{}
 body.dataset.mode=m;
 segD?.setAttribute('aria-pressed',String(m==='day'));segW?.setAttribute('aria-pressed',String(m==='week'));segM?.setAttribute('aria-pressed',String(m==='month'));
 if(wk()){weekStart=homeOf(prev==='week'||prev==='day'?new Date(weekStart):parseKey(selectedKey()));setTitle();render();}
 else{root.replaceChildren();root.classList.remove('day-mode');pane.querySelector('.cal-search')?.dispatchEvent(new Event('input',{bubbles:true}));}
}
if(segD){segD.disabled=false;segD.removeAttribute('title');segD.onclick=()=>setMode('day');}
if(segW){segW.disabled=false;segW.removeAttribute('title');segW.onclick=()=>setMode('week');}
if(segM)segM.onclick=()=>setMode('month');
pane.addEventListener('click',e=>{
 if(!wk())return;
 const b=e.target.closest?.('.cal-nav button');if(!b)return;
 e.stopImmediatePropagation();e.preventDefault();
 if(b.hasAttribute('data-today'))weekStart=homeOf(new Date());
 else{const n=Number(b.dataset.shift)||0;weekStart=new Date(weekStart.getFullYear(),weekStart.getMonth(),weekStart.getDate()+step()*n);}
 setTitle();render();
},true);
document.addEventListener('keydown',e=>{
 if(!wk()||pane.hidden||e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input,textarea,select,[contenteditable],dialog')||document.querySelector('dialog[open]'))return;
 const k=e.key;
 if(k==='PageUp'||k==='PageDown'){e.preventDefault();e.stopImmediatePropagation();weekStart=new Date(weekStart.getFullYear(),weekStart.getMonth(),weekStart.getDate()+(k==='PageUp'?-step():step()));setTitle();render();}
 else if(k.toLowerCase()==='t'){e.preventDefault();e.stopImmediatePropagation();weekStart=homeOf(new Date());setTitle();render();}
},true);
new MutationObserver(()=>{if(wk())render();}).observe(gridEl,{childList:true});
document.addEventListener('enkidu:calendars',()=>{if(wk())render();});
document.addEventListener('enkidu:calview',()=>{if(wk()){weekStart=mode==='day'?weekStart:startOf(parseKey(selectedKey()));setTitle();render();}});
{let rt=0;new ResizeObserver(()=>{if(!wk()||pane.hidden||getCalView().hours===0)return;cancelAnimationFrame(rt);rt=requestAnimationFrame(render);}).observe(root);}
setInterval(()=>{if(wk()&&!pane.hidden){const n=root.querySelector('.wk-now');if(n){const d=new Date();n.style.top=((d.getHours()*60+d.getMinutes()-R0)*HOUR/60)+'px';}}},60000);
let quick=null;
const closeQuick=()=>{quick?.remove();quick=null;};
document.addEventListener('pointerdown',e=>{if(quick&&!quick.contains(e.target)&&!e.target.closest?.('.fab')){closeQuick();window.enkiduSwallow?.(e);}},true);
window.addEventListener('enkidu:fab-drop',e=>{
 if(!wk()||pane.hidden)return;
 const {x,y}=e.detail||{},c=dropAt(x,y);if(!c)return;
 e.stopImmediatePropagation();
 const day=c.dataset.day,isCol=c.classList.contains('wk-col'),s=isCol?clamp(snap(minAt(c,y)),R0,Math.max(R0,R1-60)):null;
 closeQuick();
 const f=document.createElement('form');f.className='cal-quick';
 const h=document.createElement('h4');h.textContent='Nový úkol · '+new Intl.DateTimeFormat('cs-CZ',{weekday:'long',day:'numeric',month:'long'}).format(parseKey(day))+(isCol?' · '+fmt(s):'');
 const row=document.createElement('div');row.className='row';
 const inp=document.createElement('input');inp.type='text';inp.maxLength=300;inp.placeholder='Název úkolu';inp.setAttribute('aria-label','Název úkolu');
 const ok=document.createElement('button');ok.type='submit';ok.textContent='Přidat';row.append(inp,ok);f.append(h,row);
 document.body.append(f);quick=f;
 const w=f.offsetWidth,hh=f.offsetHeight;f.style.left=Math.max(8,Math.min(x,innerWidth-w-8))+'px';f.style.top=Math.max(8,Math.min(y,innerHeight-hh-8))+'px';inp.focus();
 f.onsubmit=async ev=>{
  ev.preventDefault();const title=inp.value.trim();if(!title)return;ok.disabled=true;
  try{
   const a=api(),all=a.tasks(),pos=Math.max(0,...all.map(t=>t.position??0))+1024;
   const id=await a.save({title,day,project:'',section:'',recurrence:'',position:pos,bodyMarkdown:'',done:false,tags:[],priority:4,parentId:null});
   if(isCol&&id!==undefined&&id!==null)setSlot(id,{time:fmt(s),dur:taskDuration({})});
   await a.reload();say('Úkol přidán.');
  }catch{say('Úkol se nepodařilo uložit.');}
  closeQuick();render();
 };
 f.addEventListener('keydown',ev=>{if(ev.key==='Escape'){ev.stopPropagation();closeQuick();}});
},true);
if(wk())setMode(mode);
window.enkiduWeek={render,setMode};
return true;
}
if(!boot()){let n=0;const t=setInterval(()=>{if(boot()||++n>200)clearInterval(t);},150);}
