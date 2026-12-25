import {iconNode} from './icons.js';
const FK='enkidu-tfold',STEP=2.25;
let folded=new Set();
try{const a=JSON.parse(localStorage.getItem(FK));if(Array.isArray(a))folded=new Set(a.map(String));}catch{}
const L=':is(#tasks,.ds-list)';
const DOTS=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 16'%3E%3Cg fill='black'%3E%3Ccircle cx='3' cy='3' r='1.5'/%3E%3Ccircle cx='7' cy='3' r='1.5'/%3E%3Ccircle cx='3' cy='8' r='1.5'/%3E%3Ccircle cx='7' cy='8' r='1.5'/%3E%3Ccircle cx='3' cy='13' r='1.5'/%3E%3Ccircle cx='7' cy='13' r='1.5'/%3E%3C/g%3E%3C/svg%3E")`;
const CSS=`
html body ${L} .task{position:relative;column-gap:.85rem;padding-block:.75rem;transition:background-color .16s ease}
html body ${L} .task:hover{background:color-mix(in srgb,var(--ink) 4%,transparent)}
html body ${L} .task>.more-btn{background:transparent}
html body #tasks .task[data-tfold-hid]{display:none}
html body ${L} .check{width:1.55rem;height:1.55rem;margin:.05rem 0 0;transition:transform .18s cubic-bezier(.3,1.6,.5,1),background-color .15s ease,box-shadow .15s ease}
html body ${L} .check:hover{transform:scale(1.1);box-shadow:0 0 0 .25rem color-mix(in srgb,var(--p) 14%,transparent)}
html body ${L} .check:active{transform:scale(.94)}
html body ${L} .title{font-size:1.08rem;line-height:1.35;transition:color .15s ease,transform .16s ease}
html body ${L} .task:hover .title{transform:translateX(2px)}
html body ${L} .task-body{gap:.15rem .7rem}
html body ${L} .meta{font-size:.88rem;gap:.15rem .95rem;margin-top:.2rem;align-items:center}
html body ${L} .meta>span,html body ${L} .tags>span{gap:.35rem;transition:transform .14s ease,background-color .14s ease,opacity .14s ease}
html body ${L} .meta>span:hover,html body ${L} .tags>span:hover{transform:translateY(-1px)}
html body ${L} .meta .ic,html body ${L} .tags .ic{width:1.05em;height:1.05em}
html body ${L} .tags{font-size:.88rem}
html body .enkidu-layout main:has(>#tasks){padding-inline-start:3.4rem}
html body #tasks .t-fold{position:absolute;inset-inline-start:-1.75rem;top:.7rem;width:1.7rem;height:1.7rem;display:grid;place-items:center;padding:0;border:0;background:transparent;color:var(--muted);border-radius:var(--r);transition:background-color .15s ease,color .15s ease,transform .15s ease}
html body #tasks .t-fold:hover{background:var(--side);color:var(--ink)}
html body #tasks .t-fold:active{transform:scale(.88)}
html body #tasks .t-fold .ic{width:1.2rem;height:1.2rem;stroke-width:2.2;transition:transform .2s cubic-bezier(.3,1.3,.5,1)}
html body #tasks .t-fold[aria-expanded=false] .ic{transform:rotate(-90deg)}
html body #tasks .task-grip{inset-inline-start:-3.2rem;top:.72rem;width:1.5rem;height:1.7rem;font-size:0;letter-spacing:0;color:var(--muted);border-radius:var(--r);transition:opacity .15s ease,color .15s ease,background-color .15s ease}
html body #tasks .task-grip::before{content:'';display:block;width:.8rem;height:1.2rem;background:currentColor;-webkit-mask:${DOTS} center/contain no-repeat;mask:${DOTS} center/contain no-repeat}
html body #tasks .task:hover>.task-grip,html body #tasks .task-grip:hover{opacity:1}
html body #tasks .task-grip:hover{color:var(--ink);background:var(--side)}
html body #tasks .task-grip:active{cursor:grabbing}
html body .ds-list .task-grip{display:none!important}
html body #tasks .section-head{position:relative;margin-top:1.7rem;padding:.35rem 0 .5rem;gap:.55rem}
html body #tasks .section-head h2{font-size:1.2rem;font-weight:700;letter-spacing:-.01em;transition:color .15s ease,transform .16s ease}
html body #tasks .section-head:hover h2{color:var(--accent);transform:translateX(2px)}
html body #tasks .section-head .count{font-size:.95rem;color:var(--faint,var(--muted))}
html body #tasks .section-head .fold{position:absolute;inset-inline-start:-1.75rem;top:50%;margin-top:-1rem;width:1.8rem;height:1.8rem;padding:0;border-radius:var(--r);color:var(--muted);transition:background-color .15s ease,color .15s ease,transform .2s cubic-bezier(.3,1.3,.5,1)}
html body #tasks .section-head .fold:hover{background:var(--side);color:var(--ink)}
html body #tasks .section-head .fold .ic{width:1.2rem;height:1.2rem;stroke-width:2.2}
html body #tasks .section-head .more-btn{transition:background-color .15s ease,transform .18s ease}
html body #tasks .section-head .more-btn:hover{transform:scale(1.1)}
html body ${L} .task-body .tags{flex-wrap:nowrap;overflow:hidden;white-space:nowrap;justify-content:flex-end}
html body ${L} .task-body .tags>*{flex:none}
html body ${L} .tags .tag-more{display:inline-flex;align-items:center;padding:.02rem .55rem;border-radius:99px;background:color-mix(in srgb,var(--muted) 18%,transparent);color:var(--muted);font-weight:700;line-height:1.35;cursor:pointer;transition:background-color .14s ease,transform .14s ease}
html body ${L} .tags .tag-more:hover{background:color-mix(in srgb,var(--muted) 30%,transparent);transform:translateY(-1px)}
@media(prefers-reduced-motion:reduce){html body ${L} .task,html body ${L} .task *,html body #tasks .section-head,html body #tasks .section-head *{transition:none!important}}
html[data-motion=reduce] body ${L} .task,html[data-motion=reduce] body ${L} .task *{transition:none!important}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
function convert(li){
 if(li.dataset.lk)return;
 const pad=li.style.paddingInlineStart,d=Math.max(0,Math.min(5,pad?Math.round(parseFloat(pad)/1.7):0));
 li.dataset.lk='1';li.dataset.depth=String(d);
 li.style.paddingInlineStart='';li.style.marginInlineStart=d?(d*STEP)+'rem':'';
}
function chev(li){
 const b=document.createElement('button');b.type='button';b.className='t-fold';b.append(iconNode('chevron'));
 b.onclick=e=>{
  e.stopPropagation();e.preventDefault();
  const id=String(li.dataset.id);
  if(folded.has(id))folded.delete(id);else folded.add(id);
  try{localStorage.setItem(FK,JSON.stringify([...folded]));}catch{}
  tidy();
 };
 li.prepend(b);return b;
}
function tidy(){
 for(const c of document.querySelectorAll('#tasks,.ds-list')){
  const lis=[...c.children].filter(x=>x.matches?.('li.task'));
  lis.forEach(convert);
  if(c.matches('.ds-list'))continue;
  let hide=-1;
  lis.forEach((li,i)=>{
   const d=+li.dataset.depth,next=lis[i+1],has=!!next&&+next.dataset.depth>d,id=String(li.dataset.id);
   let b=li.querySelector(':scope>.t-fold');
   if(has){
    if(!b)b=chev(li);
    li.dataset.hk='1';
    const open=!folded.has(id);
    if(b.getAttribute('aria-expanded')!==String(open)){b.setAttribute('aria-expanded',String(open));b.setAttribute('aria-label',(open?'Sbalit':'Rozbalit')+' podúkoly');}
   }else if(b){b.remove();li.removeAttribute('data-hk');}
   if(hide>=0&&d>hide){if(!li.hasAttribute('data-tfold-hid'))li.setAttribute('data-tfold-hid','');}
   else{li.removeAttribute('data-tfold-hid');hide=-1;if(has&&folded.has(id))hide=d;}
  });
 }
}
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
let raf=0,q=false;
const fitAll=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{if(document.querySelector('.fab.dragging'))return;for(const li of document.querySelectorAll('#tasks li.task,.ds-list li.task'))fitTags(li);});};
new MutationObserver(ms=>{
 if(document.querySelector('.fab.dragging'))return;
 if(ms.every(m=>m.target.closest?.('.fab-hint,.toast,.ctx-menu')))return;
 if(!q){q=true;queueMicrotask(()=>{q=false;tidy();});}
 fitAll();
}).observe(document.body,{childList:true,subtree:true});
addEventListener('resize',()=>{document.querySelectorAll('li.task[data-tgfit]').forEach(li=>li.removeAttribute('data-tgfit'));fitAll();});
tidy();fitAll();
