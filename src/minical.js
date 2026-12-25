import {iconNode} from './icons.js';
const nav=document.querySelector('.enkidu-layout nav');
if(nav){
const CSS=`.enkidu-layout nav .mc{order:-10;padding:.1rem .1rem .55rem;margin:0 0 .5rem;border-bottom:1px solid var(--line);user-select:none;-webkit-user-select:none}
.enkidu-layout[data-collapsed] nav .mc{display:none}
.mc-head{display:flex;align-items:center;gap:.1rem;padding:0 .1rem}
.enkidu-layout nav .mc button{display:grid;place-items:center;gap:0;padding:0;border:0;background:transparent;color:inherit;border-radius:var(--r);min-height:0;font-size:inherit}
.enkidu-layout nav .mc button.mc-title{flex:1;justify-items:start;padding:.2rem .35rem;font-weight:700;font-size:1rem;text-transform:capitalize}
.mc-title span{font-weight:400;color:var(--muted);margin-inline-start:.3rem}
.enkidu-layout nav .mc button.mc-ic{width:1.7rem;height:1.7rem;color:var(--muted);font-size:1.15rem;line-height:1}
.mc-ic .ic{width:1rem;height:1rem;transition:transform .18s}.mc-ic[aria-expanded=true] .ic{transform:rotate(180deg)}
.mc-g{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:.1rem;margin-top:.15rem}
.mc-w{font-size:.62rem;color:var(--muted);text-align:center;text-transform:uppercase;padding:.2rem 0}
.enkidu-layout nav .mc button.mc-d{height:1.95rem;font-size:.82rem;position:relative;border-radius:99px;font-variant-numeric:tabular-nums}
.enkidu-layout nav .mc button.mc-d[data-out]{opacity:.38}
.enkidu-layout nav .mc button.mc-d[data-today]{background:var(--accent);color:var(--bg);font-weight:700}
.enkidu-layout nav .mc button.mc-d[data-sel]:not([data-today]){box-shadow:inset 0 0 0 1.5px var(--accent);color:var(--accent);font-weight:650}
.enkidu-layout nav .mc button.mc-d[data-sel][data-today]{box-shadow:0 0 0 2px var(--side),0 0 0 3.5px var(--accent)}
.mc-d[data-dot]::after{content:'';position:absolute;bottom:.14rem;left:50%;width:.22rem;height:.22rem;margin-left:-.11rem;border-radius:50%;background:var(--accent)}
.mc-d[data-today]::after{background:var(--bg)}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
const pad=n=>String(n).padStart(2,'0');
const K=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const P=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d);};
const addD=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const monday=d=>addD(d,-((d.getDay()+6)%7));
const MON=['leden','\u00fanor','b\u0159ezen','duben','kv\u011bten','\u010derven','\u010dervenec','srpen','z\u00e1\u0159\u00ed','\u0159\u00edjen','listopad','prosinec'];
const DOW=['P','\u00da','S','\u010c','P','S','N'];
const KEY='enkidu-minical';
let open=false;try{open=JSON.parse(localStorage.getItem(KEY)||'{}').open===true;}catch{}
let sel=K(new Date()),view=new Date(),lastSig='',raf=0;
const mc=document.createElement('div');mc.className='mc';mc.setAttribute('role','group');mc.setAttribute('aria-label','Minikalend\u00e1\u0159');
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
function range(){
 if(open){const f=new Date(view.getFullYear(),view.getMonth(),1),s=monday(f),l=new Date(view.getFullYear(),view.getMonth()+1,0),e=addD(l,6-((l.getDay()+6)%7));return [s,e];}
 const s=monday(view);return [s,addD(s,6)];
}
function dotSet(s,e){
 const out=new Set();
 try{for(const t of window.enkidu?.tasks?.()||[])if(t.day&&!t.done&&t.day>=K(s)&&t.day<=K(e))out.add(t.day);}catch{}
 try{const by=window.enkiduCalendars?.byDay?.(s,addD(e,1));if(by)for(const [k,l] of by)if(l&&l.length)out.add(k);}catch{}
 return out;
}
function render(){
 cancelAnimationFrame(raf);
 const [s,e]=range(),dots=dotSet(s,e),today=K(new Date());
 lastSig=today+'|'+K(s)+'|'+open+'|'+[...dots].sort().join(',')+'|'+sel;
 mc.replaceChildren();
 const head=el('div','mc-head'),title=el('button','mc-title');title.type='button';title.dataset.act='today';title.title='P\u0159ej\u00edt na dne\u0161ek';
 const ref=open?view:addD(s,3);title.append(MON[ref.getMonth()]);title.append(el('span','',String(ref.getFullYear())));
 const prev=el('button','mc-ic','\u2039'),next=el('button','mc-ic','\u203a'),tg=el('button','mc-ic');
 prev.type=next.type=tg.type='button';prev.dataset.act='prev';next.dataset.act='next';tg.dataset.act='toggle';
 prev.setAttribute('aria-label',open?'P\u0159edchoz\u00ed m\u011bs\u00edc':'P\u0159edchoz\u00ed t\u00fdden');next.setAttribute('aria-label',open?'Dal\u0161\u00ed m\u011bs\u00edc':'Dal\u0161\u00ed t\u00fdden');
 tg.append(iconNode('chevron'));tg.setAttribute('aria-expanded',String(open));tg.setAttribute('aria-label',open?'Zobrazit jen t\u00fdden':'Zobrazit cel\u00fd m\u011bs\u00edc');
 head.append(title,prev,next,tg);
 const g=el('div','mc-g');
 for(const d of DOW)g.append(el('span','mc-w',d));
 const n=Math.round((e-s)/86400000)+1;
 for(let i=0;i<n;i++){
  const d=addD(s,i),k=K(d),b=el('button','mc-d',String(d.getDate()));b.type='button';b.dataset.day=k;
  if(k===today)b.dataset.today='';if(k===sel)b.dataset.sel='';if(dots.has(k))b.dataset.dot='';
  if(open&&d.getMonth()!==view.getMonth())b.dataset.out='';
  b.setAttribute('aria-label',new Intl.DateTimeFormat('cs-CZ',{weekday:'long',day:'numeric',month:'long'}).format(d)+(dots.has(k)?', m\u00e1 polo\u017eky':''));
  g.append(b);
 }
 mc.append(head,g);
}
const renderSoon=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(render);};
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify({open}));}catch{}};
const announce=()=>{
 const key=open?K(new Date(view.getFullYear(),view.getMonth(),1)):K(monday(view));
 document.dispatchEvent(new CustomEvent('enkidu:minical-view',{detail:{key,open}}));
};
async function gotoCalendar(key){
 const calTab=[...nav.children].find(c=>c.matches?.('button')&&c.querySelector('.name')?.textContent==='Kalend\u00e1\u0159');
 if(document.body.dataset.calendar!=='open')calTab?.click();
 await new Promise(r=>setTimeout(r,60));
 const pane=document.querySelector('main.cal-full');if(!pane||pane.hidden)return;
 const mode=pane.querySelector('.cal-body')?.dataset.mode||'month';
 if(mode==='month'){const c=pane.querySelector('.cal-cell[data-day="'+key+'"]');if(c){c.click();c.scrollIntoView({block:'center'});}return;}
 const days=()=>[...pane.querySelectorAll('.wk-dh')].map(b=>b.dataset.day);
 let ds=days();
 if(ds.length&&!ds.includes(key)){
  const step=mode==='day'?1:7,diff=Math.round((P(key)-P(ds[0]))/86400000),k=Math.floor(diff/step),btn=pane.querySelector('.cal-nav [data-shift="'+(k<0?-1:1)+'"]');
  for(let i=0;i<Math.min(Math.abs(k),400)&&btn;i++)btn.click();
  await new Promise(r=>setTimeout(r,30));
 }
 pane.querySelector('.wk-dh[data-day="'+key+'"]')?.click();
}
function pick(key){
 sel=key;const d=P(key);
 if(open&&(d.getMonth()!==view.getMonth()||d.getFullYear()!==view.getFullYear()))view=d;else if(!open)view=d;
 render();
 const ev=new CustomEvent('enkidu:minical-pick',{detail:{key},cancelable:true});
 const handled=!document.dispatchEvent(ev);
 const mobile=matchMedia('(max-width:700px)').matches;
 if(!handled)gotoCalendar(key);
 else if(mobile)document.querySelector('.drawer-backdrop')?.click();
}
window.addEventListener('click',e=>{
 const b=e.target.closest?.('.mc button');if(!b||!mc.contains(b))return;
 e.stopPropagation();
 const act=b.dataset.act;
 if(act==='toggle'){
  open=!open;persist();view=P(sel);
  render();announce();
 }else if(act==='today'){sel=K(new Date());view=new Date();pick(sel);}
 else if(act==='prev'||act==='next'){
  const s=act==='prev'?-1:1;
  view=open?new Date(view.getFullYear(),view.getMonth()+s,1):addD(view,7*s);render();announce();
 }else if(b.dataset.day)pick(b.dataset.day);
},true);
document.addEventListener('enkidu:cal-view',e=>{
 const key=e.detail?.key;if(!key)return;
 const d=P(key);
 if(open){if(d.getMonth()===view.getMonth()&&d.getFullYear()===view.getFullYear())return;view=new Date(d.getFullYear(),d.getMonth(),1);}
 else{if(K(monday(d))===K(monday(view)))return;view=d;}
 renderSoon();
});
document.addEventListener('click',e=>{
 const c=e.target.closest?.('.cal-cell[data-day],.wk-dh[data-day]');
 if(c&&c.dataset.day!==sel){sel=c.dataset.day;const d=P(sel);if(!open||d.getMonth()!==view.getMonth())view=d;renderSoon();}
},true);
function place(){if(mc.parentElement!==nav)nav.append(mc);}
new MutationObserver(()=>{place();renderSoon();}).observe(nav,{childList:true});
place();render();
setInterval(()=>{
 const [s,e]=range(),sig=K(new Date())+'|'+K(s)+'|'+open+'|'+[...dotSet(s,e)].sort().join(',')+'|'+sel;
 if(sig!==lastSig)render();
},3000);
}
