import {openTasks,tasksOperation,addProject,moveProject,saveProjectOrder,addSection,listProjectRows,listSections,listFilters,saveFilter,deleteFilter} from './storage.js';
import {deleteTasks,deleteProjects,renameProject} from './storage-ext.js';
import {contextMenu} from './context-menu.js';
import {dayKey,sidebar,taskGroups} from './sidebar.js';
import {icon,iconNode} from './icons.js';
import {getColor,setColor,getDeadline} from './prefs.js';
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
const VIEWK='enkidu-view';
let views={};
try{const o=JSON.parse(localStorage.getItem(VIEWK));if(o&&typeof o==='object'&&!Array.isArray(o))views=o;}catch{}
const GROUPS=[['none','Bez seskupení'],['date','Termín'],['deadline','Deadline'],['priority','Priorita'],['label','Štítek'],['project','Projekt']];
const SORTS=[['manual','Ruční pořadí'],['date','Termín'],['deadline','Deadline'],['priority','Priorita'],['label','Štítek'],['az','Název'],['created','Vytvořeno']];
const viewKey=v=>v.kind+':'+v.label;
const cfgOf=key=>({group:'none',sort:'manual',desc:false,...(views[key]||{})});
const cs=(a,b)=>String(a).localeCompare(String(b),'cs');
const idDesc=(a,b)=>{const x=Number(a.id),y=Number(b.id);return Number.isFinite(x)&&Number.isFinite(y)?y-x:cs(b.id,a.id);};
const byPos=(a,b)=>(a.position??0)-(b.position??0);
const dlOf=t=>getDeadline(t.id)||'';
const tagOf=t=>(t.tags||[]).map(x=>String(x).replace(/^@/,'')).sort(cs)[0]||'';
const emptyLast=(x,y)=>x?(y?cs(x,y):-1):(y?1:0);
function sortRows(rows,cfg){
 const f={date:(a,b)=>emptyLast(a.day,b.day)||byPos(a,b),deadline:(a,b)=>emptyLast(dlOf(a),dlOf(b))||byPos(a,b),priority:(a,b)=>((a.priority??4)-(b.priority??4))||byPos(a,b),label:(a,b)=>emptyLast(tagOf(a),tagOf(b))||byPos(a,b),az:(a,b)=>cs(a.title,b.title),created:(a,b)=>idDesc(b,a)}[cfg.sort];
 if(!f)return rows;
 const out=[...rows].sort(f);
 return cfg.desc?out.reverse():out;
}
function dayLabel(day,today){
 const [y,m,d]=day.split('-').map(Number),now=new Date(),tomorrow=dayKey(new Date(now.getFullYear(),now.getMonth(),now.getDate()+1));
 const o={weekday:'long',day:'numeric',month:'long'};if(y!==now.getFullYear())o.year='numeric';
 const base=new Intl.DateTimeFormat('cs-CZ',o).format(new Date(y,m-1,d));
 return day===today?'Dnes · '+base:day===tomorrow?'Zítra · '+base:base;
}
function regroup(rows,mode,today){
 const seen=new Set(),map=new Map();
 const put=(k,label,t)=>{if(!map.has(k))map.set(k,{label,rows:[]});map.get(k).rows.push(t);};
 for(const t of rows){
  if(seen.has(t.id))continue;seen.add(t.id);
  if(mode==='date'||mode==='deadline'){
   const day=mode==='date'?t.day:dlOf(t);
   if(!day)put('~',mode==='date'?'Bez termínu':'Bez deadlinu',t);
   else if(day<today)put('0',mode==='date'?'Po termínu':'Po deadlinu',t);
   else put(day,dayLabel(day,today),t);
  }else if(mode==='priority'){const p=t.priority??4;put(String(p),p<4?'Priorita '+p:'Bez priority',t);}
  else if(mode==='label'){const g=tagOf(t);put(g?'1'+g.toLocaleLowerCase('cs'):'~',g?'@'+g:'Bez štítku',t);}
  else if(mode==='project')put(t.project?'1'+t.project:'0',t.project||'Inbox',t);
 }
 const rank=k=>k==='~'?2:k==='0'?0:1;
 return [...map.entries()].sort((a,b)=>rank(a[0])-rank(b[0])||(rank(a[0])===1?cs(a[0],b[0]):0)).map(([,g])=>g);
}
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
 if(plan.type==='subtask'){
  const next={...plan.task,parentId:plan.parent.id};
  await save(next);
  tasks=byPosition(tasks.map(t=>String(t.id)===String(next.id)?next:t));render();
  status.textContent='Úkol je nyní podúkolem „'+plan.parent.title+'“.';return;
 }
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
 plan:(drag,target)=>{
  const st=moveState();
  if(drag.kind==='task'&&target.drop==='task'){
   const f=Number(target.frac);
   const task=st.tasks.find(t=>String(t.id)===String(drag.id)),other=st.tasks.find(t=>String(t.id)===String(target.id));
   if(task&&other&&!task.done&&!other.done&&f>0.25&&f<0.75){
    if(subtreeIds(st.tasks,task.id).has(String(other.id))||String(task.parentId)===String(other.id))return null;
    return {type:'subtask',task,parent:other};
   }
  }
  return planMove(drag,target,st);
 },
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
 side.refresh(tasks,projectRows,filterList);
 const view=side.current(), today=dayKey();
 searchBox.hidden=view.kind!=='search';list.dataset.view=view.kind;
 if(view.kind==='project'||view.kind==='inbox'){list.dataset.drop='section';list.dataset.project=view.kind==='project'?view.label:'';list.dataset.section='';}
 else{delete list.dataset.drop;delete list.dataset.project;delete list.dataset.section;}
 let groups=(view.kind==='search'?searchGroups(today):view.kind==='filter'?filterGroups(view.label,today):taskGroups(tasks,view,today,sectionList,projectRows)).filter(group=>group.rows.length||group.keepEmpty);
 const vcfg=cfgOf(viewKey(view));
 if(vcfg.group!=='none'&&view.kind!=='search')groups=regroup(groups.flatMap(g=>g.rows),vcfg.group,today).filter(g=>g.rows.length);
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
   list.append(head);
  }
  if(isFolded)continue;
  for(const {task,depth} of arrange(sortRows(rows,vcfg))){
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
window.enkiduView={
 GROUPS,SORTS,
 get(){const v=side.current();return {kind:v.kind,label:v.label,key:viewKey(v),cfg:cfgOf(viewKey(v))};},
 set(patch){
  const v=side.current(),key=viewKey(v),next={...cfgOf(key),...patch};
  if(next.group==='none'&&next.sort==='manual'&&!next.desc)delete views[key];else views[key]=next;
  try{localStorage.setItem(VIEWK,JSON.stringify(views));}catch{}
  render();
 }
};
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
