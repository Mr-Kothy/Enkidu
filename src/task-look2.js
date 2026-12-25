const L=':is(#tasks,.ds-list)';
const DOTS=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 16'%3E%3Cg fill='black'%3E%3Ccircle cx='3' cy='3' r='1.5'/%3E%3Ccircle cx='7' cy='3' r='1.5'/%3E%3Ccircle cx='3' cy='8' r='1.5'/%3E%3Ccircle cx='7' cy='8' r='1.5'/%3E%3Ccircle cx='3' cy='13' r='1.5'/%3E%3Ccircle cx='7' cy='13' r='1.5'/%3E%3C/g%3E%3C/svg%3E")`;
const CSS=`
html body .enkidu-layout main:has(>#tasks){padding-inline-start:3.4rem}
html body #tasks .task-grip{inset-inline-start:-3.2rem;top:.72rem;width:1.5rem;height:1.7rem;font-size:0;letter-spacing:0;color:var(--muted);border-radius:var(--r);transition:opacity .15s ease,color .15s ease,background-color .15s ease}
html body #tasks .task-grip::before{content:'';display:block;width:.8rem;height:1.2rem;background:currentColor;-webkit-mask:${DOTS} center/contain no-repeat;mask:${DOTS} center/contain no-repeat}
html body #tasks .task:hover>.task-grip,html body #tasks .task-grip:hover{opacity:1}
html body #tasks .task-grip:hover{color:var(--ink);background:var(--side)}
html body #tasks .task[data-hk] .task-grip{inset-inline-start:-3.2rem}
html body #tasks .task-grip:active{cursor:grabbing}
html body #tasks .t-fold,html body #tasks .section-head .fold{color:var(--muted);opacity:1}
html body #tasks .t-fold:hover,html body #tasks .section-head .fold:hover{color:var(--ink)}
html body #tasks .t-fold .ic,html body #tasks .section-head .fold .ic{width:1.2rem;height:1.2rem;stroke-width:2.2}
html body #tasks .t-fold{width:1.7rem;height:1.7rem;inset-inline-start:-1.75rem;top:.7rem}
html body #tasks .section-head .fold{inset-inline-start:-1.75rem;width:1.8rem;height:1.8rem;margin-top:-1rem}
html body .ds-list .t-fold,html body .ds-list .task-grip{display:none!important}
html body .ds-list .task[data-tfold-hid]{display:grid!important}
html body ${L} .task-body .tags{flex-wrap:nowrap;overflow:hidden;white-space:nowrap;justify-content:flex-end}
html body ${L} .task-body .tags>*{flex:none}
html body ${L} .tags .tag-more{display:inline-flex;align-items:center;padding:.02rem .55rem;border-radius:99px;background:color-mix(in srgb,var(--muted) 18%,transparent);color:var(--muted);font-weight:700;line-height:1.35;cursor:pointer;transition:background-color .14s ease,transform .14s ease}
html body ${L} .tags .tag-more:hover{background:color-mix(in srgb,var(--muted) 30%,transparent);transform:translateY(-1px)}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
function fitTags(li){
 const c=li.querySelector('.task-body .tags'),body=li.querySelector('.task-body');
 if(!c||!body)return;
 const tags=[...c.querySelectorAll(':scope>.tag')];
 const sig=body.clientWidth+'|'+tags.map(t=>t.textContent).join(',');
 if(li.dataset.tgfit===sig||!body.clientWidth)return;
 c.querySelectorAll(':scope>.tag-more').forEach(x=>x.remove());
 tags.forEach(t=>{t.hidden=false;});
 const cw=c.clientWidth,gap=parseFloat(getComputedStyle(c).columnGap)||8;
 const total=()=>{let w=0,n=0;for(const t of tags)if(!t.hidden){w+=t.offsetWidth;n++;}return w+Math.max(0,n-1)*gap;};
 if(c.scrollWidth<=cw+1&&total()<=cw+1){li.dataset.tgfit=sig;return;}
 const more=document.createElement('span');more.className='tag-more';more.textContent='…';c.append(more);
 const mw=more.offsetWidth,names=[];
 for(let i=tags.length-1;i>=1;i--){
  if(total()+gap+mw<=cw)break;
  tags[i].hidden=true;names.unshift(tags[i].textContent.trim());
 }
 more.title=names.join(', ');
 more.onclick=e=>{e.stopPropagation();const t=window.enkidu?.tasks?.().find(x=>String(x.id)===String(li.dataset.id));if(t)window.enkidu.openDetail(t);};
 li.dataset.tgfit=sig;
}
let raf=0;
const run=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{if(document.querySelector('.fab.dragging'))return;for(const li of document.querySelectorAll('#tasks li.task,.ds-list li.task'))fitTags(li);});};
new MutationObserver(ms=>{
 if(document.querySelector('.fab.dragging'))return;
 if(ms.every(m=>m.target.closest?.('.fab-hint,.toast,.ctx-menu')))return;
 run();
}).observe(document.body,{childList:true,subtree:true});
addEventListener('resize',()=>{document.querySelectorAll('li.task[data-tgfit]').forEach(li=>li.removeAttribute('data-tgfit'));run();});
run();
