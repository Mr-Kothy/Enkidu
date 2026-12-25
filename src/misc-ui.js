const CSS=`main.dash-full:not(.pdash) .ds-card:has(.wx-main),main.dash-full:not(.pdash) .ds-card:has(.wx-form),main.dash-full:not(.pdash) .ds-card:has(.ds-loc),main.dash-full:not(.pdash) .ds-card[data-card=weather]{display:none!important}
.wx-pop .ds-card{display:block!important}
.dnd-ghost{position:fixed;top:-1000px;left:-1000px;pointer-events:none;box-sizing:border-box;margin:0;padding:0;list-style:none;border-radius:var(--r,.5rem);background:color-mix(in srgb,var(--card,var(--bg)) 70%,transparent);border:1px solid color-mix(in srgb,var(--line) 70%,transparent);color:var(--ink)}
.dnd-ghost>li,.dnd-ghost>.nt-item{background:transparent!important}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
document.addEventListener('dragstart',e=>{
 const el=e.target instanceof Element?e.target.closest('[data-drag],.nt-item'):null;
 if(!el||!e.dataTransfer)return;
 const r=el.getBoundingClientRect(),clone=el.cloneNode(true);
 clone.removeAttribute('data-dragging');clone.style.margin='0';
 const wrap=document.createElement(el.matches('li')?'ul':'div');
 wrap.id='tasks';wrap.className='ds-list dnd-ghost';wrap.style.width=r.width+'px';
 wrap.append(clone);document.body.append(wrap);
 try{e.dataTransfer.setDragImage(wrap,Math.max(0,e.clientX-r.left),Math.max(0,e.clientY-r.top));}catch{}
 setTimeout(()=>wrap.remove(),0);
},true);
