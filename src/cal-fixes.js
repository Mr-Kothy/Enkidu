const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
function dedupe(p){
 const cal=p.querySelector('.ep-cal'),chip=cal?.querySelector('.ep-chip'),name=cal?.querySelector('span:not(.ep-chip)');
 if(!chip||!name)return;
 const a=norm(chip.textContent),b=norm(name.textContent);
 if(a&&b&&(a===b||a.includes(b)||b.includes(a)))chip.remove();
}
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1&&n.classList.contains('ev-pop'))dedupe(n);}).observe(document.body,{childList:true});
const monthName=d=>new Intl.DateTimeFormat('cs-CZ',{month:'long'}).format(d);
function toCurrentWeek(){
 const pane=document.querySelector('main.cal-full');if(!pane||pane.hidden)return;
 const m=pane.querySelector('.cal-month'),cell=m?.querySelector('.cal-cell[data-today]');if(!cell)return;
 const now=new Date(),b=pane.querySelector('.cal-title b'),yr=pane.querySelector('.cal-title span');
 if(b&&(b.textContent.toLowerCase()!==monthName(now).toLowerCase()||yr?.textContent!==String(now.getFullYear())))return;
 const dow=m.querySelector('.cal-dow');
 m.scrollTop=Math.max(0,cell.offsetTop-(dow?dow.offsetHeight:0));
}
const later=()=>{toCurrentWeek();requestAnimationFrame(toCurrentWeek);};
new MutationObserver(()=>{if(document.body.dataset.calendar==='open')later();}).observe(document.body,{attributes:true,attributeFilter:['data-calendar']});
document.addEventListener('click',e=>{if(e.target.closest?.('.cal-full [data-today]'))setTimeout(later,0);},true);
