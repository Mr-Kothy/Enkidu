const nav=document.querySelector('.enkidu-layout nav');
const nameOf=b=>b?.querySelector?.('.name')?.textContent;
function place(){
 const tab=[...nav.children].find(c=>c.matches('button')&&nameOf(c)==='Kalendář');
 if(!tab)return;
 tab.classList.add('cal-tab');
 if(nav.firstElementChild!==tab)nav.insertBefore(tab,nav.firstElementChild);
}
const norm=s=>String(s).replace(/^@/,'').trim().toLocaleLowerCase('cs');
const chips=()=>[...document.querySelectorAll('.cal-full .cal-tag')];
const calOpen=()=>document.body.dataset.calendar==='open';
function mark(){
 const on=new Set(calOpen()?chips().filter(c=>c.getAttribute('aria-pressed')==='true').map(c=>norm(c.textContent)):[]);
 for(const r of nav.querySelectorAll('[data-ctx=label]'))r.toggleAttribute('data-cal-on',on.has(norm(r.dataset.name)));
}
const side=()=>document.querySelector('.cal-full .cal-side');
function closePop(){side()?.removeAttribute('data-open');}
function openPop(cell){
 const s=side();if(!s||!cell)return;
 s.setAttribute('data-open','');
 const r=cell.getBoundingClientRect(),w=s.offsetWidth,h=s.offsetHeight;
 let left=r.right+8;if(left+w>innerWidth-8)left=r.left-w-8;
 left=Math.max(8,Math.min(left,innerWidth-w-8));
 const top=Math.max(8,Math.min(r.top,innerHeight-h-8));
 s.style.left=left+'px';s.style.top=top+'px';
}
window.addEventListener('click',e=>{
 if(!calOpen())return;
 const b=e.target.closest?.('button');
 if(b&&nav.contains(b)){
  const row=b.closest('[data-ctx=label]');
  if(row&&b===row.querySelector('button')){
   e.stopImmediatePropagation();e.preventDefault();
   const chip=chips().find(c=>norm(c.textContent)===norm(row.dataset.name));
   if(chip){chip.click();setTimeout(mark,0);}
   return;
  }
 }
 const s=side();
 if(s&&s.hasAttribute('data-open')&&!s.contains(e.target)&&!e.target.closest?.('.cal-cell'))closePop();
},true);
document.addEventListener('click',e=>{
 if(!calOpen())return;
 const cell=e.target.closest?.('.cal-cell');
 if(cell&&!e.target.closest('.cal-chip'))setTimeout(()=>openPop(cell.isConnected?cell:document.querySelector('.cal-cell[data-selected]')),0);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&side()?.hasAttribute('data-open'))closePop();});
new MutationObserver(()=>{place();mark();}).observe(nav,{childList:true});
setInterval(()=>{place();mark();if(!calOpen())closePop();},500);
place();
