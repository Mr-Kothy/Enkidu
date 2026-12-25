import {iconNode} from './icons.js';
import {getColor} from './prefs.js';
const CSS=`.pj-dot{display:inline-block;width:.55rem;height:.55rem;border-radius:50%;flex:none;margin-inline-end:.45rem;vertical-align:.05em}.pj-dot[data-none]{display:none}
nav [data-nf]{background:color-mix(in srgb,var(--accent) 18%,transparent)!important;border-radius:var(--r)}
.pj-menu button{display:flex;align-items:center;gap:.45rem}.pj-menu .ic{width:1rem;height:1rem;flex:none}.pj-menu .pj-ck{margin-inline-start:auto}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
export const projects=()=>[...new Set([...document.querySelectorAll('nav [data-ctx=project]')].map(r=>r.dataset.name).filter(Boolean))];
export function dot(name){const i=document.createElement('i');i.className='pj-dot';if(name){i.style.background=getColor('p',name)||'var(--muted)';i.title=name;}else i.dataset.none='';return i;}
export function navTarget(el){
 let r=el?.closest?.('[data-ctx=project]');if(r)return {kind:'project',name:r.dataset.name,row:r};
 r=el?.closest?.('[data-ctx=label]');if(r)return {kind:'label',name:String(r.dataset.name||'').replace(/^@/,''),row:r};
 r=el?.closest?.('nav [data-drop=inbox]');if(r)return {kind:'inbox',name:'',row:r};
 return null;
}
export function rowFor(pr){
 if(pr==='')return document.querySelector('nav [data-drop=inbox]');
 return [...document.querySelectorAll('nav [data-ctx=project]')].find(r=>r.dataset.name===pr)||null;
}
export function mark(row){
 document.querySelectorAll('nav [data-nf]').forEach(x=>x.removeAttribute('data-nf'));
 if(!row)return;(row.matches('button')?row:row.querySelector('button')||row).setAttribute('data-nf','');
}
export function navFilter(nav,isOpen,apply){
 nav.addEventListener('click',e=>{
  if(!isOpen()||!e.isTrusted)return;
  const b=e.target.closest('button');if(!b||b.classList.contains('more-btn'))return;
  const t=navTarget(b);if(!t)return;
  e.preventDefault();e.stopImmediatePropagation();
  apply(t);
  if(matchMedia('(max-width:700px)').matches)document.querySelector('.drawer-backdrop')?.click();
 },true);
}
export function dropOnNav(mime,handler){
 let over=null;
 const clear=()=>{over?.removeAttribute('data-drop-over');over=null;};
 const has=e=>e.dataTransfer&&[...e.dataTransfer.types].includes(mime);
 document.addEventListener('dragover',e=>{
  if(!has(e))return;const t=navTarget(e.target);
  if(!t){clear();return;}
  e.preventDefault();e.dataTransfer.dropEffect='move';
  if(t.row!==over){clear();over=t.row;over.setAttribute('data-drop-over','');}
 },true);
 document.addEventListener('drop',e=>{
  if(!has(e))return;const t=navTarget(e.target);clear();
  if(!t)return;e.preventDefault();e.stopPropagation();handler(t,e.dataTransfer.getData(mime));
 },true);
 document.addEventListener('dragend',clear,true);
}
let menu=null;
const closeMenu=()=>{menu?.remove();menu=null;};
document.addEventListener('pointerdown',e=>{if(menu&&!menu.contains(e.target))closeMenu();},true);
document.addEventListener('keydown',e=>{if(menu&&e.key==='Escape')closeMenu();});
export function pickMenu(anchor,current,onPick){
 closeMenu();
 const m=document.createElement('div');m.className='ctx-menu ctx2 pj-menu';m.setAttribute('role','menu');
 const h=document.createElement('h3');h.textContent='Projekt';m.append(h);
 const names=['',...projects()];if(current&&!names.includes(current))names.push(current);
 for(const n of names){
  const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitemradio');b.setAttribute('aria-checked',String(n===current));
  b.append(n?dot(n):iconNode('inbox'),document.createTextNode(n||'Inbox'));
  if(n===current){const c=iconNode('check');c.classList.add('pj-ck');b.append(c);}
  b.onclick=()=>{closeMenu();onPick(n);};m.append(b);
 }
 m.style.left='0px';m.style.top='0px';document.body.append(m);menu=m;
 const r=anchor.getBoundingClientRect(),w=m.offsetWidth,hh=m.offsetHeight;
 m.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';m.style.top=Math.max(8,Math.min(r.bottom+4,innerHeight-hh-8))+'px';
}
