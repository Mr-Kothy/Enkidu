import {iconNode} from './icons.js';
import {COLORS,getColor,getSlot,setSlot,getDeadline,setDeadline} from './prefs.js';
import {validateRecurrence} from './recurrence.js';
const api=()=>window.enkidu;
const list=document.getElementById('tasks');
const nav=document.querySelector('.enkidu-layout nav');
const pad=n=>String(n).padStart(2,'0');
const keyOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d);};
const shift=(k,n)=>{const d=parse(k);d.setDate(d.getDate()+n);return keyOf(d);};
const today=()=>keyOf(new Date());
const wkF=new Intl.DateTimeFormat('cs-CZ',{weekday:'short'});
const CSS=`#tasks .tui-click{cursor:pointer;border-radius:99px;transition:background .12s}
#tasks .tui-click:hover,#tasks .tui-click:focus-visible{background:color-mix(in srgb,var(--ink) 10%,transparent);outline:0}
html body #tasks .tag.tui-tag{color:var(--tc)!important;background:color-mix(in srgb,var(--tc) 14%,transparent);padding:.02rem .5rem;border-radius:99px}
html body #tasks .tag.tui-tag:hover,html body #tasks .tag.tui-tag:focus-visible{background:color-mix(in srgb,var(--tc) 28%,transparent)}
html body #tasks .tag.tui-tag .ic{color:var(--tc)}
.ds-row{grid-template-columns:.22rem minmax(0,1fr) auto}
.ds-row .bar{order:1}.ds-row .t{order:2}.ds-row .tm{order:3;justify-self:end;text-align:end;white-space:nowrap}
.ev-date{color:var(--faint,var(--muted));font-size:.82em;opacity:.8;font-variant-numeric:tabular-nums}
.ev-item.compact{grid-template-columns:.25rem minmax(0,1fr) auto}
.ev-item.compact .tm.ev-when{justify-self:end;white-space:nowrap;font-size:.8rem;color:var(--muted);font-variant-numeric:tabular-nums}
.tui-menu{min-width:14rem}
.tui-menu .tui-row{display:flex;align-items:center;gap:.5rem;padding:.35rem .6rem}
.tui-menu .tui-row input,.tui-menu .tui-row select{flex:1;min-width:0}
.tui-menu .hint{margin-inline-start:auto;color:var(--muted);font-size:.8rem}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
const PAL=COLORS.slice(0,9);
const hash=s=>{let h=0;for(const c of s)h=(h*31+c.codePointAt(0))>>>0;return h;};
const tagColor=n=>getColor('t',n)||PAL[hash(n.toLocaleLowerCase('cs'))%PAL.length];
const taskOf=li=>api()?.tasks().find(t=>String(t.id)===String(li?.dataset.id));
function makeClickable(el,label){if(!el||el.classList.contains('tui-click'))return;el.classList.add('tui-click');el.tabIndex=0;el.setAttribute('role','button');if(label)el.title=el.title||label;}
const SCOPE='#tasks,.ds-list';
function decorate(){
 for(const li of document.querySelectorAll('#tasks li.task:not([data-tui]),.ds-list li.task:not([data-tui])')){
  li.dataset.tui='1';
  for(const el of li.querySelectorAll('.meta .due'))makeClickable(el,'Zm\u011bnit term\u00edn');
  for(const el of li.querySelectorAll('.meta .rec'))makeClickable(el,'Zm\u011bnit opakov\u00e1n\u00ed');
  for(const el of li.querySelectorAll('.meta .sub'))makeClickable(el,'Otev\u0159\u00edt detail');
  for(const el of li.querySelectorAll('.meta .proj'))makeClickable(el,'Otev\u0159\u00edt projekt');
  for(const el of li.querySelectorAll('.meta .dl'))makeClickable(el,'Zm\u011bnit deadline');
  for(const el of li.querySelectorAll('.tags .tag, .meta .tag')){
   const name=el.textContent.trim();if(!name)continue;
   el.classList.add('tui-tag');el.style.setProperty('--tc',tagColor(name));makeClickable(el,'Zobrazit \u0161t\u00edtek '+name);
  }
 }
}
let menu=null,anchorEl=null;
const closeMenu=()=>{menu?.remove();menu=null;anchorEl=null;};
function place(m,anchor){
 m.style.left='0px';m.style.top='0px';document.body.append(m);menu=m;anchorEl=anchor;
 const r=anchor.getBoundingClientRect(),w=m.offsetWidth,h=m.offsetHeight;
 m.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';
 m.style.top=Math.max(8,Math.min(r.bottom+4,innerHeight-h-8))+'px';
 m.querySelector('button,input')?.focus({preventScroll:true});
}
function shell(title){
 const m=document.createElement('div');m.className='ctx-menu ctx2 tui-menu';m.setAttribute('role','menu');
 if(title){const h=document.createElement('h3');h.textContent=title;m.append(h);}
 return m;
}
const navBtn=name=>[...nav.children].find(c=>c.matches?.('button')&&c.querySelector('.name')?.textContent===name);
const refreshDash=()=>{const pd=window.enkiduProjectDash;if(pd?.isOpen()){pd.render();return;}if(document.body.dataset.dashboard==='open')navBtn('Dashboard')?.click();};
const done=msg=>async()=>{await api().reload();api().say(msg);refreshDash();};
function btn(m,label,icon,fn,hint,danger){
 const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');
 if(icon)b.append(iconNode(icon));b.append(document.createTextNode(label));
 if(hint){const s=document.createElement('span');s.className='hint';s.textContent=hint;b.append(s);}
 if(danger)b.className='danger';
 b.onclick=async()=>{closeMenu();try{await fn();refreshDash();}catch(e){api()?.say(e?.message||'Akce se nepoda\u0159ila.');}};
 m.append(b);return b;
}
function dueMenu(anchor,t){
 const m=shell('Term\u00edn'),td=today(),dow=parse(td).getDay();
 const opts=[['Dnes','today',td],['Z\u00edtra','sun',shift(td,1)],['Tento v\u00edkend','week',dow===6||dow===0?td:shift(td,6-dow)],['P\u0159\u00ed\u0161t\u00ed t\u00fdden','upcoming',shift(td,((8-dow)%7)||7)]];
 for(const [label,ic,day] of opts)btn(m,label,ic,async()=>{await api().patch(t,{day});},wkF.format(parse(day)));
 btn(m,'Bez data','x',async()=>{await api().patch(t,{day:''});setSlot(t.id,{time:'',dur:0});await done('Term\u00edn odstran\u011bn.')();});
 const dr=document.createElement('div');dr.className='tui-row';const di=document.createElement('input');di.type='date';di.value=t.day||'';di.setAttribute('aria-label','Vlastn\u00ed datum');
 di.onchange=async()=>{if(!di.value)return;closeMenu();await api().patch(t,{day:di.value});refreshDash();};dr.append(di);m.append(dr);
 const slot=getSlot(t.id)||{};
 const tr=document.createElement('div');tr.className='tui-row';
 const ti=document.createElement('input');ti.type='time';ti.value=slot.time||'';ti.setAttribute('aria-label','\u010cas');
 const du=document.createElement('select');du.setAttribute('aria-label','D\u00e9lka');
 for(const [v,l] of [[0,'bez d\u00e9lky'],[15,'15 min'],[30,'30 min'],[45,'45 min'],[60,'1 h'],[90,'1,5 h'],[120,'2 h']]){const o=document.createElement('option');o.value=String(v);o.textContent=l;du.append(o);}
 du.value=String([0,15,30,45,60,90,120].includes(Number(slot.dur))?Number(slot.dur):0);
 const saveTime=async()=>{closeMenu();setSlot(t.id,{time:ti.value||'',dur:ti.value?Number(du.value)||0:0});if(!t.day&&ti.value)await api().patch(t,{day:today()});await done('\u010cas ulo\u017een.')();};
 ti.onchange=saveTime;du.onchange=()=>{if(ti.value)saveTime();};
 tr.append(ti,du);m.append(tr);
 place(m,anchor);
}
function recMenu(anchor,t){
 const m=shell('Opakov\u00e1n\u00ed');
 const presets=[['Ka\u017ed\u00fd den','every day'],['Ka\u017ed\u00fd t\u00fdden','every week'],['Ka\u017ed\u00fd m\u011bs\u00edc','every month'],['Ka\u017ed\u00fd rok','every year']];
 for(const [label,v] of presets){if(validateRecurrence(v))continue;btn(m,label,'repeat',async()=>{await api().patch(t,{recurrence:v,day:t.day||today()});},t.recurrence===v?'\u2713':'');}
 btn(m,'Vlastn\u00ed\u2026','pencil',async()=>{
  const v=window.prompt('Opakov\u00e1n\u00ed (nap\u0159. every week, ka\u017ed\u00fd p\u00e1tek):',t.recurrence||'')?.trim();
  if(v===undefined||v===null)return;
  const bad=v?validateRecurrence(v):'';if(bad){api().say(bad);return;}
  await api().patch(t,{recurrence:v,day:v&&!t.day?today():t.day});
 });
 if(t.recurrence)btn(m,'Bez opakov\u00e1n\u00ed','x',async()=>{await api().patch(t,{recurrence:''});},'',true);
 place(m,anchor);
}
function dlMenu(anchor,t){
 const m=shell('Deadline');
 const r=document.createElement('div');r.className='tui-row';const i=document.createElement('input');i.type='date';i.value=getDeadline(t.id)||'';
 i.onchange=async()=>{closeMenu();setDeadline(t.id,i.value);await done('Deadline ulo\u017een.')();};r.append(i);m.append(r);
 btn(m,'Odebrat deadline','x',async()=>{setDeadline(t.id,'');await done('Deadline odebr\u00e1n.')();},'',true);
 place(m,anchor);
}
const rowBtn=(sel,pred)=>[...nav.querySelectorAll(sel)].find(pred)?.querySelector('button');
function goProject(name){rowBtn('[data-ctx=project]',r=>r.dataset.name===name)?.click();}
function goLabel(name){const k=name.toLocaleLowerCase('cs');rowBtn('[data-ctx=label]',r=>String(r.dataset.name).replace(/^@/,'').toLocaleLowerCase('cs')===k)?.click();}
function activate(c){
 const li=c.closest('li.task'),t=taskOf(li);if(!t)return false;
 if(menu&&anchorEl===c){closeMenu();return true;}
 closeMenu();
 if(c.classList.contains('due'))dueMenu(c,t);
 else if(c.classList.contains('rec'))recMenu(c,t);
 else if(c.classList.contains('dl'))dlMenu(c,t);
 else if(c.classList.contains('tag'))goLabel(c.textContent.trim());
 else if(c.classList.contains('proj')){if(t.project){if(document.body.dataset.dashboard==='open'&&window.enkiduProjectDash?.open(t.project)){}else goProject(t.project);}}
 else if(c.classList.contains('sub')){
  const txt=c.textContent.trim();
  if(/^\d+\/\d+$/.test(txt))api().openDetail(t);
  else{const p=api().tasks().find(x=>String(x.id)===String(t.parentId));api().openDetail(p||t);}
 }
 return true;
}
document.addEventListener('click',e=>{
 const c=e.target.closest?.('.tui-click');if(!c||!c.closest(SCOPE))return;
 if(activate(c)){e.preventDefault();e.stopPropagation();}
});
document.addEventListener('keydown',e=>{
 if(e.key!=='Enter'&&e.key!==' ')return;
 const c=e.target.closest?.('.tui-click');if(!c||!c.closest(SCOPE))return;
 e.preventDefault();c.click();
});
if(list)new MutationObserver(decorate).observe(list,{childList:true});
setInterval(decorate,600);decorate();
document.addEventListener('pointerdown',e=>{if(menu&&!menu.contains(e.target)&&!e.target.closest?.('.tui-click'))closeMenu();},true);
document.addEventListener('keydown',e=>{if(menu&&e.key==='Escape')closeMenu();});
addEventListener('resize',closeMenu);
document.addEventListener('scroll',e=>{if(menu&&!menu.contains(e.target))closeMenu();},true);
const hm=d=>new Intl.DateTimeFormat('cs-CZ',{hour:'2-digit',minute:'2-digit'}).format(d);
const lastDate=o=>new Date(Math.max(o.start.getTime(),o.end.getTime()-1));
const isMulti=o=>keyOf(o.start)!==keyOf(lastDate(o));
const cy=new Date().getFullYear();
const dfmt=d=>d.getDate()+'.'+(d.getMonth()+1)+'.'+(d.getFullYear()!==cy?d.getFullYear():'');
const dateSpan=t=>{const s=document.createElement('span');s.className='ev-date';s.textContent=t;return s;};
function evNode(o){
 const f=document.createDocumentFragment();
 if(isMulti(o)){
  const l=lastDate(o);
  if(o.allDay)f.append(dateSpan(dfmt(o.start)+'\u2013'+dfmt(l)));
  else f.append(dateSpan(dfmt(o.start)),' '+hm(o.start)+' \u2013 ',dateSpan(dfmt(o.end)),' '+hm(o.end));
  return f;
 }
 f.append(o.allDay?'cel\u00fd den':hm(o.start)+(o.end>o.start?' \u2013 '+hm(o.end):''));
 return f;
}
function fillEvents(items,events){
 if(!items.length||items.length!==events.length)return;
 items.forEach((el,i)=>{
  if(el.querySelector(':scope>.ev-when'))return;
  const s=document.createElement('span');s.className='tm ev-when';s.append(evNode(events[i]));el.append(s);
 });
}
function decorateEvents(){
 const cal=window.enkiduCalendars;if(!cal?.byDay)return;
 const now=new Date(),t0=new Date(now.getFullYear(),now.getMonth(),now.getDate());
 const block=document.querySelectorAll('#ev-block .ev-item.compact');
 if(block.length&&![...block].every(x=>x.querySelector(':scope>.ev-when'))){
  const to=new Date(t0.getFullYear(),t0.getMonth(),t0.getDate()+1);
  fillEvents([...block],cal.byDay(t0,to).get(keyOf(t0))||[]);
 }
 const rows=[...document.querySelectorAll('#tasks .ev-row .ev-item.compact')];
 if(rows.length&&!rows.every(x=>x.querySelector(':scope>.ev-when'))){
  const dow=(t0.getDay()+6)%7,from=new Date(t0.getFullYear(),t0.getMonth(),t0.getDate()+7-dow),to=new Date(from.getFullYear(),from.getMonth(),from.getDate()+7);
  const by=cal.byDay(from,to),evs=[];
  for(const d=new Date(from);d<to;d.setDate(d.getDate()+1))evs.push(...(by.get(keyOf(d))||[]));
  fillEvents(rows,evs);
 }
}
function decorateDash(){
 const cal=window.enkiduCalendars;if(!cal?.byDay)return;
 const rows=[...document.querySelectorAll('.ds-row:not([data-evx])')].filter(r=>r.querySelector('.tm')?.textContent.trim()==='cel\u00fd den');
 if(!rows.length)return;
 const now=new Date(),from=new Date(now.getFullYear(),now.getMonth(),now.getDate()-40),to=new Date(now.getFullYear(),now.getMonth(),now.getDate()+130);
 let all=[];try{for(const v of cal.byDay(from,to).values())all.push(...v);}catch{}
 for(const r of rows){
  r.dataset.evx='1';
  const title=r.querySelector('.t')?.firstChild?.textContent?.trim();
  const o=all.find(x=>x.title===title&&isMulti(x));
  if(o)r.querySelector('.tm').replaceChildren(evNode(o));
 }
}
setInterval(()=>{decorateEvents();decorateDash();},800);decorateEvents();
