const api=()=>window.enkiduCalendars;
const CSS=`.cal-chip.cal-ev .d{border:0;border-radius:2px;background:var(--c)}
.cal-chip.cal-ev[data-allday]{background:color-mix(in srgb,var(--c) 24%,transparent)}
.cal-chip.cal-ev[data-cont] .tm{display:none}
.cal-events{margin:.2rem 0 .8rem}.cal-events h4{margin:.2rem 0 .3rem;font-size:.8rem;color:var(--muted);font-weight:600}
.ev-list{list-style:none;margin:0;padding:0}
.ev-item{display:grid;grid-template-columns:.25rem 4.2rem minmax(0,1fr);gap:.1rem .6rem;align-items:baseline;width:100%;text-align:start;border:0;background:transparent;padding:.4rem .2rem;border-radius:var(--r);color:var(--ink)}
.ev-item:hover{background:var(--side)}
.ev-item .bar{align-self:stretch;border-radius:2px;background:var(--c,var(--accent))}
.ev-item .tm{color:var(--muted);font-size:.82rem;font-variant-numeric:tabular-nums}
.ev-item .t{overflow-wrap:anywhere}
.ev-item .sub{grid-column:3;color:var(--muted);font-size:.78rem}
#ev-block{margin:0 0 .6rem}#ev-block[hidden]{display:none}
#ev-block h2{margin:1.2rem 0 .3rem;font-size:1rem;padding-bottom:.35rem;border-bottom:1px solid var(--line)}
#ev-block h3{margin:.9rem 0 .2rem;font-size:.9rem;color:var(--muted);font-weight:600}#ev-block h3::first-letter{text-transform:uppercase}
.ev-pop{position:fixed;z-index:90;width:min(22rem,calc(100vw - 1rem));padding:.9rem;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:var(--r-lg);box-shadow:0 12px 32px rgb(0 0 0/.4);display:grid;gap:.3rem}
.ev-pop h4{margin:0;font-size:1rem}.ev-pop p{margin:0;font-size:.85rem;color:var(--muted);overflow-wrap:anywhere}.ev-pop .desc{color:var(--ink);white-space:pre-wrap;max-height:9rem;overflow:auto}
.ev-pop a{color:var(--accent)}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
const pad=n=>String(n).padStart(2,'0');
const keyOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parseKey=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d);};
const hm=d=>new Intl.DateTimeFormat('cs-CZ',{hour:'2-digit',minute:'2-digit'}).format(d);
const timeLabel=o=>o.allDay?'celý den':(o.first===false?'pokračuje':hm(o.start)+(o.end>o.start?'–'+hm(o.end):''));
const longDay=k=>new Intl.DateTimeFormat('cs-CZ',{weekday:'long',day:'numeric',month:'long'}).format(parseKey(k));
const color=o=>o.color||'var(--accent)';
let pop=null;
const closePop=()=>{pop?.remove();pop=null;};
function showPop(o,anchor){
 closePop();
 const p=document.createElement('div');p.className='ev-pop';p.setAttribute('role','dialog');
 const h=document.createElement('h4');h.textContent=o.title;p.append(h);
 const when=document.createElement('p');
 const dfull=new Intl.DateTimeFormat('cs-CZ',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
 when.textContent=o.allDay?dfull.format(o.start)+(keyOf(new Date(o.end-1))!==keyOf(o.start)?' – '+dfull.format(new Date(o.end-1)):'')+' · celý den':dfull.format(o.start)+' · '+hm(o.start)+(o.end>o.start?'–'+hm(o.end):'');
 p.append(when);
 const meta=document.createElement('p');meta.textContent=[o.calendar,o.project?'projekt '+o.project:''].filter(Boolean).join(' · ');p.append(meta);
 if(o.location){const l=document.createElement('p');l.textContent='📍 '+o.location;p.append(l);}
 if(o.description){const d=document.createElement('p');d.className='desc';d.textContent=o.description.slice(0,600);p.append(d);}
 if(/^https?:\/\//i.test(o.url||'')){const a=document.createElement('a');a.href=o.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Otevřít odkaz';p.append(a);}
 document.body.append(p);pop=p;
 const r=anchor.getBoundingClientRect(),w=p.offsetWidth,h2=p.offsetHeight;
 let left=r.right+8;if(left+w>innerWidth-8)left=r.left-w-8;
 p.style.left=Math.max(8,Math.min(left,innerWidth-w-8))+'px';p.style.top=Math.max(8,Math.min(r.top,innerHeight-h2-8))+'px';
}
document.addEventListener('pointerdown',e=>{if(pop&&!pop.contains(e.target)&&!e.target.closest?.('.cal-ev,.ev-item'))closePop();},true);
document.addEventListener('keydown',e=>{if(pop&&e.key==='Escape')closePop();});
addEventListener('resize',closePop);
function chip(o){
 const b=document.createElement('button');b.type='button';b.className='cal-chip cal-ev';b.style.setProperty('--c',color(o));
 if(o.allDay)b.dataset.allday='';if(o.first===false)b.dataset.cont='';
 const d=document.createElement('i');d.className='d';const t=document.createElement('span');t.className='t';t.textContent=o.title;b.append(d,t);
 if(!o.allDay){const tm=document.createElement('span');tm.className='tm';tm.textContent=hm(o.start);b.append(tm);}
 b.title=o.title+'  ·  '+timeLabel(o)+(o.calendar?'  ·  '+o.calendar:'');
 b.onclick=e=>{e.stopPropagation();showPop(o,b);};
 return b;
}
function item(o){
 const b=document.createElement('button');b.type='button';b.className='ev-item';b.style.setProperty('--c',color(o));
 const bar=document.createElement('span');bar.className='bar';const tm=document.createElement('span');tm.className='tm';tm.textContent=timeLabel(o);
 const t=document.createElement('span');t.className='t';t.textContent=o.title;
 b.append(bar,tm,t);
 const sub=[o.calendar,o.location].filter(Boolean).join(' · ');
 if(sub){const s=document.createElement('span');s.className='sub';s.textContent=sub;b.append(s);}
 b.onclick=()=>showPop(o,b);
 const li=document.createElement('li');li.append(b);return li;
}
const search=()=>(document.querySelector('.cal-search')?.value||'').trim().toLocaleLowerCase('cs');
function byDay(from,to){
 const map=api()?.byDay(from,to)||new Map();const q=search();
 if(!q)return map;
 const out=new Map();for(const [k,v] of map){const f=v.filter(o=>o.title.toLocaleLowerCase('cs').includes(q));if(f.length)out.set(k,f);}
 return out;
}
function fit(grid){
 if(matchMedia('(max-width:700px)').matches)return;
 for(const cell of grid.children){
  const list=cell.querySelector('.cal-list');if(!list)continue;
  const chips=[...list.querySelectorAll('.cal-chip')];list.querySelector('.cal-more')?.remove();
  chips.forEach(c=>{c.hidden=false;});if(!chips.length)continue;
  const avail=cell.clientHeight-cell.querySelector('.cal-num').offsetHeight-8,row=(chips[0].offsetHeight||22)+1,cap=Math.max(1,Math.floor(avail/row));
  if(chips.length<=cap)continue;
  const shown=Math.max(1,cap-1);chips.slice(shown).forEach(c=>{c.hidden=true;});
  const more=document.createElement('div');more.className='cal-more';more.textContent=(chips.length-shown)+' dalších…';list.append(more);
 }
}
function injectGrid(){
 const grid=document.querySelector('.cal-grid');if(!grid||!api())return;
 const cells=[...grid.children].filter(c=>c.dataset.day);if(!cells.length)return;
 const from=parseKey(cells[0].dataset.day),to=parseKey(cells[cells.length-1].dataset.day);to.setDate(to.getDate()+1);
 const by=byDay(from,to);
 for(const cell of cells){
  const list=cell.querySelector('.cal-list');if(!list)continue;
  list.querySelectorAll('.cal-ev').forEach(n=>n.remove());
  const ref=list.firstChild;
  for(const o of by.get(cell.dataset.day)||[])list.insertBefore(chip(o),ref);
 }
 if(!document.querySelector('main.cal-full')?.hidden)fit(grid);
}
function injectSide(){
 const side=document.querySelector('.cal-side');if(!side||!api())return;
 const old=side.querySelector('.cal-events');
 const day=document.querySelector('.cal-cell[data-selected]')?.dataset.day;
 if(!day){old?.remove();return;}
 const from=parseKey(day),to=parseKey(day);to.setDate(to.getDate()+1);
 const evs=byDay(from,to).get(day)||[];
 const sig=day+'|'+evs.map(o=>o.calId+o.title+o.start.getTime()).join(';');
 if(old&&old.dataset.sig===sig)return;
 old?.remove();
 if(!evs.length)return;
 const box=document.createElement('div');box.className='cal-events';box.dataset.sig=sig;
 const h=document.createElement('h4');h.textContent='Události';const ul=document.createElement('ul');ul.className='ev-list';
 for(const o of evs)ul.append(item(o));
 box.append(h,ul);
 const anchor=side.querySelector('.sub');if(anchor)anchor.after(box);else side.append(box);
}
function injectList(){
 const list=document.getElementById('tasks');if(!list)return;
 let block=document.getElementById('ev-block');
 if(!block){block=document.createElement('section');block.id='ev-block';list.before(block);}
 const view=list.dataset.view;block.replaceChildren();
 if(!api()||!['today','nextweek'].includes(view)){block.hidden=true;return;}
 const now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
 let from=today,to=new Date(today.getFullYear(),today.getMonth(),today.getDate()+1);
 if(view==='nextweek'){const dow=(today.getDay()+6)%7;from=new Date(today.getFullYear(),today.getMonth(),today.getDate()+7-dow);to=new Date(from.getFullYear(),from.getMonth(),from.getDate()+7);}
 const by=byDay(from,to);const days=[...by.keys()].filter(k=>by.get(k).length).sort();
 if(!days.length){block.hidden=true;return;}
 const h=document.createElement('h2');h.textContent='Události';block.append(h);
 for(const k of days){
  if(view==='nextweek'){const s=document.createElement('h3');s.textContent=longDay(k);block.append(s);}
  const ul=document.createElement('ul');ul.className='ev-list';for(const o of by.get(k))ul.append(item(o));block.append(ul);
 }
 block.hidden=false;
}
function all(){injectGrid();injectSide();injectList();}
const watched=new Set();
function watch(sel,fn){
 if(watched.has(sel))return true;
 const el=document.querySelector(sel);
 if(el){new MutationObserver(fn).observe(el,{childList:true});watched.add(sel);return true;}
 return false;
}
let tries=0;
const wait=setInterval(()=>{
 const a=watch('.cal-grid',injectGrid),b=watch('.cal-side',injectSide),c=watch('#tasks',injectList);
 if((a&&b&&c)||++tries>40){clearInterval(wait);all();}
},250);
document.addEventListener('enkidu:calendars',all);
setInterval(()=>{if(api()?.list().length)injectList();},60000);
