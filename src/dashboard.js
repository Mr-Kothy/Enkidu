import {getHabits,setHabits,getNotes,getJournal} from './prefs.js';
import {iconNode} from './icons.js';
import {nextOccurrence} from './recurrence.js';
import {taskTime} from './task-time.js';
const nav=document.querySelector('.enkidu-layout nav'),main=document.querySelector('main');
if(nav&&main){
const CSS=`.enkidu-layout main.dash-full{max-width:70rem}
.ds-top{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap}.ds-top h1{flex:1;margin:0;min-width:0}.ds-top h1::first-letter{text-transform:uppercase}
.ds-nav{display:flex;border:1px solid var(--line);border-radius:99px;overflow:hidden;background:var(--card)}
main.dash-full .ds-nav button{border:0;border-radius:0;background:transparent;padding:.3rem .8rem}main.dash-full .ds-nav button:hover{background:var(--side)}main.dash-full .ds-nav button+button{border-inline-start:1px solid var(--line)}
.ds-sub{color:var(--muted);font-size:.9rem;margin:.1rem 0 1rem}
.ds-cols{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem;align-items:start}.ds-col{display:grid;gap:1rem;min-width:0}
@media(max-width:800px){.ds-cols{grid-template-columns:minmax(0,1fr)}}
.ds-card{background:var(--card);border:1px solid var(--line);border-radius:var(--r-lg);padding:.8rem .9rem;min-width:0}
.ds-card h2{display:flex;align-items:center;gap:.5rem;margin:0 0 .5rem;font-size:.82rem;text-transform:uppercase;letter-spacing:.04em;color:var(--muted)}.ds-card h2 .ic{width:1rem;height:1rem}.ds-card h2 span{margin-inline-start:auto;font-weight:500;text-transform:none;letter-spacing:0}
.ds-empty{color:var(--muted);font-size:.9rem;margin:.2rem 0}
.ds-row{display:grid;grid-template-columns:4.6rem .22rem minmax(0,1fr);gap:.6rem;align-items:stretch;width:100%;text-align:start;border:0;background:transparent;padding:.35rem .2rem;border-radius:var(--r);color:var(--ink)}
.ds-row:hover{background:var(--side)}.ds-row .tm{color:var(--muted);font-size:.8rem;font-variant-numeric:tabular-nums;align-self:center}.ds-row .bar{border-radius:2px;background:var(--c,var(--accent))}.ds-row .t{overflow-wrap:anywhere;align-self:center}.ds-row small{display:block;color:var(--muted);font-size:.75rem}.ds-row[data-past]{opacity:.5}
.ds-task{display:grid;grid-template-columns:1.4rem minmax(0,1fr);gap:.2rem .6rem;align-items:start;padding:.4rem .2rem;border-bottom:1px solid var(--line)}.ds-task:last-of-type{border-bottom:0}
.ds-task input{margin:.2rem 0 0}.ds-task button{border:0;background:transparent;padding:0;text-align:start;color:var(--ink);overflow-wrap:anywhere}.ds-task .tm{color:var(--muted);margin-inline-end:.4rem;font-size:.82rem}.ds-task[data-done] button{text-decoration:line-through;opacity:.6}
.ds-grp{margin:.5rem 0 .1rem;font-size:.75rem;color:var(--danger);font-weight:650}
.ds-add{display:flex;gap:.4rem;margin:.6rem 0 0}.ds-add input{flex:1}
.ds-hab{display:flex;align-items:center;gap:.7rem;padding:.35rem .2rem;--hc:#2f81c7}
.ds-hab .bd{width:2.1rem;height:2.1rem;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--hc) 22%,transparent);flex:none}.ds-hab .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ds-hab .pr{color:var(--muted);font-size:.8rem}
main.dash-full button.ds-ck{width:2.2rem;height:2.2rem;padding:0;border-radius:50%;border:2px solid color-mix(in srgb,var(--hc) 55%,transparent)!important;background:transparent;color:var(--ink);display:grid;place-items:center;flex:none;font-size:.78rem}
main.dash-full button.ds-ck[data-state=part]{background:conic-gradient(var(--hc) var(--p),transparent 0)}main.dash-full button.ds-ck[data-state=done]{background:var(--hc);border-color:var(--hc)!important;color:#fff}.ds-ck .ic{width:1.05rem;height:1.05rem;stroke-width:3}
.ds-note{display:block;width:100%;text-align:start;border:0;background:transparent;padding:.4rem .2rem;border-radius:var(--r);color:var(--ink)}.ds-note:hover{background:var(--side)}.ds-note b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ds-note small{color:var(--muted)}
.ds-jr{white-space:pre-wrap;overflow-wrap:anywhere;color:var(--ink);margin:.1rem 0 .6rem;max-height:9rem;overflow:hidden}
main.dash-full button.ds-btn{background:var(--accent);color:var(--bg);border:0;padding:.4rem .9rem}main.dash-full button.ds-btn.alt{background:transparent;color:var(--ink);border:1px solid var(--line)!important}`;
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
let open=false,sel=K(new Date());
const strip=l=>l.replace(/^\s*(#{1,6}\s+|[-*+]\s+(\[[ xX]\]\s+)?|\d+\.\s+|>\s*)/,'').replace(/[*_~`]/g,'').trim();
const titleOf=b=>{for(const l of String(b).split('\n')){const t=strip(l);if(t&&!/^#[^\s#]/.test(l.trim()))return t;}return 'Nov\u00e1 pozn\u00e1mka';};
const card=(title,ic,right)=>{const c=el('section','ds-card'),h=el('h2');h.append(iconNode(ic),title);if(right!=null)h.append(el('span','',right));c.append(h);return c;};
function openTab(name){const b=[...nav.children].find(c=>c.matches?.('button')&&c.querySelector('.name')?.textContent===name);b?.click();return b;}
async function openNote(title){openTab('Pozn\u00e1mky');await wait(120);const p=document.querySelector('main.notes-full:not([hidden])');[...(p?.querySelectorAll('.nt-item')||[])].find(i=>i.querySelector('b').textContent.replace(/^\ud83d\udccc\s*/,'')===title)?.click();}
async function openJournal(key){openTab('Den\u00edk');await wait(120);document.dispatchEvent(new CustomEvent('enkidu:minical-pick',{detail:{key},cancelable:true}));}
function events(){
 const out=[];try{
  const by=window.enkiduCalendars?.byDay?.(P(sel),P(addK(sel,1)));
  for(const o of by?.get(sel)||[])out.push(o);
 }catch{}
 const multi=o=>K(o.start)!==K(new Date(Math.max(o.start.getTime(),o.end.getTime()-1)));
 return out.sort((a,b)=>((b.allDay||multi(b))?1:0)-((a.allDay||multi(a))?1:0)||a.start-b.start).map(o=>({o,all:o.allDay||multi(o)}));
}
function secProgram(){
 const list=events(),c=card('Denn\u00ed program','calendar',list.length?String(list.length):'');
 if(!list.length)c.append(el('p','ds-empty','Dnes nic v kalend\u00e1\u0159i.'.replace('Dnes',sel===K(new Date())?'Dnes':'V tento den')));
 const now=new Date(),today=sel===K(now);
 for(const {o,all} of list){
  const r=el('button','ds-row');r.type='button';r.style.setProperty('--c',o.color||'var(--accent)');
  if(today&&!all&&o.end<now)r.dataset.past='';
  const t=el('span','t',o.title);if(o.calendar){const s=el('small','',o.calendar);t.append(s);}
  r.append(el('span','tm',all?'cel\u00fd den':hm(o.start)+'\u2013'+hm(o.end)),el('span','bar'),t);
  r.onclick=()=>window.enkiduEventPopup?.(o,r);c.append(r);
 }
 return c;
}
function taskRow(t,a){
 const r=el('div','ds-task');if(t.done)r.dataset.done='';
 const box=el('input');box.type='checkbox';box.checked=!!t.done;box.setAttribute('aria-label',(t.done?'Znovu otev\u0159\u00edt: ':'Dokon\u010dit: ')+t.title);
 box.onchange=async()=>{box.disabled=true;try{
  if(box.checked&&t.recurrence){let next='';try{next=nextOccurrence(t.recurrence,t.day,K(new Date()));}catch{}if(next){await a.patch(t,{day:next});say('Opakuj\u00edc\u00ed se \u00fakol posunut na '+next+'.');render();return;}}
  await a.patch(t,{done:box.checked});
 }catch{box.checked=!!t.done;say('\u00dakol se nepoda\u0159ilo ulo\u017eit.');}render();};
 const b=el('button');b.type='button';const tm=taskTime(t);if(tm)b.append(el('span','tm',tm));b.append(document.createTextNode(t.title));b.onclick=()=>a.openDetail(t);
 r.append(box,b);return r;
}
function secTasks(){
 const a=api(),all=a?a.tasks():[],today=K(new Date());
 const day=all.filter(t=>t.day===sel).sort((x,y)=>(x.done-y.done)||(taskTime(x)||'99:99').localeCompare(taskTime(y)||'99:99')||((x.priority??4)-(y.priority??4)));
 const over=sel===today?all.filter(t=>t.day&&t.day<today&&!t.done).sort((x,y)=>x.day.localeCompare(y.day)):[];
 const open_=day.filter(t=>!t.done).length;
 const c=card('\u00dakoly','done',day.length?open_+' otev\u0159en\u00fdch / '+day.length:'');
 if(over.length){c.append(el('div','ds-grp','Po term\u00ednu ('+over.length+')'));for(const t of over)c.append(taskRow(t,a));{const g=el('div','ds-grp','Dnes');g.style.color='var(--muted)';c.append(g);}}
 if(!day.length)c.append(el('p','ds-empty','Na tento den nejsou \u017e\u00e1dn\u00e9 \u00fakoly.'));
 for(const t of day)c.append(taskRow(t,a));
 if(a){
  const f=el('form','ds-add'),inp=el('input');inp.type='text';inp.maxLength=300;inp.placeholder='P\u0159idat \u00fakol na tento den';inp.setAttribute('aria-label','Nov\u00fd \u00fakol');
  const go=el('button','','P\u0159idat');go.type='submit';f.append(inp,go);
  f.onsubmit=async e=>{e.preventDefault();const title=inp.value.trim();if(!title)return;go.disabled=true;
   try{const pos=Math.max(0,...a.tasks().map(t=>t.position??0))+1024;await a.save({title,day:sel,project:'',section:'',recurrence:'',position:pos,bodyMarkdown:'',done:false,tags:[],priority:4,parentId:null});await a.reload();say('\u00dakol p\u0159id\u00e1n.');}catch{say('\u00dakol se nepoda\u0159ilo ulo\u017eit.');}render();};
  c.append(f);
 }
 return c;
}
function secHabits(){
 const hs=getHabits(),d=P(sel),end=d.getTime()+86400000;
 const list=Object.entries(hs).filter(([,h])=>!h.a&&h.d.includes(d.getDay())&&(h.s||0)<end).sort((x,y)=>(x[1].o||0)-(y[1].o||0));
 const done=list.filter(([,h])=>(h.x[sel]||0)>=h.t).length;
 const c=card('N\u00e1vyky','repeat',list.length?done+' / '+list.length:'');
 if(!list.length)c.append(el('p','ds-empty','\u017d\u00e1dn\u00e9 n\u00e1vyky na tento den.'));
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
 const c=card('Pozn\u00e1mky','book',list.length?String(list.length):'');
 if(!list.length)c.append(el('p','ds-empty','V tento den nevznikla ani se neupravila \u017e\u00e1dn\u00e1 pozn\u00e1mka.'));
 for(const [,n] of list){
  const b=el('button','ds-note'),t=titleOf(n.b),created=n.c>=d&&n.c<e;
  b.type='button';b.append(el('b','',t),el('small','',(created?'vytvo\u0159eno ':'upraveno ')+hm(new Date(created?n.c:n.u))));
  b.onclick=()=>openNote(t);c.append(b);
 }
 return c;
}
function secJournal(){
 const e=getJournal()[sel],has=e&&!e.d&&String(e.b).trim();
 const c=card('Den\u00edk','pencil');
 if(has){
  const txt=String(e.b).split('\n').map(strip).filter(Boolean).join('\n');
  c.append(el('p','ds-jr',txt.length>420?txt.slice(0,420)+'\u2026':txt));
  const b=el('button','ds-btn alt','Otev\u0159\u00edt z\u00e1znam');b.type='button';b.onclick=()=>openJournal(sel);c.append(b);
 }else{
  const past=sel<=K(new Date());
  c.append(el('p','ds-empty',past?'Pro tento den zat\u00edm nen\u00ed \u017e\u00e1dn\u00fd z\u00e1znam.':'Z\u00e1znam lze napsat a\u017e v den, kter\u00fd nastane.'));
  if(past){const b=el('button','ds-btn','Napsat z\u00e1znam');b.type='button';b.onclick=()=>openJournal(sel);c.append(b);}
 }
 return c;
}
function render(){
 if(!open)return;
 const keep=window.scrollY;
 pane.replaceChildren();
 const d=P(sel),today=K(new Date());
 const top=el('div','ds-top'),h1=el('h1','',new Intl.DateTimeFormat('cs-CZ',{weekday:'long',day:'numeric',month:'long'}).format(d));
 const nv=el('div','ds-nav'),mk=(t,l,fn)=>{const b=el('button','',t);b.type='button';b.setAttribute('aria-label',l);b.onclick=fn;nv.append(b);};
 mk('\u2039','P\u0159edchoz\u00ed den',()=>{sel=addK(sel,-1);render();});mk('Dnes','Dnes',()=>{sel=today;render();});mk('\u203a','Dal\u0161\u00ed den',()=>{sel=addK(sel,1);render();});
 top.append(h1,nv);
 const diff=Math.round((d-P(today))/86400000);
 const sub=el('p','ds-sub',(diff===0?'Dnes':diff===-1?'V\u010dera':diff===1?'Z\u00edtra':diff<0?'p\u0159ed '+(-diff)+' dny':'za '+diff+' dn\u00ed')+' \u00b7 '+d.getFullYear());
 const cols=el('div','ds-cols'),l=el('div','ds-col'),r=el('div','ds-col');
 l.append(secProgram(),secTasks());r.append(secHabits(),secNotes(),secJournal());
 cols.append(l,r);pane.append(top,sub,cols);
 window.scrollTo(0,keep);
}
document.addEventListener('enkidu:minical-pick',e=>{if(!open)return;e.preventDefault();sel=e.detail.key;render();});
document.addEventListener('enkidu:calendars',()=>render());
setInterval(()=>{if(open&&!pane.contains(document.activeElement)&&!document.querySelector('dialog[open]'))render();},5000);
function decorate(){
 let a=null;for(const nm of ['Den\u00edk','N\u00e1vyky','Pozn\u00e1mky','Kalend\u00e1\u0159']){a=[...nav.children].find(c=>c.matches('button')&&c.querySelector('.name')?.textContent===nm);if(a)break;}
 if(a){if(tab.previousElementSibling!==a)a.after(tab);}else if(!tab.isConnected)nav.append(tab);
 if(open){nav.querySelectorAll('[aria-current]').forEach(b=>{if(b!==tab)b.removeAttribute('aria-current');});tab.setAttribute('aria-current','page');}
}
new MutationObserver(decorate).observe(nav,{childList:true});decorate();
function show(on){
 open=on;pane.hidden=!on;
 if(on){sel=document.querySelector('.mc-d[data-sel]')?.dataset.day||K(new Date());main.hidden=true;decorate();render();document.body.dataset.dashboard='open';}
 else{tab.removeAttribute('aria-current');document.body.dataset.dashboard='';if(document.body.dataset.calendar!=='open')main.hidden=false;}
}
tab.onclick=()=>show(true);
nav.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b!==tab&&!b.classList.contains('more-btn')&&open)show(false);},true);
}
