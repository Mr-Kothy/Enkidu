import {parseQuickAdd} from './quick-add.js';
import {openTasks,tasksOperation,listProjects,addProject,listSections} from './storage.js';
import {dayKey,sidebar,taskGroups} from './sidebar.js';
import {taskDetail} from './task-detail.js';
import {projectDialog} from './project-dialog.js';
import {runFilter,FilterError} from './filter.js';
const get=id=>document.getElementById(id);
const form=get('add'), quick=get('quick'), status=get('status'), list=get('tasks'), composer=get('composer');
const fields=['title','day','project'];
const report=()=>{status.textContent='Úložiště se nepodařilo načíst nebo zapsat.';};
const FOLD='enkidu-folded';
let tasks=[], projectNames=[], sectionList=[], openProject, folded=new Set();
try{const raw=JSON.parse(localStorage.getItem(FOLD));if(Array.isArray(raw))folded=new Set(raw.filter(x=>typeof x==='string'));}catch{}
const css=document.createElement('style');
css.textContent="#search-box{margin:0 0 1rem}#search-box p{margin:.4rem 0 0;color:var(--muted);font-size:.85rem}#tasks[data-view=search]:empty::after{content:none}";
document.head.append(css);
const searchBox=document.createElement('div');searchBox.id='search-box';searchBox.hidden=true;
searchBox.innerHTML=`<input type='search' aria-label='Hledat úkoly' placeholder='Hledej text nebo filtr, např. p1 & @auto' autocomplete='off'><p role='status'></p>`;
list.before(searchBox);
const searchInput=searchBox.querySelector('input'), searchHint=searchBox.querySelector('p');
searchInput.addEventListener('input',()=>render());
const side=sidebar(()=>{fillDraft();render();if(side.current().kind==='search')searchInput.focus();},()=>openProject?.(),()=>{composer.open=true;quick.focus();});
function fillDraft(){
 const draft=parseQuickAdd(quick.value), view=side.current();
 if(!draft.day&&view.kind==='today')draft.day=dayKey();
 if(!draft.project&&view.kind==='project')draft.project=view.label;
 for(const field of fields)get(field).value=draft[field];
}
form.addEventListener('submit',e=>e.preventDefault());
quick.addEventListener('input',fillDraft);
composer.addEventListener('toggle',()=>{if(composer.open&&!quick.value)fillDraft();});
document.addEventListener('keydown',e=>{
 if(e.key.toLowerCase()==='q'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('input,textarea,select,[contenteditable],dialog')){e.preventDefault();quick.focus();}
});
let db;
const save=task=>tasksOperation(db,'readwrite',s=>s.put(task));
async function update(task){await save(task);tasks=tasks.map(t=>t.id===task.id?task:t);render();}
const detail=taskDetail(async task=>{await update(task);status.textContent='Změny uloženy.';});
openProject=projectDialog(async name=>{
 if(!db)throw new Error('Úložiště není připravené.');
 await addProject(db,name);
 if(!projectNames.includes(name))projectNames.push(name);
 render();
});
function arrange(rows){
 const ids=new Set(rows.map(t=>t.id)), kids=new Map(), roots=[], out=[], seen=new Set();
 for(const t of rows){
  if(t.parentId&&t.parentId!==t.id&&ids.has(t.parentId)){if(!kids.has(t.parentId))kids.set(t.parentId,[]);kids.get(t.parentId).push(t);}
  else roots.push(t);
 }
 const walk=(t,depth)=>{if(seen.has(t.id))return;seen.add(t.id);out.push({task:t,depth});for(const child of kids.get(t.id)||[])walk(child,depth+1);};
 roots.forEach(t=>walk(t,0));
 rows.forEach(t=>walk(t,0));
 return out;
}
function dayInfo(day,today){
 const [y,m,d]=day.split('-').map(Number), now=new Date();
 const tomorrow=dayKey(new Date(now.getFullYear(),now.getMonth(),now.getDate()+1));
 const options={day:'numeric',month:'short'};if(y!==now.getFullYear())options.year='numeric';
 const text=day===today?'Dnes':day===tomorrow?'Zítra':new Intl.DateTimeFormat('cs-CZ',options).format(new Date(y,m-1,d));
 return {text,state:day<today?'overdue':day===today?'today':''};
}
function chip(className,text){const el=document.createElement('span');el.className=className;el.textContent=text;return el;}
function searchGroups(today){
 const q=searchInput.value.trim();searchHint.textContent='';
 if(!q)return [];
 try{
  const lists=runFilter(q,tasks,{today});
  return lists.map((rows,i)=>({label:lists.length>1?`Seznam ${i+1}`:'',rows}));
 }catch(e){
  if(!(e instanceof FilterError))throw e;
  if(/[&|!(),@#\/]/.test(q)){searchHint.textContent=e.message;return [];}
  return [{label:'',rows:runFilter('search: '+q,tasks,{today})[0]}];
 }
}
function render(focusKey){
 side.refresh(tasks,projectNames);
 const view=side.current(), today=dayKey();
 searchBox.hidden=view.kind!=='search';list.dataset.view=view.kind;
 const groups=(view.kind==='search'?searchGroups(today):taskGroups(tasks,view,today,sectionList)).filter(group=>group.rows.length||group.keepEmpty);
 if(view.kind==='search'&&searchInput.value.trim()&&!groups.length&&!searchHint.textContent)searchHint.textContent='Nic nenalezeno.';
 const progress=new Map(), names=new Map(tasks.map(t=>[t.id,t.title]));
 for(const t of tasks){if(!t.parentId)continue;const p=progress.get(t.parentId)||{done:0,total:0};p.total++;if(t.done)p.done++;progress.set(t.parentId,p);}
 list.replaceChildren();
 for(const {label:groupLabel,rows} of groups){
  const key=`${view.kind}:${view.label}:${groupLabel}`, isFolded=folded.has(key);
  if(groupLabel){
   const head=document.createElement('li'), toggle=document.createElement('button'), h=document.createElement('h2');
   head.className='section-head';toggle.type='button';toggle.className='fold';toggle.dataset.key=key;toggle.textContent='⌄';
   toggle.setAttribute('aria-expanded',String(!isFolded));toggle.setAttribute('aria-label',(isFolded?'Rozbalit: ':'Sbalit: ')+groupLabel);
   toggle.onclick=()=>{if(isFolded)folded.delete(key);else folded.add(key);try{localStorage.setItem(FOLD,JSON.stringify([...folded]));}catch{}render(key);};
   h.textContent=groupLabel;head.append(toggle,h,chip('count',String(rows.length)));list.append(head);
  }
  if(isFolded)continue;
  for(const {task,depth} of arrange(rows)){
   const li=document.createElement('li'), box=document.createElement('input'), body=document.createElement('div'), title=document.createElement('button'), meta=document.createElement('div'), sub=progress.get(task.id);
   li.className='task';li.dataset.priority=String(task.priority??4);if(task.done)li.dataset.done='';
   li.style.paddingInlineStart=Math.min(depth,5)*1.7+'rem';
   box.type='checkbox';box.className='check';box.checked=task.done;box.setAttribute('aria-label',(task.done?'Znovu otevřít: ':'Dokončit: ')+task.title);
   title.type='button';title.className='title';title.textContent=task.title;title.onclick=()=>detail(task);
   meta.className='meta';
   if(task.day){const info=dayInfo(task.day,today),due=chip('due','📅 '+info.text);if(info.state)due.dataset.state=info.state;meta.append(due);}
   if(sub)meta.append(chip('sub',`⤷ ${sub.done}/${sub.total}`));
   if(depth===0&&task.parentId&&names.has(task.parentId))meta.append(chip('sub','↳ '+names.get(task.parentId)));
   for(const tag of task.tags||[])meta.append(chip('tag','🏷 '+String(tag).replace(/^@/,'')));
   if(task.project&&view.kind!=='project')meta.append(chip('proj',task.project+' #'));
   box.onchange=async()=>{box.disabled=true;const updated={...task,done:box.checked};try{await update(updated);status.textContent=updated.done?'Úkol přesunut do Hotové.':'Úkol znovu otevřen.';}catch{box.checked=task.done;report();}finally{box.disabled=false;}};
   body.append(title);if(meta.childNodes.length)body.append(meta);li.append(box,body);list.append(li);
  }
 }
 if(focusKey)[...list.querySelectorAll('.fold')].find(b=>b.dataset.key===focusKey)?.focus();
}
try{
 db=await openTasks();tasks=(await tasksOperation(db,'readonly',s=>s.getAll())).reverse();
 try{projectNames=await listProjects(db);}catch{status.textContent='Seznam projektů se nepodařilo načíst.';}
 try{sectionList=await listSections(db);}catch{status.textContent='Sekce se nepodařilo načíst.';}
 render();fillDraft();
 form.addEventListener('submit',async()=>{
  const task=Object.fromEntries(fields.map(key=>[key,get(key).value.trim()]));if(!task.title)return;
  const button=form.querySelector('button');button.disabled=true;
  try{const added={...task,done:false,bodyMarkdown:''};const id=await save(added);tasks.unshift({...added,id});form.reset();render();fillDraft();status.textContent='Úkol uložen.';quick.focus();}catch{report();}finally{button.disabled=false;}
 });
}catch{report();}
