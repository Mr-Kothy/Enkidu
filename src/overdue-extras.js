import {iconNode} from './icons.js';
const list=document.getElementById('tasks');
const api=()=>window.enkidu;
const pad=n=>String(n).padStart(2,'0');
const keyOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d);};
const shift=(k,n)=>{const d=parse(k);d.setDate(d.getDate()+n);return keyOf(d);};
const today=()=>keyOf(new Date());
const wk=k=>new Intl.DateTimeFormat('cs-CZ',{weekday:'short'}).format(parse(k));
const quick=t=>{const dow=parse(t).getDay();return [['Dnes','today',t],['Zítra','sun',shift(t,1)],['Tento víkend','week',dow===6||dow===0?t:shift(t,6-dow)],['Příští týden','upcoming',shift(t,((8-dow)%7)||7)]];};
let menu=null,anchorEl=null;
const close=()=>{menu?.remove();menu=null;anchorEl=null;};
const overdue=()=>{const t=today();return (api()?.tasks()||[]).filter(x=>!x.done&&x.day&&x.day<t);};
async function apply(ids,day){
 const a=api();close();
 try{
  const set=new Set(ids.map(String));
  for(const t of a.tasks())if(set.has(String(t.id)))await a.save({...t,day});
  await a.reload();a.say(ids.length===1?'Úkol přeplánován.':'Přeplánováno úkolů: '+ids.length+'.');
 }catch{a.say('Přeplánování se nepodařilo.');}
}
function openMenu(anchor,ids){
 if(menu&&anchorEl===anchor){close();return;}
 close();if(!ids.length)return;
 const m=document.createElement('div');m.className='ctx-menu ctx2 resched-menu';m.setAttribute('role','menu');
 const h=document.createElement('h3');h.textContent=ids.length===1?'Přeplánovat úkol':'Přeplánovat úkoly ('+ids.length+')';m.append(h);
 for(const [label,ic,day] of quick(today())){
  const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');
  const hint=document.createElement('span');hint.className='hint';hint.textContent=wk(day);hint.style.cssText='margin-inline-start:auto;color:var(--muted);font-size:.8rem';
  b.append(iconNode(ic),document.createTextNode(label),hint);b.onclick=()=>apply(ids,day);m.append(b);
 }
 const inp=document.createElement('input');inp.type='date';inp.setAttribute('aria-label','Vlastní datum');inp.min=today();
 inp.onchange=()=>{if(inp.value)apply(ids,inp.value);};m.append(inp);
 m.style.left='0px';m.style.top='0px';document.body.append(m);menu=m;anchorEl=anchor;
 const r=anchor.getBoundingClientRect(),w=m.offsetWidth,hh=m.offsetHeight;
 m.style.left=Math.max(8,Math.min(r.right-w,innerWidth-w-8))+'px';
 m.style.top=Math.max(8,Math.min(r.bottom+4,innerHeight-hh-8))+'px';
 m.querySelector('button')?.focus({preventScroll:true});
}
function mk(cls,getIds){
 const b=document.createElement('button');b.type='button';b.className=cls;b.textContent='Přeplánovat';b.setAttribute('aria-haspopup','menu');
 b.onclick=e=>{e.stopPropagation();openMenu(b,getIds());};return b;
}
function decorate(){
 const a=api();if(!a?.tasks)return;
 const t0=today(),byId=new Map(a.tasks().map(t=>[String(t.id),t]));
 for(const li of list.querySelectorAll('li.task:not([data-rs])')){
  li.dataset.rs='1';
  const t=byId.get(li.dataset.id);if(!t||t.done||!t.day||t.day>=t0)continue;
  const meta=li.querySelector('.meta');if(meta)meta.append(mk('resched',()=>[t.id]));
 }
 if(list.dataset.view==='today')for(const h of list.querySelectorAll('li.section-head:not([data-rs])')){
  h.dataset.rs='1';
  if(h.querySelector('h2')?.textContent==='Po termínu')h.insertBefore(mk('resched-all',()=>overdue().map(x=>x.id)),h.querySelector('.sort-btn'));
 }
}
if(list){new MutationObserver(decorate).observe(list,{childList:true});decorate();}
document.addEventListener('pointerdown',e=>{if(menu&&!menu.contains(e.target)&&!e.target.closest?.('.resched,.resched-all'))close();},true);
document.addEventListener('keydown',e=>{if(menu&&e.key==='Escape')close();});
addEventListener('resize',close);
