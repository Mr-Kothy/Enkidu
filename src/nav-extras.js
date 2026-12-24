import {iconNode} from './icons.js';
const nav=document.querySelector('.enkidu-layout nav');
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
const FKEY='enkidu-nav-folded';
let folded=new Set();
try{const a=JSON.parse(localStorage.getItem(FKEY));if(Array.isArray(a))folded=new Set(a.filter(x=>typeof x==='string'));}catch{}
function decorate(){
 const s=navBtn('Hledat');if(s)s.classList.add('nav-search');
 for(const sec of nav.querySelectorAll('.nav-sec')){
  const id=sec.dataset.sec,head=sec.querySelector(':scope>.project-head');if(!head)continue;
  let t=head.querySelector('.sec-toggle');
  if(!t){
   t=document.createElement('button');t.type='button';t.className='sec-toggle';t.append(iconNode('chevron'));
   t.onclick=e=>{e.stopPropagation();if(folded.has(id))folded.delete(id);else folded.add(id);try{localStorage.setItem(FKEY,JSON.stringify([...folded]));}catch{}apply();};
   head.prepend(t);
  }
  const f=folded.has(id);sec.toggleAttribute('data-folded',f);t.setAttribute('aria-expanded',String(!f));
  const title=head.querySelector('h2')?.textContent||'';t.setAttribute('aria-label',(f?'Rozbalit: ':'Sbalit: ')+title);
 }
}
const apply=decorate;
new MutationObserver(decorate).observe(nav,{childList:true});decorate();
function active(){
 const calOpen=document.body.dataset.calendar==='open';
 rSearch.toggleAttribute('aria-current',!!navBtn('Hledat')?.hasAttribute('aria-current'));
 rCal.toggleAttribute('aria-current',calOpen);
 rTodo.toggleAttribute('aria-current',!calOpen&&!!navBtn('Inbox')?.hasAttribute('aria-current'));
}
setInterval(active,400);active();
function dropTargets(){for(const r of nav.querySelectorAll('.proj-row[data-ctx=project]:not([data-drop])'))r.dataset.drop='project';}
new MutationObserver(dropTargets).observe(nav,{childList:true});dropTargets();
