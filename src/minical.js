import {iconNode} from './icons.js';
import {getColor} from './prefs.js';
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
.enkidu-layout nav .mc button.mc-d{height:2.1rem;font-size:.82rem;position:relative;border-radius:99px;font-variant-numeric:tabular-nums;padding-bottom:.25rem}
.enkidu-layout nav .mc button.mc-d[data-out]{opacity:.38}
.enkidu-layout nav .mc button.mc-d[data-today]{background:var(--accent);color:var(--bg);font-weight:700}
.enkidu-layout nav .mc button.mc-d[data-sel]:not([data-today]){box-shadow:inset 0 0 0 1.5px var(--accent);color:var(--accent);font-weight:650}
.enkidu-layout nav .mc button.mc-d[data-sel][data-today]{box-shadow:0 0 0 2px var(--side),0 0 0 3.5px var(--accent)}
.mc-dots{position:absolute;bottom:.16rem;left:0;right:0;display:flex;justify-content:center;gap:.14rem;pointer-events:none}
.mc-dots i{width:.26rem;height:.26rem;border-radius:50%;background:var(--c,var(--accent));flex:none}
.mc-d[data-today] .mc-dots i{box-shadow:0 0 0 1px var(--accent)}`;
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
const PRIO=['#d1453b','#eb8909','#246fe0'];
const taskColor=t=>{for(const x of t.tags||[]){const c=getColor('t',String(x).replace(/^@/,'').trim());if(c)return c;}return (t.tags||[]).length?'var(--tagc)':(PRIO[(t.priority??4)-1]||'var(--muted)');};
function range(){
 if(open){const f=new Date(view.getFullYear(),view.getMonth(),1),s=monday(f),l=new Date(view.getFullYear(),view.getMonth()+1,0),e=addD(l,6-((l.getDay()+6)%7));return [s,e];}
 const s=monday(view);return [s,addD(s,6)];
}
function dotMap(s,e){
 const out=new Map(),push=(k,c)=>{if(!out.has(k))out.set(k,[]);const a=out.get(k);if(a.length<3)a.push(c);};
 try{const by=window.enkiduCalendars?.byDay?.(s,addD(e,1));if(by)for(const [k,l] of by)for(const o of (l||[]).slice().sort((a,b)=>a.start-b.start))push(k,o.color||'var(--accent)');}catch{}
 try{const a=K(s),b=K(e);for(const t of window.enkidu?.tasks?.()||[])if(t.day&&!t.done&&t.day>=a&&t.day<=b)push(t.day,taskColor(t));}catch{}
 return out;
}
const sigOf=dots=>[...dots].map(([k,v])=>k+':'+v.join('')).sort().join(',');
function render(){
 cancelAnimationFrame(raf);
 const [s,e]=range(),dots=dotMap(s,e),today=K(new Date());
 lastSig=today+'|'+K(s)+'|'+open+'|'+sigOf(dots)+'|'+sel;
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
  if(k===today)b.dataset.today='';if(k===sel)b.dataset.sel='';
  const cl=dots.get(k);
  if(cl&&cl.length){b.dataset.dot='';const wrap=el('span','mc-dots');for(const c of cl){const i2=el('i');i2.style.setProperty('--c',c);wrap.append(i2);}b.append(wrap);}
  if(open&&d.getMonth()!==view.getMonth())b.dataset.out='';
  b.setAttribute('aria-label',new Intl.DateTimeFormat('cs-CZ',{weekday:'long',day:'numeric',month:'long'}).format(d)+(cl&&cl.length?', m\u00e1 polo\u017eky':''));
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
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function openTab(n){const b=[...nav.children].find(c=>c.matches?.('button')&&c.querySelector('.name')?.textContent===n);b?.click();await wait(160);}
const closeDrawer=()=>{if(matchMedia('(max-width:700px)').matches)document.querySelector('.drawer-backdrop')?.click();};
async function pick(key){
 sel=key;const d=P(key);
 if(open&&(d.getMonth()!==view.getMonth()||d.getFullYear()!==view.getFullYear()))view=d;else if(!open)view=d;
 render();
 const mk=()=>new CustomEvent('enkidu:minical-pick',{detail:{key},cancelable:true});
 if(!document.dispatchEvent(mk())){closeDrawer();return;}
 await openTab('Dashboard');
 document.dispatchEvent(mk());closeDrawer();
}
async function goToday(){
 sel=K(new Date());view=new Date();render();
 if(document.body.dataset.calendar!=='open')await openTab('Kalend\u00e1\u0159');
 document.dispatchEvent(new CustomEvent('enkidu:cal-goto',{detail:{key:sel}}));closeDrawer();
}
window.addEventListener('click',e=>{
 const b=e.target.closest?.('.mc button');if(!b||!mc.contains(b))return;
 e.stopPropagation();
 const act=b.dataset.act;
 if(act==='toggle'){
  open=!open;persist();view=P(sel);
  render();announce();
 }else if(act==='today')goToday();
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
 const [s,e]=range(),sig=K(new Date())+'|'+K(s)+'|'+open+'|'+sigOf(dotMap(s,e))+'|'+sel;
 if(sig!==lastSig)render();
},3000);
}
