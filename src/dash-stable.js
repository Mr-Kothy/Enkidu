const CSS=`main.dash-full:not(.pdash) .ds-card:has(.wx-main),main.dash-full:not(.pdash) .ds-card:has(.wx-form),main.dash-full:not(.pdash) .ds-card[data-card=weather]{display:none!important}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
const SKIP='.ev-rep,.tag-more,.wx-chip,.wx-pop';
const ATTR=['data-id','data-past','data-done','data-state','data-priority','data-card','aria-pressed','aria-expanded','disabled'];
const STY='.ds-tl-ev,.ds-tl-now,.ds-tl-a,.ds-row,.ds-hab,.ds-ck,.ds-tl-bar';
function sig(root){
 const out=['<'+root.tagName];
 const w=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{acceptNode:n=>n.nodeType===1&&n.matches(SKIP)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
 let n;
 while((n=w.nextNode())){
  if(n.nodeType===3){out.push(n.nodeValue);continue;}
  out.push('<'+n.tagName);
  for(const a of ATTR)if(n.hasAttribute(a))out.push(a+'='+n.getAttribute(a));
  if(n.matches(STY))out.push(n.getAttribute('style')||'');
 }
 return out.join('\u0001');
}
const sigOf=nodes=>nodes.map(n=>n.nodeType===1?sig(n):n.nodeValue).join('\u0002');
function guard(pane){
 let prev=[...pane.childNodes],busy=false;
 const mo=new MutationObserver(()=>{
  if(busy)return;
  const cur=[...pane.childNodes];
  if(cur.length===prev.length&&cur.every((n,i)=>n===prev[i]))return;
  if(sigOf(cur)===sigOf(prev)){busy=true;pane.replaceChildren(...prev);mo.takeRecords();busy=false;}
  else prev=cur;
 });
 mo.observe(pane,{childList:true});
}
setInterval(()=>{for(const p of document.querySelectorAll('main.dash-full,.cal-qy'))if(!p.__sg){p.__sg=1;guard(p);}},800);
