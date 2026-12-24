import {iconNode} from './icons.js';
const nav=document.querySelector('.enkidu-layout nav');
const api=()=>window.enkiduCalendars;
let busy=false;
function row(c,pad,hidden){
 const d=document.createElement('div');d.className='cal-sub';d.dataset.cal=c.id;d.hidden=hidden;
 d.style.paddingInlineStart=pad+'rem';
 if(c.enabled===false)d.dataset.off='';
 const b=document.createElement('button');b.type='button';
 const ic=document.createElement('span');ic.className='ico';ic.setAttribute('aria-hidden','true');ic.append(iconNode('calendar'));if(c.color)ic.style.color=c.color;
 const nm=document.createElement('span');nm.className='name';nm.textContent=c.name||'Kalendář';
 b.append(ic,nm);
 const s=api().status(c.id);
 if(s.error){b.classList.add('err');b.title='Chyba: '+s.error;}
 else b.title=(c.enabled===false?'Skrytý kalendář – klikni pro zobrazení':'Kalendář – klikni pro skrytí')+(s.count?' · '+s.count+' událostí':'');
 b.onclick=()=>api().updateCalendar(c.id,{enabled:c.enabled===false});
 d.append(b);return d;
}
function decorate(){
 if(busy||!api())return;busy=true;obs.disconnect();
 try{
  nav.querySelectorAll('.cal-sub').forEach(n=>n.remove());
  const inbox=[...nav.children].find(b=>b.matches('button')&&b.querySelector('.name')?.textContent==='Inbox');
  for(const c of api().list()){
   const proj=c.project||'';
   let anchor=proj?[...nav.querySelectorAll('[data-sec=projects] .proj-row[data-ctx=project]')].find(r=>r.dataset.name===proj):null;
   if(!anchor&&proj&&nav.querySelector('[data-sec=projects] .proj-row[data-ctx=project]'))anchor=inbox;
   if(!anchor)anchor=inbox;
   if(!anchor)continue;
   const base=anchor===inbox?0.6:(parseFloat(anchor.style.paddingInlineStart)||0)+0.9;
   let ref=anchor;while(ref.nextElementSibling?.classList.contains('cal-sub'))ref=ref.nextElementSibling;
   ref.after(row(c,base,!!anchor.hidden));
  }
 }finally{obs.observe(nav,{childList:true});busy=false;}
}
const obs=new MutationObserver(decorate);
obs.observe(nav,{childList:true});
document.addEventListener('enkidu:calendars',decorate);
setTimeout(decorate,800);
