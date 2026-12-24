import {taskTime} from './task-time.js';
import {iconNode,PROJECT_ICONS,LEGACY_ICONS} from './icons.js';
const api=()=>window.enkidu;
const find=id=>api()?.tasks().find(t=>String(t.id)===String(id));
const icons=()=>{try{const a=JSON.parse(localStorage.getItem('enkidu-project-icons'));return a&&typeof a==='object'&&!Array.isArray(a)?a:{};}catch{return {};}};
const iconFor=n=>{const v=icons()[n];return PROJECT_ICONS.includes(v)?v:(LEGACY_ICONS[v]||'hash');};
function pathOf(name){
 const by=new Map((api()?.projects?.()||[]).map(r=>[r.name,r]));
 const out=[name],seen=new Set([name]);let p=by.get(name)?.parent;
 while(p&&!seen.has(p)){out.unshift(p);seen.add(p);p=by.get(p)?.parent;}
 return out.join('/');
}
function decorateList(list){
 for(const li of list.querySelectorAll('li.task')){
  if(li.dataset.timed)continue;li.dataset.timed='1';
  const t=find(li.dataset.id);if(!t)continue;
  const pc=li.querySelector('.meta .proj');
  if(pc&&t.project){const path=pathOf(t.project);pc.replaceChildren(path);pc.title=path;pc.append(iconNode(iconFor(t.project)));}
  const time=taskTime(t);if(!time)continue;
  const due=li.querySelector('.due');
  if(due){due.append(' · '+time);continue;}
  const body=li.querySelector('.task-body');if(!body)continue;
  let meta=body.querySelector('.meta');if(!meta){meta=document.createElement('div');meta.className='meta';body.append(meta);}
  const s=document.createElement('span');s.className='due';s.textContent=time;meta.prepend(s);
 }
}
const list=document.getElementById('tasks');
if(list){new MutationObserver(()=>decorateList(list)).observe(list,{childList:true});decorateList(list);}
