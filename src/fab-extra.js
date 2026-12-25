import {getCalView} from './prefs.js';
const pad=n=>String(n).padStart(2,'0');
const CSS=`.fab{contain:layout style;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none}
.fab.dragging{will-change:transform;transition:none!important;box-shadow:0 8px 18px rgb(0 0 0/.4)}
.fab-hint{contain:layout style;transition:none}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
const fabEl=()=>document.querySelector('.fab');
const dragging=()=>!!fabEl()?.classList.contains('dragging');
let pid=1,swallowUntil=0;
window.addEventListener('pointerdown',e=>{if(e.target.closest?.('.fab'))pid=e.pointerId;},true);
function cancelDrag(){
 const f=fabEl();
 if(!f||!f.classList.contains('dragging'))return false;
 try{f.releasePointerCapture(pid);}catch{}
 f.dispatchEvent(new PointerEvent('pointercancel',{pointerId:pid,bubbles:true}));
 swallowUntil=Date.now()+1500;
 return true;
}
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&cancelDrag()){e.preventDefault();e.stopImmediatePropagation();}},true);
window.addEventListener('contextmenu',e=>{
 if(!dragging())return;
 e.preventDefault();
 if(e.pointerType==='touch'||e.pointerType==='pen')return;
 e.stopImmediatePropagation();cancelDrag();
},true);
window.addEventListener('mousedown',e=>{if(e.button===2&&dragging()){e.preventDefault();e.stopImmediatePropagation();cancelDrag();}},true);
window.addEventListener('click',e=>{if(Date.now()<swallowUntil&&e.target.closest?.('.fab')){e.preventDefault();e.stopImmediatePropagation();}},true);
window.addEventListener('pointermove',e=>{
 if(document.body.dataset.calendar!=='open'||!dragging())return;
 const col=document.elementsFromPoint(e.clientX,e.clientY).map(n=>n.closest?.('.wk-col')).find(Boolean);
 if(!col)return;
 const r=col.getBoundingClientRect(),v=getCalView(),R0=v.only?v.start*60:0,R1=v.only?v.end*60:1440;
 if(!r.height)return;
 const m=Math.max(R0,Math.min(R1-15,Math.round((R0+(e.clientY-r.top)/r.height*(R1-R0))/15)*15));
 const t=pad(Math.floor(m/60))+':'+pad(m%60);
 requestAnimationFrame(()=>{const h=document.querySelector('.fab-hint');if(h&&!/ · \d\d:\d\d$/.test(h.textContent))h.textContent+=' · '+t;});
},true);
