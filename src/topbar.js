import {iconNode} from './icons.js';
const nav=document.querySelector('.enkidu-layout nav'),layout=document.querySelector('.enkidu-layout'),main=document.querySelector('main');
if(nav&&layout&&main){
const aside=nav.closest('aside'),summary=aside.querySelector('summary');
const CSS=`:root{--tb:3rem;--ab:3.2rem}
.enkidu-layout>aside{grid-row:1/span 2}
.enkidu-layout>main{grid-column:2;grid-row:2}
.tb{grid-column:2;grid-row:1;position:sticky;top:0;z-index:6;display:flex;align-items:center;gap:.4rem;height:var(--tb);padding:0 .7rem;background:var(--bg);border-bottom:1px solid var(--line);min-width:0}
.tb-cats{display:flex;gap:.15rem;flex:1;min-width:0;overflow-x:auto;scrollbar-width:none;touch-action:pan-x}.tb-cats::-webkit-scrollbar{display:none}
.tb button{border:0;background:transparent;color:var(--muted);display:inline-flex;align-items:center;gap:.45rem;padding:.35rem .8rem;border-radius:99px;white-space:nowrap;flex:none;font-size:.92rem}
.tb button:hover{background:var(--side);color:var(--ink)}
.tb button[aria-current=page]{background:color-mix(in srgb,var(--accent) 18%,transparent);color:var(--accent);font-weight:650}
.tb button[data-drag]{opacity:.55;box-shadow:0 0 0 2px var(--accent)}
.tb .tb-ic{width:2.1rem;height:2.1rem;padding:0;justify-content:center;flex:none}
.tb .ic{width:1.15rem;height:1.15rem}
.enkidu-layout nav>button.tb-hide{display:none!important}
.enkidu-layout aside summary,.enkidu-layout aside .sum-search,.enkidu-layout aside .nav-rail{display:none!important}
html .enkidu-layout nav .mc button.mc-title{display:flex;align-items:baseline;justify-content:flex-start;gap:.3rem}
html body .enkidu-layout main.cal-full,html body .enkidu-layout main.notes-full{height:calc(100vh - var(--tb))}
@media(max-width:700px){
 :root{--tb:2.8rem}
 .enkidu-layout,.enkidu-layout[data-collapsed]{grid-template-rows:auto auto minmax(0,1fr)}
 .enkidu-layout>aside{grid-row:1}
 .tb{grid-column:1;grid-row:2;top:var(--ab);z-index:3;padding:0 .4rem}
 .enkidu-layout>main{grid-column:1;grid-row:3}
 html body .enkidu-layout main.cal-full,html body .enkidu-layout main.notes-full{height:calc(100dvh - var(--ab) - var(--tb))}
}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
const CATS={
 dashboard:{name:'Dashboard',icon:'home',flag:'dashboard'},
 calendar:{name:'Kalend\u00e1\u0159',icon:'calendar',flag:'calendar'},
 todo:{name:'ToDo',icon:'inbox'},
 notes:{name:'Pozn\u00e1mky',icon:'book',flag:'notes'},
 habits:{name:'N\u00e1vyky',icon:'repeat',flag:'habits'},
 journal:{name:'Den\u00edk',icon:'pencil',flag:'journal'},
 pomo:{name:'Pomo',icon:'clock',flag:'pomo'}
};
const DEF=['dashboard','calendar','todo','notes','habits','journal','pomo'],KEY='enkidu-topbar';
let order=DEF.slice();
try{const a=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(a)){order=[...new Set([...a.filter(x=>CATS[x]),...DEF])];}}catch{}
const nameOf=b=>b.querySelector?.('.name')?.textContent;
const navBtn=n=>[...nav.children].find(c=>c.matches?.('button')&&nameOf(c)===n);
const bar=document.createElement('div');bar.className='tb';bar.setAttribute('role','navigation');bar.setAttribute('aria-label','Kategorie');
const toggle=document.createElement('button');toggle.type='button';toggle.className='tb-ic';toggle.title='Skr\u00fdt nebo zobrazit lev\u00fd panel';toggle.setAttribute('aria-label','Skr\u00fdt nebo zobrazit lev\u00fd panel');toggle.append(iconNode('menu'));
const cats=document.createElement('div');cats.className='tb-cats';
const search=document.createElement('button');search.type='button';search.className='tb-ic';search.title='Hledat';search.setAttribute('aria-label','Hledat');search.append(iconNode('search'));
bar.append(toggle,cats,search);layout.insertBefore(bar,main);
const btns={};
for(const id of DEF){const c=CATS[id],b=document.createElement('button');b.type='button';b.className='tb-cat';b.dataset.cat=id;const s=document.createElement('span');s.textContent=c.name;b.append(iconNode(c.icon),s);btns[id]=b;}
const paint=()=>{cats.replaceChildren(...order.map(id=>btns[id]));};paint();
let lastTodo='Inbox';
function active(){
 let cur='todo';
 for(const id of DEF){const f=CATS[id].flag;if(f&&document.body.dataset[f]==='open'){cur=id;break;}}
 for(const id of DEF){const b=btns[id];if(id===cur)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}
}
new MutationObserver(active).observe(document.body,{attributes:true,attributeFilter:['data-calendar','data-notes','data-habits','data-journal','data-dashboard','data-pomo']});
function hide(){
 const names=new Set(Object.values(CATS).filter(c=>c.flag).map(c=>c.name));names.add('Hledat');
 for(const c of nav.children)if(c.matches?.('button')){const n=nameOf(c);if(names.has(n))c.classList.add('tb-hide');}
}
new MutationObserver(hide).observe(nav,{childList:true});hide();
nav.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.parentElement===nav&&!b.classList.contains('tb-hide')){const n=nameOf(b);if(n)lastTodo=n;}},true);
function go(id){
 if(id==='todo'){const b=navBtn(lastTodo)||navBtn('Inbox');b?.click();return;}
 navBtn(CATS[id].name)?.click();
}
let suppress=false;
cats.addEventListener('click',e=>{const b=e.target.closest('.tb-cat');if(!b)return;if(suppress){e.preventDefault();e.stopPropagation();return;}go(b.dataset.cat);});
toggle.onclick=()=>summary?.click();
search.onclick=()=>navBtn('Hledat')?.click();
cats.addEventListener('contextmenu',e=>{if(e.pointerType==='touch'||matchMedia('(pointer:coarse)').matches)e.preventDefault();});
cats.addEventListener('pointerdown',e=>{
 const b=e.target.closest('.tb-cat');if(!b||e.button!==0)return;
 const touch=e.pointerType==='touch';let started=false,timer=0;const sx=e.clientX,sy=e.clientY;
 const begin=()=>{started=true;b.dataset.drag='';};
 const stopTouch=ev=>{if(started&&ev.cancelable)ev.preventDefault();};
 const move=ev=>{
  if(!started){
   if(Math.hypot(ev.clientX-sx,ev.clientY-sy)<(touch?8:5))return;
   if(touch){clearTimeout(timer);cleanup();return;}
   begin();
  }
  for(const s of [...cats.querySelectorAll('.tb-cat')]){
   if(s===b)continue;const r=s.getBoundingClientRect(),mid=r.left+r.width/2,after=!!(b.compareDocumentPosition(s)&Node.DOCUMENT_POSITION_FOLLOWING);
   if(after&&ev.clientX>mid)s.after(b);else if(!after&&ev.clientX<mid)s.before(b);
  }
 };
 const cleanup=()=>{clearTimeout(timer);window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);window.removeEventListener('touchmove',stopTouch);};
 const up=()=>{
  if(started){b.removeAttribute('data-drag');order=[...cats.querySelectorAll('.tb-cat')].map(x=>x.dataset.cat);try{localStorage.setItem(KEY,JSON.stringify(order));}catch{}suppress=true;setTimeout(()=>{suppress=false;},0);}
  cleanup();
 };
 window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);window.addEventListener('touchmove',stopTouch,{passive:false});
 if(touch)timer=setTimeout(begin,320);
});
const sizeAb=()=>{document.documentElement.style.setProperty('--ab',aside.offsetHeight+'px');};
if(matchMedia('(max-width:700px)').matches)sizeAb();
new ResizeObserver(()=>{if(matchMedia('(max-width:700px)').matches)sizeAb();}).observe(aside);
active();
setTimeout(()=>{
 if(!DEF.some(id=>CATS[id].flag&&document.body.dataset[CATS[id].flag]==='open'))navBtn('Dashboard')?.click();
 active();
},500);
}
