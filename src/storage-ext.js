import {cloud} from './storage.js';
const SEP='\u0000';
const chk=r=>{if(r.error)throw new Error(r.error.message||'Chyba databáze.');return r.data;};
export async function deleteTasks(db,ids){
 if(!ids.length)return;
 if(db.cloud){const {client,user}=await cloud();for(let i=0;i<ids.length;i+=100)chk(await client.from('enkidu_tasks').delete().eq('user_id',user.id).in('id',ids.slice(i,i+100)));return;}
 return new Promise((resolve,reject)=>{const tx=db.transaction('tasks','readwrite'),s=tx.objectStore('tasks');for(const id of ids)s.delete(id);tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error);});
}
export async function deleteProjects(db,names){
 if(!names.length)return;
 if(db.cloud){const {client,user}=await cloud();
  chk(await client.from('enkidu_sections').delete().eq('user_id',user.id).in('project',names));
  chk(await client.from('enkidu_projects').delete().eq('user_id',user.id).in('name',names));return;}
 return new Promise((resolve,reject)=>{const tx=db.transaction(['projects','sections'],'readwrite'),ps=tx.objectStore('projects'),ss=tx.objectStore('sections');for(const n of names)ps.delete(n);const r=ss.getAll();r.onsuccess=()=>{for(const s of r.result)if(names.includes(s.project))ss.delete([s.project,s.name]);};tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error);});
}
async function renameLinks(client,user,old,nw){
 try{
  const rows=chk(await client.from('enkidu_todoist_links').select('kind,local_key,todoist_id,snapshot').eq('user_id',user.id).in('kind',['project','section']));
  for(const r of rows){
   let key=null;
   if(r.kind==='project'&&r.local_key===old)key=nw;
   else if(r.kind==='section'&&r.local_key.startsWith(old+SEP))key=nw+SEP+r.local_key.slice(old.length+1);
   if(key===null)continue;
   chk(await client.from('enkidu_todoist_links').upsert({user_id:user.id,kind:r.kind,local_key:key,todoist_id:r.todoist_id,snapshot:r.snapshot,synced_at:new Date().toISOString()},{onConflict:'user_id,kind,local_key'}));
   chk(await client.from('enkidu_todoist_links').delete().eq('user_id',user.id).eq('kind',r.kind).eq('local_key',r.local_key));
  }
 }catch{}
}
export async function renameProject(db,old,nw){
 if(db.cloud){
  const {client,user}=await cloud();
  const row=chk(await client.from('enkidu_projects').select('name,parent,position').eq('user_id',user.id).eq('name',old))[0]||{parent:null,position:0};
  chk(await client.from('enkidu_projects').upsert({user_id:user.id,name:nw,parent:row.parent||null,position:row.position??0},{onConflict:'user_id,name'}));
  chk(await client.from('enkidu_projects').update({parent:nw}).eq('user_id',user.id).eq('parent',old));
  chk(await client.from('enkidu_tasks').update({project:nw}).eq('user_id',user.id).eq('project',old));
  const secs=chk(await client.from('enkidu_sections').select('name,position').eq('user_id',user.id).eq('project',old));
  if(secs.length){
   chk(await client.from('enkidu_sections').upsert(secs.map(s=>({user_id:user.id,project:nw,name:s.name,position:s.position})),{onConflict:'user_id,project,name'}));
   chk(await client.from('enkidu_sections').delete().eq('user_id',user.id).eq('project',old));
  }
  chk(await client.from('enkidu_projects').delete().eq('user_id',user.id).eq('name',old));
  await renameLinks(client,user,old,nw);
  return;
 }
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(['tasks','projects','sections'],'readwrite'),ts=tx.objectStore('tasks'),ps=tx.objectStore('projects'),ss=tx.objectStore('sections');
  const g=ps.get(old);
  g.onsuccess=()=>{const row=g.result||{parent:null,position:0};ps.put({...row,name:nw});ps.delete(old);const all=ps.getAll();all.onsuccess=()=>{for(const p of all.result)if(p.parent===old)ps.put({...p,parent:nw});};};
  const tr=ts.getAll();tr.onsuccess=()=>{for(const t of tr.result)if(t.project===old)ts.put({...t,project:nw});};
  const sr=ss.getAll();sr.onsuccess=()=>{for(const s of sr.result)if(s.project===old){ss.delete([s.project,s.name]);ss.put({...s,project:nw});}};
  tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error);
 });
}
