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
