import './section-ctx.js';
import './reading-font.js';
import './notes-ui.js';
import './todo-ui.js';
import './pdash.js';
import './cal-timeline.js';
const CSS=`html body .fab{width:3.8rem;height:3.8rem;inset-inline-end:2rem;bottom:2rem}
html body .fab .ic{width:1.7rem;height:1.7rem}
@media(max-width:700px){html body .fab{width:4rem;height:4rem;inset-inline-end:1.5rem;bottom:calc(1.6rem + env(safe-area-inset-bottom))}}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
const visible=sel=>document.querySelector(sel);
const ACT={
 dashboard:()=>{const i=visible('main.dash-full:not([hidden]) .ds-add input');if(i){i.scrollIntoView({block:'center'});i.focus();}},
 notes:()=>visible('main.notes-full:not([hidden]) .nt-new')?.click(),
 journal:()=>visible('main.notes-full:not([hidden]) .nt-new')?.click(),
 habits:()=>visible('main.habits-full:not([hidden]) .hb-round')?.click()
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
const TITLES={dashboard:'P\u0159idat \u00fakol na zobrazen\u00fd den',notes:'Nov\u00e1 pozn\u00e1mka',journal:'Dne\u0161n\u00ed z\u00e1znam',habits:'Nov\u00fd n\u00e1vyk'};
let orig=null;
new MutationObserver(()=>{const f=document.querySelector('.fab');if(!f)return;if(orig===null)orig=f.title;const c=cat();f.title=c?TITLES[c]:orig;}).observe(document.body,{attributes:true});
