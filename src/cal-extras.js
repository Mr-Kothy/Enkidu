const nav=document.querySelector('.enkidu-layout nav');
const nameOf=b=>b?.querySelector?.('.name')?.textContent;
function place(){
 const kids=[...nav.children].filter(c=>c.matches('button'));
 const tab=kids.find(b=>nameOf(b)==='Kalendář'),done=kids.find(b=>nameOf(b)==='Hotové');
 if(tab&&done&&tab.nextElementSibling!==done)nav.insertBefore(tab,done);
}
const norm=s=>String(s).replace(/^@/,'').trim().toLocaleLowerCase('cs');
const chips=()=>[...document.querySelectorAll('.cal-full .cal-tag')];
const calOpen=()=>document.body.dataset.calendar==='open';
function mark(){
 const on=new Set(calOpen()?chips().filter(c=>c.getAttribute('aria-pressed')==='true').map(c=>norm(c.textContent)):[]);
 for(const r of nav.querySelectorAll('[data-ctx=label]'))r.toggleAttribute('data-cal-on',on.has(norm(r.dataset.name)));
}
window.addEventListener('click',e=>{
 if(!calOpen())return;
 const b=e.target.closest?.('button');if(!b||!nav.contains(b))return;
 const row=b.closest('[data-ctx=label]');if(!row||b!==row.querySelector('button'))return;
 e.stopImmediatePropagation();e.preventDefault();
 const chip=chips().find(c=>norm(c.textContent)===norm(row.dataset.name));
 if(chip){chip.click();setTimeout(mark,0);}
},true);
new MutationObserver(()=>{place();mark();}).observe(nav,{childList:true});
setInterval(()=>{place();mark();},500);
place();
