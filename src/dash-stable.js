const CSS=`main.dash-full:not(.pdash) .ds-card:has(.wx-main),main.dash-full:not(.pdash) .ds-card:has(.wx-form),main.dash-full:not(.pdash) .ds-card[data-card=weather]{display:none!important}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
const SKIP='.ev-rep,.tag-more,.wx-chip,.wx-pop';
const ATTR=['data-id','data-past','data-done','data-state','data-priority','data-card','aria-pressed','aria-expanded','disabled'];
const STY='.ds-tl-ev,.ds-tl-now,.ds-tl-a,.ds-row,.ds-hab,.ds-ck,.ds-tl-bar';
function walk(n,out){
 if(n.nodeType===3){out.push(n.nodeValue);return;}
 if(n.nodeType!==1||n.matches(SKIP))return;
 out.push('<'+n.tagName);
 for(const a of ATTR)if(n.hasAttribute(a))out.push(a+'='+n.getAttribute(a));
 if(n.matches(STY))out.push(n.getAttribute('style')||'');
 if(n.matches('.ds-row .tm')){
  const row=n.closest('.ds-row'),t=n.textContent.trim();
  out.push(row?.dataset.evx||t==='celý den'?'ALLDAY':t);
  return;
 }
 for(const c of n.childNodes)walk(c,out);
}
const sigOf=nodes=>{const out=[];for(const n of nodes)walk(n,out);return out.join('\u0001');};
const depth=n=>{let d=0;while(n.parentNode){d++;n=n.parentNode;}return d;};
function guard(pane){
 let busy=false;
 const mo=new MutationObserver(ms=>{
  if(busy)return;
  const per=new Map();
  for(const m of ms){
   if(m.type!=='childList'||(!m.removedNodes.length&&!m.addedNodes.length))continue;
   let e=per.get(m.target);if(!e){e={rem:[],add:[]};per.set(m.target,e);}
   e.rem.push(...m.removedNodes);e.add.push(...m.addedNodes);
  }
  const done=[];
  for(const t of [...per.keys()].sort((a,b)=>depth(a)-depth(b))){
   if(!pane.contains(t)||done.some(d=>d.contains(t)))continue;
   const {rem,add}=per.get(t),rem2=rem.filter(n=>!add.includes(n)),add2=add.filter(n=>!rem.includes(n));
   if(!rem2.length||!add2.length)continue;
   const cur=[...t.childNodes];
   if(cur.length!==add2.length||!cur.every((n,i)=>n===add2[i]))continue;
   if(sigOf(add2)!==sigOf(rem2))continue;
   busy=true;t.replaceChildren(...rem2);mo.takeRecords();busy=false;done.push(t);
  }
 });
 mo.observe(pane,{childList:true,subtree:true});
}
setInterval(()=>{for(const p of document.querySelectorAll('main.dash-full,.cal-qy'))if(!p.__sg){p.__sg=1;guard(p);}},800);
