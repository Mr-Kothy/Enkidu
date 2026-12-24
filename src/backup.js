import {openTasks,tasksOperation,listProjects,listProjectRows,addProject,listSections,addSection,listFilters,saveFilter} from './storage.js';
import {validateRecurrence} from './recurrence.js';
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const format='enkidu-task-backup';
const read=db=>tasksOperation(db,'readonly',s=>s.getAll());
const put=(db,task)=>tasksOperation(db,'readwrite',s=>s.put(task));
const str=(v,max)=>typeof v==='string'&&v.trim()&&v.trim().length<=max;
const num=v=>v===undefined||v===null||Number.isFinite(v);
function portable(t,id,parentId){return {id,title:t.title,day:t.day||'',project:t.project||'',section:t.section||'',recurrence:t.recurrence||'',position:t.position??0,bodyMarkdown:t.bodyMarkdown||'',done:!!t.done,tags:Array.isArray(t.tags)?t.tags:[],priority:t.priority??4,parentId:parentId??null};}
function validate(data){
 if(data?.format!==format||![1,2,3].includes(data.version)||!Array.isArray(data.tasks))throw new Error('Tohle není podporovaná záloha Enkidu.');
 let projects=[];
 if(data.projects!==undefined){
  if(!Array.isArray(data.projects)||data.projects.some(p=>!str(p,120)))throw new Error('Záloha obsahuje neplatný projekt.');
  projects=[...new Set(data.projects.map(p=>p.trim()))];
 }
 let projectRows=[];
 if(data.projectRows!==undefined){
  if(!Array.isArray(data.projectRows)||data.projectRows.some(r=>!r||!str(r.name,120)||(r.parent!=null&&!str(r.parent,120))||!num(r.position)))throw new Error('Záloha obsahuje neplatný projekt.');
  projectRows=data.projectRows.map(r=>({name:r.name.trim(),parent:r.parent?r.parent.trim():null,position:r.position??0}));
  projects=[...new Set([...projects,...projectRows.map(r=>r.name)])];
 }
 let sections=[];
 if(data.sections!==undefined){
  if(!Array.isArray(data.sections)||data.sections.some(s=>!s||typeof s.project!=='string'||!str(s.name,120)||!num(s.position)))throw new Error('Záloha obsahuje neplatnou sekci.');
  sections=data.sections.map(s=>({project:s.project,name:s.name.trim(),position:s.position??0}));
 }
 let filters=[];
 if(data.filters!==undefined){
  if(!Array.isArray(data.filters)||data.filters.some(f=>!f||!str(f.name,120)||!str(f.query,1000)||!num(f.position)))throw new Error('Záloha obsahuje neplatný filtr.');
  filters=data.filters.map(f=>({name:f.name.trim(),query:f.query.trim(),position:f.position??0}));
 }
 const ids=new Set();
 const tasks=data.tasks.map(t=>{
  if(!t||typeof t.id!=='string'||!uuid.test(t.id)||!['title','day','project','bodyMarkdown'].every(k=>typeof t[k]==='string')||!t.title.trim()||typeof t.done!=='boolean')throw new Error('Záloha obsahuje neplatný úkol.');
  if(t.day){const date=new Date(t.day+'T00:00:00Z');if(!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(t.day)||!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==t.day||t.day.startsWith('0000-'))throw new Error('Záloha obsahuje neplatné datum.');}
  if(t.tags!==undefined&&(!Array.isArray(t.tags)||t.tags.some(x=>typeof x!=='string')))throw new Error('Záloha obsahuje neplatné tagy.');
  const tags=[...new Set((t.tags??[]).map(x=>x.trim()).filter(Boolean))];
  if(t.priority!==undefined&&(!Number.isInteger(t.priority)||t.priority<1||t.priority>4))throw new Error('Záloha obsahuje neplatnou prioritu.');
  if(t.section!==undefined&&(typeof t.section!=='string'||t.section.length>120))throw new Error('Záloha obsahuje neplatnou sekci úkolu.');
  if(t.recurrence!==undefined&&(typeof t.recurrence!=='string'||t.recurrence.length>200||(t.recurrence&&validateRecurrence(t.recurrence)!=='')))throw new Error('Záloha obsahuje neplatné opakování.');
  if(!num(t.position))throw new Error('Záloha obsahuje neplatné pořadí.');
  if(t.parentId!=null&&(typeof t.parentId!=='string'||!uuid.test(t.parentId)))throw new Error('Záloha obsahuje neplatný odkaz na nadřazený úkol.');
  const id=t.id.toLowerCase();if(ids.has(id))throw new Error('Záloha obsahuje duplicitní identifikátor.');ids.add(id);
  return portable({...t,tags,priority:t.priority??4},id,t.parentId?t.parentId.toLowerCase():null);
 });
 const parentOf=new Map(tasks.map(t=>[t.id,t.parentId]));
 for(const t of tasks){
  const seen=new Set([t.id]);let next=t.parentId;
  while(next&&parentOf.has(next)){if(seen.has(next))throw new Error('Záloha obsahuje cyklus mezi podukoly.');seen.add(next);next=parentOf.get(next);}
 }
 return {tasks,projects,projectRows,sections,filters};
}
function parentsFirst(pending,known){
 const ordered=[], placed=new Set(known);let rest=pending;
 while(rest.length){
  const next=rest.filter(t=>!t.parentId||placed.has(t.parentId));
  if(!next.length)throw new Error('Záloha obsahuje odkaz na nadřazený úkol, který neexistuje.');
  const nextSet=new Set(next);next.forEach(t=>placed.add(t.id));ordered.push(...next);rest=rest.filter(t=>!nextSet.has(t));
 }
 return ordered;
}
function projectsFirst(names,rowByName,saved){
 const ordered=[], placed=new Set(saved);let rest=[...names];
 while(rest.length){
  let next=rest.filter(p=>{const par=rowByName.get(p)?.parent;return !par||placed.has(par)||!rest.includes(par);});
  if(!next.length)next=rest;
  const nextSet=new Set(next);next.forEach(p=>placed.add(p));ordered.push(...next);rest=rest.filter(p=>!nextSet.has(p));
 }
 return ordered;
}
const menu=document.createElement('details');
menu.innerHTML='<summary>Záloha</summary><button type="button">Stáhnout JSON</button> <label>Obnovit z JSON<input type="file" accept=".json,application/json"></label><p role="status"></p>';
const header=document.querySelector('header');header.after(menu);menu.style.cssText='max-width:66rem;margin:auto;padding:.45rem 1rem';
const download=menu.querySelector('button'), input=menu.querySelector('input'), status=menu.querySelector('[role=status]');
const error=e=>{status.textContent=e.message||'Operace se nezdařila.';};
const safe=async(fn)=>{try{return await fn();}catch{return [];}};
download.onclick=async()=>{
 let db;download.disabled=true;
 try{
  db=await openTasks();const records=await read(db);
  if(!db.cloud)for(const t of records){if(!t.syncId){t.syncId=crypto.randomUUID();await put(db,t);}}
  const idOf=t=>db.cloud?t.id:t.syncId, ids=new Map(records.map(t=>[t.id,idOf(t)]));
  const tasks=records.map(t=>portable(t,idOf(t),t.parentId==null?null:ids.get(t.parentId)??null));
  const projects=await safe(()=>listProjects(db)), projectRows=await safe(()=>listProjectRows(db));
  const sections=(await safe(()=>listSections(db))).map(s=>({project:s.project||'',name:s.name,position:s.position??0}));
  const filters=(await safe(()=>listFilters(db))).map(f=>({name:f.name,query:f.query,position:f.position??0}));
  const blob=new Blob([JSON.stringify({format,version:3,exportedAt:new Date().toISOString(),projects,projectRows,sections,filters,tasks},null,2)],{type:'application/json'});
  const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='enkidu-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  status.textContent=`Exportováno úkolů: ${tasks.length}, projektů: ${projects.length}, sekcí: ${sections.length}, filtrů: ${filters.length}. Soubor obsahuje jejich texty v čitelné podobě.`;
 }catch(e){error(e);}finally{db?.close();download.disabled=false;}
};
input.onchange=async()=>{
 const file=input.files[0];if(!file)return;
 let db, added=0;input.disabled=true;
 try{
  if(file.size>20*1024*1024)throw new Error('Soubor je větší než 20 MiB.');
  const {tasks,projects,projectRows,sections,filters}=validate(JSON.parse(await file.text()));db=await openTasks();
  const records=await read(db), resolved=new Map();
  for(const t of records){if(db.cloud)resolved.set(t.id,t.id);else if(t.syncId)resolved.set(t.syncId,t.id);}
  const pending=parentsFirst(tasks.filter(t=>!resolved.has(t.id)),resolved.keys());
  const saved=new Set(await listProjects(db));
  const newProjects=projects.filter(p=>!saved.has(p));
  const haveSections=new Set((await listSections(db)).map(s=>(s.project||'')+'\u0000'+s.name));
  const newSections=sections.filter(s=>!haveSections.has(s.project+'\u0000'+s.name));
  const haveFilters=new Set((await listFilters(db)).map(f=>f.name.toLocaleLowerCase('cs')));
  const newFilters=filters.filter(f=>!haveFilters.has(f.name.toLocaleLowerCase('cs')));
  if(!pending.length&&!newProjects.length&&!newSections.length&&!newFilters.length){status.textContent='Žádné nové položky k obnovení.';return;}
  if(!window.confirm(`Přidat ${pending.length} úkolů, ${newProjects.length} projektů, ${newSections.length} sekcí a ${newFilters.length} filtrů do ${db.cloud?'cloudového účtu':'tohoto prohlížeče'}? Existující položky se nepřepíší.`))return;
  const rowByName=new Map(projectRows.map(r=>[r.name,r]));
  const knownProjects=new Set([...saved,...newProjects]);
  for(const name of projectsFirst(newProjects,rowByName,saved)){
   const row=rowByName.get(name), parent=row?.parent&&row.parent!==name&&knownProjects.has(row.parent)?row.parent:null;
   await addProject(db,name,parent,row?.position??0);
  }
  for(const s of newSections)await addSection(db,s);
  for(const f of newFilters)await saveFilter(db,f);
  for(const {id,parentId,...task} of pending){
   const parent=parentId?resolved.get(parentId):null;
   const newId=await put(db,db.cloud?{...task,id,parentId:parent}:{...task,syncId:id,parentId:parent});
   resolved.set(id,db.cloud?id:newId);added++;
  }
  location.reload();
 }catch(e){error(e);if(added)status.textContent+=` Úspěšně přidáno: ${added}. Po obnovení stránky lze import zopakovat.`;}
 finally{db?.close();input.value='';input.disabled=false;}
};
