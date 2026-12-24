import {iconNode} from './icons.js';
const api=()=>window.enkiduCalendars;
const LANE=1.35,MAXL=3;
const CSS=`.cal-month{position:relative}
.ev-layer{position:absolute;left:0;right:0;pointer-events:none;z-index:2;overflow:hidden}
.ev-bar{position:absolute;pointer-events:auto;height:1.2rem;display:flex;align-items:center;gap:.4rem;padding:0 .45rem;border:0;border-radius:0;font-size:.76rem;line-height:1;color:var(--ink);text-align:start;white-space:nowrap;overflow:hidden;background:color-mix(in srgb,var(--c) 30%,transparent)}
.ev-bar:not([data-capl]){box-shadow:inset 3px 0 0 var(--c);border-start-start-radius:.5rem;border-end-start-radius:.5rem}
.ev-bar:not([data-capr]){border-start-end-radius:.5rem;border-end-end-radius:.5rem}
.ev-bar:hover{background:color-mix(in srgb,var(--c) 45%,transparent)}
.ev-bar .t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}
.ev-bar .tm{flex:none;color:var(--muted);font-size:.72rem;font-variant-numeric:tabular-nums}
.ev-sp{flex:none}
.cal-chip.cal-ev .d{border:0;border-radius:2px;background:var(--c)}
.cal-chip.cal-ev[data-allday]{background:color-mix(in srgb,var(--c) 24%,transparent)}
.cal-chip.cal-ev[data-cont] .tm{display:none}
.cal-events{margin:.2rem 0 .8rem}.cal-events h4{margin:.2rem 0 .3rem;font-size:.8rem;color:var(--muted);font-weight:600}
.ev-list{list-style:none;margin:0;padding:0}
.ev-item{display:grid;grid-template-columns:.25rem 4.6rem minmax(0,1fr);gap:.1rem .6rem;align-items:baseline;width:100%;text-align:start;border:0;background:transparent;padding:.4rem .2rem;border-radius:var(--r);color:var(--ink)}
.ev-item:hover{background:var(--side)}
.ev-item .bar{align-self:stretch;border-radius:2px;background:var(--c,var(--accent))}
.ev-item .tm{color:var(--muted);font-size:.82rem;font-variant-numeric:tabular-nums}
.ev-item .t{overflow-wrap:anywhere}
.ev-item.compact{grid-template-columns:.25rem minmax(0,1fr);padding:.3rem .2rem}
.ev-item .sub{grid-column:3;color:var(--muted);font-size:.78rem}
.ev-row{list-style:none;margin:0;padding:0 0 0 .3rem}
#ev-block{margin:0 0 .6rem}#ev-block[hidden]{display:none}
#ev-block h2{margin:1.2rem 0 .3rem;font-size:1rem;padding-bottom:.35rem;border-bottom:1px solid var(--line)}
.cal-ev[data-past],.ev-bar[data-past],.ev-item[data-past]{opacity:.5}
.ev-pop{position:fixed;z-index:90;width:min(23rem,calc(100vw - 1rem));background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:var(--r-lg);box-shadow:0 16px 40px rgb(0 0 0/.45);overflow:hidden;animation:pop-in .14s ease-out}
.ep-head{display:flex;gap:.75rem;padding:.9rem 1rem .75rem;background:color-mix(in srgb,var(--c) 14%,var(--card));border-bottom:1px solid var(--line)}
.ep-bar{width:.3rem;border-radius:99px;background:var(--c);flex:none}
.ep-title{margin:0;font-size:1.08rem;line-height:1.3;overflow-wrap:anywhere}
.ep-cal{margin:.3rem 0 0;font-size:.8rem;color:var(--muted);display:flex;align-items:center;gap:.4rem;flex-wrap:wrap}
.ep-dot{width:.6rem;height:.6rem;border-radius:2px;background:var(--c);flex:none}
.ep-chip{padding:.05rem .55rem;border-radius:99px;background:color-mix(in srgb,var(--ink) 8%,transparent)}
.ep-body{display:grid;gap:.7rem;padding:.85rem 1rem 1rem}
.ep-row{display:grid;grid-template-columns:1.1rem minmax(0,1fr);gap:.65rem;align-items:start}
.ep-row>.ic,.ep-row>.pin{color:var(--muted);margin-top:.15rem;font-size:.95rem;line-height:1}
.ep-main{font-weight:600;overflow-wrap:anywhere}.ep-sub{color:var(--muted);font-size:.85rem;margin-top:.1rem}
.ep-row a{color:var(--accent);overflow-wrap:anywhere}
.ep-desc{white-space:pre-wrap;max-height:9rem;overflow:auto;font-size:.9rem;padding:.55rem .7rem;border-radius:var(--r);background:var(--side);overflow-wrap:anywhere}
`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
const pad=n=>String(n).padStart(2,'0');
const keyOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parseKey=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d);};
const hm=d=>new Intl.DateTimeFormat('cs-CZ',{hour:'2-digit',minute:'2-digit'}).format(d);
const wdF=new Intl.DateTimeFormat('cs-CZ',{weekday:'short'});
const wd=d=>wdF.format(d);
const dm=d=>d.getDate()+'. '+(d.getMonth()+1)+'.';
const longF=new Intl.DateTimeFormat('cs-CZ',{weekday:'long',day:'numeric',month:'long'});
const labelOf=k=>longF.format(new Date(k+'T12:00:00'));
const lastDate=o=>new Date(Math.max(o.start.getTime(),o.end.getTime()-1));
const lastKey=o=>keyOf(lastDate(o));
const isMulti=o=>keyOf(o.start)!==lastKey(o);
const ident=o=>o.calId+'|'+o.uid+'|'+o.start.getTime()+'|'+o.title;
function rangeText(o){
 if(o.allDay){const l=lastDate(o);return wd(o.start)+' '+dm(o.start)+' – '+wd(l)+' '+dm(l);}
 return wd(o.start)+' '+dm(o.start)+' '+hm(o.start)+' – '+wd(o.end)+' '+dm(o.end)+' '+hm(o.end);
}
function dayLabel(o,whole){
 if(o.allDay)return 'celý den';
 if(isMulti(o)){
  if(whole)return 'více dní';
  if(o.first!==false)return hm(o.start);
  if(o.day===lastKey(o))return 'do '+hm(o.end);
  return 'celý den';
 }
 return hm(o.start)+(o.end>o.start?'–'+hm(o.end):'');
}
const color=o=>o.color||'var(--accent)';
let pop=null;
const closePop=()=>{pop?.remove();pop=null;};
function dur(o){
 if(o.allDay||isMulti(o)||!(o.end>o.start))return '';
 const m=Math.round((o.end-o.start)/60000),h=Math.floor(m/60),r=m%60;
 return (h?h+' h':'')+(h&&r?' ':'')+(r?r+' min':'');
}
function showPop(o,anchor){
 closePop();
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const p=el('div','ev-pop');p.setAttribute('role','dialog');p.style.setProperty('--c',color(o));
 const head=el('div','ep-head'),tw=el('div');head.append(el('span','ep-bar'),tw);
 tw.append(el('h4','ep-title',o.title));
 const cal=el('div','ep-cal');cal.append(el('i','ep-dot'));
 cal.append(el('span','',o.calendar||'Kalendář'));
 if(o.project)cal.append(el('span','ep-chip',o.project));
 tw.append(cal);p.append(head);
 const body=el('div','ep-body');
 const row=(icon,main,sub)=>{const r=el('div','ep-row');if(typeof icon==='string'){r.append(el('span','pin',icon));}else r.append(icon);const w=el('div');if(main instanceof Node)w.append(main);else w.append(el('div','ep-main',main));if(sub)w.append(el('div','ep-sub',sub));r.append(w);return r;};
 const dfull=new Intl.DateTimeFormat('cs-CZ',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
 if(isMulti(o))body.append(row(iconNode('calendar'),rangeText(o),o.allDay?'celý den':''));
 else{
  body.append(row(iconNode('calendar'),dfull.format(o.start),o.allDay?'celý den':hm(o.start)+(o.end>o.start?' – '+hm(o.end):'')+(dur(o)?' · '+dur(o):'')));
 }
 if(o.location){const a=el('a','',o.location);a.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(o.location);a.target='_blank';a.rel='noopener noreferrer';body.append(row('📍',a,'Otevřít v Mapách'));}
 if(o.description)body.append(el('div','ep-desc',o.description.slice(0,600)));
 if(/^https?:\/\//i.test(o.url||'')){const a=el('a','','Otevřít odkaz');a.href=o.url;a.target='_blank';a.rel='noopener noreferrer';body.append(row(iconNode('open'),a));}
 p.append(body);
 document.body.append(p);pop=p;
 const r=anchor.getBoundingClientRect(),w=p.offsetWidth,h2=p.offsetHeight;
 let left=r.right+8;if(left+w>innerWidth-8)left=r.left-w-8;
 p.style.left=Math.max(8,Math.min(left,innerWidth-w-8))+'px';p.style.top=Math.max(8,Math.min(r.top,innerHeight-h2-8))+'px';
}
document.addEventListener('keydown',e=>{if(pop&&e.key==='Escape')closePop();});
addEventListener('resize',closePop);
let ctx=null;
const closeCtx=()=>{ctx?.remove();ctx=null;};
function eventMenu(o,x,y){
 closeCtx();
 const m=document.createElement('div');m.className='ctx-menu';m.setAttribute('role','menu');ctx=m;
 const item=(label,icon,fn)=>{const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');b.append(iconNode(icon),document.createTextNode(label));b.onclick=()=>{closeCtx();fn();};m.append(b);};
 item('Zobrazit detail','open',()=>showPop(o,{getBoundingClientRect:()=>({left:x,right:x,top:y,bottom:y})}));
 if(o.location)item('Otevřít místo v Mapách','open',()=>window.open('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(o.location),'_blank','noopener'));
 item('Zkopírovat název','copy',()=>navigator.clipboard?.writeText(o.title));
 if(o.calId&&api())item('Skrýt kalendář'+(o.calendar?' „'+o.calendar+'“':''),'x',()=>api().updateCalendar(o.calId,{enabled:false}));
 m.style.left='0px';m.style.top='0px';document.body.append(m);
 const w=m.offsetWidth,h=m.offsetHeight;
 m.style.left=Math.max(8,Math.min(x,innerWidth-w-8))+'px';m.style.top=Math.max(8,Math.min(y,innerHeight-h-8))+'px';
 m.querySelector('button')?.focus({preventScroll:true});
}
const ctxOn=(b,o)=>{b.oncontextmenu=ev=>{ev.preventDefault();ev.stopPropagation();closePop();eventMenu(o,ev.clientX,ev.clientY);};};
function swallow(ev){
 window.enkiduClosedPtr=ev.timeStamp;
 const kill=x=>{x.stopImmediatePropagation();x.preventDefault();off();};
 const off=()=>{removeEventListener('click',kill,true);removeEventListener('contextmenu',kill,true);clearTimeout(tm);};
 addEventListener('click',kill,true);addEventListener('contextmenu',kill,true);
 const tm=setTimeout(off,700);
}
window.enkiduSwallow=swallow;
document.addEventListener('pointerdown',ev=>{
 const t=ev.target;
 if(pop&&!pop.contains(t)&&!t.closest?.('.cal-ev,.ev-item,.ev-bar,.wk-blk[data-ev],.wk-bar')){closePop();swallow(ev);}
 if(ctx&&!ctx.contains(t)){closeCtx();swallow(ev);}
},true);
document.addEventListener('keydown',ev=>{if(ctx&&ev.key==='Escape')closeCtx();});
addEventListener('resize',closeCtx);
window.enkiduEventMenu=eventMenu;
function chip(o){
 const b=document.createElement('button');b.type='button';b.className='cal-chip cal-ev';b.style.setProperty('--c',color(o));
 if(o.allDay)b.dataset.allday='';if(o.first===false)b.dataset.cont='';if(o.end<new Date())b.dataset.past='';
 const d=document.createElement('i');d.className='d';const t=document.createElement('span');t.className='t';t.textContent=o.title;b.append(d,t);
 if(!o.allDay){const tm=document.createElement('span');tm.className='tm';tm.textContent=hm(o.start);b.append(tm);}
 b.title=o.title+'  ·  '+(isMulti(o)?rangeText(o):dayLabel(o))+(o.calendar?'  ·  '+o.calendar:'');
 b.onclick=e=>{e.stopPropagation();showPop(o,b);};ctxOn(b,o);
 return b;
}
function item(o,whole,compact){
 const b=document.createElement('button');b.type='button';b.className='ev-item';b.style.setProperty('--c',color(o));
 if(o.end<new Date())b.dataset.past='';
 const bar=document.createElement('span');bar.className='bar';const tm=document.createElement('span');tm.className='tm';tm.textContent=dayLabel(o,whole);
 const t=document.createElement('span');t.className='t';t.textContent=o.title;
 if(compact){b.classList.add('compact');b.append(bar,t);b.onclick=()=>showPop(o,b);ctxOn(b,o);return b;}
 b.append(bar,tm,t);
 const sub=[isMulti(o)?rangeText(o):'',o.calendar,o.location].filter(Boolean).join(' · ');
 if(sub){const s=document.createElement('span');s.className='sub';s.textContent=sub;b.append(s);}
 b.onclick=()=>showPop(o,b);ctxOn(b,o);
 return b;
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
  const list=cell.querySelector?.('.cal-list');if(!list)continue;
  const chips=[...list.querySelectorAll('.cal-chip')];list.querySelector('.cal-more')?.remove();
  chips.forEach(c=>{c.hidden=false;});if(!chips.length)continue;
  const sp=list.querySelector('.ev-sp')?.offsetHeight||0;
  const avail=cell.clientHeight-cell.querySelector('.cal-num').offsetHeight-sp-8,row=(chips[0].offsetHeight||22)+1,cap=Math.max(1,Math.floor(avail/row));
  if(chips.length<=cap)continue;
  const shown=Math.max(1,cap-1);chips.slice(shown).forEach(c=>{c.hidden=true;});
  const more=document.createElement('div');more.className='cal-more';more.textContent=(chips.length-shown)+' dalších…';list.append(more);
 }
}
function makeBar(s,offPx){
 const o=s.o,b=document.createElement('button');b.type='button';b.className='ev-bar';b.style.setProperty('--c',color(o));
 if(s.capL)b.dataset.capl='';if(s.capR)b.dataset.capr='';if(o.end<new Date())b.dataset.past='';
 const m=.3,l=s.capL?0:m,r=s.capR?0:m;
 b.style.top='calc('+(s.row*100/s.weeks)+'% + '+offPx+'px + '+(s.lane*LANE)+'rem)';
 b.style.left='calc('+(s.col*100/7)+'% + '+l+'rem)';
 b.style.width='calc('+(s.span*100/7)+'% - '+(l+r)+'rem)';
 if(!o.allDay&&!s.capL){const a=document.createElement('span');a.className='tm';a.textContent=hm(o.start);b.append(a);}
 const t=document.createElement('span');t.className='t';t.textContent=o.title;b.append(t);
 if(!o.allDay&&!s.capR){const z=document.createElement('span');z.className='tm';z.textContent=hm(o.end);b.append(z);}
 b.title=o.title+'  ·  '+rangeText(o)+(o.calendar?'  ·  '+o.calendar:'');
 b.onclick=e=>{e.stopPropagation();showPop(o,b);};ctxOn(b,o);
 return b;
}
function injectGrid(){
 const grid=document.querySelector('.cal-grid');if(!grid||!api())return;
 const cells=[...grid.children].filter(c=>c.dataset?.day);if(!cells.length)return;
 const host=grid.parentElement;host.querySelector(':scope>.ev-layer')?.remove();
 for(const c of cells)c.querySelectorAll('.cal-ev,.ev-sp').forEach(n=>n.remove());
 const keys=cells.map(c=>c.dataset.day),idx=new Map(keys.map((k,i)=>[k,i]));
 const from=parseKey(keys[0]),to=parseKey(keys[keys.length-1]);to.setDate(to.getDate()+1);
 const by=byDay(from,to),useBars=!matchMedia('(max-width:700px)').matches,weeks=cells.length/7;
 const per=new Map(),multi=new Map();
 const addPer=(k,o)=>{if(!per.has(k))per.set(k,[]);per.get(k).push(o);};
 for(const [k,list] of by)for(const o of list){
  if(useBars&&isMulti(o)){if(!multi.has(ident(o)))multi.set(ident(o),o);}
  else addPer(k,o);
 }
 const segs=[],last=keys.length-1;
 for(const o of multi.values()){
  const sk=keyOf(o.start),ek=lastKey(o);
  if(ek<keys[0]||sk>keys[last])continue;
  const sIdx=sk<keys[0]?0:idx.get(sk),eIdx=ek>keys[last]?last:idx.get(ek);
  if(sIdx===undefined||eIdx===undefined)continue;
  for(let r=Math.floor(sIdx/7);r<=Math.floor(eIdx/7);r++){
   const a=Math.max(sIdx,r*7),b=Math.min(eIdx,r*7+6);
   segs.push({o,row:r,weeks,col:a-r*7,span:b-a+1,a,b,capL:!(a===sIdx&&sk>=keys[0]),capR:!(b===eIdx&&ek<=keys[last])});
  }
 }
 const use=new Array(cells.length).fill(0),shown=[];
 for(let r=0;r<weeks;r++){
  const row=segs.filter(s=>s.row===r).sort((x,y)=>x.col-y.col||y.span-x.span||x.o.start-y.o.start),ends=[];
  for(const s of row){
   let l=ends.findIndex(e=>e<s.col);if(l<0)l=ends.length;ends[l]=s.col+s.span-1;s.lane=l;
   if(l>=MAXL){
    for(let i=s.a;i<=s.b;i++){const e=(by.get(keys[i])||[]).find(x=>ident(x)===ident(s.o));if(e)addPer(keys[i],e);}
   }else{shown.push(s);for(let i=s.a;i<=s.b;i++)use[i]=Math.max(use[i],l+1);}
  }
 }
 cells.forEach((cell,i)=>{
  const list=cell.querySelector('.cal-list');if(!list)return;
  const ref=list.firstChild;
  for(const o of per.get(keys[i])||[])list.insertBefore(chip(o),ref);
  if(use[i]){const sp=document.createElement('div');sp.className='ev-sp';sp.style.height=(use[i]*LANE)+'rem';list.prepend(sp);}
 });
 if(shown.length){
  const first=cells[0].querySelector('.cal-list'),off=first?first.offsetTop-grid.offsetTop:32;
  const layer=document.createElement('div');layer.className='ev-layer';layer.style.top=grid.offsetTop+'px';layer.style.height=grid.offsetHeight+'px';
  for(const s of shown)layer.append(makeBar(s,off));
  host.append(layer);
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
 for(const o of evs){const li=document.createElement('li');li.append(item(o,false));ul.append(li);}
 box.append(h,ul);
 const anchor=side.querySelector('.sub');if(anchor)anchor.after(box);else side.append(box);
}
function injectList(){
 const list=document.getElementById('tasks');if(!list)return;
 let block=document.getElementById('ev-block');
 if(!block){block=document.createElement('section');block.id='ev-block';list.before(block);}
 const view=list.dataset.view;
 const clear=()=>{if(block.childNodes.length)block.replaceChildren();block.hidden=true;};
 const wipe=()=>list.querySelectorAll('.ev-row,.ev-head').forEach(n=>n.remove());
 if(!api()||!['today','nextweek'].includes(view)){clear();wipe();return;}
 const now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
 if(view==='today'){
  wipe();
  const k=keyOf(today),to=new Date(today.getFullYear(),today.getMonth(),today.getDate()+1);
  const evs=byDay(today,to).get(k)||[];
  block.replaceChildren();
  if(!evs.length){block.hidden=true;return;}
  const h=document.createElement('h2');h.textContent='Události';block.append(h);
  const ul=document.createElement('ul');ul.className='ev-list';
  for(const o of evs){const li=document.createElement('li');li.append(item(o,true,true));ul.append(li);}
  block.append(ul);block.hidden=false;return;
 }
 clear();
 const dow=(today.getDay()+6)%7;
 const from=new Date(today.getFullYear(),today.getMonth(),today.getDate()+7-dow),to=new Date(from.getFullYear(),from.getMonth(),from.getDate()+7);
 const by=byDay(from,to),days=[];
 for(let d=new Date(from);d<to;d.setDate(d.getDate()+1)){const k=keyOf(d);if(by.get(k)?.length)days.push(k);}
 const sig=days.map(k=>k+':'+by.get(k).map(o=>ident(o)).join(',')).join(';');
 const has=!!list.querySelector('.ev-row');
 if(!days.length){if(has)wipe();list.dataset.evsig='';return;}
 if(has&&list.dataset.evsig===sig)return;
 wipe();list.dataset.evsig=sig;
 const weekKeys=[];for(let d=new Date(from);d<to;d.setDate(d.getDate()+1))weekKeys.push(keyOf(d));
 const keyByLabel=new Map(weekKeys.map(k=>[labelOf(k),k]));
 const headOf=k=>[...list.querySelectorAll('li.section-head')].find(li=>li.querySelector('h2')?.textContent===labelOf(k));
 for(const k of days){
  let head=headOf(k);
  if(!head){
   head=document.createElement('li');head.className='section-head ev-head';
   const h=document.createElement('h2');h.textContent=labelOf(k);head.append(h);
   const after=[...list.querySelectorAll('li.section-head')].find(li=>{const kk=keyByLabel.get(li.querySelector('h2')?.textContent);return kk&&kk>k;});
   if(after)after.before(head);else list.append(head);
  }
  let ref=head;
  for(const o of by.get(k)){const li=document.createElement('li');li.className='ev-row';li.append(item(o,false,true));ref.after(li);ref=li;}
 }
}
window.enkiduEventPopup=showPop;
function all(){injectGrid();injectSide();injectList();}
const watched=new Set();
function watch(sel,fn,filter){
 if(watched.has(sel))return true;
 const el=document.querySelector(sel);
 if(el){new MutationObserver(recs=>{if(filter&&recs.every(r=>[...r.addedNodes,...r.removedNodes].every(n=>filter(n))))return;fn();}).observe(el,{childList:true});watched.add(sel);return true;}
 return false;
}
let tries=0;
const wait=setInterval(()=>{
 const a=watch('.cal-grid',injectGrid),b=watch('.cal-side',injectSide),c=watch('#tasks',injectList,n=>n.classList?.contains('ev-row')||n.classList?.contains('ev-head'));
 if((a&&b&&c)||++tries>40){clearInterval(wait);all();
  const g=document.querySelector('.cal-grid');
  if(g){let t=0;new ResizeObserver(()=>{cancelAnimationFrame(t);t=requestAnimationFrame(()=>{if(!document.querySelector('main.cal-full')?.hidden)injectGrid();});}).observe(g);}
 }
},250);
document.addEventListener('enkidu:calendars',all);
setInterval(()=>{if(api()?.list().length)injectList();},60000);
