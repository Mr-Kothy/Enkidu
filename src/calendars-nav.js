const api=()=>window.enkiduCalendars;
const CSS=`.cal-toggle-pop{position:fixed;z-index:80;width:min(20rem,calc(100vw - 1rem));max-height:min(26rem,70vh);overflow:auto;padding:.7rem .8rem;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:var(--r-lg);box-shadow:0 12px 32px rgb(0 0 0/.4)}
.cal-toggle-pop h3{margin:0 0 .4rem;font-size:1rem}.cal-toggle-pop h4{margin:.7rem 0 .2rem;font-size:.78rem;color:var(--muted);font-weight:600}
.cal-toggle-pop label{display:flex;align-items:center;gap:.55rem;padding:.3rem .1rem;cursor:pointer}.cal-toggle-pop input{width:auto}
.cal-toggle-pop .dot{width:.7rem;height:.7rem;border-radius:2px;background:var(--c,var(--accent));flex:none}
.cal-toggle-pop .hint{margin:.6rem 0 0;font-size:.78rem;color:var(--muted)}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
let pop=null,anchor=null;
const close=()=>{pop?.remove();pop=null;anchor=null;};
function build(){
 const p=document.createElement('div');p.className='cal-toggle-pop';p.setAttribute('role','dialog');p.setAttribute('aria-label','Zobrazené kalendáře');
 const h=document.createElement('h3');h.textContent='Kalendáře';p.append(h);
 const list=api()?.list()||[];
 if(!list.length){const m=document.createElement('p');m.className='hint';m.textContent='Zatím žádný kalendář. Přidáš ho v nastavení projektu (⋯ u projektu → Kalendáře projektu…).';p.append(m);return p;}
 const groups=new Map();
 for(const c of list){const g=c.project||'Inbox';if(!groups.has(g))groups.set(g,[]);groups.get(g).push(c);}
 for(const [g,items] of [...groups].sort((a,b)=>a[0].localeCompare(b[0],'cs'))){
  const t=document.createElement('h4');t.textContent=g;p.append(t);
  for(const c of items){
   const l=document.createElement('label'),box=document.createElement('input'),dot=document.createElement('span'),nm=document.createElement('span');
   box.type='checkbox';box.checked=c.enabled!==false;box.onchange=()=>api().updateCalendar(c.id,{enabled:box.checked});
   dot.className='dot';if(c.color)dot.style.setProperty('--c',c.color);nm.textContent=c.name||'Kalendář';
   const s=api().status(c.id);if(s.error){nm.title=s.error;nm.style.color='var(--danger)';}
   l.append(box,dot,nm);p.append(l);
  }
 }
 return p;
}
function open(tab){
 close();const p=build();document.body.append(p);pop=p;anchor=tab;
 const r=tab.getBoundingClientRect(),w=p.offsetWidth,h=p.offsetHeight;
 p.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';p.style.top=Math.max(8,Math.min(r.bottom+6,innerHeight-h-8))+'px';
 p.querySelector('input')?.focus({preventScroll:true});
}
document.addEventListener('click',e=>{
 const tab=e.target.closest?.('.enkidu-layout nav button.cal-tab');
 if(!tab||document.body.dataset.calendar!=='open')return;
 e.stopImmediatePropagation();e.preventDefault();
 if(pop&&anchor===tab)close();else open(tab);
},true);
document.addEventListener('pointerdown',e=>{if(pop&&!pop.contains(e.target)&&!e.target.closest?.('button.cal-tab'))close();},true);
document.addEventListener('keydown',e=>{if(pop&&e.key==='Escape')close();});
document.addEventListener('enkidu:calendars',()=>{if(pop&&anchor?.isConnected){const x=pop.style.left,y=pop.style.top;const p=build();pop.replaceWith(p);pop=p;p.style.left=x;p.style.top=y;}});
new MutationObserver(()=>{if(pop&&document.body.dataset.calendar!=='open')close();}).observe(document.body,{attributes:true,attributeFilter:['data-calendar']});
const sweep=()=>document.querySelectorAll('.enkidu-layout nav .cal-sub').forEach(x=>x.remove());
sweep();setTimeout(sweep,2000);
