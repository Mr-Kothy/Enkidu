import {plan,sectionKey,INBOX_KEY} from './todoist-merge.js';
const API='https://api.todoist.com/api/v1/sync';
const chk=r=>{if(r.error)throw new Error(r.error.message||'Chyba databáze.');return r.data;};
const pk=n=>n===''?INBOX_KEY:n;
export async function todoist(token,params,f=fetch){
 const res=await f(API,{method:'POST',headers:{Authorization:'Bearer '+token},body:new URLSearchParams(params)});
 if(!res.ok)throw new Error(res.status===401||res.status===403?'Todoist odmítl token.':res.status===429?'Todoist hlásí příliš mnoho požadavků, zkus to za chvíli.':'Todoist vrátil chybu '+res.status+'.');
 return res.json();
}
export const listRemoteProjects=async(token,f)=>(await todoist(token,{sync_token:'*',resource_types:JSON.stringify(['projects'])},f)).projects.filter(p=>!p.is_deleted&&!p.is_archived);
async function all(client,table,cols,user,order){const out=[];for(let s=0;;s+=500){const b=chk(await client.from(table).select(cols).eq('user_id',user.id).order(order).range(s,s+499));out.push(...b);if(b.length<500)return out;}}
async function up(client,table,rows,onConflict){for(let i=0;i<rows.length;i+=100)chk(await client.from(table).upsert(rows.slice(i,i+100),{onConflict}));}
const toLocal=r=>({id:r.id,title:r.title,day:r.scheduled_day||'',project:r.project||'',section:r.section||'',recurrence:r.recurrence||'',position:r.position??0,bodyMarkdown:r.body_markdown||'',done:!!r.done,tags:r.tags??[],priority:r.priority??4,parentId:r.parent_id??null});
const toRow=(t,user)=>({id:t.id,user_id:user.id,title:t.title,scheduled_day:t.day||null,project:t.project||'',section:t.section||'',recurrence:t.recurrence||'',position:t.position??0,body_markdown:t.bodyMarkdown||'',done:!!t.done,tags:t.tags??[],priority:t.priority??4,parent_id:t.parentId??null});
async function loadLocal(client,user){
 const tasks=(await all(client,'enkidu_tasks','id,title,scheduled_day,project,section,recurrence,position,body_markdown,done,tags,priority,parent_id',user,'id')).map(toLocal);
 const projects=await all(client,'enkidu_projects','name,parent,position',user,'name');
 const sections=await all(client,'enkidu_sections','project,name,position',user,'name');
 return {tasks,projects,sections};
}
async function loadLinks(client,user){
 const rows=await all(client,'enkidu_todoist_links','kind,local_key,todoist_id,snapshot',user,'local_key');
 const out={project:[],section:[],task:[]};
 for(const r of rows)(out[r.kind]||[]).push(r);
 return out;
}
const dueArg=d=>d.rec?{string:d.rec}:d.day?{date:d.day}:null;
export async function runSync({client,user,settings,mode='preview',fetch:f=fetch}){
 const sel=settings.selected||[];
 if(!settings.token)throw new Error('Chybí token.');
 if(!sel.length)throw new Error('Vyber aspoň jeden projekt.');
 const remote=await todoist(settings.token,{sync_token:settings.syncToken||'*',resource_types:JSON.stringify(['projects','sections','items'])},f);
 const local=await loadLocal(client,user),links=await loadLinks(client,user);
 const p=plan({local,links,remote,selected:sel});
 const summary={projectsNew:p.projects.createLocal.length+p.projects.createRemote.length,sectionsNew:p.sections.createLocal.length+p.sections.createRemote.length,
  toTodoist:p.tasks.createRemote.length,fromTodoist:p.tasks.createLocal.length,updatedLocal:p.tasks.updateLocal.length,updatedRemote:p.tasks.updateRemote.length,conflicts:p.conflicts,matched:p.autoLinked,skipped:p.skipped,warnings:p.warnings,errors:[],full:!settings.syncToken};
 if(mode!=='apply')return {summary,syncToken:remote.sync_token};
 const now=new Date().toISOString(),failed=new Set(),errors=[];
 const cmds=[],owner=new Map(),temp={p:new Map(),s:new Map(),t:new Map()};
 const cmd=(type,args,tempId,who)=>{const uuid=crypto.randomUUID();const c={type,uuid,args};if(tempId)c.temp_id=tempId;cmds.push(c);if(who)owner.set(uuid,who);return uuid;};
 const pid=name=>name===''?(p.maps.projRemote.get('')||null):(p.maps.projRemote.get(name)||temp.p.get(name)||null);
 const sid=(project,name)=>name?(p.maps.secRemote.get(sectionKey(project,name))||temp.s.get(sectionKey(project,name))||null):null;
 const taskRemote=new Map((links.task).map(l=>[String(l.local_key),l.todoist_id]));
 const rid=ref=>{if(ref==null)return null;if(String(ref).startsWith('local:')){const id=ref.slice(6);return taskRemote.get(id)||temp.t.get(id)||null;}return ref;};
 for(const x of p.projects.createRemote){const t=crypto.randomUUID();temp.p.set(x.name,t);const a={name:x.name};const par=x.parentName?pid(x.parentName):null;if(par)a.parent_id=par;cmd('project_add',a,t,{kind:'project',name:x.name});}
 for(const x of p.sections.createRemote){const proj=pid(x.project);if(!proj)continue;const t=crypto.randomUUID();temp.s.set(sectionKey(x.project,x.name),t);cmd('section_add',{name:x.name,project_id:proj},t,{kind:'section',project:x.project,name:x.name});}
 for(const x of p.tasks.createRemote){
  const n=x.norm,t=crypto.randomUUID(),a={content:n.title,priority:5-n.prio};
  const par=rid(n.place.parent);
  if(!par&&n.place.project!==''&&!pid(n.place.project)){errors.push('Úkol „'+n.title+'“ se nepodařilo zařadit do projektu „'+n.place.project+'“.');continue;}
  temp.t.set(String(x.localId),t);
  if(n.body)a.description=n.body;if(n.tags.length)a.labels=n.tags;const d=dueArg(n.due);if(d)a.due=d;
  if(par)a.parent_id=par;else{const pr=pid(n.place.project);if(pr)a.project_id=pr;const sc=sid(n.place.project,n.place.section);if(sc)a.section_id=sc;}
  cmd('item_add',a,t,{kind:'task',id:String(x.localId)});
 }
 for(const x of p.tasks.updateRemote){
  const who={kind:'task',id:String(x.localId)},M=x.M,a={id:x.todoistId};
  if(x.fields.includes('title'))a.content=M.title;if(x.fields.includes('body'))a.description=M.body;
  if(x.fields.includes('prio'))a.priority=5-M.prio;if(x.fields.includes('tags'))a.labels=M.tags;
  if(x.fields.includes('due'))a.due=dueArg(M.due);
  if(Object.keys(a).length>1)cmd('item_update',a,null,who);
  if(x.fields.includes('place')){
   const par=rid(M.place.parent),m={id:x.todoistId};
   if(par)m.parent_id=par;else{const sc=sid(M.place.project,M.place.section);if(sc)m.section_id=sc;else{const pr=pid(M.place.project);if(pr)m.project_id=pr;}}
   if(Object.keys(m).length>1)cmd('item_move',m,null,who);
  }
  if(x.fields.includes('done'))cmd(M.done?'item_complete':'item_uncomplete',{id:x.todoistId},null,who);
 }
 let mapping={};
 if(cmds.length){
  const res=await todoist(settings.token,{sync_token:remote.sync_token,resource_types:JSON.stringify(['labels']),commands:JSON.stringify(cmds)},f);
  mapping=res.temp_id_mapping||{};
  for(const [u,st] of Object.entries(res.sync_status||{})){
   if(st==='ok')continue;
   const w=owner.get(u);if(w)failed.add(w.kind+':'+(w.id??w.name??'')+(w.project!==undefined?':'+w.project:''));
   errors.push((st&&(st.error||st.explanation))||'Todoist odmítl příkaz.');
  }
 }
 const real=t=>mapping[t]||null;
 const failKey=w=>w.kind+':'+(w.id??w.name??'')+(w.project!==undefined?':'+w.project:'');
 const isFailed=w=>failed.has(failKey(w));
 const linkRows=[],lk=(kind,local_key,todoist_id,snapshot={})=>linkRows.push({user_id:user.id,kind,local_key,todoist_id,snapshot,synced_at:now});
 const newProjects=[],newSections=[];
 for(const x of p.projects.link)lk('project',pk(x.name),x.todoistId);
 for(const x of p.projects.createLocal){newProjects.push({user_id:user.id,name:x.name,parent:x.parentName||null,position:0});lk('project',pk(x.name),x.todoistId);}
 for(const x of p.projects.createRemote){const id=real(temp.p.get(x.name));if(id&&!isFailed({kind:'project',name:x.name}))lk('project',pk(x.name),id);}
 for(const x of p.sections.link)lk('section',sectionKey(x.project,x.name),x.todoistId);
 for(const x of p.sections.createLocal){newSections.push({user_id:user.id,project:x.project,name:x.name,position:(x.order+1)*1024});lk('section',sectionKey(x.project,x.name),x.todoistId);}
 for(const x of p.sections.createRemote){const id=real(temp.s.get(sectionKey(x.project,x.name)));if(id)lk('section',sectionKey(x.project,x.name),id);}
 if(newProjects.length)await up(client,'enkidu_projects',newProjects,'user_id,name');
 if(newSections.length)await up(client,'enkidu_sections',newSections,'user_id,project,name');
 const byRemote=new Map(links.task.map(l=>[l.todoist_id,String(l.local_key)]));
 const idMap=new Map();
 for(const x of p.tasks.createRemote){const id=real(temp.t.get(String(x.localId)));if(id&&!isFailed({kind:'task',id:String(x.localId)}))idMap.set(String(x.localId),id);}
 const snap=M=>{let par=M.place.parent;if(par&&String(par).startsWith('local:'))par=idMap.get(par.slice(6))||par;return {...M,place:{...M.place,parent:par}};};
 const localIdOf=ref=>{if(ref==null)return null;if(String(ref).startsWith('local:'))return ref.slice(6);return byRemote.get(ref)||null;};
 const maxPos=new Map();for(const t of local.tasks)maxPos.set(t.project||'',Math.max(maxPos.get(t.project||'')||0,t.position||0));
 const rows=[],cur=new Map(local.tasks.map(t=>[String(t.id),t]));
 for(const x of p.tasks.createRemote){const id=idMap.get(String(x.localId));if(id)lk('task',String(x.localId),id,snap(x.norm));}
 for(const x of p.tasks.createLocal){
  const n=x.norm,id=crypto.randomUUID();byRemote.set(x.todoistId,id);
  const pos=(maxPos.get(n.place.project)||0)+1024;maxPos.set(n.place.project,pos);
  rows.push(toRow({id,title:n.title,day:n.due.day,project:n.place.project,section:n.place.section,recurrence:n.due.rec,position:pos,bodyMarkdown:n.body,done:n.done,tags:n.tags,priority:n.prio,parentId:localIdOf(n.place.parent)},user));
  lk('task',id,x.todoistId,n);
 }
 for(const x of p.tasks.updateLocal){
  const t=cur.get(String(x.localId)),M=x.M;if(!t)continue;
  rows.push(toRow({...t,title:M.title,bodyMarkdown:M.body,day:M.due.day,recurrence:M.due.rec,priority:M.prio,tags:M.tags,done:M.done,project:M.place.project,section:M.place.section,parentId:localIdOf(M.place.parent)},user));
 }
 if(rows.length)await up(client,'enkidu_tasks',rows,'user_id,id');
 for(const x of [...p.tasks.updateLocal,...p.tasks.updateRemote,...p.tasks.touch]){
  if(isFailed({kind:'task',id:String(x.localId)}))continue;
  if(!linkRows.some(r=>r.kind==='task'&&r.local_key===String(x.localId)))lk('task',String(x.localId),x.todoistId,snap(x.M));
 }
 if(linkRows.length)await up(client,'enkidu_todoist_links',linkRows,'user_id,kind,local_key');
 summary.errors=errors;summary.changed=rows.length+newProjects.length+newSections.length;
 return {summary,syncToken:remote.sync_token};
}
