import {openTasks,tasksOperation,addProject,moveProject,saveProjectOrder,addSection,listProjectRows,listSections,listFilters,saveFilter,deleteFilter} from './storage.js';
import {deleteTasks,deleteProjects,renameProject} from './storage-ext.js';
import {contextMenu} from './context-menu.js';
import {dayKey,sidebar,taskGroups} from './sidebar.js';
import {icon,iconNode} from './icons.js';
import {getColor,setColor} from './prefs.js';
import {taskDetail} from './task-detail.js';
import {projectDialog} from './project-dialog.js';
import {runFilter,FilterError} from './filter.js';
import {taskOverlay,quickDates} from './task-overlay.js';
import {nextOccurrence} from './recurrence.js';
import {enableDnd,planMove,subtreeIds} from './dnd.js';
import {filterDialog} from './filter-dialog.js';
const get=id=>document.getElementById(id);
const status=get('status'), list=get('tasks');
const report=()=>{status.textContent='Úložiště se nepodařilo načíst nebo zapsat.';};
const FOLD='enkidu-folded';
let tasks=[], projectRows=[], sectionList=[], filterList=[], openProject, openFilter, overlay, folded=new Set();
const byPosition=list=>list.sort((x,y)=>(x.position??0)-(y.position??0));
const fullRows=()=>{const names=new Set(projectRows.map(p=>p.name));return [...projectRows,...[...new Set(tasks.map(t=>t.project).filter(Boolean))].filter(n=>!names.has(n)).map(name=>({name,parent:null,position:0}))];};
const allProjects=()=>[...new Set([...projectRows.map(p=>p.name),...tasks.map(t=>t.project)].filter(Boolean))];
try{const raw=JSON.parse(localStorage.getItem(FOLD));if(Array.isArray(raw))folded=new Set(raw.filter(x=>typeof x==='string'));}catch{}
const SORTK='enkidu-sort';
let sorts={};
try{const o=JSON.parse(localStorage.getItem(SORTK));if(o&&typeof o==='object'&&!Array.isArray(o))sorts=o;}catch{}
const SORTS=[['manual','Ruční pořadí'],['date','Podle termínu'],['priority','Podle priority'],['az','Název A–Z'],['za','Název Z–A'],['new','Nejnovější první']];
const cs=(a,b)=>String(a).localeCompare(String(b),'cs');
const idDesc=(a,b)=>{const x=Number(a.id),y=Number(b.id);return Number.isFinite(x)&&Number.isFinite(y)?y-x:cs(b.id,a.id);};
const byPos=(a,b)=>(a.position??0)-(b.position??0);
function sortRows(rows,mode){
 const f={date:(a,b)=>(a.day?(b.day?cs(a.day,b.day):-1):(b.day?1:0))||byPos(a,b),priority:(a,b)=>((a.priority??4)-(b.priority??4))||byPos(a,b),az:(a,b)=>cs(a.title,b.title),za:(a,b)=>cs(b.title,a.title),new:idDesc}[mode];
 return f?[...rows].sort(f):rows;
}
function sortIcon(){
 const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
 s.setAttribute('class','ic');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.8');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.setAttribute('aria-hidden','true');
 p.setAttribute('d','M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3');s.append(p);return s;
}
let sortMenu=null,sortAnchor=null;
const closeSort=()=>{sortMenu?.remove();sortMenu=null;sortAnchor=null;};
function openSort(btn,key){
 if(sortMenu&&sortAnchor===btn){closeSort();return;}
 closeSort();
 const m=document.createElement('div');m.className='ctx-menu ctx2';m.setAttribute('role','menu');
 const h=document.createElement('h3');h.textContent='Řazení v sekci';m.append(h);
 const cur=sorts[key]||'manual';
 for(const [id,label] of SORTS){
  const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');
  if(id===cur)b.append(iconNode('check'));else{const sp=document.createElement('span');sp.style.cssText='display:inline-block;width:1.1rem;flex:none';b.append(sp);}
  b.append(document.createTextNode(label));
  b.onclick=()=>{if(id==='manual')delete sorts[key];else sorts[key]=id;try{localStorage.setItem(SORTK,JSON.stringify(sorts));}catch{}closeSort();render();};
  m.append(b);
 }
 m.style.left='0px';m.style.top='0px';document.body.append(m);sortMenu=m;sortAnchor=btn;
 const r=btn.getBoundingClientRect(),w=m.offsetWidth,hh=m.offsetHeight;
 m.style.left=Math.max(8,Math.min(r.right-w,innerWidth-w-8))+'px';
 m.style.top=Math.max(8,Math.min(r.bottom+4,innerHeight-hh-8))+'px';
 m.querySelector('button')?.focus({preventScroll:true});
}
document.addEventListener('pointerdown',e=>{if(sortMenu&&!sortMenu.contains(e.target)&&!e.target.closest?.('.sort-btn'))closeSort();},true);
document.addEventListener('keydown',e=>{if(sortMenu&&e.key==='Escape')closeSort();});
addEventListener('resize',closeSort);
const expandSearch=q=>q.split(/([&|!(),])/).map(p=>/^\s*[@#\/]/.test(p)&&!p.includes('*')?p.replace(/(\s*)$/,'*$1'):p).join('');
const css=document.createElement('style');
css.textContent="#search-box{margin:0 0 1rem}#search-box p{margin:.4rem 0 0;color:var(--muted);font-size:.85rem}#tasks[data-view=search]:empty::after{content:none}";
document.head.append(css);
const searchBox=document.createElement('div');searchBox.id='search-box';searchBox.hidden=true;
searchBox.innerHTML=`<input type='search' aria-label='Hledat úkoly' placeholder='Hledej text nebo filtr, např. p1 & @auto' autocomplete='off'><p role='status'></p>`;
list.before(searchBox);
const viewSub=document.createElement('p');viewSub.className='view-sub';viewSub.hidden=true;document.querySelector('main h1').after(viewSub);
const searchInput=searchBox.querySelector('input'), searchHint=searchBox.querySelector('p');
searchInput.addEventListener('input',()=>render());
const side=sidebar(()=>{render();if(side.current().kind==='search')searchInput.focus();},()=>openProject?.(),()=>overlay?.open(),{add:()=>openFilter?.(null),edit:name=>openFilter?.(filterList.find(f=>f.name===name))});
document.addEventListener('keydown',e=>{
 if(e.key.toLowerCase()==='q'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('input,textarea,select,[contenteditable],dialog')&&!document.querySelector('dialog[open]')&&document.body.dataset.calendar!=='open'){e.preventDefault();overlay?.open();}
});
let db;
const save=task=>tasksOperation(db,'readwrite',s=>s.put(task));
overlay=taskOverlay({
 context:()=>{const view=side.current();return {projects:allProjects(),projectRows:fullRows(),sections:sectionList,tasks,defaults:{day:view.kind==='today'?dayKey():'',project:view.kind==='project'?view.label:'',tags:view.kind==='label'?[view.label]:[]}};},
 save:async task=>{const id=await save(task);tasks.unshift({...task,id});byPosition(tasks);render();status.textContent='Úkol uložen.';}
});
get('open-add').onclick=()=>overlay.open();
async function update(task){await save(task);tasks=tasks.map(t=>t.id===task.id?task:t);render();}
const detail=taskDetail(async task=>{await update(task);status.textContent='Změny uloženy.';});
openProject=projectDialog(async (name,parent)=>{
 if(!db)throw new Error('Úložiště není připravené.');
 const max=Math.max(0,...projectRows.filter(r=>(r.parent||null)===(parent||null)).map(r=>r.position??0)), position=max>0?max+1024:0;
 await addProject(db,name,parent,position);
 if(!projectRows.some(p=>p.name===name))projectRows.push({name,parent:parent||null,position});
 render();
},allProjects);
openFilter=filterDialog({
 names:()=>filterList.map(f=>f.name),
 check:q=>{runFilter(q,[],{today:dayKey()});},
 save:async (f,old)=>{
  const position=old?(old.position??0):Math.max(0,...filterList.map(x=>x.position??0))+1024;
  const id=await saveFilter(db,{id:f.id,name:f.name,query:f.query,position});
  const row={id,name:f.name,query:f.query,position},i=filterList.findIndex(x=>x.id===id);
  if(i>=0)filterList[i]=row;else filterList.push(row);
  filterList.sort((x,y)=>(x.position??0)-(y.position??0));
  const cur=side.current();if(old&&cur.kind==='filter'&&cur.label===old.name)side.select('filter',f.name);
  render();status.textContent='Filtr uložen.';
 },
 remove:async f=>{
  await deleteFilter(db,f.id);filterList=filterList.filter(x=>x.id!==f.id);
  const cur=side.current();if(cur.kind==='filter'&&cur.label===f.name)side.select('inbox','Inbox');
  render();status.textContent='Filtr smazán.';
 }
});
const moveState=()=>({tasks,projectRows:fullRows(),sections:sectionList,filters:filterList,today:dayKey()});
async function applyMove(plan){
 if(plan.type==='project'){
  await moveProject(db,plan.name,plan.parent);
  const row=projectRows.find(r=>r.name===plan.name);
  if(row)row.parent=plan.parent;else projectRows.push({name:plan.name,parent:plan.parent,position:0});
  status.textContent=plan.parent?`Projekt „${plan.name}“ přesunut pod „${plan.parent}“.`:`Projekt „${plan.name}“ je nyní hlavní projekt.`;
  render();return;
 }
 if(plan.type==='projectOrder'){
  await saveProjectOrder(db,plan.updates);
  for(const u of plan.updates){const row=projectRows.find(r=>r.name===u.name);if(row){row.parent=u.parent;row.position=u.position;}else projectRows.push({name:u.name,parent:u.parent,position:u.position});}
  status.textContent='Pořadí projektů změněno.';render();return;
 }
 if(plan.type==='sectionOrder'){
  for(const u of plan.updates)await addSection(db,{project:u.project,name:u.name,position:u.position});
  for(const u of plan.updates){const s=sectionList.find(x=>x.project===u.project&&x.name===u.name);if(s)s.position=u.position;}
  byPosition(sectionList);status.textContent='Pořadí sekcí změněno.';render();return;
 }
 if(plan.type==='filterOrder'){
  for(const u of plan.updates)await saveFilter(db,u);
  for(const u of plan.updates){const f=filterList.find(x=>x.id===u.id);if(f)f.position=u.position;}
  filterList.sort((x,y)=>(x.position??0)-(y.position??0));status.textContent='Pořadí filtrů změněno.';render();return;
 }
 if(plan.type==='self'){await update({...plan.task,...plan.patch});status.textContent='Úkol upraven.';return;}
 const ids=subtreeIds(tasks,plan.task.id), changed=[];
 if(plan.type==='place'){
  for(const t of tasks){
   const inTree=ids.has(String(t.id)), position=plan.positions.get(String(t.id));
   if(!inTree&&position===undefined)continue;
   const next={...t};
   if(inTree){next.project=plan.project;next.section=plan.section;}
   if(String(t.id)===String(plan.task.id))next.parentId=plan.parentId;
   if(position!==undefined)next.position=position;
   changed.push(next);
  }
 }else{
  for(const t of tasks){
   if(!ids.has(String(t.id)))continue;
   const next={...t,project:plan.project,section:plan.section};
   if(String(t.id)===String(plan.task.id)&&t.parentId!=null){const parent=tasks.find(p=>String(p.id)===String(t.parentId));if(parent&&(parent.project||'')!==plan.project)next.parentId=null;}
   changed.push(next);
  }
 }
 for(const t of changed)await save(t);
 const byId=new Map(changed.map(t=>[String(t.id),t]));
 tasks=byPosition(tasks.map(t=>byId.get(String(t.id))||t));render();
 status.textContent=plan.type==='place'?'Pořadí úkolů změněno.':changed.length>1?`Přesunuto: ${changed.length} úkolů (včetně podúkolů).`:'Úkol přesunut.';
}
enableDnd({
 plan:(drag,target)=>planMove(drag,target,moveState()),
 onDrop:async plan=>{try{await applyMove(plan);}catch{report();}}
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
function chip(className,text,ic){const el=document.createElement('span');el.className=className;if(ic)el.append(iconNode(ic));if(text)el.append(text);return el;}
function searchGroups(today){
 const q=searchInput.value.trim();searchHint.textContent='';
 if(!q)return [];
 try{
  const lists=runFilter(expandSearch(q),tasks,{today});
  return lists.map((rows,i)=>({label:lists.length>1?`Seznam ${i+1}`:'',rows}));
 }catch(e){
  if(!(e instanceof FilterError))throw e;
  if(/[&|!(),@#\/]/.test(q)){searchHint.textContent=e.message;return [];}
  return [{label:'',rows:runFilter('search: '+q,tasks,{today})[0]}];
 }
}
function filterGroups(name,today){
 const f=filterList.find(x=>x.name===name);if(!f)return [];
 try{const lists=runFilter(f.query,tasks,{today});return lists.map((rows,i)=>({label:lists.length>1?`Seznam ${i+1}`:'',rows}));}
 catch(e){if(!(e instanceof FilterError))throw e;status.textContent='Filtr „'+name+'“: '+e.message;return [];}
}
function render(focusKey){
 closeSort();
 side.refresh(tasks,projectRows,filterList);
 const view=side.current(), today=dayKey();
 searchBox.hidden=view.kind!=='search';list.dataset.view=view.kind;
 if(view.kind==='project'||view.kind==='inbox'){list.dataset.drop='section';list.dataset.project=view.kind==='project'?view.label:'';list.dataset.section='';}
 else{delete list.dataset.drop;delete list.dataset.project;delete list.dataset.section;}
 const groups=(view.kind==='search'?searchGroups(today):view.kind==='filter'?filterGroups(view.label,today):taskGroups(tasks,view,today,sectionList,projectRows)).filter(group=>group.rows.length||group.keepEmpty);
 if(view.kind==='search'&&searchInput.value.trim()&&!groups.length&&!searchHint.textContent)searchHint.textContent='Nic nenalezeno.';
 if(view.kind==='today'){const n=groups.reduce((sum,g)=>sum+g.rows.length,0);viewSub.textContent=n+' '+(n===1?'úkol':n>=2&&n<=4?'úkoly':'úkolů');viewSub.hidden=false;}else viewSub.hidden=true;
 const progress=new Map(), names=new Map(tasks.map(t=>[t.id,t.title]));
 for(const t of tasks){if(!t.parentId)continue;const p=progress.get(t.parentId)||{done:0,total:0};p.total++;if(t.done)p.done++;progress.set(t.parentId,p);}
 list.replaceChildren();
 for(const {label:groupLabel,rows,drop,sortable} of groups){
  const key=`${view.kind}:${view.label}:${groupLabel}`, isFolded=folded.has(key);
  if(groupLabel){
   const head=document.createElement('li'), toggle=document.createElement('button'), h=document.createElement('h2');
   head.className='section-head';if(drop){head.dataset.drop='section';head.dataset.project=drop.project;head.dataset.section=drop.section;if(sortable){head.draggable=true;head.dataset.drag='section';head.dataset.id=JSON.stringify([drop.project,drop.section]);}}toggle.type='button';toggle.className='fold';toggle.dataset.key=key;toggle.innerHTML=icon('chevron');
   toggle.setAttribute('aria-expanded',String(!isFolded));toggle.setAttribute('aria-label',(isFolded?'Rozbalit: ':'Sbalit: ')+groupLabel);
   toggle.onclick=()=>{if(isFolded)folded.delete(key);else folded.add(key);try{localStorage.setItem(FOLD,JSON.stringify([...folded]));}catch{}render(key);};
   h.textContent=groupLabel;head.append(toggle,h,chip('count',String(rows.length)));
   const sb=document.createElement('button'), mode=sorts[key]||'manual';
   sb.type='button';sb.className='sort-btn';sb.append(sortIcon());if(mode!=='manual')sb.dataset.active='';
   sb.title='Řazení: '+(SORTS.find(x=>x[0]===mode)?.[1]||'');sb.setAttribute('aria-label','Řazení úkolů v sekci '+groupLabel);sb.setAttribute('aria-haspopup','menu');
   sb.onclick=e=>{e.stopPropagation();openSort(sb,key);};
   head.append(sb);list.append(head);
  }
  if(isFolded)continue;
  for(const {task,depth} of arrange(groupLabel?sortRows(rows,sorts[key]):rows)){
   const li=document.createElement('li'), box=document.createElement('input'), body=document.createElement('div'), title=document.createElement('button'), meta=document.createElement('div'), sub=progress.get(task.id);
   li.className='task';li.draggable=true;li.dataset.drag='task';li.dataset.drop='task';li.dataset.id=String(task.id);li.dataset.priority=String(task.priority??4);if(task.done)li.dataset.done='';
   li.style.paddingInlineStart=Math.min(depth,5)*1.7+'rem';
   box.type='checkbox';box.className='check';box.checked=task.done;box.setAttribute('aria-label',(task.done?'Znovu otevřít: ':'Dokončit: ')+task.title);
   title.type='button';title.className='title';title.textContent=task.title;title.onclick=()=>detail(task);
   meta.className='meta';
   if(task.day){const info=dayInfo(task.day,today),due=chip('due',info.text,'calendar');if(info.state)due.dataset.state=info.state;meta.append(due);}
   if(task.recurrence){const rec=chip('rec','','repeat');rec.title=task.recurrence;meta.append(rec);}
   if(sub)meta.append(chip('sub',`${sub.done}/${sub.total}`,'subtask'));
   if(depth===0&&task.parentId&&names.has(task.parentId))meta.append(chip('sub',names.get(task.parentId),'subtask'));
   const tagsBox=document.createElement('div');tagsBox.className='tags';
   for(const tag of task.tags||[]){const nm=String(tag).replace(/^@/,''),tc=chip('tag',nm,'tag'),col=getColor('t',nm);if(col)tc.style.color=col;tagsBox.append(tc);}
   if(task.project&&view.kind!=='project'){const pc=chip('proj',task.project+' #'),col=getColor('p',task.project);if(col)pc.style.color=col;meta.append(pc);}
   box.onchange=async()=>{
    box.disabled=true;
    try{
     if(box.checked&&task.recurrence){
      let next='';try{next=nextOccurrence(task.recurrence,task.day,today);}catch{}
      if(next){await update({...task,day:next});status.textContent='Opakující se úkol posunut na '+dayInfo(next,today).text+'.';return;}
     }
     const updated={...task,done:box.checked};await update(updated);status.textContent=updated.done?'Úkol přesunut do Hotové.':'Úkol znovu otevřen.';
    }catch{box.checked=task.done;report();}finally{box.disabled=false;}
   };
   body.className='task-body';body.append(title);if(tagsBox.childNodes.length)body.append(tagsBox);if(meta.childNodes.length)body.append(meta);li.append(box,body);list.append(li);
  }
 }
 if(view.kind==='project'){
  const li=document.createElement('li');li.className='add-section';
  const btn=document.createElement('button');btn.type='button';btn.className='add-section-btn';btn.append(iconNode('plus'),'Přidat oddíl');
  btn.onclick=()=>{
   const form=document.createElement('form'),inp=document.createElement('input'),ok=document.createElement('button'),no=document.createElement('button');
   form.className='add-section-form';inp.maxLength=120;inp.placeholder='Název oddílu';inp.setAttribute('aria-label','Název oddílu');
   ok.type='submit';ok.textContent='Přidat';no.type='button';no.textContent='Zrušit';no.onclick=()=>render();
   form.append(inp,no,ok);li.replaceChildren(form);inp.focus();
   form.onsubmit=async e=>{
    e.preventDefault();const name=inp.value.trim();if(!name)return;
    if(sectionList.some(s=>s.project===view.label&&s.name.toLocaleLowerCase('cs')===name.toLocaleLowerCase('cs'))){status.textContent='Oddíl s tímto názvem už v projektu je.';inp.focus();return;}
    ok.disabled=true;
    try{const position=Math.max(0,...sectionList.filter(s=>s.project===view.label).map(s=>s.position??0))+1024;await addSection(db,{project:view.label,name,position});sectionList.push({project:view.label,name,position});status.textContent='Oddíl přidán.';render();}
    catch{ok.disabled=false;status.textContent='Oddíl se nepodařilo uložit.';}
   };
  };
  li.append(btn);list.append(li);
 }
 if(focusKey)[...list.querySelectorAll('.fold')].find(b=>b.dataset.key===focusKey)?.focus();
}
async function reloadAll(){
 tasks=byPosition((await tasksOperation(db,'readonly',s=>s.getAll())).reverse());
 try{projectRows=await listProjectRows(db);}catch{}
 try{sectionList=await listSections(db);}catch{}
 render();
}
contextMenu({
 iconNode,quickDates,dayKey,getColor,setColor,
 tasks:()=>tasks,projects:()=>fullRows(),sections:()=>sectionList,
 say:t=>{status.textContent=t;},
 openDetail:t=>detail(t),openProject:p=>openProject(p),
 patch:async(t,p)=>{await update({...t,...p});},
 save:t=>save(t),remove:ids=>deleteTasks(db,ids),
 removeProject:async(names,ids)=>{if(ids.length)await deleteTasks(db,ids);await deleteProjects(db,names);},
 rename:(a,b)=>renameProject(db,a,b),setParent:(n,p)=>moveProject(db,n,p),
 addSection:(p,n)=>addSection(db,{project:p,name:n,position:Math.max(0,...sectionList.filter(s=>s.project===p).map(s=>s.position??0))+1024}),
 reload:reloadAll
});
try{
 db=await openTasks();tasks=byPosition((await tasksOperation(db,'readonly',s=>s.getAll())).reverse());
 try{projectRows=await listProjectRows(db);}catch{status.textContent='Seznam projektů se nepodařilo načíst.';}
 try{sectionList=await listSections(db);}catch{status.textContent='Sekce se nepodařilo načíst.';}
 try{filterList=await listFilters(db);}catch{status.textContent='Filtry se nepodařilo načíst.';}
 render();
}catch{report();}
