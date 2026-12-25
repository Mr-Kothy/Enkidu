import {taskTime} from './task-time.js';
import {iconNode,PROJECT_ICONS,LEGACY_ICONS} from './icons.js';
import {getDeadline,setDeadline} from './prefs.js';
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
const pad=n=>String(n).padStart(2,'0');
const todayKey=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());};
const fmtShort=k=>{const [y,m,d]=k.split('-').map(Number);return new Intl.DateTimeFormat('cs-CZ',{day:'numeric',month:'numeric'}).format(new Date(y,m-1,d));};
const st=document.createElement('style');st.textContent='.dl{display:inline-flex;align-items:center;gap:.25rem}.dl .ic{width:.8rem;height:.8rem}';document.head.append(st);
function dlChip(k,done,cls){const s=document.createElement('span');s.className=cls||'dl';if(cls)s.classList.add('dl');s.append(iconNode('flag'),document.createTextNode(' '+fmtShort(k)));s.title='Deadline '+k;if(!done&&k<todayKey())s.style.color='var(--danger)';return s;}
function decorateList(list){
 for(const li of list.querySelectorAll('li.task')){
  if(li.dataset.timed)continue;li.dataset.timed='1';
  const t=find(li.dataset.id);if(!t)continue;
  const pc=li.querySelector('.meta .proj');
  if(pc&&t.project){const path=pathOf(t.project);pc.replaceChildren(path);pc.title=path;pc.append(iconNode(iconFor(t.project)));}
  const body=li.querySelector('.task-body');
  const metaOf=()=>{if(!body)return null;let m=body.querySelector('.meta');if(!m){m=document.createElement('div');m.className='meta';body.append(m);}return m;};
  const time=taskTime(t);
  if(time){
   const due=li.querySelector('.due');
   if(due)due.append(' · '+time);
   else{const m=metaOf();if(m){const s=document.createElement('span');s.className='due';s.textContent=time;m.prepend(s);}}
  }
  const dl=getDeadline(t.id);
  if(dl){const m=metaOf();if(m)m.append(dlChip(dl,t.done));}
 }
}
const list=document.getElementById('tasks');
if(list){new MutationObserver(()=>decorateList(list)).observe(list,{childList:true});decorateList(list);}
/* deadline in the task detail dialog */
let cur=null,editing=null;
const byTitle=(title,day,project)=>{const all=(api()?.tasks?.()||[]).filter(t=>t.title===title&&(day===undefined||(t.day||'')===day)&&(project===undefined||(t.project||'')===project));return all.length===1?all[0]:(all.find(t=>cur&&String(t.id)===String(cur.id))||null);};
function hook(){const a=api();if(!a||a.__dl||typeof a.openDetail!=='function')return;const o=a.openDetail.bind(a);a.openDetail=t=>{cur=t;return o(t);};a.__dl=1;}
function attach(dlg){
 const form=dlg.querySelector('form'),view=dlg.querySelector('.td-view'),box=form?.querySelector('.fields');
 if(!form||!view||!box||form.elements.dl)return;
 const lab=document.createElement('label');lab.append('Deadline');const inp=document.createElement('input');inp.type='date';inp.name='dl';lab.append(inp);box.append(lab);
 new MutationObserver(()=>{if(form.hidden)return;editing=byTitle(form.elements.title.value,form.elements.day.value,form.elements.project.value.trim());inp.value=editing?getDeadline(editing.id):'';}).observe(form,{attributes:true,attributeFilter:['hidden']});
 form.addEventListener('submit',()=>{if(editing)setDeadline(editing.id,inp.value);},true);
 new MutationObserver(()=>{
  const chips=view.querySelector('.td-chips');if(!chips||chips.querySelector('.dl'))return;
  const t=byTitle(view.querySelector('h2')?.textContent||'');if(!t)return;
  const k=getDeadline(t.id);if(k)chips.append(dlChip(k,t.done,'td-chip'));
 }).observe(view,{childList:true,subtree:true});
}
const look=()=>{hook();const d=document.querySelector('dialog.td-dialog');if(d)attach(d);};
setInterval(look,700);look();
