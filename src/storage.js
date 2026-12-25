import {bindCloud} from './prefs.js';
const url='https://tikcnxxdngoydiqaphyq.supabase.co';
const key='sb_publishable_5MN1irviwe6ABTtPX_4XdQ_Sl-A164_';
let client, user;
function local(){return new Promise((resolve,reject)=>{const r=indexedDB.open('enkidu',4);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('tasks'))d.createObjectStore('tasks',{keyPath:'id',autoIncrement:true});if(!d.objectStoreNames.contains('projects'))d.createObjectStore('projects',{keyPath:'name'});if(!d.objectStoreNames.contains('sections'))d.createObjectStore('sections',{keyPath:['project','name']});if(!d.objectStoreNames.contains('filters'))d.createObjectStore('filters',{keyPath:'id'});};r.onerror=()=>reject(r.error);r.onsuccess=()=>resolve(r.result);});}
function transaction(db,mode,action){return new Promise((resolve,reject)=>{const tx=db.transaction('tasks',mode), r=action(tx.objectStore('tasks'));tx.oncomplete=()=>resolve(r.result);tx.onabort=()=>reject(tx.error);});}
function checked(result){if(result.error)throw result.error;return result.data;}
const z=s=>typeof s==='string'?s.replace(/\u0000/g,''):s;
function toRow(t,id){return {id,user_id:user.id,title:z(t.title),scheduled_day:t.day||null,project:z(t.project||''),section:z(t.section||''),recurrence:z(t.recurrence||''),position:t.position??0,body_markdown:z(t.bodyMarkdown||''),done:!!t.done,tags:(t.tags??[]).map(z),priority:t.priority??4,parent_id:t.parentId??null};}
function fromRow(r){return {id:r.id,title:r.title,day:r.scheduled_day||'',project:r.project,section:r.section||'',recurrence:r.recurrence||'',position:r.position??0,bodyMarkdown:r.body_markdown,done:r.done,tags:r.tags??[],priority:r.priority??4,parentId:r.parent_id??null};}
function parentsFirst(rows){
 const ordered=[], placed=new Set();let pending=rows;
 while(pending.length){
  const next=pending.filter(r=>!r.parent_id||placed.has(r.parent_id));
  if(!next.length){ordered.push(...pending.map(r=>({...r,parent_id:null})));break;}
  const nextSet=new Set(next);next.forEach(r=>placed.add(r.id));ordered.push(...next);pending=pending.filter(r=>!nextSet.has(r));
 }
 return ordered;
}
function localSections(db){return new Promise((resolve,reject)=>{const tx=db.transaction('sections','readonly'),r=tx.objectStore('sections').getAll();tx.oncomplete=()=>resolve(r.result);tx.onabort=()=>reject(tx.error);});}
function localAll(db,store){return new Promise((resolve,reject)=>{const tx=db.transaction(store,'readonly'),r=tx.objectStore(store).getAll();tx.oncomplete=()=>resolve(r.result);tx.onabort=()=>reject(tx.error);});}
async function start(){
 const header=document.querySelector('header');
 const panel=document.createElement('span'); panel.style.marginInlineStart='auto';header.append(panel);
 const note=document.createElement('span');note.setAttribute('role','status');panel.append(note);
 const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=async()=>{b.disabled=true;try{await fn();}catch(e){note.textContent=' '+(e.message||'Operace se nezdařila.');}finally{b.disabled=false;}};panel.append(b);};
 note.textContent='Připojuji sync… ';
 try{
  const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm');
  client=createClient(url,key,{auth:{flowType:'pkce'},global:{fetch:(u,o)=>fetch(u,o&&typeof o.body==='string'?{...o,body:o.body.replace(/(?<!\\)((?:\\\\)*)\\u0000/g,'$1')}:o)}});
  user=checked(await client.auth.getSession()).session?.user;
 }catch{note.textContent='Sync nedostupný; lokální režim. ';return;}
 if(!user){
  note.textContent='Lokální režim. ';
  button('Přihlásit',async()=>{const email=window.prompt('E-mail pro přihlášení do Enkidu:')?.trim();if(!email)return;const redirect=new URL(location.pathname,location.origin).href;checked(await client.auth.signInWithOtp({email,options:{emailRedirectTo:redirect}}));note.textContent='Otevři odkaz z e-mailu ve stejném prohlížeči. ';});
  return;
 }
 await bindCloud({
  async load(){const rows=checked(await client.from('enkidu_prefs').select('name,value').eq('user_id',user.id));return Object.fromEntries(rows.map(r=>[r.name,r.value]));},
  async save(name,value){checked(await client.from('enkidu_prefs').upsert({user_id:user.id,name,value,updated_at:new Date().toISOString()},{onConflict:'user_id,name'}));}
 });
 note.textContent='Cloudový režim. ';
 button('Obnovit',()=>location.reload());
 button('Importovat lokální úkoly',async()=>{
  if(!window.confirm('Zkopírovat lokální úkoly do přihlášeného účtu? Lokální kopie zůstanou v tomto prohlížeči.'))return;
  const db=await local();
  try{
   const records=await transaction(db,'readonly',s=>s.getAll());
   for(const t of records){if(!t.syncId){t.syncId=crypto.randomUUID();await transaction(db,'readwrite',s=>s.put(t));}}
   const syncIds=new Map(records.map(t=>[t.id,t.syncId]));
   const rows=parentsFirst(records.map(t=>toRow({...t,parentId:t.parentId==null?null:syncIds.get(t.parentId)??null},t.syncId)));
   for(let i=0;i<rows.length;i+=100)checked(await client.from('enkidu_tasks').upsert(rows.slice(i,i+100),{onConflict:'user_id,id',ignoreDuplicates:true}));
   const sections=(await localSections(db)).map(s=>({user_id:user.id,project:s.project,name:s.name,position:s.position??0}));
   if(sections.length)checked(await client.from('enkidu_sections').upsert(sections,{onConflict:'user_id,project,name',ignoreDuplicates:true}));
   let restP=(await localAll(db,'projects')).map(p=>({user_id:user.id,name:p.name,parent:p.parent||null,position:p.position??0}));const placedP=new Set(),orderedP=[];
   while(restP.length){const next=restP.filter(p=>!p.parent||placedP.has(p.parent)||!restP.some(q=>q.name===p.parent));const use=next.length?next:restP.map(p=>({...p,parent:null}));use.forEach(p=>placedP.add(p.name));orderedP.push(...use);const done=new Set(use.map(p=>p.name));restP=restP.filter(p=>!done.has(p.name));}
   if(orderedP.length)checked(await client.from('enkidu_projects').upsert(orderedP,{onConflict:'user_id,name',ignoreDuplicates:true}));
   const filterRows=(await localAll(db,'filters')).map(f=>({user_id:user.id,id:f.id,name:f.name,query:f.query,position:f.position??0}));
   if(filterRows.length)checked(await client.from('enkidu_filters').upsert(filterRows,{onConflict:'user_id,id',ignoreDuplicates:true}));
   location.reload();
  }finally{db.close();}
 });
 button('Odhlásit',async()=>{checked(await client.auth.signOut());location.reload();});
}
const ready=start();
export async function openTasks(){await ready;if(!user)return local();return {cloud:true,close(){}};}
export async function cloud(){await ready;return user?{client,user}:null;}
export async function tasksOperation(db,mode,action){
 if(!db.cloud)return transaction(db,mode,action);
 return action({
  async getAll(){const all=[];for(let start=0;;start+=500){const batch=checked(await client.from('enkidu_tasks').select('id,title,scheduled_day,project,section,recurrence,position,body_markdown,done,tags,priority,parent_id').eq('user_id',user.id).order('id').range(start,start+499));all.push(...batch.map(fromRow));if(batch.length<500)return all;}},
  async put(t){const id=t.id??crypto.randomUUID();checked(await client.from('enkidu_tasks').upsert(toRow(t,id),{onConflict:'user_id,id'}));return id;}
 });
}
export async function listProjects(db){
 if(db.cloud){const rows=checked(await client.from('enkidu_projects').select('name').eq('user_id',user.id).order('name'));return rows.map(r=>r.name);}
 return new Promise((resolve,reject)=>{const tx=db.transaction('projects','readonly'),r=tx.objectStore('projects').getAllKeys();tx.oncomplete=()=>resolve(r.result);tx.onabort=()=>reject(tx.error);});
}
export async function addProject(db,name,parent=null,position=0){
 if(db.cloud){checked(await client.from('enkidu_projects').upsert({user_id:user.id,name,parent:parent||null,position},{onConflict:'user_id,name',ignoreDuplicates:true}));return;}
 return new Promise((resolve,reject)=>{const tx=db.transaction('projects','readwrite');tx.objectStore('projects').put({name,parent:parent||null,position});tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error);});
}
export async function moveProject(db,name,parent){
 if(db.cloud){checked(await client.from('enkidu_projects').upsert({user_id:user.id,name,parent:parent||null},{onConflict:'user_id,name'}));return;}
 return new Promise((resolve,reject)=>{const tx=db.transaction('projects','readwrite'),s=tx.objectStore('projects'),g=s.get(name);g.onsuccess=()=>s.put({...(g.result||{}),name,parent:parent||null});tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error);});
}
export async function saveProjectOrder(db,updates){
 if(db.cloud){checked(await client.from('enkidu_projects').upsert(updates.map(u=>({user_id:user.id,name:u.name,parent:u.parent||null,position:u.position})),{onConflict:'user_id,name'}));return;}
 return new Promise((resolve,reject)=>{const tx=db.transaction('projects','readwrite'),s=tx.objectStore('projects');for(const u of updates)s.put({name:u.name,parent:u.parent||null,position:u.position});tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error);});
}
export async function listProjectRows(db){
 if(db.cloud)return checked(await client.from('enkidu_projects').select('name,parent,position').eq('user_id',user.id).order('name')).map(r=>({name:r.name,parent:r.parent||null,position:r.position??0}));
 return new Promise((resolve,reject)=>{const tx=db.transaction('projects','readonly'),r=tx.objectStore('projects').getAll();tx.oncomplete=()=>resolve(r.result.map(p=>({name:p.name,parent:p.parent||null,position:p.position??0})));tx.onabort=()=>reject(tx.error);});
}
export async function listSections(db){
 if(db.cloud)return checked(await client.from('enkidu_sections').select('project,name,position').eq('user_id',user.id).order('position'));
 return localSections(db);
}
export async function addSection(db,section){
 if(db.cloud){checked(await client.from('enkidu_sections').upsert({user_id:user.id,project:section.project||'',name:section.name,position:section.position??0},{onConflict:'user_id,project,name'}));return;}
 return new Promise((resolve,reject)=>{const tx=db.transaction('sections','readwrite');tx.objectStore('sections').put({project:section.project||'',name:section.name,position:section.position??0});tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error);});
}
const filtersStore=(db,mode,action)=>new Promise((resolve,reject)=>{const tx=db.transaction('filters',mode),r=action(tx.objectStore('filters'));tx.oncomplete=()=>resolve(r.result);tx.onabort=()=>reject(tx.error);});
export async function listFilters(db){
 if(db.cloud)return checked(await client.from('enkidu_filters').select('id,name,query,position').eq('user_id',user.id).order('position'));
 return (await filtersStore(db,'readonly',s=>s.getAll())).sort((a,b)=>(a.position??0)-(b.position??0));
}
export async function saveFilter(db,filter){
 const id=filter.id||crypto.randomUUID(), row={id,name:filter.name,query:filter.query,position:filter.position??0};
 if(db.cloud)checked(await client.from('enkidu_filters').upsert({...row,user_id:user.id},{onConflict:'user_id,id'}));
 else await filtersStore(db,'readwrite',s=>s.put(row));
 return id;
}
export async function deleteFilter(db,id){
 if(db.cloud)checked(await client.from('enkidu_filters').delete().eq('user_id',user.id).eq('id',id));
 else await filtersStore(db,'readwrite',s=>s.delete(id));
}
