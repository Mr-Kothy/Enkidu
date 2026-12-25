import {getHabits,setHabits,getNotes,getJournal,getColor} from './prefs.js';
import {iconNode,PROJECT_ICONS,LEGACY_ICONS} from './icons.js';
import {nextOccurrence} from './recurrence.js';
import {taskTime} from './task-time.js';
const nav=document.querySelector('.enkidu-layout nav'),main=document.querySelector('main');
if(nav&&main){
const CSS=`.enkidu-layout main.dash-full{max-width:70rem}
.ds-top{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap}.ds-top h1{flex:1;margin:0;min-width:0}.ds-top h1::first-letter{text-transform:uppercase}
.ds-nav{display:flex;border:1px solid var(--line);border-radius:99px;overflow:hidden;background:var(--card)}
main.dash-full .ds-nav button{border:0;border-radius:0;background:transparent;padding:.3rem .8rem}main.dash-full .ds-nav button:hover{background:var(--side)}main.dash-full .ds-nav button+button{border-inline-start:1px solid var(--line)}
.ds-sub{color:var(--muted);font-size:.9rem;margin:.1rem 0 .8rem}
.ds-tl{margin:0 0 1rem}.ds-tl-head{display:flex;justify-content:space-between;gap:1rem;font-size:.75rem;color:var(--muted);margin-bottom:.25rem}
.ds-tl-all{display:grid;gap:2px;margin-bottom:3px}
main.dash-full button.ds-tl-a{display:block;width:100%;height:4px;min-height:0;padding:0;border:0;border-radius:2px;background:var(--c,var(--accent));opacity:.75}
.ds-tl-bar{position:relative;height:1.6rem;border:1px solid var(--line);border-radius:var(--r);background-color:var(--card);overflow:hidden;background-image:repeating-linear-gradient(to right,transparent 0,transparent calc(100%/24 - 1px),var(--line) calc(100%/24 - 1px),var(--line) calc(100%/24))}
main.dash-full button.ds-tl-ev{position:absolute;min-height:0;min-width:3px;padding:0;border:0;border-radius:3px;background:var(--c,var(--accent));opacity:.9}
main.dash-full button.ds-tl-ev:hover{opacity:1;outline:1px solid var(--ink);z-index:2}
.ds-tl-now{position:absolute;top:0;bottom:0;width:2px;background:var(--danger,#d1453b);z-index:3;pointer-events:none}
.ds-tl-lb{position:relative;height:.95rem;margin-top:.15rem;font-size:.65rem;color:var(--muted);font-variant-numeric:tabular-nums}.ds-tl-lb span{position:absolute;top:0;transform:translateX(-50%)}.ds-tl-lb span:first-child{transform:none}.ds-tl-lb span:last-child{transform:translateX(-100%)}
.ds-cols{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem;align-items:start}.ds-col{display:grid;gap:1rem;min-width:0;align-content:start;min-height:3rem}
@media(max-width:800px){.ds-cols{grid-template-columns:minmax(0,1fr)}}
.ds-card{background:var(--card);border:1px solid var(--line);border-radius:var(--r-lg);padding:.8rem .9rem;min-width:0}
.ds-card[data-drag]{opacity:.55;outline:2px solid var(--accent)}
.ds-card h2{display:flex;align-items:center;gap:.5rem;margin:0 0 .5rem;font-size:.82rem;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);cursor:grab;user-select:none;-webkit-user-select:none}.ds-card h2 .ic{width:1rem;height:1rem}.ds-card h2>span{margin-inline-start:auto;font-weight:500;text-transform:none;letter-spacing:0}.ds-em{font-size:1rem;line-height:1;margin-inline-start:0!important}
main.dash-full button.ds-ib{display:inline-flex;align-items:center;justify-content:center;border:0;background:transparent;padding:.2rem;min-height:0;border-radius:var(--r);color:inherit}main.dash-full button.ds-ib:hover{background:var(--side)}main.dash-full button.ds-ib[aria-pressed=true]{color:var(--accent);background:color-mix(in srgb,var(--accent) 16%,transparent)}
main.dash-full button.ds-loc{margin-inline-start:auto;border:0;background:transparent;padding:.15rem .4rem;min-height:0;color:inherit;font:inherit;text-transform:none;letter-spacing:0;border-radius:var(--r)}main.dash-full button.ds-loc:hover{background:var(--side)}
.ds-menu{position:fixed;z-index:90}
.ds-empty{color:var(--muted);font-size:.9rem;margin:.2rem 0}
.ds-row{display:grid;grid-template-columns:4.6rem .22rem minmax(0,1fr);gap:.6rem;align-items:stretch;width:100%;text-align:start;border:0;background:transparent;padding:.35rem .2rem;border-radius:var(--r);color:var(--ink)}
.ds-row:hover{background:var(--side)}.ds-row .tm{color:var(--muted);font-size:.8rem;font-variant-numeric:tabular-nums;align-self:center}.ds-row .bar{border-radius:2px;background:var(--c,var(--accent))}.ds-row .t{overflow-wrap:anywhere;align-self:center}.ds-row small{display:block;color:var(--muted);font-size:.75rem}.ds-row[data-past]{opacity:.5}
.ds-add{display:flex;gap:.4rem;margin:.6rem 0 0}.ds-add input{flex:1}
.ds-hab{display:flex;align-items:center;gap:.7rem;padding:.35rem .2rem;--hc:#2f81c7}
.ds-hab .bd{width:2.1rem;height:2.1rem;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--hc) 22%,transparent);flex:none}.ds-hab .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ds-hab .pr{color:var(--muted);font-size:.8rem}
main.dash-full button.ds-ck{width:2.2rem;height:2.2rem;padding:0;border-radius:50%;border:2px solid color-mix(in srgb,var(--hc) 55%,transparent)!important;background:transparent;color:var(--ink);display:grid;place-items:center;flex:none;font-size:.78rem}
main.dash-full button.ds-ck[data-state=part]{background:conic-gradient(var(--hc) var(--p),transparent 0)}main.dash-full button.ds-ck[data-state=done]{background:var(--hc);border-color:var(--hc)!important;color:#fff}.ds-ck .ic{width:1.05rem;height:1.05rem;stroke-width:3}
.ds-note{display:block;width:100%;text-align:start;border:0;background:transparent;padding:.4rem .2rem;border-radius:var(--r);color:var(--ink)}.ds-note:hover{background:var(--side)}.ds-note b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ds-note small{color:var(--muted)}
.ds-jr{white-space:pre-wrap;overflow-wrap:anywhere;color:var(--ink);margin:.1rem 0 .6rem;max-height:9rem;overflow:hidden}
main.dash-full button.ds-btn{background:var(--accent);color:var(--bg);border:0;padding:.4rem .9rem}main.dash-full button.ds-btn.alt{background:transparent;color:var(--ink);border:1px solid var(--line)!important}
.wx-main{display:flex;align-items:center;gap:.8rem}.wx-big{line-height:0}.wx-big .wx-ic{width:2.8rem;height:2.8rem;stroke-width:1.4}.wx-ic{width:1.1rem;height:1.1rem;stroke-width:1.8}.wx-i{display:inline-flex;align-items:center;gap:.4rem}.wx-gps{display:inline-flex;align-items:center;justify-content:center}.ds-loc{display:inline-flex;align-items:center;gap:.35rem}.wx-h .wx-ic{display:block;margin:.2rem auto;width:1.25rem;height:1.25rem}.wx-t{font-size:1.5rem;font-weight:650}.wx-t small{font-size:.95rem;color:var(--muted);font-weight:500}.wx-d{color:var(--muted);font-size:.9rem}
.wx-now{margin:.4rem 0 .1rem;font-size:.9rem}.wx-f{display:flex;flex-wrap:wrap;gap:.2rem 1rem;color:var(--muted);font-size:.85rem;margin:.4rem 0}
.wx-h{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:.2rem;margin-top:.5rem;text-align:center;font-size:.78rem}.wx-h div{padding:.25rem 0;border-radius:var(--r);background:var(--side)}.wx-h b{display:block;font-weight:600;font-size:.95rem}.wx-h span{color:var(--muted)}
.wx-form{display:grid;gap:.4rem}.wx-form .row{display:flex;gap:.4rem}.wx-form input{flex:1;min-width:0}.wx-res{display:grid;gap:.15rem}.wx-res button{text-align:start;border:0;background:transparent;padding:.35rem .5rem;border-radius:var(--r);color:var(--ink)}.wx-res button:hover{background:var(--side)}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
const pane=document.createElement('main');pane.className='dash-full';pane.hidden=true;main.after(pane);
const tab=document.createElement('button');tab.type='button';
const ti=document.createElement('span');ti.className='ico';ti.setAttribute('aria-hidden','true');ti.append(iconNode('home'));
const tn=document.createElement('span');tn.className='name';tn.textContent='Dashboard';tab.append(ti,tn);
const pad=n=>String(n).padStart(2,'0');
const K=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const P=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d);};
const addK=(k,n)=>{const d=P(k);d.setDate(d.getDate()+n);return K(d);};
const hm=d=>pad(d.getHours())+':'+pad(d.getMinutes());
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
const say=t=>{const s=document.getElementById('status');if(s)s.textContent=t;};
const api=()=>window.enkidu;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let open=false,sel=K(new Date()),dragging=false,menu=null,menuBtn=null;
const jget=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v&&typeof v==='object'?v:d;}catch{return d;}};
const jset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch{}};
const S={hideDone:false,sort:'time',...jget('enkidu-dash',{})};
const saveS=()=>jset('enkidu-dash',S);
const strip=l=>l.replace(/^\s*(#{1,6}\s+|[-*+]\s+(\[[ xX]\]\s+)?|\d+\.\s+|>\s*)/,'').replace(/[*_~`]/g,'').trim();
const titleOf=b=>{for(const l of String(b).split('\n')){const t=strip(l);if(t&&!/^#[^\s#]/.test(l.trim()))return t;}return 'Nová poznámka';};
const card=(id,title,ic,right,emoji)=>{const c=el('section','ds-card'),h=el('h2');c.dataset.card=id;h.title='Přetažením přesuneš okno';if(emoji)h.append(el('span','ds-em',emoji));else h.append(iconNode(ic));h.append(title);if(right!=null)h.append(el('span','',right));c.append(h);return c;};
function openTab(name){const b=[...nav.children].find(c=>c.matches?.('button')&&c.querySelector('.name')?.textContent===name);b?.click();return b;}
async function openNote(title){openTab('Poznámky');await wait(120);const p=document.querySelector('main.notes-full:not([hidden])');[...(p?.querySelectorAll('.nt-item')||[])].find(i=>i.querySelector('b').textContent.replace(/^\ud83d\udccc\s*/,'')===title)?.click();}
async function openJournal(key){openTab('Deník');await wait(120);document.dispatchEvent(new CustomEvent('enkidu:minical-pick',{detail:{key},cancelable:true}));}
const multi=o=>K(o.start)!==K(new Date(Math.max(o.start.getTime(),o.end.getTime()-1)));
function events(){
 const out=[];try{
  const by=window.enkiduCalendars?.byDay?.(P(sel),P(addK(sel,1)));
  for(const o of by?.get(sel)||[])out.push(o);
 }catch{}
 return out.sort((a,b)=>((b.allDay||multi(b))?1:0)-((a.allDay||multi(a))?1:0)||a.start-b.start).map(o=>({o,all:o.allDay||multi(o)}));
}
function timeline(){
 const day0=P(sel),day1=P(addK(sel,1)),span=day1-day0,list=events();
 const wrap=el('div','ds-tl'),head=el('div','ds-tl-head');
 const timed=[],alld=[];
 for(const {o,all} of list){if(all)alld.push(o);else timed.push(o);}
 const ev=timed.map(o=>{const s=Math.max(o.start.getTime(),day0.getTime());let e=Math.min(o.end.getTime(),day1.getTime());if(e<=s)e=s+15*60000;return {o,s,e};}).sort((a,b)=>a.s-b.s||a.e-b.e);
 const lanes=[];for(const x of ev){let i=lanes.findIndex(end=>end<=x.s);if(i<0){i=lanes.length;lanes.push(0);}lanes[i]=x.e;x.l=i;}
 const L=Math.max(1,lanes.length);
 let busy=0,cur=null;for(const x of ev){if(!cur||x.s>cur[1]){if(cur)busy+=cur[1]-cur[0];cur=[x.s,x.e];}else cur[1]=Math.max(cur[1],x.e);}if(cur)busy+=cur[1]-cur[0];
 const mins=Math.round(busy/60000),h=Math.floor(mins/60),m=mins%60;
 head.append(el('span','','Využití dne'),el('span','',ev.length||alld.length?(mins?'obsazeno '+(h?h+' h ':'')+(m?m+' min':'').trim():'jen celodenní události'):'volný den'));
 wrap.append(head);
 if(alld.length){const a=el('div','ds-tl-all');for(const o of alld){const b=el('button','ds-tl-a');b.type='button';b.style.setProperty('--c',o.color||'var(--accent)');b.title=o.title+' (celý den)';b.setAttribute('aria-label',o.title+', celý den');b.onclick=()=>window.enkiduEventPopup?.(o,b);a.append(b);}wrap.append(a);}
 const bar=el('div','ds-tl-bar');
 for(const x of ev){
  const b=el('button','ds-tl-ev');b.type='button';b.style.setProperty('--c',x.o.color||'var(--accent)');
  b.style.left=((x.s-day0.getTime())/span*100)+'%';b.style.width=((x.e-x.s)/span*100)+'%';b.style.top=(x.l/L*100)+'%';b.style.height=(100/L)+'%';
  b.title=hm(x.o.start)+'–'+hm(x.o.end)+' '+x.o.title;b.setAttribute('aria-label',b.title);b.onclick=()=>window.enkiduEventPopup?.(x.o,b);bar.append(b);
 }
 const now=new Date();if(K(now)===sel){const n=el('div','ds-tl-now');n.style.left=((now-day0)/span*100)+'%';bar.append(n);}
 const lb=el('div','ds-tl-lb');for(let i=0;i<=24;i+=3){const s=el('span','',String(i));s.style.left=(i/24*100)+'%';lb.append(s);}
 wrap.append(bar,lb);return wrap;
}
function secProgram(){
 const list=events(),c=card('program','Denní program','calendar',list.length?String(list.length):'');
 if(!list.length)c.append(el('p','ds-empty',(sel===K(new Date())?'Dnes':'V tento den')+' nic v kalendáři.'));
 const now=new Date(),today=sel===K(now);
 for(const {o,all} of list){
  const r=el('button','ds-row');r.type='button';r.style.setProperty('--c',o.color||'var(--accent)');
  if(today&&!all&&o.end<now)r.dataset.past='';
  const t=el('span','t',o.title);if(o.calendar){t.append(el('small','',o.calendar));}
  r.append(el('span','tm',all?'celý den':hm(o.start)+'–'+hm(o.end)),el('span','bar'),t);
  r.onclick=()=>window.enkiduEventPopup?.(o,r);c.append(r);
 }
 return c;
}
const SORTS=[['time','Podle času'],['manual','Ruční pořadí'],['priority','Podle priority'],['project','Podle projektu'],['az','Název A–Z'],['za','Název Z–A'],['new','Nejnovější první']];
const cs=(a,b)=>String(a).localeCompare(String(b),'cs');
const byPos=(a,b)=>(a.position??0)-(b.position??0);
const idDesc=(a,b)=>{const x=Number(a.id),y=Number(b.id);return Number.isFinite(x)&&Number.isFinite(y)?y-x:cs(b.id,a.id);};
function sortTasks(rows,mode,byDay){
 const tm=x=>taskTime(x)||'99:99',pr=(a,b)=>(a.priority??4)-(b.priority??4),dy=(a,b)=>byDay?cs(a.day,b.day):0;
 const f={time:(a,b)=>dy(a,b)||cs(tm(a),tm(b))||pr(a,b)||byPos(a,b),manual:(a,b)=>dy(a,b)||byPos(a,b),priority:(a,b)=>pr(a,b)||byPos(a,b),project:(a,b)=>cs(a.project||'\uffff',b.project||'\uffff')||byPos(a,b),az:(a,b)=>cs(a.title,b.title),za:(a,b)=>cs(b.title,a.title),new:idDesc}[mode]||byPos;
 return [...rows].sort((a,b)=>((+!!a.done)-(+!!b.done))||f(a,b));
}
function sortSvg(){
 const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
 s.setAttribute('class','ic');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.8');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.setAttribute('aria-hidden','true');
 p.setAttribute('d','M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3');s.append(p);return s;
}
const closeMenu=()=>{menu?.remove();menu=null;menuBtn=null;};
function placeMenu(m,btn){
 m.style.left='0px';m.style.top='0px';document.body.append(m);menu=m;menuBtn=btn;
 const r=btn.getBoundingClientRect(),w=m.offsetWidth,hh=m.offsetHeight;
 m.style.left=Math.max(8,Math.min(r.right-w,innerWidth-w-8))+'px';m.style.top=Math.max(8,Math.min(r.bottom+4,innerHeight-hh-8))+'px';
 m.querySelector('button')?.focus({preventScroll:true});
}
function openSort(btn){
 if(menu&&menuBtn===btn){closeMenu();return;}
 closeMenu();
 const m=el('div','ctx-menu ctx2 ds-menu');m.setAttribute('role','menu');m.append(el('h3','','Řazení úkolů'));
 for(const [id,label] of SORTS){
  const b=el('button');b.type='button';b.setAttribute('role','menuitem');
  if(id===S.sort)b.append(iconNode('check'));else{const sp=el('span');sp.style.cssText='display:inline-block;width:1.1rem;flex:none';b.append(sp);}
  b.append(document.createTextNode(label));
  b.onclick=()=>{S.sort=id;saveS();closeMenu();render();};m.append(b);
 }
 placeMenu(m,btn);
}
const wd=k=>new Intl.DateTimeFormat('cs-CZ',{weekday:'short'}).format(P(k));
async function doResched(ids,day){
 const a=api();closeMenu();
 try{const set=new Set(ids.map(String));for(const t of a.tasks())if(set.has(String(t.id)))await a.save({...t,day});await a.reload();say(ids.length===1?'Úkol přeplánován.':'Přeplánováno úkolů: '+ids.length+'.');}
 catch{say('Přeplánování se nepodařilo.');}
 render();
}
function openResched(btn,ids){
 if(menu&&menuBtn===btn){closeMenu();return;}
 closeMenu();if(!ids.length)return;
 const m=el('div','ctx-menu ctx2 resched-menu ds-menu');m.setAttribute('role','menu');
 m.append(el('h3','',ids.length===1?'Přeplánovat úkol':'Přeplánovat úkoly ('+ids.length+')'));
 const t0=K(new Date()),dow=P(t0).getDay(),sh=n=>addK(t0,n);
 for(const [label,ic,day] of [['Dnes','today',t0],['Zítra','sun',sh(1)],['Tento víkend','week',dow===6||dow===0?t0:sh(6-dow)],['Příští týden','upcoming',sh(((8-dow)%7)||7)]]){
  const b=el('button');b.type='button';b.setAttribute('role','menuitem');
  const hint=el('span','hint',wd(day));hint.style.marginInlineStart='auto';
  b.append(iconNode(ic),document.createTextNode(label),hint);b.onclick=()=>doResched(ids,day);m.append(b);
 }
 const inp=el('input');inp.type='date';inp.setAttribute('aria-label','Vlastní datum');inp.min=t0;inp.onchange=()=>{if(inp.value)doResched(ids,inp.value);};m.append(inp);
 placeMenu(m,btn);
}
document.addEventListener('pointerdown',e=>{if(menu&&!menu.contains(e.target)&&!e.target.closest?.('.ds-sb,.resched-all'))closeMenu();},true);
document.addEventListener('keydown',e=>{if(menu&&e.key==='Escape')closeMenu();});
addEventListener('resize',closeMenu);
/* tasks are rendered with the same markup, styles and logic as the ToDo list */
let mirrorSig='';
function mirrorCss(){
 const sig=document.styleSheets.length+':'+document.head.children.length;
 if(sig===mirrorSig)return;mirrorSig=sig;
 const conv=s=>s.replace(/#tasks(?![\w-])/g,'.ds-list');
 const collect=rules=>{const out=[];for(const r of rules){
  if(r.selectorText!==undefined){if(r.selectorText.includes('#tasks'))out.push(conv(r.cssText));}
  else if(r.media&&r.cssRules){const inner=collect(r.cssRules);if(inner.length)out.push('@media '+r.media.mediaText+'{'+inner.join('\n')+'}');}
 }return out;};
 const parts=[];
 for(const sh of document.styleSheets){if(sh.ownerNode?.id==='ds-mirror')continue;try{parts.push(...collect(sh.cssRules));}catch{}}
 let s=document.getElementById('ds-mirror');if(!s){s=document.createElement('style');s.id='ds-mirror';document.head.append(s);}
 s.textContent=parts.join('\n')+'\n.ds-list .task{position:relative;padding-inline-end:2rem}.ds-list .task-grip{display:none}';
 mirrorSig=document.styleSheets.length+':'+document.head.children.length;
}
function dayInfo(day,today){
 const [y,m,d]=day.split('-').map(Number),now=new Date(),tomorrow=K(new Date(now.getFullYear(),now.getMonth(),now.getDate()+1));
 const o={day:'numeric',month:'short'};if(y!==now.getFullYear())o.year='numeric';
 const text=day===today?'Dnes':day===tomorrow?'Zítra':new Intl.DateTimeFormat('cs-CZ',o).format(new Date(y,m-1,d));
 return {text,state:day<today?'overdue':day===today?'today':''};
}
const chip=(cls,text,ic)=>{const e=el('span',cls);if(ic)e.append(iconNode(ic));if(text)e.append(text);return e;};
function arrange(rows){
 const ids=new Set(rows.map(t=>t.id)),kids=new Map(),roots=[],out=[],seen=new Set();
 for(const t of rows){if(t.parentId&&t.parentId!==t.id&&ids.has(t.parentId)){if(!kids.has(t.parentId))kids.set(t.parentId,[]);kids.get(t.parentId).push(t);}else roots.push(t);}
 const walk=(t,depth)=>{if(seen.has(t.id))return;seen.add(t.id);out.push({task:t,depth});for(const c of kids.get(t.id)||[])walk(c,depth+1);};
 roots.forEach(t=>walk(t,0));rows.forEach(t=>walk(t,0));return out;
}
const projIcons=()=>jget('enkidu-project-icons',{});
const iconFor=n=>{const v=projIcons()[n];return PROJECT_ICONS.includes(v)?v:(LEGACY_ICONS[v]||'hash');};
function pathOf(name){
 const by=new Map((api()?.projects?.()||[]).map(r=>[r.name,r])),out=[name],seen=new Set([name]);let p=by.get(name)?.parent;
 while(p&&!seen.has(p)){out.unshift(p);seen.add(p);p=by.get(p)?.parent;}
 return out.join('/');
}
function todoRow(task,depth,cx){
 const a=api(),today=cx.today;
 const li=el('li','task'),box=el('input','check'),body=el('div','task-body'),title=el('button','title'),meta=el('div','meta'),sub=cx.progress.get(task.id);
 li.dataset.drop='task';li.dataset.id=String(task.id);li.dataset.priority=String(task.priority??4);if(task.done)li.dataset.done='';
 li.style.paddingInlineStart=Math.min(depth,5)*1.7+'rem';
 box.type='checkbox';box.checked=!!task.done;box.setAttribute('aria-label',(task.done?'Znovu otevřít: ':'Dokončit: ')+task.title);
 title.type='button';title.textContent=task.title;title.onclick=()=>a.openDetail(task);
 const time=taskTime(task);
 if(task.day){const info=dayInfo(task.day,today),due=chip('due',info.text,'calendar');if(info.state)due.dataset.state=info.state;if(time)due.append(' · '+time);meta.append(due);}
 else if(time)meta.append(chip('due',time));
 if(task.recurrence){const rec=chip('rec','','repeat');rec.title=task.recurrence;meta.append(rec);}
 if(sub)meta.append(chip('sub',sub.done+'/'+sub.total,'subtask'));
 if(depth===0&&task.parentId&&cx.names.has(task.parentId))meta.append(chip('sub',cx.names.get(task.parentId),'subtask'));
 const tagsBox=el('div','tags');
 for(const tag of task.tags||[]){const nm=String(tag).replace(/^@/,''),tc=chip('tag',nm,'tag'),col=getColor('t',nm);if(col)tc.style.color=col;tagsBox.append(tc);}
 if(task.project){const path=pathOf(task.project),pc=el('span','proj',path),col=getColor('p',task.project);pc.title=path;pc.append(iconNode(iconFor(task.project)));if(col)pc.style.setProperty('--pc',col);meta.append(pc);}
 box.onchange=async()=>{
  box.disabled=true;
  try{
   if(box.checked&&task.recurrence){
    let next='';try{next=nextOccurrence(task.recurrence,task.day,today);}catch{}
    if(next){await a.patch(task,{day:next});say('Opakující se úkol posunut na '+dayInfo(next,today).text+'.');render();return;}
   }
   await a.patch(task,{done:box.checked});say(box.checked?'Úkol přesunut do Hotové.':'Úkol znovu otevřen.');
  }catch{box.checked=!!task.done;say('Úkol se nepodařilo uložit.');}
  finally{box.disabled=false;}
  render();
 };
 body.className='task-body';body.append(title);if(tagsBox.childNodes.length)body.append(tagsBox);if(meta.childNodes.length)body.append(meta);
 const more=el('button','more-btn','⋯');more.type='button';more.setAttribute('aria-label','Další akce');more.setAttribute('aria-haspopup','menu');more.title='Další akce';
 li.append(box,body,more);return li;
}
function secTasks(){
 const a=api(),all=a?a.tasks():[],today=K(new Date());
 mirrorCss();
 const dayAll=all.filter(t=>t.day===sel);
 const overAll=sel===today?all.filter(t=>t.day&&t.day<today&&!t.done):[];
 const day=sortTasks(S.hideDone?dayAll.filter(t=>!t.done):dayAll,S.sort,false);
 const over=sortTasks(overAll,S.sort,true);
 const open_=dayAll.filter(t=>!t.done).length;
 const c=card('tasks','Úkoly','done',dayAll.length?open_+' otevřených / '+dayAll.length:'');
 const h=c.firstChild,svg=h.firstChild,ib=el('button','ds-ib');ib.type='button';ib.append(svg);h.prepend(ib);
 ib.setAttribute('aria-pressed',String(S.hideDone));ib.title=S.hideDone?'Hotové úkoly jsou skryté – klikni pro zobrazení':'Skrýt hotové úkoly';ib.setAttribute('aria-label',ib.title);
 ib.onclick=()=>{S.hideDone=!S.hideDone;saveS();render();};
 const sb=el('button','ds-ib ds-sb');sb.type='button';sb.append(sortSvg());sb.title='Řazení: '+(SORTS.find(x=>x[0]===S.sort)?.[1]||'');sb.setAttribute('aria-label','Řazení úkolů');sb.setAttribute('aria-haspopup','menu');
 sb.onclick=e=>{e.stopPropagation();openSort(sb);};h.append(sb);
 const progress=new Map(),names=new Map(all.map(t=>[t.id,t.title]));
 for(const t of all){if(!t.parentId)continue;const p=progress.get(t.parentId)||{done:0,total:0};p.total++;if(t.done)p.done++;progress.set(t.parentId,p);}
 const cx={today,progress,names},ul=el('ul','ds-list');
 const groups=over.length?[{label:'Po termínu',rows:over,over:true},{label:'Dnes',rows:day}]:[{label:'',rows:day}];
 for(const g of groups){
  if(!g.rows.length)continue;
  const key='dash:'+g.label,folded=!!S.fold?.[key];
  if(g.label){
   const head=el('li','section-head'),tg=el('button','fold');tg.type='button';tg.append(iconNode('chevron'));
   tg.setAttribute('aria-expanded',String(!folded));tg.setAttribute('aria-label',(folded?'Rozbalit: ':'Sbalit: ')+g.label);
   tg.onclick=()=>{S.fold={...(S.fold||{}),[key]:!folded};saveS();render();};
   const h2=el('h2','',g.label);head.append(tg,h2,chip('count',String(g.rows.length)));
   if(g.over){const rb=el('button','resched-all','Přeplánovat');rb.type='button';rb.setAttribute('aria-haspopup','menu');rb.onclick=e=>{e.stopPropagation();openResched(rb,g.rows.map(t=>t.id));};head.append(rb);}
   ul.append(head);
  }
  if(folded)continue;
  for(const {task,depth} of arrange(g.rows))ul.append(todoRow(task,depth,cx));
 }
 if(ul.children.length)c.append(ul);
 if(!day.length)c.append(el('p','ds-empty',dayAll.length&&S.hideDone?'Všechny úkoly tohoto dne jsou hotové.':'Na tento den nejsou žádné úkoly.'));
 if(a){
  const f=el('form','ds-add'),inp=el('input');inp.type='text';inp.maxLength=300;inp.placeholder='Přidat úkol na tento den';inp.setAttribute('aria-label','Nový úkol');
  const go=el('button','','Přidat');go.type='submit';f.append(inp,go);
  f.onsubmit=async e=>{e.preventDefault();const title=inp.value.trim();if(!title)return;go.disabled=true;
   try{const pos=Math.max(0,...a.tasks().map(t=>t.position??0))+1024;await a.save({title,day:sel,project:'',section:'',recurrence:'',position:pos,bodyMarkdown:'',done:false,tags:[],priority:4,parentId:null});await a.reload();say('Úkol přidán.');}catch{say('Úkol se nepodařilo uložit.');}render();};
  c.append(f);
 }
 return c;
}
function secHabits(){
 const hs=getHabits(),d=P(sel),end=d.getTime()+86400000;
 const list=Object.entries(hs).filter(([,h])=>!h.a&&h.d.includes(d.getDay())&&(h.s||0)<end).sort((x,y)=>(x[1].o||0)-(y[1].o||0));
 const done=list.filter(([,h])=>(h.x[sel]||0)>=h.t).length;
 const c=card('habits','Návyky','repeat',list.length?done+' / '+list.length:'');
 if(!list.length)c.append(el('p','ds-empty','Žádné návyky na tento den.'));
 const future=sel>K(new Date());
 for(const [id,h] of list){
  const n=h.x[sel]||0,r=el('div','ds-hab');r.style.setProperty('--hc',h.c);
  r.append(el('span','bd',h.e),el('span','nm',h.n));
  if(h.t>1)r.append(el('span','pr',n+'/'+h.t));
  const b=el('button','ds-ck');b.type='button';b.dataset.state=n>=h.t?'done':n>0?'part':'';b.style.setProperty('--p',Math.min(1,n/h.t)*360+'deg');b.disabled=future;
  if(n>=h.t)b.append(iconNode('check'));b.setAttribute('aria-label',h.n);b.setAttribute('aria-pressed',String(n>=h.t));
  b.onclick=()=>{const all=getHabits(),x=all[id];if(!x)return;const cur=x.x[sel]||0;const nv=x.t<=1?(cur>=1?0:1):(cur>=x.t?0:cur+1);if(nv)x.x[sel]=nv;else delete x.x[sel];setHabits(all);render();};
  r.append(b);c.append(r);
 }
 return c;
}
function secNotes(){
 const d=P(sel).getTime(),e=d+86400000,all=getNotes();
 const list=Object.entries(all).filter(([,n])=>!n.d&&((n.c>=d&&n.c<e)||(n.u>=d&&n.u<e))).sort((x,y)=>y[1].u-x[1].u);
 const c=card('notes','Poznámky','book',list.length?String(list.length):'');
 if(!list.length)c.append(el('p','ds-empty','V tento den nevznikla ani se neupravila žádná poznámka.'));
 for(const [,n] of list){
  const b=el('button','ds-note'),t=titleOf(n.b),created=n.c>=d&&n.c<e;
  b.type='button';b.append(el('b','',t),el('small','',(created?'vytvořeno ':'upraveno ')+hm(new Date(created?n.c:n.u))));
  b.onclick=()=>openNote(t);c.append(b);
 }
 return c;
}
function secJournal(){
 const e=getJournal()[sel],has=e&&!e.d&&String(e.b).trim();
 const c=card('journal','Deník','pencil');
 if(has){
  const txt=String(e.b).split('\n').map(strip).filter(Boolean).join('\n');
  c.append(el('p','ds-jr',txt.length>420?txt.slice(0,420)+'…':txt));
  const b=el('button','ds-btn alt','Otevřít záznam');b.type='button';b.onclick=()=>openJournal(sel);c.append(b);
 }else{
  const past=sel<=K(new Date());
  c.append(el('p','ds-empty',past?'Pro tento den zatím není žádný záznam.':'Záznam lze napsat až v den, který nastane.'));
  if(past){const b=el('button','ds-btn','Napsat záznam');b.type='button';b.onclick=()=>openJournal(sel);c.append(b);}
 }
 return c;
}
const NS='http://www.w3.org/2000/svg';
const CLOUD='M6.5 19a4.5 4.5 0 0 1-.6-8.96 6 6 0 0 1 11.6 1.46A3.75 3.75 0 0 1 17 19H6.5z',CLOUD_UP='M6.5 15a4.5 4.5 0 0 1-.6-8.96 6 6 0 0 1 11.6 1.46A3.75 3.75 0 0 1 17 15H6.5z';
const SUNR='M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4';
const ICONS={
 sun:[[12,12,4],SUNR],
 partly:[[8,8,2.5],'M8 2v1.5M2.5 8H4M3.9 3.9l1 1M12.1 3.9l-1 1','M8.5 20a3.5 3.5 0 0 1-.4-6.98 5 5 0 0 1 9.7 1.2A3.1 3.1 0 0 1 17 20H8.5z'],
 cloud:[CLOUD],
 fog:['M4 8h16M6 12h12M4 16h16M8 20h8'],
 rain:[CLOUD_UP,'M8 18l-1 3M12 18l-1 3M16 18l-1 3'],
 snow:[CLOUD_UP,'M8 18h.01M12 18h.01M16 18h.01M10 21h.01M14 21h.01'],
 bolt:[CLOUD_UP,'M12 14l-2 3h3l-2 3.5'],
 drop:['M12 3s6 6.2 6 10.5a6 6 0 0 1-12 0C6 9.2 12 3 12 3z'],
 wind:['M3 9h11a3 3 0 1 0-3-3M3 15h15a3 3 0 1 1-3 3M3 12h8'],
 sunrise:['M3 18h18M7 18a5 5 0 0 1 10 0M12 10V4M9 7l3-3 3 3'],
 sunset:['M3 18h18M7 18a5 5 0 0 1 10 0M12 4v6M9 7l3 3 3-3'],
 pin:['M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z',[12,10,2.5]],
 unknown:[CLOUD]
};
function wxSvg(k){
 const s=document.createElementNS(NS,'svg');s.setAttribute('class','ic wx-ic');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.setAttribute('aria-hidden','true');
 for(const p of ICONS[k]||ICONS.unknown){
  if(Array.isArray(p)){const c=document.createElementNS(NS,'circle');c.setAttribute('cx',p[0]);c.setAttribute('cy',p[1]);c.setAttribute('r',p[2]);s.append(c);}
  else{const e=document.createElementNS(NS,'path');e.setAttribute('d',p);s.append(e);}
 }
 return s;
}
const wxKind=c=>c===0?'sun':c<=2?'partly':c===3?'cloud':c===45||c===48?'fog':(c>=51&&c<=67)||(c>=80&&c<=82)?'rain':(c>=71&&c<=77)||c===85||c===86?'snow':c>=95?'bolt':'unknown';
const WT={0:'Jasno',1:'Převážně jasno',2:'Polojasno',3:'Zataženo',45:'Mlha',48:'Namrzající mlha',51:'Slabé mrholení',53:'Mrholení',55:'Silné mrholení',56:'Mrznoucí mrholení',57:'Mrznoucí mrholení',61:'Slabý déšť',63:'Déšť',65:'Silný déšť',66:'Mrznoucí déšť',67:'Mrznoucí déšť',71:'Slabé sněžení',73:'Sněžení',75:'Silné sněžení',77:'Sněhové krupky',80:'Přeháňky',81:'Přeháňky',82:'Silné přeháňky',85:'Sněhové přeháňky',86:'Silné sněhové přeháňky',95:'Bouřka',96:'Bouřka s kroupami',99:'Bouřka s kroupami'};
const wcode=c=>[wxKind(c),WT[c]||'Neznámé'];
const withIcon=(k,text,cls)=>{const e=el('span',cls||'wx-i');e.append(wxSvg(k),document.createTextNode(text));return e;};
const LKEY='enkidu-weather',DEFLOC={name:'Praha',lat:50.0755,lon:14.4378};
const getLoc=()=>{const v=jget(LKEY,null);return v&&Number.isFinite(v.lat)&&Number.isFinite(v.lon)&&v.name?v:DEFLOC;};
const wxCache=new Map();
const wxKey=l=>l.lat.toFixed(3)+','+l.lon.toFixed(3);
const peek=l=>{const e=wxCache.get(wxKey(l));return e&&e.data&&Date.now()-e.ts<20*60000?e.data:null;};
async function loadWx(l){
 const k=wxKey(l),e=wxCache.get(k);
 if(e?.data&&Date.now()-e.ts<20*60000)return e.data;
 if(e?.err&&Date.now()-e.ts<60000)throw new Error('wx');
 try{
  const u='https://api.open-meteo.com/v1/forecast?latitude='+l.lat+'&longitude='+l.lon+'&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max,sunrise,sunset&timezone=auto&past_days=7&forecast_days=14&wind_speed_unit=kmh';
  const r=await fetch(u);if(!r.ok)throw new Error('wx');
  const data=await r.json();wxCache.set(k,{ts:Date.now(),data});return data;
 }catch(err){wxCache.set(k,{ts:Date.now(),err:true});throw err;}
}
function fillWx(body,d){
 const i=d.daily?.time?.indexOf(sel)??-1;
 if(i<0){body.replaceChildren(el('p','ds-empty','Pro tento den není předpověď k dispozici.'));return;}
 const D=d.daily,[kd,tx]=wcode(D.weather_code[i]),r0=x=>Math.round(x);
 const main_=el('div','wx-main'),t=el('div','wx-t'),big=el('div','wx-big');big.append(wxSvg(kd));
 t.append(r0(D.temperature_2m_max[i])+'°',el('small','',' / '+r0(D.temperature_2m_min[i])+'°'));
 const tb=el('div');tb.append(t,el('div','wx-d',tx));main_.append(big,tb);body.replaceChildren(main_);
 if(sel===K(new Date())&&d.current){const [ck]=wcode(d.current.weather_code),p=el('p','wx-now');p.append(withIcon(ck,'Teď '+r0(d.current.temperature_2m)+' °C, pocitově '+r0(d.current.apparent_temperature)+' °C'));body.append(p);}
 const f=el('div','wx-f'),pp=D.precipitation_probability_max?.[i],ps=D.precipitation_sum?.[i];
 f.append(withIcon('drop',(pp==null?'–':pp+' %')+(ps==null?'':' · '+ps.toFixed(1).replace('.',',')+' mm')),withIcon('wind',r0(D.wind_speed_10m_max[i])+' km/h'),withIcon('sunrise',String(D.sunrise[i]).slice(11,16)),withIcon('sunset',String(D.sunset[i]).slice(11,16)));
 body.append(f);
 const hh=el('div','wx-h');
 for(let h=0;h<24;h+=3){const j=d.hourly.time.indexOf(sel+'T'+pad(h)+':00');if(j<0)continue;const x=el('div');x.append(el('span','',pad(h)),wxSvg(wxKind(d.hourly.weather_code[j])),el('b','',r0(d.hourly.temperature_2m[j])+'°'));hh.append(x);}
 if(hh.childNodes.length)body.append(hh);
}
function wxPicker(body){
 const f=el('form','wx-form'),row=el('div','row'),inp=el('input');inp.type='search';inp.placeholder='Město';inp.setAttribute('aria-label','Město');
 const go=el('button','','Hledat');go.type='submit';row.append(inp,go);
 const gps=el('button','wx-gps');gps.append(withIcon('pin','Použít moji polohu'));gps.type='button';
 const back=el('button','','Zrušit');back.type='button';back.onclick=()=>render();
 const res=el('div','wx-res'),msg=el('p','ds-empty');
 f.append(row,gps,res,msg,back);body.replaceChildren(f);inp.focus();
 const pick=l=>{jset(LKEY,l);render();};
 f.onsubmit=async e=>{
  e.preventDefault();const q=inp.value.trim();if(!q)return;res.replaceChildren();msg.textContent='Hledám…';
  try{
   const r=await fetch('https://geocoding-api.open-meteo.com/v1/search?name='+encodeURIComponent(q)+'&count=6&language=cs&format=json');
   const j=await r.json(),list=j.results||[];msg.textContent=list.length?'':'Nic nenalezeno.';
   for(const p of list){const b=el('button','',p.name+(p.admin1?', '+p.admin1:'')+(p.country?' ('+p.country+')':''));b.type='button';b.onclick=()=>pick({name:p.name,lat:p.latitude,lon:p.longitude});res.append(b);}
  }catch{msg.textContent='Vyhledávání se nepodařilo.';}
 };
 gps.onclick=()=>{
  if(!navigator.geolocation){msg.textContent='Prohlížeč nepodporuje určení polohy.';return;}
  msg.textContent='Zjišťuji polohu…';
  navigator.geolocation.getCurrentPosition(p=>pick({name:'Moje poloha',lat:p.coords.latitude,lon:p.coords.longitude}),()=>{msg.textContent='Polohu se nepodařilo zjistit.';},{timeout:10000});
 };
}
function secWeather(){
 const loc=getLoc(),c=card('weather','Počasí','calendar',''),h=c.firstChild;
 h.replaceChild(wxSvg('partly'),h.firstChild);
 const rb=el('button','ds-loc');rb.append(wxSvg('pin'),document.createTextNode(loc.name));rb.type='button';rb.title='Změnit místo';h.replaceChild(rb,h.querySelector(':scope>span:last-child'));
 const body=el('div','ds-wx');c.append(body);
 rb.onclick=()=>wxPicker(body);
 const hit=peek(loc);
 if(hit)fillWx(body,hit);
 else{body.append(el('p','ds-empty','Načítám předpověď…'));loadWx(loc).then(d=>{if(body.isConnected&&!body.querySelector('.wx-form'))fillWx(body,d);}).catch(()=>{if(body.isConnected&&!body.querySelector('.wx-form'))body.replaceChildren(el('p','ds-empty','Předpověď se nepodařilo načíst.'));});}
 return c;
}
const BUILD={program:secProgram,tasks:secTasks,habits:secHabits,notes:secNotes,journal:secJournal,weather:secWeather};
const LAYOUT_KEY='enkidu-dash-layout',DEF={l:['program','tasks'],r:['habits','notes','journal','weather']};
function layout(){
 const v=jget(LAYOUT_KEY,null),ids=Object.keys(BUILD),seen=new Set(),out={l:[],r:[]};
 for(const side of ['l','r'])for(const id of (Array.isArray(v?.[side])?v[side]:DEF[side]))if(BUILD[id]&&!seen.has(id)){seen.add(id);out[side].push(id);}
 for(const id of ids)if(!seen.has(id)){const s=DEF.l.includes(id)?'l':'r';out[s].push(id);}
 return out;
}
function enableDrag(cols){
 cols.addEventListener('pointerdown',e=>{
  const h=e.target.closest('.ds-card>h2');if(!h||e.button!==0||e.target.closest('button,input,a'))return;
  const card=h.parentElement,touch=e.pointerType==='touch',sx=e.clientX,sy=e.clientY;let started=false,timer=0;
  const begin=()=>{started=true;dragging=true;card.dataset.drag='';};
  const stopTouch=ev=>{if(started&&ev.cancelable)ev.preventDefault();};
  const colAt=(x,y)=>{let best=null,bd=1e9;for(const c of cols.querySelectorAll(':scope>.ds-col')){const r=c.getBoundingClientRect(),dx=x<r.left?r.left-x:x>r.right?x-r.right:0,dy=y<r.top?r.top-y:y>r.bottom?y-r.bottom:0,d=dx*dx+dy*dy;if(d<bd){bd=d;best=c;}}return best;};
  const move=ev=>{
   if(!started){
    if(Math.hypot(ev.clientX-sx,ev.clientY-sy)<(touch?8:6))return;
    if(touch){clearTimeout(timer);cleanup();return;}
    begin();
   }
   const col=colAt(ev.clientX,ev.clientY);if(!col)return;
   const others=[...col.querySelectorAll(':scope>.ds-card')].filter(c=>c!==card);
   const next=others.find(c=>{const r=c.getBoundingClientRect();return ev.clientY<r.top+r.height/2;});
   if(next){if(card.nextElementSibling!==next||card.parentElement!==col)col.insertBefore(card,next);}
   else if(card.parentElement!==col||card.nextElementSibling)col.append(card);
  };
  const cleanup=()=>{clearTimeout(timer);window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);window.removeEventListener('touchmove',stopTouch);};
  const up=()=>{
   if(started){card.removeAttribute('data-drag');const [l,r]=[...cols.querySelectorAll(':scope>.ds-col')];jset(LAYOUT_KEY,{l:[...l.children].map(c=>c.dataset.card),r:[...r.children].map(c=>c.dataset.card)});setTimeout(()=>{dragging=false;},0);}
   cleanup();
  };
  window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);window.addEventListener('touchmove',stopTouch,{passive:false});
  if(touch)timer=setTimeout(begin,320);
 });
}
function render(){
 if(!open)return;
 const keep=window.scrollY;
 pane.replaceChildren();
 const d=P(sel),today=K(new Date());
 const top=el('div','ds-top'),h1=el('h1','',new Intl.DateTimeFormat('cs-CZ',{weekday:'long',day:'numeric',month:'long'}).format(d));
 const nv=el('div','ds-nav'),mk=(t,l,fn)=>{const b=el('button','',t);b.type='button';b.setAttribute('aria-label',l);b.onclick=fn;nv.append(b);};
 mk('‹','Předchozí den',()=>{sel=addK(sel,-1);render();});mk('Dnes','Dnes',()=>{sel=today;render();});mk('›','Další den',()=>{sel=addK(sel,1);render();});
 top.append(h1,nv);
 const diff=Math.round((d-P(today))/86400000);
 const sub=el('p','ds-sub',(diff===0?'Dnes':diff===-1?'Včera':diff===1?'Zítra':diff<0?'před '+(-diff)+' dny':'za '+diff+' dní')+' · '+d.getFullYear());
 const lay=layout(),cols=el('div','ds-cols'),l=el('div','ds-col'),r=el('div','ds-col');
 for(const id of lay.l)l.append(BUILD[id]());for(const id of lay.r)r.append(BUILD[id]());
 cols.append(l,r);enableDrag(cols);
 pane.append(top,sub,timeline(),cols);
 window.scrollTo(0,keep);
}
document.addEventListener('enkidu:minical-pick',e=>{if(!open)return;e.preventDefault();sel=e.detail.key;render();});
document.addEventListener('enkidu:calendars',()=>{if(!dragging)render();});
setInterval(()=>{if(open&&!dragging&&!menu&&!pane.contains(document.activeElement)&&!document.querySelector('dialog[open]'))render();},5000);
function decorate(){
 let a=null;for(const nm of ['Deník','Návyky','Poznámky','Kalendář']){a=[...nav.children].find(c=>c.matches('button')&&c.querySelector('.name')?.textContent===nm);if(a)break;}
 if(a){if(tab.previousElementSibling!==a)a.after(tab);}else if(!tab.isConnected)nav.append(tab);
 if(open){nav.querySelectorAll('[aria-current]').forEach(b=>{if(b!==tab)b.removeAttribute('aria-current');});tab.setAttribute('aria-current','page');}
}
new MutationObserver(decorate).observe(nav,{childList:true});decorate();
function show(on){
 open=on;pane.hidden=!on;
 if(on){sel=document.querySelector('.mc-d[data-sel]')?.dataset.day||K(new Date());main.hidden=true;decorate();render();document.body.dataset.dashboard='open';}
 else{tab.removeAttribute('aria-current');document.body.dataset.dashboard='';closeMenu();if(document.body.dataset.calendar!=='open')main.hidden=false;}
}
tab.onclick=()=>show(true);
nav.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b!==tab&&!b.classList.contains('more-btn')&&open)show(false);},true);
}
