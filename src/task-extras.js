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
const list=document.getElementById('tasks');
if(list){new MutationObserver(()=>decorateList(list)).observe(list,{childList:true});decorateList(list);}
