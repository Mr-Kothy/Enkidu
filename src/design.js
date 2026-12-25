import {iconNode} from './icons.js';
const nav=document.querySelector('.enkidu-layout nav');
/* 1) one type scale: snap every rem font-size in all stylesheets */
const STEPS=[[.77,.72],[.87,.8],[1.01,.92],[1.25,1.1],[1.75,1.4]];
const snap=v=>{for(const [m,s] of STEPS)if(v<m)return s;return v;};
const done=new WeakSet();
function fixRules(rules){
 for(const r of rules){
  if(r.style&&!/(^|[\s,])(html|:root)\s*(,|$)/.test(r.selectorText||'')){
   const fs=r.style.getPropertyValue('font-size').trim(),m=/^(\d*\.?\d+)rem$/.exec(fs);
   if(m){const v=parseFloat(m[1]),s=snap(v);if(s!==v)r.style.setProperty('font-size',s+'rem',r.style.getPropertyPriority('font-size'));}
  }
  if(r.cssRules)fixRules(r.cssRules);
 }
}
function fixSheets(){for(const sh of document.styleSheets){if(done.has(sh))continue;try{fixRules(sh.cssRules);done.add(sh);}catch{}}}
fixSheets();addEventListener('load',fixSheets);
new MutationObserver(fixSheets).observe(document.head,{childList:true});
/* 2) no search buttons except the one in the top bar */
function kill(){
 document.querySelectorAll('.sum-search,.nav-rail').forEach(e=>e.remove());
 if(nav)for(const b of [...nav.children])if(b.matches?.('button')&&b.querySelector('.name')?.textContent==='Hledat')b.remove();
}
kill();
if(nav)new MutationObserver(kill).observe(nav,{childList:true});
/* 3) emoji are always monochrome */
const EMO=/(?:\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*)+|[\u{1F1E6}-\u{1F1FF}]{2}/gu;
const HAS=/\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]/u;
const SKIP='script,style,textarea,option,[contenteditable],.emo';
function wrapEmoji(root){
 if(!root||root.nodeType===8)return;
 const base=root.nodeType===3?root.parentElement:root;
 if(!base||base.closest?.(SKIP))return;
 const list=[];
 if(root.nodeType===3){if(HAS.test(root.data))list.push(root);}
 else{const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>HAS.test(n.data)&&!n.parentElement?.closest(SKIP)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT});let n;while((n=w.nextNode()))list.push(n);}
 for(const n of list){
  const text=n.data,frag=document.createDocumentFragment();let last=0;
  for(const m of text.matchAll(EMO)){
   if(m.index>last)frag.append(text.slice(last,m.index));
   const s=document.createElement('span');s.className='emo';s.textContent=m[0];frag.append(s);last=m.index+m[0].length;
  }
  if(last===0)continue;
  if(last<text.length)frag.append(text.slice(last));
  n.replaceWith(frag);
 }
}
let pend=new Set(),raf=0;
const flush=()=>{raf=0;const p=pend;pend=new Set();for(const n of p)if(n.isConnected)wrapEmoji(n);};
new MutationObserver(ms=>{
 for(const m of ms){if(m.type==='characterData')pend.add(m.target);else for(const n of m.addedNodes)pend.add(n);}
 if(!raf)raf=requestAnimationFrame(flush);
}).observe(document.body,{childList:true,subtree:true,characterData:true});
wrapEmoji(document.body);
/* 4) one dropdown design: replace native <select> with the app menu */
let menu=null,menuFor=null;
const closeMenu=()=>{menu?.remove();menu=null;menuFor=null;};
function openMenu(s,btn){
 if(menu&&menuFor===s){closeMenu();return;}
 closeMenu();
 const m=document.createElement('div');m.className='ctx-menu ctx2 sel-menu';m.setAttribute('role','listbox');
 const addOpt=o=>{
  const b=document.createElement('button');b.type='button';b.setAttribute('role','option');
  const sel=o===s.selectedOptions[0];b.setAttribute('aria-selected',String(sel));
  if(sel)b.append(iconNode('check'));else{const sp=document.createElement('span');sp.style.cssText='display:inline-block;width:1rem;flex:none';b.append(sp);}
  b.append(document.createTextNode(o.textContent.trim()));b.disabled=o.disabled;
  b.onclick=()=>{s.selectedIndex=o.index;s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}));closeMenu();btn.focus();};
  m.append(b);
 };
 for(const c of s.children){
  if(c.tagName==='OPTGROUP'){const h=document.createElement('h3');h.textContent=c.label;m.append(h);for(const o of c.children)addOpt(o);}
  else if(c.tagName==='OPTION')addOpt(c);
 }
 (btn.closest('dialog')||document.body).append(m);menu=m;menuFor=s;
 const r=btn.getBoundingClientRect();m.style.minWidth=r.width+'px';m.style.left='0px';m.style.top='0px';
 const w=m.offsetWidth,h=m.offsetHeight;
 let top=r.bottom+4;if(top+h>innerHeight-8)top=Math.max(8,r.top-h-4);
 m.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';m.style.top=top+'px';
 (m.querySelector('[aria-selected=true]')||m.querySelector('button'))?.focus();
}
function enhance(s){
 if(s.dataset.sel||s.multiple||s.size>1)return;
 s.dataset.sel='1';
 const b=document.createElement('button');b.type='button';b.className='sel-btn';b.setAttribute('aria-haspopup','listbox');
 const lab=document.createElement('span');lab.className='sel-lab';b.append(lab,iconNode('chevron'));
 s.classList.add('sel-native');s.after(b);
 const sync=()=>{lab.textContent=s.selectedOptions[0]?.textContent.trim()||'';b.disabled=s.disabled;const l=s.labels?.[0]?.firstChild?.textContent?.trim();if(l)b.setAttribute('aria-label',l+': '+lab.textContent);};
 sync();s._selSync=sync;
 s.addEventListener('change',sync);
 new MutationObserver(sync).observe(s,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['disabled','selected']});
 b.onclick=()=>openMenu(s,b);
}
const scan=root=>{if(root.nodeType!==1)return;if(root.tagName==='SELECT')enhance(root);root.querySelectorAll?.('select').forEach(enhance);};
scan(document.body);
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)scan(n);}).observe(document.body,{childList:true,subtree:true});
setInterval(()=>{for(const s of document.querySelectorAll('select[data-sel]'))s._selSync?.();},500);
document.addEventListener('pointerdown',e=>{if(menu&&!menu.contains(e.target)&&!e.target.closest?.('.sel-btn'))closeMenu();},true);
document.addEventListener('keydown',e=>{
 if(!menu)return;
 if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeMenu();return;}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){const items=[...menu.querySelectorAll('button:not(:disabled)')],i=items.indexOf(document.activeElement);if(!items.length)return;e.preventDefault();items[(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus();}
},true);
addEventListener('resize',closeMenu);document.addEventListener('scroll',e=>{if(menu&&!menu.contains(e.target))closeMenu();},true);
