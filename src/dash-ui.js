import {iconNode} from './icons.js';
import {describeRule} from './ics.js';
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const CSS=`main.dash-full .ds-add,main.dash-full .ds-card[data-card=journal] .ds-btn:not(.alt){display:none!important}
.ds-card[data-wxsrc]{display:none!important}
.wx-chip{display:inline-flex;align-items:center;gap:.4rem;border:1px solid var(--line);border-radius:99px;background:var(--card);color:var(--ink);padding:.25rem .75rem;font-weight:600;font-size:.95rem;min-height:0}
.wx-chip svg{width:1.3rem;height:1.3rem;stroke-width:1.6}
.wx-chip:hover{background:var(--side)}
.wx-pop{position:fixed;z-index:90;width:min(26rem,calc(100vw - 1rem));max-height:calc(100vh - 6rem);overflow:auto;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:var(--r-lg);box-shadow:0 16px 40px rgb(0 0 0/.45);padding:.2rem;animation:pop-in .14s ease-out}
.wx-pop .ds-card{border:0;background:transparent}
.ev-rep{display:block;color:var(--faint,var(--muted));font-size:.72rem;opacity:.85}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
let pop=null,popCard=null,home=null;
const WXSEL='.ds-card:has(.wx-main),.ds-card:has(.wx-form),.ds-card[data-card=weather]';
const wxCards=()=>[...document.querySelectorAll('main.dash-full:not(.pdash) .ds-card')].filter(c=>c.matches(WXSEL)&&!c.closest('.wx-pop'));
function closePop(){
 if(popCard){
  popCard.dataset.wxsrc='1';
  if(home?.parent?.isConnected)home.parent.insertBefore(popCard,home.next&&home.next.parentNode===home.parent?home.next:null);else popCard.remove();
 }
 pop?.remove();pop=null;popCard=null;home=null;
}
function togglePop(chip){
 if(pop){closePop();return;}
 const card=wxCards()[0];if(!card)return;
 popCard=card;home={parent:card.parentElement,next:card.nextSibling};card.removeAttribute('data-wxsrc');
 pop=el('div','wx-pop');pop.append(card);document.body.append(pop);
 const r=chip.getBoundingClientRect(),w=pop.offsetWidth;
 pop.style.left=Math.max(8,Math.min(r.right-w,innerWidth-w-8))+'px';pop.style.top=Math.min(r.bottom+6,innerHeight-120)+'px';
}
document.addEventListener('pointerdown',e=>{if(pop&&!pop.contains(e.target)&&!e.target.closest?.('.wx-chip'))closePop();},true);
document.addEventListener('keydown',e=>{if(pop&&e.key==='Escape')closePop();});
function syncWeather(){
 const top=document.querySelector('main.dash-full:not(.pdash) .ds-top');
 for(const c of wxCards())c.dataset.wxsrc='1';
 if(!top)return;
 let chip=top.querySelector('.wx-chip');
 if(!chip){
  chip=el('button','wx-chip');chip.type='button';chip.title='Po\u010das\u00ed';chip.setAttribute('aria-label','Po\u010das\u00ed');chip.setAttribute('aria-haspopup','dialog');
  chip.onclick=()=>togglePop(chip);
  const h1=top.querySelector('h1');if(h1)h1.after(chip);else top.append(chip);
 }
 const card=popCard||wxCards()[0];
 const ic=card?.querySelector('.wx-big svg'),t=card?.querySelector('.wx-t')?.textContent||'',m=t.match(/-?\d+(?:[.,]\d+)?/);
 const txt=m?Math.round(parseFloat(m[0].replace(',','.')))+' \u00b0C':'';
 const sig=(ic?ic.outerHTML:'')+'|'+txt;
 if(chip.dataset.sig!==sig){chip.dataset.sig=sig;chip.replaceChildren(ic?ic.cloneNode(true):iconNode('sun'),document.createTextNode(txt));}
}
let recCache=null,recAt=0;
function recMaps(){
 if(recCache&&Date.now()-recAt<60000)return recCache;
 const byCal=new Map(),byTitle=new Map(),cal=window.enkiduCalendars;
 if(cal?.byDay){
  const now=new Date(),from=new Date(now.getFullYear(),now.getMonth(),now.getDate()-40),to=new Date(now.getFullYear(),now.getMonth(),now.getDate()+400);
  try{for(const l of cal.byDay(from,to).values())for(const o of l){if(!o.rule)continue;const s=describeRule(o.rule);if(!s)continue;byCal.set((o.calendar||'')+'|'+o.title,s);if(!byTitle.has(o.title))byTitle.set(o.title,s);}}catch{}
 }
 recCache={byCal,byTitle};recAt=Date.now();return recCache;
}
function decoratePopup(p){
 if(p.dataset.rep)return;p.dataset.rep='1';
 const title=p.querySelector('.ep-title')?.textContent||'',cal=p.querySelector('.ep-cal>span:not([class])')?.textContent||'';
 const m=recMaps(),txt=m.byCal.get(cal+'|'+title)||m.byCal.get('|'+title)||m.byTitle.get(title);
 if(!txt)return;
 const body=p.querySelector('.ep-body');if(!body)return;
 const row=el('div','ep-row');row.append(iconNode('repeat'));
 const w=el('div');w.append(el('div','ep-main','Opakuje se'),el('div','ep-sub',txt));row.append(w);
 const first=body.firstElementChild;if(first)first.after(row);else body.append(row);
}
new MutationObserver(recs=>{for(const r of recs)for(const n of r.addedNodes)if(n.nodeType===1&&n.classList?.contains('ev-pop'))decoratePopup(n);}).observe(document.body,{childList:true});
function decorateRows(){
 const rows=document.querySelectorAll('.ev-item:not([data-rep]),.ds-row:not([data-rep])');
 if(!rows.length)return;
 const m=recMaps();
 for(const r of rows){
  r.dataset.rep='1';
  const t=r.querySelector('.t');if(!t)continue;
  const title=(t.firstChild?.textContent||t.textContent||'').trim(),txt=m.byTitle.get(title);
  if(txt)t.append(el('small','ev-rep','\u21bb '+txt));
 }
}
const KIND={tasks:'task',program:'task',weather:'task',habits:'habit',notes:'note',journal:'journal'};
const TXT={task:'Nov\u00fd \u00fakol',note:'Nov\u00e1 pozn\u00e1mka',journal:'Z\u00e1znam do den\u00edku',habit:'Nov\u00fd n\u00e1vyk'};
function kindOf(card){
 if(card.dataset.card&&KIND[card.dataset.card])return KIND[card.dataset.card];
 const h=card.querySelector('h2')?.textContent||'';
 if(/Pozn\u00e1mky/.test(h))return 'note';if(/Den\u00edk/.test(h))return 'journal';if(/N\u00e1vyky/.test(h))return 'habit';
 return 'task';
}
const dashOpen=()=>document.body.dataset.dashboard==='open';
const paneOf=()=>document.querySelector('main.dash-full:not([hidden])');
const cardAt=(x,y)=>{for(const n of document.elementsFromPoint(x,y)){const c=n.closest?.('main.dash-full:not([hidden]) .ds-card');if(c)return c;}return null;};
let lastKind='task';
document.addEventListener('pointerover',e=>{const c=e.target.closest?.('main.dash-full:not([hidden]) .ds-card');if(c)lastKind=kindOf(c);},true);
async function openTab(name){const b=[...document.querySelectorAll('.enkidu-layout nav>button')].find(c=>c.querySelector('.name')?.textContent===name);b?.click();await wait(200);}
async function create(kind){
 const say=t=>{const s=document.getElementById('status');if(s)s.textContent=t;};
 if(kind==='task'){
  const form=paneOf()?.querySelector('.ds-add'),inp=form?.querySelector('input');if(!form||!inp)return;
  const title=window.prompt('N\u00e1zev \u00fakolu:')?.trim();if(!title)return;
  inp.value=title;form.requestSubmit?form.requestSubmit():form.dispatchEvent(new Event('submit',{cancelable:true,bubbles:true}));
 }else if(kind==='journal'){
  await openTab('Den\u00edk');document.querySelector('main.notes-full:not([hidden]) .nt-new')?.click();say('Z\u00e1znam den\u00edku otev\u0159en.');
 }else if(kind==='note'){
  await openTab('Pozn\u00e1mky');document.querySelector('main.notes-full:not([hidden]) .nt-new')?.click();say('Nov\u00e1 pozn\u00e1mka vytvo\u0159ena.');
 }else if(kind==='habit'){
  await openTab('N\u00e1vyky');document.querySelector('main.habits-full:not([hidden]) .hb-round')?.click();
 }
}
window.enkiduDashFab=()=>create(lastKind);
let over=null;
const clearOver=()=>{over?.removeAttribute('data-fab-over');over=null;};
window.addEventListener('pointermove',e=>{
 if(!dashOpen()||!document.querySelector('.fab.dragging')){if(over)clearOver();return;}
 const c=cardAt(e.clientX,e.clientY);
 if(c!==over){clearOver();if(c){over=c;c.setAttribute('data-fab-over','');}}
 if(c)requestAnimationFrame(()=>{const h=document.querySelector('.fab-hint');if(h){h.textContent=TXT[kindOf(c)];h.setAttribute('data-on','');}});
},true);
window.addEventListener('pointerup',e=>{
 if(!dashOpen()||!document.querySelector('.fab.dragging'))return;
 const c=cardAt(e.clientX,e.clientY);clearOver();
 if(c)create(kindOf(c));
},true);
setInterval(()=>{syncWeather();decorateRows();},1000);
syncWeather();
