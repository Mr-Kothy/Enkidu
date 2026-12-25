import {getColor} from './prefs.js';
const pad=n=>String(n).padStart(2,'0');
const K=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const P=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d);};
const MON=['Leden','Únor','Březen','Duben','Květen','Červen','Červenec','Srpen','Září','Říjen','Listopad','Prosinec'];
const DOW=['P','Ú','S','Č','P','S','N'];
const PRIO=['#d1453b','#eb8909','#246fe0'];
const taskColor=t=>{for(const x of t.tags||[]){const c=getColor('t',String(x).replace(/^@/,'').trim());if(c)return c;}return (t.tags||[]).length?'var(--tagc)':(PRIO[(t.priority??4)-1]||'var(--muted)');};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
const CSS=`.cal-qy{display:none;grid-column:1;grid-row:1;min-width:0;min-height:0;overflow:auto;padding:.7rem 1.1rem 3rem}
main.cal-full[data-qy] .cal-qy{display:block}
main.cal-full[data-qy] .cal-month,main.cal-full[data-qy] .cal-week,main.cal-full[data-qy] .cal-tl{display:none!important}
.qy-head{display:flex;align-items:center;gap:.3rem;margin-bottom:.9rem}
.qy-head h2{flex:1;margin:0;font-size:1.35rem;font-weight:700;letter-spacing:-.02em}
.qy-head button{border:0;background:transparent;color:var(--muted);border-radius:var(--r);padding:.3rem .7rem;font-size:1.1rem;line-height:1}
.qy-head button:hover{background:var(--side);color:var(--ink)}
.qy-head .qy-today{font-size:.85rem}
.qy-grid{display:grid;gap:1.4rem}
.qy-grid[data-m=quarter]{grid-template-columns:repeat(3,minmax(0,1fr))}
.qy-grid[data-m=year]{grid-template-columns:repeat(4,minmax(0,1fr));gap:1.1rem}
@media(max-width:1100px){.qy-grid[data-m=year]{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:900px){.qy-grid[data-m=quarter]{grid-template-columns:minmax(0,1fr)}.qy-grid[data-m=year]{grid-template-columns:repeat(2,minmax(0,1fr))}}
.qy-mon h3{margin:0 0 .35rem;font-size:1rem;font-weight:650;cursor:pointer;display:inline-block}
.qy-mon h3:hover{color:var(--accent)}
.qy-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:.1rem}
.qy-w{font-size:.62rem;color:var(--muted);text-align:center;padding:.15rem 0;text-transform:uppercase}
.qy-d{position:relative;border:0;background:transparent;color:var(--ink);border-radius:99px;padding:0 0 .2rem;font-variant-numeric:tabular-nums;font-size:.85rem;height:2.4rem}
.qy-grid[data-m=year] .qy-d{height:1.8rem;font-size:.74rem}
.qy-d:hover{background:var(--side)}
.qy-d[data-today]{background:var(--accent);color:var(--bg);font-weight:700}
.qy-d[data-sel]:not([data-today]){box-shadow:inset 0 0 0 1.5px var(--accent);color:var(--accent)}
.qy-dots{position:absolute;left:0;right:0;bottom:.12rem;display:flex;justify-content:center;gap:.12rem;pointer-events:none}
.qy-dots i{width:.24rem;height:.24rem;border-radius:50%;background:var(--c,var(--accent))}
.qy-d[data-today] .qy-dots i{box-shadow:0 0 0 1px var(--accent)}`;
function boot(){
 const pane=document.querySelector('main.cal-full'),body=pane?.querySelector('.cal-body'),wk=pane?.querySelector('.cal-week'),seg=pane?.querySelector('.cal-seg');
 if(!(pane&&body&&wk&&seg))return false;
 if(window.__calQy)return true;window.__calQy=1;
 pane.querySelectorAll('.cal-qy').forEach(x=>x.remove());{const seen=new Set();for(const b of [...seg.querySelectorAll('button')]){const k=b.textContent.trim();if(seen.has(k))b.remove();else seen.add(k);}}
 const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
 const root=el('div','cal-qy');wk.after(root);
 let mode=null,anchor=new Date(),goKey='';
 const proto=seg.querySelector('button');
 const mk=(label,m)=>{const b=[...seg.querySelectorAll('button')].find(x=>x.textContent.trim()===label)||proto.cloneNode(false);b.textContent=label;b.removeAttribute('title');b.disabled=false;b.setAttribute('aria-pressed','false');b.dataset.qy=m;b.onclick=e=>{e.stopPropagation();e.preventDefault();enter(m);};if(!b.isConnected)seg.append(b);return b;};
 const bq=mk('Čtvrtletí','quarter'),by=mk('Rok','year');
 const segBy=re=>[...seg.querySelectorAll('button')].find(b=>re.test(b.textContent));
 const selKey=()=>pane.querySelector('.cal-cell[data-selected]')?.dataset.day||K(new Date());
 function enter(m){
  if(!mode)anchor=P(selKey());
  mode=m;pane.dataset.qy=m;
  for(const b of seg.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.qy===m));
  render();
 }
 function dotMap(from,to){
  const out=new Map(),push=(k,c)=>{if(!out.has(k))out.set(k,[]);const a=out.get(k);if(a.length<3)a.push(c);};
  try{const by=window.enkiduCalendars?.byDay?.(from,to);if(by)for(const [k,l] of by)for(const o of (l||[]).slice().sort((a,b)=>a.start-b.start))push(k,o.color||'var(--accent)');}catch{}
  try{const a=K(from),b=K(to);for(const t of window.enkidu?.tasks?.()||[])if(t.day&&!t.done&&t.day>=a&&t.day<b)push(t.day,taskColor(t));}catch{}
  return out;
 }
 function shift(n){const y=anchor.getFullYear(),m=anchor.getMonth();anchor=mode==='quarter'?new Date(y,m+3*n,1):new Date(y+n,m,1);render();document.dispatchEvent(new CustomEvent('enkidu:cal-view',{detail:{key:K(anchor)}}));}
 function setGo(key){goKey=key;}
 function goDay(key){setGo(key);segBy(/Týden/i)?.click();}
 function goMonth(key){setGo(key);segBy(/Měsíc/i)?.click();}
 function render(){
  if(!mode||pane.hidden)return;
  const y=anchor.getFullYear(),q=Math.floor(anchor.getMonth()/3);
  const months=mode==='quarter'?[0,1,2].map(i=>new Date(y,q*3+i,1)):[...Array(12)].map((_,i)=>new Date(y,i,1));
  const last=months[months.length-1],dots=dotMap(months[0],new Date(last.getFullYear(),last.getMonth()+1,1)),today=K(new Date()),sel=selKey();
  root.replaceChildren();
  const head=el('div','qy-head'),h=el('h2',null,mode==='quarter'?(q+1)+'. čtvrtletí '+y:String(y));
  const prev=el('button',null,'‹'),next=el('button',null,'›'),td=el('button','qy-today','Dnes');
  prev.type=next.type=td.type='button';prev.setAttribute('aria-label','Předchozí');next.setAttribute('aria-label','Další');
  prev.onclick=()=>shift(-1);next.onclick=()=>shift(1);td.onclick=()=>{anchor=new Date();render();document.dispatchEvent(new CustomEvent('enkidu:cal-view',{detail:{key:K(anchor)}}));};
  head.append(h,td,prev,next);
  const grid=el('div','qy-grid');grid.dataset.m=mode;
  for(const m of months){
   const box=el('section','qy-mon'),t=el('h3',null,MON[m.getMonth()]+(mode==='quarter'?' '+m.getFullYear():''));
   t.onclick=()=>goMonth(K(m));
   const days=el('div','qy-days');
   for(const d of DOW)days.append(el('span','qy-w',d));
   const off=(m.getDay()+6)%7,n=new Date(m.getFullYear(),m.getMonth()+1,0).getDate();
   for(let i=0;i<off;i++)days.append(el('span'));
   for(let d=1;d<=n;d++){
    const dt=new Date(m.getFullYear(),m.getMonth(),d),k=K(dt),b=el('button','qy-d',String(d));b.type='button';b.dataset.day=k;
    if(k===today)b.dataset.today='';if(k===sel)b.dataset.sel='';
    const cl=dots.get(k);
    if(cl?.length){const w=el('span','qy-dots');for(const c of cl){const i=el('i');i.style.setProperty('--c',c);w.append(i);}b.append(w);}
    b.onclick=()=>goDay(k);days.append(b);
   }
   box.append(t,days);grid.append(box);
  }
  root.append(head,grid);
 }
 function leave(){
  if(!mode)return;
  mode=null;delete pane.dataset.qy;
  for(const b of [bq,by])b.setAttribute('aria-pressed','false');
  const now=new Date(),key=goKey||K(anchor.getFullYear()===now.getFullYear()&&Math.floor(anchor.getMonth()/3)===Math.floor(now.getMonth()/3)?now:anchor);goKey='';
  setTimeout(()=>document.dispatchEvent(new CustomEvent('enkidu:cal-goto',{detail:{key}})),250);
 }
 seg.addEventListener('click',e=>{const b=e.target.closest?.('button');if(b&&!b.dataset.qy)leave();},true);
 window.addEventListener('click',e=>{
  if(!mode)return;
  const b=e.target.closest?.('.cal-nav button');if(!b||!pane.contains(b))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(b.hasAttribute('data-today')){anchor=new Date();render();}else shift(Number(b.dataset.shift)||0);
 },true);
 document.addEventListener('enkidu:minical-view',e=>{if(!mode)return;const k=e.detail?.key;if(k){anchor=P(k);render();}});
 document.addEventListener('enkidu:cal-goto',e=>{if(!mode)return;const k=e.detail?.key;if(k){anchor=P(k);render();}});
 document.addEventListener('enkidu:calendars',()=>{if(mode)render();});
 setInterval(()=>{if(mode&&!pane.hidden)render();},30000);
 return true;
}
let tries=0;
const iv=setInterval(()=>{if(boot()||++tries>80)clearInterval(iv);},400);
