import {iconNode} from './icons.js';
const nav=document.querySelector('.enkidu-layout nav');
const layout=document.querySelector('.enkidu-layout');
const aside=nav.closest('aside'),summary=aside.querySelector('summary'),settingsBtn=aside.querySelector('.settings-btn');
const nameOf=b=>b.querySelector?.('.name')?.textContent;
const navBtn=n=>[...nav.querySelectorAll('button')].find(b=>nameOf(b)===n);
const mk=(cls,label,icon,fn)=>{
 const b=document.createElement('button');b.type='button';b.className=cls;b.setAttribute('aria-label',label);b.title=label;b.append(iconNode(icon));
 b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();fn();});return b;
};
const sumSearch=mk('sum-search','Hledat','search',()=>navBtn('Hledat')?.click());
summary.append(sumSearch);
const rail=document.createElement('div');rail.className='nav-rail';
const rSearch=mk('rail-btn','Hledat','search',()=>navBtn('Hledat')?.click());
const rCal=mk('rail-btn','Kalendář','calendar',()=>navBtn('Kalendář')?.click());
const rTodo=mk('rail-btn','ToDo','inbox',()=>navBtn('Inbox')?.click());
rail.append(rSearch,rCal,rTodo);
aside.insertBefore(rail,settingsBtn);
const FKEY='enkidu-nav-folded',CKEY='enkidu-nav-items';
let folded=new Set();
try{const a=JSON.parse(localStorage.getItem(FKEY));if(Array.isArray(a))folded=new Set(a.filter(x=>typeof x==='string'));}catch{}
const NAMEID={'Inbox':'inbox','Dnes':'today','Další týden':'nextweek','Nadcházející':'upcoming','Hotové':'done','Vše':'all'};
const hiddenSet=()=>{try{const a=JSON.parse(localStorage.getItem(CKEY));return new Set(Array.isArray(a)?a:[]);}catch{return new Set();}};
function decorate(){
 const s=navBtn('Hledat');if(s)s.classList.add('nav-search');
 const hid=hiddenSet();
 for(const c of nav.children){
  if(c.matches('button')){const id=NAMEID[nameOf(c)];if(id)c.hidden=hid.has(id);}
  else if(c.matches('.nav-sec'))c.hidden=hid.has(c.dataset.sec);
 }
 for(const sec of nav.querySelectorAll('.nav-sec')){
  const id=sec.dataset.sec,head=sec.querySelector(':scope>.project-head');if(!head)continue;
  let t=head.querySelector('.sec-toggle');
  if(!t){
   t=document.createElement('button');t.type='button';t.className='sec-toggle';t.append(iconNode('chevron'));
   t.onclick=e=>{e.stopPropagation();if(folded.has(id))folded.delete(id);else folded.add(id);try{localStorage.setItem(FKEY,JSON.stringify([...folded]));}catch{}decorate();};
   head.append(t);
  }
  const f=folded.has(id);sec.toggleAttribute('data-folded',f);t.setAttribute('aria-expanded',String(!f));
  const title=head.querySelector('h2')?.textContent||'';t.setAttribute('aria-label',(f?'Rozbalit: ':'Sbalit: ')+title);t.title=f?'Rozbalit':'Sbalit';
 }
}
new MutationObserver(decorate).observe(nav,{childList:true});decorate();
document.addEventListener('enkidu:nav-config',decorate);
function active(){
 const calOpen=document.body.dataset.calendar==='open';
 const collapsed=layout.hasAttribute('data-collapsed')&&!matchMedia('(max-width:700px)').matches;
 sumSearch.hidden=collapsed;rail.hidden=!collapsed;
 rSearch.toggleAttribute('aria-current',!!navBtn('Hledat')?.hasAttribute('aria-current'));
 rCal.toggleAttribute('aria-current',calOpen);
 rTodo.toggleAttribute('aria-current',!calOpen&&!!navBtn('Inbox')?.hasAttribute('aria-current'));
}
new MutationObserver(active).observe(layout,{attributes:true,attributeFilter:['data-collapsed']});
setInterval(active,400);active();
function dropTargets(){for(const r of nav.querySelectorAll('.proj-row[data-ctx=project]:not([data-drop])'))r.dataset.drop='project';}
new MutationObserver(dropTargets).observe(nav,{childList:true});dropTargets();
const dateCss=document.createElement('style');
dateCss.textContent='.mob-date{display:none}@media(max-width:700px){.mob-date{display:block;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-weight:650;font-size:.95rem;white-space:nowrap;pointer-events:none;color:var(--ink)}}';
document.head.append(dateCss);
const mobDate=document.createElement('span');mobDate.className='mob-date';mobDate.setAttribute('aria-hidden','true');
aside.insertBefore(mobDate,settingsBtn);
const dateFmt=new Intl.DateTimeFormat('cs-CZ',{weekday:'short',day:'numeric',month:'numeric'});
const updDate=()=>{mobDate.textContent=dateFmt.format(new Date());};
updDate();setInterval(updDate,60000);
