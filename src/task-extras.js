import {taskTime} from './task-time.js';
const api=()=>window.enkidu;
const find=id=>api()?.tasks().find(t=>String(t.id)===String(id));
function decorateList(list){
 for(const li of list.querySelectorAll('li.task')){
  if(li.dataset.timed)continue;li.dataset.timed='1';
  const t=find(li.dataset.id);if(!t)continue;const time=taskTime(t);if(!time)continue;
  const due=li.querySelector('.due');
  if(due){due.append(' · '+time);continue;}
  const body=li.querySelector('.task-body');if(!body)continue;
  let meta=body.querySelector('.meta');if(!meta){meta=document.createElement('div');meta.className='meta';body.append(meta);}
  const s=document.createElement('span');s.className='due';s.textContent=time;meta.prepend(s);
 }
}
function decorateCal(root){
 for(const b of root.querySelectorAll('.cal-chip:not([data-timed])')){
  b.dataset.timed='1';const t=find(b.dataset.id);const time=t&&taskTime(t);
  if(time){b.textContent=time+' '+b.textContent;}
 }
 for(const li of root.querySelectorAll('.cal-day li:not([data-timed])')){
  li.dataset.timed='1';const btn=li.querySelector('.t');if(!btn)continue;
  const t=api()?.tasks().find(x=>x.title===btn.textContent&&x.day);const time=t&&taskTime(t);
  if(time)btn.textContent=time+' '+btn.textContent;
 }
}
const list=document.getElementById('tasks');
if(list){new MutationObserver(()=>decorateList(list)).observe(list,{childList:true});decorateList(list);}
const grid=document.querySelector('.cal-grid'),side=document.querySelector('.cal-side');
for(const n of [grid,side])if(n){const root=n.closest('.cal-full')||n;new MutationObserver(()=>decorateCal(root)).observe(n,{childList:true});}
