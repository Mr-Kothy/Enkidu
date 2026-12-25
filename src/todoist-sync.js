import {plan,sectionKey,INBOX_KEY} from './todoist-merge.js';
import {getSlot,setSlot} from './prefs.js';
import {renameProject} from './storage-ext.js';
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
async function up(client,table,rows,onConflict){
 const ks=onConflict.split(','),m=new Map();
 for(const r of rows)m.set(ks.map(k=>String(r[k])).join('\u0001'),r);
 const list=[...m.values()];
 for(let i=0;i<list.length;i+=100)chk(await client.from(table).upsert(list.slice(i,i+100),{onConflict}));
}
const toLocal=r=>({id:r.id,title:r.title,day:r.scheduled_day||'',project:r.project||'',section:r.section||'',recurrence:r.recurrence||'',position:r.position??0,bodyMarkdown:r.body_markdown||'',done:!!r.done,tags:r.tags??[],priority:r.priority??4,parentId:r.parent_id??null});
const toRow=(t,user)=>({id:t.id,user_id:user.id,title:t.title,scheduled_day:t.day||null,project:t.project||'',section:t.section||'',recurrence:t.recurrence||'',position:t.position??0,body_markdown:t.bodyMarkdown||'',done:!!t.done,tags:t.tags??[],priority:t.priority??4,parent_id:t.parentId??null});
async function loadLocal(client,user){
 const tasks=(await all(client,'enkidu_tasks','id,title,scheduled_day,project,section,recurrence,position,body_markdown,done,tags,priority,parent_id',user,'id')).map(toLocal);
 const projects=await all(client,'enkidu_projects','name,parent,position',user,'name');
 const sections=await all(client,'enkidu_sections','project,name,position',user,'name');
 const slots={};for(const t of tasks){const s=getSlot(t.id);if(s)slots[String(t.id)]=s;}
 return {tasks,projects,sections,slots};
}
async function loadLinks(client,user){
 const rows=await all(client,'enkidu_todoist_links','kind,local_key,todoist_id,snapshot',user,'local_key');
 const out={project:[],section:[],task:[]};
 for(const r of rows)(out[r.kind]||[]).push(r);
 return out;
}
const dueArg=(d,time)=>d.rec?{string:d.rec}:d.day?{date:time?d.day+'T'+time+':00':d.day}:null;
const durArg=(time,dur)=>time&&dur?{amount:dur,unit:'minute'}:null;
const dlArg=v=>v?{date:v}:null;
const REFS=['parent_id','project_id','section_id'];
async function sendAll(token,cmds,syncToken,f,owner,failed,errors){
 const mapping={};
 for(let i=0;i<cmds.length;i+=90){
  const chunk=cmds.slice(i,i+90).map(c=>{const a={...c.args};for(const k of REFS)if(a[k]&&mapping[a[k]])a[k]=mapping[a[k]];return {...c,args:a};});
  const res=await todoist(token,{sync_token:syncToken,resource_types:JSON.stringify(['labels']),commands:JSON.stringify(chunk)},f);
  Object.assign(mapping,res.temp_id_mapping||{});
  for(const [u,st] of Object.entries(res.sync_status||{})){
   if(st==='ok')continue;
   const gone=/not.?found|does not exist|invalid.*id/i.test(String(st&&(st.error||st.explanation)||''));
   const w=owner.get(u);if(w&&!(gone&&w.kind==='del'))failed.add(w.kind+':'+(w.id??w.name??'')+(w.project!==undefined?':'+w.project:''));
   errors.push((st&&(st.error||st.explanation))||'Todoist odmítl příkaz.');
  }
 }
 return mapping;
}
export async function runSync({client,user,settings,mode='preview',force=false,quick=false,fetch:f=fetch}){
 const everything=settings.all!==false,sel=everything?'*':(settings.selected||[]);
 if(!settings.token)throw new Error('Chybí token.');
 if(!everything&&!sel.length)throw new Error('Vyber aspoň jeden projekt.');
 const remote=await todoist(settings.token,{sync_token:settings.syncToken||'*',resource_types:JSON.stringify(['projects','sections','items'])},f);
 if(quick&&settings.syncToken&&!(remote.items||[]).length&&!(remote.projects||[]).length&&!(remote.sections||[]).length)
  return {summary:{projectsNew:0,sectionsNew:0,toTodoist:0,fromTodoist:0,updatedLocal:0,updatedRemote:0,deletedLocal:0,deletedRemote:0,conflicts:0,matched:0,skipped:0,warnings:[],errors:[],changed:0,blocked:null,full:false},syncToken:remote.sync_token};
 const local=await loadLocal(client,user),links=await loadLinks(client,user);
 const known=new Set([...links.section.map(l=>l.todoist_id),...(remote.sections||[]).map(x=>x.id)]);
 const lkeys=new Set(links.section.map(l=>l.local_key));
 const unlinkedLocal=[...(local.sections||[]).map(x=>[x.project||'',x.name]),...local.tasks.filter(t=>t.section).map(t=>[t.project||'',t.section])].some(([pr,n])=>n&&!lkeys.has(sectionKey(pr,n)));
 if(remote.full_sync!==true&&(unlinkedLocal||(remote.sections||[]).some(x=>x.is_deleted&&known.has(x.id))||(remote.items||[]).some(i=>i.section_id&&!i.is_deleted&&!known.has(i.section_id)))){
  const more=await todoist(settings.token,{sync_token:'*',resource_types:JSON.stringify(['sections'])},f);
  const have=new Set((remote.sections||[]).map(x=>x.id));
  remote.sections=[...(remote.sections||[]),...(more.sections||[]).filter(x=>!have.has(x.id)&&!x.is_deleted&&!x.is_archived)];
 }
 const p=plan({local,links,remote,selected:sel});
 if(mode==='apply'&&p.projects.renameLocal.length){
  for(const x of p.projects.renameLocal)await renameProject({cloud:true},x.from,x.to);
  const again=await runSync({client,user,settings,mode,force,quick:false,fetch:f});
  again.summary.changed+=p.projects.renameLocal.length;return again;
 }
 const T=p.tasks,limit=Math.max(10,Math.ceil(links.task.length*0.25));
 const blocked=!force&&(T.deleteRemote.length>limit||T.deleteLocal.length>limit)?{remote:T.deleteRemote.length,local:T.deleteLocal.length}:null;
 if(blocked){T.deleteRemote=[];T.deleteLocal=[];}
 const summary={projectsNew:p.projects.createLocal.length+p.projects.createRemote.length+p.projects.renameLocal.length+p.projects.renameRemote.length,sectionsNew:p.sections.createLocal.length+p.sections.createRemote.length+p.sections.deleteLocal.length+p.sections.deleteRemote.length,
  toTodoist:T.createRemote.length,fromTodoist:T.createLocal.length,updatedLocal:T.updateLocal.length,updatedRemote:T.updateRemote.length,deletedLocal:T.deleteLocal.length,deletedRemote:T.deleteRemote.length,
  conflicts:p.conflicts,matched:p.autoLinked,skipped:p.skipped,warnings:p.warnings,errors:[],full:!settings.syncToken,blocked};
 if(mode!=='apply')return {summary,syncToken:remote.sync_token};
 const now=new Date().toISOString(),failed=new Set(),errors=[];
 const cmds=[],owner=new Map(),temp={p:new Map(),s:new Map(),t:new Map()};
 const cmd=(type,args,tempId,who)=>{const uuid=crypto.randomUUID();const c={type,uuid,args};if(tempId)c.temp_id=tempId;cmds.push(c);if(who)owner.set(uuid,who);return uuid;};
 const pid=name=>name===''?(p.maps.projRemote.get('')||null):(p.maps.projRemote.get(name)||temp.p.get(name)||null);
 const sid=(project,name)=>name?(p.maps.secRemote.get(sectionKey(project,name))||temp.s.get(sectionKey(project,name))||null):null;
 const taskRemote=new Map((links.task).map(l=>[String(l.local_key),l.todoist_id]));
 const rid=ref=>{if(ref==null)return null;if(String(ref).startsWith('local:')){const id=ref.slice(6);return taskRemote.get(id)||temp.t.get(id)||null;}return ref;};
 for(const x of p.projects.createRemote){const t=crypto.randomUUID();temp.p.set(x.name,t);const a={name:x.name};const par=x.parentName?pid(x.parentName):null;if(par)a.parent_id=par;cmd('project_add',a,t,{kind:'project',name:x.name});}
 for(const x of p.projects.renameRemote)cmd('project_update',{id:x.todoistId,name:x.name},null,{kind:'project',name:x.name});
 for(const x of p.sections.dupRemote)cmd('section_delete',{id:x.todoistId},null,{kind:'dupsec',id:x.todoistId});
 for(const x of p.sections.deleteRemote)cmd('section_delete',{id:x.todoistId},null,{kind:'secdel',id:x.todoistId});
 for(const x of p.sections.createRemote){const proj=pid(x.project);if(!proj)continue;const t=crypto.randomUUID();temp.s.set(sectionKey(x.project,x.name),t);cmd('section_add',{name:x.name,project_id:proj},t,{kind:'section',project:x.project,name:x.name});}
 for(const x of T.createRemote){
  const n=x.norm,t=crypto.randomUUID(),a={content:n.title,priority:5-n.prio};
  const par=rid(n.place.parent);
  if(!par&&n.place.project!==''&&!pid(n.place.project)){errors.push('Úkol „'+n.title+'“ se nepodařilo zařadit do projektu „'+n.place.project+'“.');continue;}
  temp.t.set(String(x.localId),t);
  if(n.body)a.description=n.body;if(n.tags.length)a.labels=n.tags;const d=dueArg(n.due,n.time);if(d)a.due=d;
  const du=durArg(n.time,n.dur);if(du)a.duration=du;if(n.deadline)a.deadline=dlArg(n.deadline);
  if(par)a.parent_id=par;else{const pr=pid(n.place.project);if(pr)a.project_id=pr;const sc=sid(n.place.project,n.place.section);if(sc)a.section_id=sc;}
  cmd('item_add',a,t,{kind:'task',id:String(x.localId)});
 }
 for(const x of T.updateRemote){
  const who={kind:'task',id:String(x.localId)},M=x.M,a={id:x.todoistId},has=k=>x.fields.includes(k);
  if(has('title'))a.content=M.title;if(has('body'))a.description=M.body;
  if(has('prio'))a.priority=5-M.prio;if(has('tags'))a.labels=M.tags;
  if(has('due')||has('time'))a.due=dueArg(M.due,M.time);
  if(has('due')||has('time')||has('dur'))a.duration=durArg(M.time,M.dur);
  if(has('deadline'))a.deadline=dlArg(M.deadline);
  if(Object.keys(a).length>1)cmd('item_update',a,null,who);
  if(has('place')){
   const par=rid(M.place.parent),m={id:x.todoistId};
   if(par)m.parent_id=par;else{const sc=sid(M.place.project,M.place.section);if(sc)m.section_id=sc;else{const pr=pid(M.place.project);if(pr)m.project_id=pr;}}
   if(Object.keys(m).length>1)cmd('item_move',m,null,who);
  }
  if(has('done'))cmd(M.done?'item_complete':'item_uncomplete',{id:x.todoistId},null,who);
 }
 for(const x of T.deleteRemote)cmd('item_delete',{id:x.todoistId},null,{kind:'del',id:x.localId});
 let mapping={};
 if(cmds.length)mapping=await sendAll(settings.token,cmds,remote.sync_token,f,owner,failed,errors);
 const real=t=>mapping[t]||null;
 const failKey=w=>w.kind+':'+(w.id??w.name??'')+(w.project!==undefined?':'+w.project:'');
 const isFailed=w=>failed.has(failKey(w));
 const linkRows=[],lk=(kind,local_key,todoist_id,snapshot={})=>linkRows.push({user_id:user.id,kind,local_key,todoist_id,snapshot,synced_at:now});
 const newProjects=[],newSections=[];
 for(const x of p.projects.link)lk('project',pk(x.name),x.todoistId,{name:x.name});
 for(const x of p.projects.renameRemote)if(!isFailed({kind:'project',name:x.name}))lk('project',pk(x.name),x.todoistId,{name:x.name});
 for(const x of p.projects.createLocal){newProjects.push({user_id:user.id,name:x.name,parent:x.parentName||null,position:0});lk('project',pk(x.name),x.todoistId,{name:x.name});}
 for(const x of p.projects.createRemote){const id=real(temp.p.get(x.name));if(id&&!isFailed({kind:'project',name:x.name}))lk('project',pk(x.name),id,{name:x.name});}
 for(const x of p.sections.link)lk('section',sectionKey(x.project,x.name),x.todoistId);
 for(const x of p.sections.createLocal){newSections.push({user_id:user.id,project:x.project,name:x.name,position:(x.order+1)*1024});lk('section',sectionKey(x.project,x.name),x.todoistId);}
 for(const x of p.sections.createRemote){const id=real(temp.s.get(sectionKey(x.project,x.name)));if(id)lk('section',sectionKey(x.project,x.name),id);}
 for(const x of p.sections.deleteRemote){
  if(isFailed({kind:'secdel',id:x.todoistId}))continue;
  chk(await client.from('enkidu_todoist_links').delete().eq('user_id',user.id).eq('kind','section').eq('local_key',sectionKey(x.project,x.name)));
 }
 for(const x of p.sections.deleteLocal){
  chk(await client.from('enkidu_sections').delete().eq('user_id',user.id).eq('project',x.project).eq('name',x.name));
  chk(await client.from('enkidu_todoist_links').delete().eq('user_id',user.id).eq('kind','section').eq('local_key',sectionKey(x.project,x.name)));
 }
 if(newProjects.length)await up(client,'enkidu_projects',newProjects,'user_id,name');
 if(newSections.length)await up(client,'enkidu_sections',newSections,'user_id,project,name');
 const byRemote=new Map(links.task.map(l=>[l.todoist_id,String(l.local_key)]));
 const idMap=new Map();
 for(const x of T.createRemote){const id=real(temp.t.get(String(x.localId)));if(id&&!isFailed({kind:'task',id:String(x.localId)}))idMap.set(String(x.localId),id);}
 const snap=M=>{let par=M.place.parent;if(par&&String(par).startsWith('local:'))par=idMap.get(par.slice(6))||par;return {...M,place:{...M.place,parent:par}};};
 const localIdOf=ref=>{if(ref==null)return null;if(String(ref).startsWith('local:'))return ref.slice(6);return byRemote.get(ref)||null;};
 const maxPos=new Map();for(const t of local.tasks)maxPos.set(t.project||'',Math.max(maxPos.get(t.project||'')||0,t.position||0));
 const rows=[],cur=new Map(local.tasks.map(t=>[String(t.id),t])),slotJobs=[];
 for(const x of T.createRemote){const id=idMap.get(String(x.localId));if(id)lk('task',String(x.localId),id,snap(x.norm));}
 if(linkRows.length){await up(client,'enkidu_todoist_links',linkRows,'user_id,kind,local_key');linkRows.length=0;}
 for(const x of T.createLocal){
  const n=x.norm,id=crypto.randomUUID();byRemote.set(x.todoistId,id);
  const pos=(maxPos.get(n.place.project)||0)+1024;maxPos.set(n.place.project,pos);
  rows.push(toRow({id,title:n.title,day:n.due.day,project:n.place.project,section:n.place.section,recurrence:n.due.rec,position:pos,bodyMarkdown:n.body,done:n.done,tags:n.tags,priority:n.prio,parentId:localIdOf(n.place.parent)},user));
  lk('task',id,x.todoistId,n);
  if(n.time||n.dur||n.deadline)slotJobs.push({id,time:n.time,dur:n.dur,dl:n.deadline,full:true});
 }
 for(const x of T.updateLocal){
  const t=cur.get(String(x.localId)),M=x.M;if(!t)continue;
  rows.push(toRow({...t,title:M.title,bodyMarkdown:M.body,day:M.due.day,recurrence:M.due.rec,priority:M.prio,tags:M.tags,done:M.done,project:M.place.project,section:M.place.section,parentId:localIdOf(M.place.parent)},user));
  if(x.fields.some(k=>k==='time'||k==='dur'||k==='deadline'))slotJobs.push({id:String(x.localId),time:M.time,dur:M.dur,dl:M.deadline});
 }
 if(rows.length)await up(client,'enkidu_tasks',rows,'user_id,id');
 for(const j of slotJobs){setSlot(j.id,{time:j.time||'',dur:j.dur||0,dl:j.dl||''});}
 const delIds=T.deleteLocal.map(x=>x.localId);
 for(let i=0;i<delIds.length;i+=100)chk(await client.from('enkidu_tasks').delete().eq('user_id',user.id).in('id',delIds.slice(i,i+100)));
 for(const id of delIds)setSlot(id,null);
 const dropKeys=[...delIds,...T.dropLink.map(x=>x.localId),...T.deleteRemote.filter(x=>!isFailed({kind:'del',id:x.localId})).map(x=>x.localId)];
 for(let i=0;i<dropKeys.length;i+=100)chk(await client.from('enkidu_todoist_links').delete().eq('user_id',user.id).eq('kind','task').in('local_key',dropKeys.slice(i,i+100)));
 for(const x of [...T.updateLocal,...T.updateRemote,...T.touch]){
  if(isFailed({kind:'task',id:String(x.localId)}))continue;
  if(!linkRows.some(r=>r.kind==='task'&&r.local_key===String(x.localId)))lk('task',String(x.localId),x.todoistId,snap(x.M));
 }
 if(linkRows.length)await up(client,'enkidu_todoist_links',linkRows,'user_id,kind,local_key');
 summary.dupSections=p.sections.dupRemote.length;summary.errors=errors;summary.changed=p.sections.deleteLocal.length+p.sections.deleteRemote.length+rows.length+newProjects.length+newSections.length+delIds.length;
 return {summary,syncToken:blocked?(settings.syncToken||''):remote.sync_token};
}
