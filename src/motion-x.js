const E='cubic-bezier(.22,.9,.3,1)',B='cubic-bezier(.3,1.5,.5,1)';
const CSS=`
@keyframes mx-pane{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes mx-fade{from{opacity:0}to{opacity:1}}
@keyframes mx-out{from{opacity:1;transform:none}to{opacity:0;transform:scale(.96) translateY(-3px)}}
@keyframes mx-icon{0%{transform:scale(.7) rotate(-12deg)}60%{transform:scale(1.18) rotate(4deg)}100%{transform:none}}
@keyframes mx-bump{0%{transform:scale(1)}40%{transform:scale(1.16) rotate(90deg)}100%{transform:scale(1) rotate(0)}}
@keyframes mx-fold-out{from{opacity:1;max-height:9rem}to{opacity:0;max-height:0;padding-block:0;margin-block:0;border-width:0}}
@keyframes mx-fold-in{from{opacity:0;max-height:0;padding-block:0}to{opacity:1;max-height:9rem}}
.enkidu-layout{animation:mx-fade .4s ease}
main:not([hidden]){animation:mx-pane .24s ${E}}
.cal-body[data-mode=month] .cal-month,.cal-body[data-mode=week] .cal-week,.cal-body[data-mode=day] .cal-week,main.cal-full[data-qy] .cal-qy{animation:mx-pane .24s ${E}}
[id^=set-pane-]:not([hidden]){animation:mx-pane .2s ${E}}
.fab-hint{animation:mx-fade .14s ease-out}
.fab{transition:transform .2s ${B},box-shadow .2s ease,opacity .2s ease}
.fab .ic{transition:transform .3s ${B}}
.fab.mx-bump{animation:mx-bump .42s ${B}}
.enkidu-layout nav button .ico>.ic,.enkidu-layout nav button .ico>.ic-today{transition:transform .22s ${B}}
.enkidu-layout nav button[aria-current] .ico>.ic,.enkidu-layout nav button[aria-current] .ico>.ic-today{animation:mx-icon .36s ${B}}
.tb .ic{transition:transform .22s ${B}}
.tb-cat[aria-current=page] .ic{animation:mx-icon .36s ${B}}
.tb-cat:active,.tb-ic:active,.ds-ck:active,.hb-round:active,.ds-btn:active,.ds-ib:active,.more-btn:active,.cal-seg button:active{transform:scale(.92)}
.tb-cat,.tb-ic,.ds-ck,.hb-round,.ds-btn,.ds-ib,.more-btn{transition:background-color .15s ease,color .15s ease,border-color .15s ease,opacity .15s ease,transform .16s ${B}}
.mc-d,.cal-cell,.cal-chip,.cal-tag,.wk-dh,.wk-chip,.dy-item,.dy-task,.ds-note,.ds-row,.nt-item,.hb-card{transition:background-color .15s ease,color .15s ease,box-shadow .18s ease,opacity .15s ease}
.cal-cell[data-selected],.cal-cell[data-over]{transition:background-color .15s ease,box-shadow .18s ease}
.wk-blk,.wk-bar{transition:filter .15s ease,box-shadow .18s ease,opacity .15s ease}
.cal-chip .d,.wk-chip .d{transition:transform .16s ${B},background-color .15s ease}
.ds-card{transition:box-shadow .2s ease,border-color .2s ease}
.ds-ck,.ds-hab .bd{transition:background-color .2s ease,border-color .2s ease,color .2s ease,transform .16s ${B}}
@media(hover:hover){
.fab:hover{transform:translateY(-2px) scale(1.06);box-shadow:0 10px 26px rgb(0 0 0/.4)}
.fab:hover .ic{transform:rotate(90deg)}
.enkidu-layout nav button:hover .ico>.ic,.enkidu-layout nav button:hover .ico>.ic-today{transform:scale(1.15) rotate(-6deg)}
.tb button:hover .ic{transform:translateY(-1px) scale(1.14)}
.wk-blk:hover,.wk-bar:hover{filter:brightness(1.12);box-shadow:0 2px 8px rgb(0 0 0/.3)}
.cal-chip:hover .d,.wk-chip:hover .d{transform:scale(1.2)}
.ds-card:hover{border-color:color-mix(in srgb,var(--ink) 18%,var(--line))}
}
.fab:active{transform:scale(.92)}
.ghost-out{animation:mx-out .14s ease-in forwards;pointer-events:none!important}
#tasks .task[data-fold-anim=out]{display:grid!important;overflow:hidden;pointer-events:none;animation:mx-fold-out .2s ease-in forwards}
#tasks .task[data-fold-anim=in]{overflow:hidden;animation:mx-fold-in .24s ${E}}
.tag-more,.wx-chip{transition:background-color .15s ease,transform .15s ease,opacity .15s ease}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
const POP='.ctx-menu,.ev-pop,.wx-pop,.cal-quick,.fab-hint,.toast,.ds-menu,.sel-menu';
new MutationObserver(ms=>{
 if(reduce.matches)return;
 for(const m of ms)for(const n of m.removedNodes){
  if(n.nodeType!==1||n.classList.contains('ghost-out')||!n.matches?.(POP)||n.hidden)continue;
  if(n.matches('.fab-hint'))continue;
  const g=n.cloneNode(true);g.classList.add('ghost-out');g.removeAttribute('id');g.setAttribute('inert','');g.setAttribute('aria-hidden','true');
  document.body.append(g);
  g.addEventListener('animationend',()=>g.remove(),{once:true});
  setTimeout(()=>g.remove(),400);
 }
}).observe(document.body,{childList:true});
let userFold=0;
document.addEventListener('click',e=>{if(e.target.closest?.('#tasks .t-fold'))userFold=performance.now();},true);
function watchTasks(){
 const list=document.getElementById('tasks');
 if(!list)return;
 new MutationObserver(ms=>{
  if(reduce.matches||performance.now()-userFold>700)return;
  for(const m of ms){
   const li=m.target;if(!li.matches?.('li.task'))continue;
   const was=m.oldValue!==null,now=li.hasAttribute('data-tfold-hid');
   if(now&&!was)li.dataset.foldAnim='out';
   else if(!now&&was)li.dataset.foldAnim='in';
  }
 }).observe(list,{attributes:true,attributeFilter:['data-tfold-hid'],attributeOldValue:true,subtree:true});
 list.addEventListener('animationend',e=>{
  if(e.animationName==='mx-fold-out'||e.animationName==='mx-fold-in')e.target.removeAttribute('data-fold-anim');
 });
}
watchTasks();
const FLAGS=['data-dashboard','data-calendar','data-notes','data-habits','data-journal'];
new MutationObserver(()=>{
 const f=document.querySelector('.fab');if(!f||reduce.matches)return;
 f.classList.remove('mx-bump');void f.offsetWidth;f.classList.add('mx-bump');
 setTimeout(()=>f.classList.remove('mx-bump'),460);
}).observe(document.body,{attributes:true,attributeFilter:FLAGS});
