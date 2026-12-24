import {openTasks,tasksOperation,listProjects,addProject} from './storage.js';
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const format='enkidu-task-backup';
const read=db=>tasksOperation(db,'readonly',s=>s.getAll());
const put=(db,task)=>tasksOperation(db,'readwrite',s=>s.put(task));
function portable(t,id,parentId){return {id,title:t.title,day:t.day||'',project:t.project||'',bodyMarkdown:t.bodyMarkdown||'',done:!!t.done,tags:Array.isArray(t.tags)?t.tags:[],priority:t.priority??4,parentId:parentId??null};}
function validate(data){
 if(data?.format!==format||![1,2].includes(data.version)||!Array.isArray(data.tasks))throw new Error('Tohle není podporovaná záloha Enkidu.');
 let projects=[];
 if(data.projects!==undefined){
  if(!Array.isArray(data.projects)||data.projects.some(p=>typeof p!=='string'||!p.trim()||p.trim().length>120))throw new Error('Záloha obsahuje neplatný projekt.');
  projects=[...new Set(data.projects.map(p=>p.trim()))];
 }
 const ids=new Set();
 const tasks=data.tasks.map(t=>{
  if(!t||typeof t.id!=='string'||!uuid.test(t.id)||!['title','day','project','bodyMarkdown'].every(k=>typeof t[k]==='string')||!t.title.trim()||typeof t.done!=='boolean')throw new Error('Záloha obsahuje neplatný úkol.');
  if(t.day){const date=new Date(t.day+'T00:00:00Z');if(!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(t.day)||!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==t.day||t.day.startsWith('0000-'))throw new Error('Záloha obsahuje neplatné datum.');}
  if(t.tags!==undefined&&(!Array.isArray(t.tags)||t.tags.some(x=>typeof x!=='string')))throw new Error('Záloha obsahuje neplatné tagy.');
  const tags=[...new Set((t.tags??[]).map(x=>x.trim()).filter(Boolean))];
  if(t.priority!==undefined&&(!Number.isInteger(t.priority)||t.priority<1||t.priority>4))throw new Error('Záloha obsahuje neplatnou prioritu.');
  if(t.parentId!=null&&(typeof t.parentId!=='string'||!uuid.test(t.parentId)))throw new Error('Záloha obsahuje neplatný odkaz na nadřazený úkol.');
  const id=t.id.toLowerCase();if(ids.has(id))throw new Error('Záloha obsahuje duplicitní identifikátor.');ids.add(id);
  return portable({...t,tags,priority:t.priority??4},id,t.parentId?t.parentId.toLowerCase():null);
 });
 const parentOf=new Map(tasks.map(t=>[t.id,t.parentId]));
 for(const t of tasks){
  const seen=new Set([t.id]);let next=t.parentId;
  while(next&&parentOf.has(next)){if(seen.has(next))throw new Error('Záloha obsahuje cyklus mezi podukoly.');seen.add(next);next=parentOf.get(next);}
 }
 return {tasks,projects};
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
const menu=document.createElement('details');
menu.innerHTML='<summary>Záloha</summary><button type="button">Stáhnout JSON</button> <label>Obnovit z JSON<input type="file" accept=".json,application/json"></label><p role="status"></p>';
const header=document.querySelector('header');header.after(menu);menu.style.cssText='max-width:66rem;margin:auto;padding:.45rem 1rem';
const download=menu.querySelector('button'), input=menu.querySelector('input'), status=menu.querySelector('[role=status]');
const error=e=>{status.textContent=e.message||'Operace se nezdařila.';};
download.onclick=async()=>{
 let db;download.disabled=true;
 try{
  db=await openTasks();const records=await read(db);
  if(!db.cloud)for(const t of records){if(!t.syncId){t.syncId=crypto.randomUUID();await put(db,t);}}
  const idOf=t=>db.cloud?t.id:t.syncId, ids=new Map(records.map(t=>[t.id,idOf(t)]));
  const tasks=records.map(t=>portable(t,idOf(t),t.parentId==null?null:ids.get(t.parentId)??null));
  let projects=[];try{projects=await listProjects(db);}catch{}
  const blob=new Blob([JSON.stringify({format,version:2,exportedAt:new Date().toISOString(),projects,tasks},null,2)],{type:'application/json'});
  const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='enkidu-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  status.textContent=`Exportováno úkolů: ${tasks.length}, projektů: ${projects.length}. Soubor obsahuje jejich texty v čitelné podobě.`;
 }catch(e){error(e);}finally{db?.close();download.disabled=false;}
};
input.onchange=async()=>{
 const file=input.files[0];if(!file)return;
 let db, added=0;input.disabled=true;
 try{
  if(file.size>20*1024*1024)throw new Error('Soubor je větší než 20 MiB.');
  const {tasks,projects}=validate(JSON.parse(await file.text()));db=await openTasks();
  const records=await read(db), resolved=new Map();
  for(const t of records){if(db.cloud)resolved.set(t.id,t.id);else if(t.syncId)resolved.set(t.syncId,t.id);}
  const pending=parentsFirst(tasks.filter(t=>!resolved.has(t.id)),resolved.keys());
  const saved=new Set(await listProjects(db));
  const newProjects=projects.filter(p=>!saved.has(p));
  if(!pending.length&&!newProjects.length){status.textContent='Žádné nové položky k obnovení.';return;}
  if(!window.confirm(`Přidat ${pending.length} úkolů a ${newProjects.length} projektů do ${db.cloud?'cloudového účtu':'tohoto prohlížeče'}? Existující úkoly se nepřepíší.`))return;
  for(const name of newProjects)await addProject(db,name);
  for(const {id,parentId,...task} of pending){
   const parent=parentId?resolved.get(parentId):null;
   const newId=await put(db,db.cloud?{...task,id,parentId:parent}:{...task,syncId:id,parentId:parent});
   resolved.set(id,db.cloud?id:newId);added++;
  }
  location.reload();
 }catch(e){error(e);if(added)status.textContent+=` Úspěšně přidáno: ${added}. Po obnovení stránky lze import zopakovat.`;}
 finally{db?.close();input.value='';input.disabled=false;}
};
