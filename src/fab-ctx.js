import './section-ctx.js';
import './reading-font.js';
import './notes-ui.js';
import './todo-ui.js';
import './pdash.js';
import './wk-fit.js';
import './cal-qy.js';
import './cal-polish.js';
import './cal-mobile.js';
import './cat-memory.js';
import './dash-ui.js';
import './dash-head.js';
import './dash-stable.js';
import './view-menu.js';
import './nav-today.js';
import './misc-ui.js';
import './notes-x.js';
import './multi-select.js';
import './history-nav.js';
import './task-look.js';
import './board.js';
import './fab-extra.js';
import './mob-bar.js';
import './motion-x.js';
import './pomo.js';
const CSS=`html body .fab{width:3.8rem;height:3.8rem;inset-inline-end:2rem;bottom:2rem}
html body .fab .ic{width:1.7rem;height:1.7rem}
@media(max-width:700px){html body .fab{width:4rem;height:4rem;inset-inline-end:1.5rem;bottom:calc(1.6rem + env(safe-area-inset-bottom))}}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
const visible=sel=>document.querySelector(sel);
const ACT={
 dashboard:()=>window.enkiduDashFab?.(),
 notes:()=>visible('main.notes-full:not([hidden]) .nt-new')?.click(),
 journal:()=>visible('main.notes-full:not([hidden]) .nt-new')?.click(),
 habits:()=>visible('main.habits-full:not([hidden]) .hb-round')?.click(),
 pomo:()=>window.enkiduPomo?.toggle()
};
const cat=()=>Object.keys(ACT).find(k=>document.body.dataset[k]==='open');
let down=null,end=null;
window.addEventListener('pointerdown',e=>{if(e.target.closest?.('.fab'))down={x:e.clientX,y:e.clientY};},true);
window.addEventListener('pointerup',e=>{if(down)end={x:e.clientX,y:e.clientY};},true);
window.addEventListener('click',e=>{
 if(!e.target.closest?.('.fab'))return;
 const moved=down&&end&&Math.hypot(end.x-down.x,end.y-down.y)>8;down=end=null;
 const c=cat();if(!c||moved)return;
 e.stopImmediatePropagation();e.preventDefault();ACT[c]();
},true);
const TITLES={dashboard:'Přidat úkol na zobrazený den',notes:'Nová poznámka',journal:'Dnešní záznam',habits:'Nový návyk',pomo:'Start / pauza'};
let orig=null;
new MutationObserver(()=>{const f=document.querySelector('.fab');if(!f)return;if(orig===null)orig=f.title;const c=cat();f.title=c?TITLES[c]:orig;}).observe(document.body,{attributes:true});
