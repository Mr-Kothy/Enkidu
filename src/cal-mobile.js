import {getCalView} from './prefs.js';
const mq=matchMedia('(max-width:700px)');
const CSS=`@media(max-width:700px){
html body .enkidu-layout main.cal-full .cal-month{scroll-snap-type:y proximity;scroll-padding-top:var(--m-dow,2rem)}
html body .enkidu-layout main.cal-full .cal-grid{grid-auto-rows:var(--m-row-h,5rem)}
html body .enkidu-layout main.cal-full .cal-cell{scroll-snap-align:start;padding:.1rem .1rem .1rem;gap:0}
html body .enkidu-layout main.cal-full .cal-dow span{padding:.4rem .2rem;font-size:.66rem}
html body .enkidu-layout main.cal-full .cal-num{font-size:max(10px,.7rem);min-width:1.3rem;height:1.3rem;padding:0 .2rem}
html body .enkidu-layout main.cal-full .cal-list{flex-direction:column;flex-wrap:nowrap;gap:1px;overflow:hidden}
html body .enkidu-layout main.cal-full .cal-chip{width:100%;height:auto;min-height:0;padding:0 .15rem;border-radius:.2rem;font-size:max(9px,.6rem);line-height:1.3;gap:.2rem;background:transparent;pointer-events:none}
html body .enkidu-layout main.cal-full .cal-chip .t{display:block}
html body .enkidu-layout main.cal-full .cal-chip .tm{display:none}
html body .enkidu-layout main.cal-full .cal-chip .d{display:block;width:.42rem;height:.42rem;border-width:1.5px}
html body .enkidu-layout main.cal-full .cal-chip.cal-ev{background:color-mix(in srgb,var(--c) 26%,transparent)}
html body .enkidu-layout main.cal-full .cal-chip.cal-ev .d{display:none}
html body .enkidu-layout main.cal-full .cal-more{display:block;font-size:max(9px,.58rem);padding-inline:.15rem;line-height:1.2}
}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
function setup(){
 const pane=document.querySelector('main.cal-full'),monthEl=pane?.querySelector('.cal-month'),gridEl=pane?.querySelector('.cal-grid'),dow=pane?.querySelector('.cal-dow');
 if(!(pane&&monthEl&&gridEl&&dow))return false;
 const size=()=>{
  if(!mq.matches||pane.hidden)return;
  const h=monthEl.clientHeight-dow.offsetHeight,w=getCalView().weeks||6;
  if(h<60)return;
  pane.style.setProperty('--m-row-h',Math.floor(h/w)+'px');
  pane.style.setProperty('--m-dow',dow.offsetHeight+'px');
 };
 const fit=()=>{
  if(!mq.matches||pane.hidden)return;
  for(const cell of gridEl.children){
   const list=cell.querySelector('.cal-list');if(!list)continue;
   list.querySelector('.cal-more')?.remove();
   const chips=[...list.querySelectorAll('.cal-chip')];chips.forEach(c=>{c.hidden=false;});
   if(chips.length<2)continue;
   const num=cell.querySelector('.cal-num'),avail=cell.clientHeight-(num?.offsetHeight||0)-3,row=(chips[0].offsetHeight||12)+1,cap=Math.max(1,Math.floor(avail/row));
   if(chips.length<=cap)continue;
   const shown=Math.max(1,cap-1);chips.slice(shown).forEach(c=>{c.hidden=true;});
   const more=document.createElement('div');more.className='cal-more';more.textContent='+'+(chips.length-shown);list.append(more);
  }
 };
 let t=0;
 const later=ms=>{clearTimeout(t);t=setTimeout(()=>{size();requestAnimationFrame(fit);},ms);};
 new MutationObserver(()=>later(90)).observe(gridEl,{childList:true});
 new ResizeObserver(()=>later(60)).observe(monthEl);
 new ResizeObserver(()=>later(120)).observe(gridEl);
 document.addEventListener('enkidu:calendars',()=>later(140));
 document.addEventListener('enkidu:calview',()=>later(60));
 new MutationObserver(()=>later(150)).observe(document.body,{attributes:true,attributeFilter:['data-calendar']});
 mq.addEventListener('change',()=>{if(!mq.matches){pane.style.removeProperty('--m-row-h');}later(60);});
 later(200);
 return true;
}
let tries=0;
const iv=setInterval(()=>{if(setup()||++tries>60)clearInterval(iv);},400);
