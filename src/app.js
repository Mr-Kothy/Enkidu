import {parseQuickAdd} from './quick-add.js';
import {openTasks,tasksOperation,listProjects,addProject} from './storage.js';
import {dayKey,sidebar,taskGroups} from './sidebar.js';
import {taskDetail} from './task-detail.js';
import {projectDialog} from './project-dialog.js';
const get=id=>document.getElementById(id);
const form=get('add'), quick=get('quick'), status=get('status'), list=get('tasks'), composer=get('composer');
const fields=['title','day','project'];
const report=()=>{status.textContent='Úložiště se nepodařilo načíst nebo zapsat.';};
let tasks=[], projectNames=[], openProject;
const side=sidebar(()=>{fillDraft();render();},()=>openProject?.());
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
function render(){
 side.refresh(tasks,projectNames);
 const groups=taskGroups(tasks,side.current()).filter(group=>group.rows.length);
 const progress=new Map(), names=new Map(tasks.map(t=>[t.id,t.title]));
 for(const t of tasks){if(!t.parentId)continue;const p=progress.get(t.parentId)||{done:0,total:0};p.total++;if(t.done)p.done++;progress.set(t.parentId,p);}
 list.replaceChildren();
 for(const {label:groupLabel,rows} of groups){
  if(groupLabel){const section=document.createElement('li'),heading=document.createElement('h2');heading.textContent=groupLabel;section.append(heading);list.append(section);}
  for(const {task,depth} of arrange(rows)){
   const li=document.createElement('li'), box=document.createElement('input'), title=document.createElement('button'), meta=document.createElement('small'), sub=progress.get(task.id);
   li.style.cssText='display:flex;align-items:center;gap:.45rem;flex-wrap:wrap;padding-inline-start:'+Math.min(depth,5)*1.5+'rem';
   box.type='checkbox';box.checked=task.done;box.setAttribute('aria-label',(task.done?'Znovu otevřít: ':'Dokončit: ')+task.title);
   title.type='button';title.textContent=task.title;title.style.cssText='border:0;background:transparent;text-align:left;overflow-wrap:anywhere;min-width:0';
   if(task.done)title.style.textDecoration='line-through';title.onclick=()=>detail(task);
   meta.textContent=[task.day,task.project&&'#'+task.project,sub&&`${sub.done}/${sub.total} podúkolů`,depth===0&&task.parentId&&names.has(task.parentId)&&'↳ '+names.get(task.parentId)].filter(Boolean).join(' · ');
   box.onchange=async()=>{box.disabled=true;const updated={...task,done:box.checked};try{await update(updated);status.textContent=updated.done?'Úkol přesunut do Hotové.':'Úkol znovu otevřen.';}catch{box.checked=task.done;report();}finally{box.disabled=false;}};
   li.append(box,title,meta);list.append(li);
  }
 }
}
try{
 db=await openTasks();tasks=(await tasksOperation(db,'readonly',s=>s.getAll())).reverse();
 try{projectNames=await listProjects(db);}catch{status.textContent='Seznam projektů se nepodařilo načíst.';}
 render();fillDraft();
 form.addEventListener('submit',async()=>{
  const task=Object.fromEntries(fields.map(key=>[key,get(key).value.trim()]));if(!task.title)return;
  const button=form.querySelector('button');button.disabled=true;
  try{const added={...task,done:false,bodyMarkdown:''};const id=await save(added);tasks.unshift({...added,id});form.reset();render();fillDraft();status.textContent='Úkol uložen.';quick.focus();}catch{report();}finally{button.disabled=false;}
 });
}catch{report();}
