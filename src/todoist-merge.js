const J=JSON.stringify, lc=s=>String(s??'').toLocaleLowerCase('cs');
export const SEP='\u0000', INBOX_KEY='__inbox__';
export const FIELDS=['title','body','due','prio','tags','done','place','time','dur','deadline'];
const NEWF=new Set(['time','dur','deadline']), blank=v=>v===''||v==null||v===0;
export const sectionKey=(p,n)=>p+SEP+n;
const pn=k=>k===INBOX_KEY?'':k, pk=n=>n===''?INBOX_KEY:n;
const pad=n=>String(n).padStart(2,'0');
const tagsNorm=a=>[...new Set((a||[]).map(t=>String(t).replace(/^@/,'').trim()).filter(Boolean))].sort((x,y)=>x.localeCompare(y,'cs'));
export function remoteDue(d){
 if(!d)return {day:'',rec:'',time:''};
 const s=String(d.date||'');let day=s.slice(0,10),time='';
 if(s.length>10){
  if(/Z$/.test(s)){const x=new Date(s);if(!isNaN(x)){day=x.getFullYear()+'-'+pad(x.getMonth()+1)+'-'+pad(x.getDate());time=pad(x.getHours())+':'+pad(x.getMinutes());}}
  else time=s.slice(11,16);
 }
 return {day,rec:d.is_recurring?(d.string||''):'',time};
}
export function normLocal(t,taskByLocal,slots){
 const pl=t.parentId==null?null:taskByLocal.get(String(t.parentId));
 const rec=t.recurrence||'',day=t.day||'',sl=slots?slots[String(t.id)]:null;
 let time='';
 if(!rec&&day&&sl&&/^\d{1,2}:\d{2}$/.test(String(sl.time||''))){const [h,m]=sl.time.split(':');time=pad(Number(h))+':'+m;}
 const dur=time&&sl&&Number(sl.dur)>0?Number(sl.dur):0;
 return {title:String(t.title||'').trim(),body:t.bodyMarkdown||'',due:{day,rec},prio:t.priority??4,tags:tagsNorm(t.tags),done:!!t.done,
  place:{project:t.project||'',section:t.section||'',parent:t.parentId==null?null:(pl?pl.todoist_id:'local:'+t.parentId)},
  time,dur,deadline:sl&&sl.dl?String(sl.dl).slice(0,10):''};
}
export function normRemote(r,projName,secName){
 const rd=remoteDue(r.due),due={day:rd.day,rec:rd.rec},time=rd.rec?'':rd.time;
 const dur=time&&r.duration&&r.duration.unit==='minute'?(Number(r.duration.amount)||0):0;
 return {title:String(r.content||'').trim(),body:r.description||'',due,prio:5-(Number(r.priority)||1),tags:tagsNorm(r.labels),done:!!r.checked,
  place:{project:projName(r.project_id),section:r.section_id?secName(r.section_id):'',parent:r.parent_id||null},
  time,dur,deadline:r.deadline&&r.deadline.date?String(r.deadline.date).slice(0,10):''};
}
export const withDefaults=B=>B?{time:'',dur:0,deadline:'',...B}:B;
export function merge3(L,R,B){
 const M={},conf=[];
 for(const f of FIELDS){
  const l=J(L[f]),r=J(R[f]),b=B?J(B[f]):null;
  if(l===r)M[f]=L[f];
  else if(b!==null&&l===b)M[f]=R[f];
  else if(b!==null&&r===b)M[f]=L[f];
  else if(b===null&&NEWF.has(f)){M[f]=blank(R[f])?L[f]:R[f];}
  else{M[f]=R[f];conf.push(f);}
 }
 return {M,conf};
}
const depthSort=(rows,id,parent)=>{
 const byId=new Map(rows.map(r=>[id(r),r])),depth=new Map();
 const d=(r,seen=new Set())=>{const k=id(r);if(depth.has(k))return depth.get(k);if(seen.has(k))return 0;seen.add(k);const p=parent(r),pr=p!=null?byId.get(p):null;const v=pr?d(pr,seen)+1:0;depth.set(k,v);return v;};
 return [...rows].sort((a,b)=>d(a)-d(b));
};
export function plan({local,links,remote,selected}){
 const out={projects:{createRemote:[],createLocal:[],link:[],renameLocal:[],renameRemote:[]},sections:{createRemote:[],createLocal:[],link:[],dupRemote:[],deleteLocal:[],deleteRemote:[]},tasks:{createRemote:[],createLocal:[],updateLocal:[],updateRemote:[],touch:[],deleteLocal:[],deleteRemote:[],dropLink:[]},conflicts:0,warnings:[],skipped:0,autoLinked:0,maps:{}};
 const sel=selected==='*'?null:new Set([...selected].map(lc)),inSel=n=>sel===null||sel.has(lc(n));
 const slots=local.slots||{};
 const lp=new Map(),rp=new Map(),ls=new Map(),tl=new Map(),tr=new Map(),projById=new Map(),secById=new Map();
 for(const l of links.project||[]){lp.set(l.local_key,l);rp.set(l.todoist_id,l);projById.set(l.todoist_id,pn(l.local_key));}
 for(const l of links.section||[]){const [p,n]=l.local_key.split(SEP);ls.set(l.local_key,l);secById.set(l.todoist_id,{project:p,name:n});}
 for(const l of links.task||[]){tl.set(String(l.local_key),l);tr.set(l.todoist_id,l);}
 const localByLc=new Map([['','']]);
 for(const p of local.projects||[])if(p.name)localByLc.set(lc(p.name),p.name);
 for(const t of local.tasks||[])if(t.project)localByLc.set(lc(t.project),t.project);
 const seenP=new Set(),pending=[];
 for(const p of remote.projects||[]){
  if(p.is_deleted||p.is_archived)continue;
  const inbox=!!(p.inbox_project||p.is_inbox_project),ex=rp.get(p.id);
  if(ex){
   if(inbox)continue;
   const loc=pn(ex.local_key),base=ex.snapshot&&ex.snapshot.name;
   if(p.name===loc){if(base!==loc)out.projects.link.push({name:loc,todoistId:p.id});}
   else if(base!==undefined&&p.name===base)out.projects.renameRemote.push({name:loc,todoistId:p.id});
   else if(localByLc.has(lc(p.name))&&lc(p.name)!==lc(loc))out.warnings.push('Projekt „'+loc+'“ je v Todoistu přejmenovaný na „'+p.name+'“, ale takový projekt už v Enkidu existuje – přeskočeno.');
   else out.projects.renameLocal.push({from:loc,to:p.name,todoistId:p.id});
   continue;
  }
  const name=inbox?'':p.name;
  if(!inSel(name))continue;
  const k=lc(name);
  if(seenP.has(k)){out.warnings.push('V Todoistu jsou dva projekty se jménem „'+name+'“ – druhý se přeskočí.');continue;}
  seenP.add(k);
  const loc=localByLc.get(k);
  if(loc!==undefined){projById.set(p.id,loc);out.projects.link.push({name:loc,todoistId:p.id});}
  else{projById.set(p.id,name);const e={name,todoistId:p.id,parentId:p.parent_id||null,parentName:null};out.projects.createLocal.push(e);pending.push(e);}
 }
 for(const e of pending)e.parentName=e.parentId?(projById.get(e.parentId)??null):null;
 const linkedP=new Set([...lp.keys(),...out.projects.link.map(x=>pk(x.name))]);
 const localRows=new Map((local.projects||[]).map(p=>[p.name,p]));
 for(const name of localByLc.values()){
  if(name===''||!inSel(name)||linkedP.has(pk(name)))continue;
  const par=localRows.get(name)?.parent||null;
  out.projects.createRemote.push({name,parentName:par&&inSel(par)?par:null});
 }
 out.projects.createRemote=depthSort(out.projects.createRemote,x=>x.name,x=>x.parentName);
 const localSec=new Map(),goneSec=new Set();
 const addSec=(p,n)=>{if(!n)return;localSec.set(lc(p)+SEP+lc(n),{project:p,name:n});};
 for(const s of local.sections||[])addSec(s.project||'',s.name);
 for(const t of local.tasks||[])addSec(t.project||'',t.section);
 {
  const liveSecs=(remote.sections||[]).filter(s=>!s.is_deleted&&!s.is_archived),live=new Set(liveSecs.map(s=>s.id));
  const liveNames=new Set(liveSecs.map(s=>{const pr=projById.get(s.project_id);return pr===undefined?'':lc(pr)+SEP+lc(s.name);}));
  const delIds=new Set((remote.sections||[]).filter(s=>s.is_deleted||s.is_archived).map(s=>s.id));
  for(const [k,l] of [...ls]){
   if(!(remote.full_sync===true?!live.has(l.todoist_id):delIds.has(l.todoist_id)))continue;
   ls.delete(k);secById.delete(l.todoist_id);
   const [pr,nm]=k.split(SEP),lk2=lc(pr)+SEP+lc(nm);
   if(!liveNames.has(lk2)&&inSel(pr)){out.sections.deleteLocal.push({project:pr,name:nm});goneSec.add(lk2);}
  }
 }
 for(const g of goneSec)localSec.delete(g);
 const linkedS=new Set(ls.keys());
 const secGroups=new Map(),itemCount=new Map(),dupSec=new Set();
 for(const r of remote.items||[])if(r.section_id&&!r.is_deleted&&!r.checked)itemCount.set(r.section_id,(itemCount.get(r.section_id)||0)+1);
 for(const s of remote.sections||[]){if(s.is_deleted||s.is_archived)continue;const k=s.project_id+SEP+lc(s.name);if(!secGroups.has(k))secGroups.set(k,[]);secGroups.get(k).push(s);}
 for(const g of secGroups.values()){
  if(g.length<2)continue;
  const lk1=(a,b)=>(secById.has(b.id)?1:0)-(secById.has(a.id)?1:0),ct=(a,b)=>(itemCount.get(b.id)||0)-(itemCount.get(a.id)||0);
  g.sort(remote.full_sync===true?(a,b)=>ct(a,b)||lk1(a,b):(a,b)=>lk1(a,b)||ct(a,b));
  const keep=g[0],pr=projById.get(keep.project_id);
  for(const d of g.slice(1)){
   dupSec.add(d.id);
   if(pr!==undefined&&inSel(pr)){
    const was=secById.has(d.id),info=secById.get(d.id)||{project:pr,name:keep.name};
    secById.set(d.id,info);
    if(was&&!secById.has(keep.id)){secById.set(keep.id,info);out.sections.link.push({project:info.project,name:info.name,todoistId:keep.id});linkedS.add(sectionKey(info.project,info.name));}
   }
   if(remote.full_sync===true&&!itemCount.get(d.id))out.sections.dupRemote.push({todoistId:d.id,name:d.name});
   else if(itemCount.get(d.id))out.warnings.push('V Todoistu je duplicitní sekce „'+d.name+'“ s úkoly – přesuň úkoly do jedné sekce a druhá se při další synchronizaci smaže.');
  }
 }
 const delRemoteIds=new Set();
 {
  const liveBy=new Map(),itemsIn=new Set(),snapIn=new Set();
  for(const s of remote.sections||[]){if(s.is_deleted||s.is_archived)continue;const pr=projById.get(s.project_id);if(pr===undefined)continue;const k=lc(pr)+SEP+lc(s.name);if(!liveBy.has(k))liveBy.set(k,[]);liveBy.get(k).push(s);}
  for(const r of remote.items||[])if(r.section_id&&!r.is_deleted&&!r.checked)itemsIn.add(r.section_id);
  for(const l of links.task||[]){const pl=l.snapshot&&l.snapshot.place;if(pl&&pl.section)snapIn.add(lc(pl.project||'')+SEP+lc(pl.section));}
  let cand=[];
  for(const [k,l] of ls){
   const [pr,nm]=k.split(SEP),kk=lc(pr)+SEP+lc(nm);
   if(!inSel(pr)||localSec.has(kk)||goneSec.has(kk)||!secById.has(l.todoist_id))continue;
   const group=liveBy.get(kk)||[];
   if(!group.length||snapIn.has(kk)||group.some(s=>itemsIn.has(s.id)))continue;
   cand.push({k,pr,nm,group});
  }
  if(cand.length>5||(cand.length&&cand.length*2>ls.size)){out.warnings.push('Plánuje se smazání '+cand.length+' sekcí v Todoistu – přeskočeno z opatrnosti.');cand=[];}
  for(const c of cand){
   for(const s of c.group){out.sections.deleteRemote.push({todoistId:s.id,project:c.pr,name:c.nm});delRemoteIds.add(s.id);secById.delete(s.id);}
   ls.delete(c.k);
  }
  out.sections.dupRemote=out.sections.dupRemote.filter(x=>!delRemoteIds.has(x.todoistId));
 }
 (remote.sections||[]).forEach((s,idx)=>{
  if(s.is_deleted||s.is_archived||secById.has(s.id)||dupSec.has(s.id)||delRemoteIds.has(s.id))return;
  const pr=projById.get(s.project_id);
  if(pr===undefined||!inSel(pr))return;
  const loc=localSec.get(lc(pr)+SEP+lc(s.name));
  if(loc){secById.set(s.id,{project:loc.project,name:loc.name});linkedS.add(sectionKey(loc.project,loc.name));out.sections.link.push({project:loc.project,name:loc.name,todoistId:s.id});}
  else{secById.set(s.id,{project:pr,name:s.name});out.sections.createLocal.push({project:pr,name:s.name,todoistId:s.id,order:idx});}
 });
 for(const v of localSec.values()){
  if(!inSel(v.project)||linkedS.has(sectionKey(v.project,v.name)))continue;
  out.sections.createRemote.push({project:v.project,name:v.name});
 }
 const projName=id=>projById.get(id),secName=id=>secById.get(id)?.name??'';
 const incoming=new Map((remote.items||[]).map(i=>[i.id,i]));
 const remoteTask=new Set();
 const unl=new Map(),tkey=(pr,sc,title)=>[lc(pr),lc(sc),lc(String(title).trim())].join(SEP);
 for(const r of remote.items||[]){
  if(tr.has(r.id)||r.is_deleted||r.checked)continue;
  const pr=projName(r.project_id);if(pr===undefined||!inSel(pr))continue;
  const k=tkey(pr,secName(r.section_id),r.content);
  if(!unl.has(k))unl.set(k,[]);unl.get(k).push(r);
 }
 for(const t of local.tasks||[]){
  if(t.done||tl.has(String(t.id))||!inSel(t.project||''))continue;
  const arr=unl.get(tkey(t.project||'',t.section||'',t.title));
  if(!arr||!arr.length)continue;
  const r=arr.shift(),pseudo={local_key:String(t.id),todoist_id:r.id,snapshot:null};
  tl.set(String(t.id),pseudo);tr.set(r.id,pseudo);out.autoLinked++;
 }
 const localIds=new Set((local.tasks||[]).map(t=>String(t.id)));
 for(const l of links.task||[]){
  if(localIds.has(String(l.local_key)))continue;
  const r=incoming.get(l.todoist_id);
  if(r&&r.is_deleted)out.tasks.dropLink.push({localId:String(l.local_key)});
  else out.tasks.deleteRemote.push({localId:String(l.local_key),todoistId:l.todoist_id});
 }
 for(const t of local.tasks||[]){
  if(!inSel(t.project||''))continue;
  const link=tl.get(String(t.id));
  if(!link){if(t.done)out.skipped++;else out.tasks.createRemote.push({localId:t.id,norm:normLocal(t,tl,slots)});continue;}
  remoteTask.add(link.todoist_id);
  const r=incoming.get(link.todoist_id);
  if(r&&r.is_deleted){out.tasks.deleteLocal.push({localId:String(t.id),todoistId:link.todoist_id});continue;}
  const Lc=normLocal(t,tl,slots),B=link.snapshot&&link.snapshot.title!==undefined?withDefaults(link.snapshot):null;
  let Rc=B;
  if(r){
   if(projName(r.project_id)===undefined){out.warnings.push('Úkol „'+t.title+'“ byl v Todoistu přesunut mimo synchronizované projekty – přeskočeno.');continue;}
   Rc=normRemote(r,projName,secName);
  }
  if(!Rc)continue;
  const {M,conf}=merge3(Lc,Rc,B);
  if(conf.length)out.conflicts++;
  const cl=FIELDS.filter(f=>J(M[f])!==J(Lc[f])),cr=FIELDS.filter(f=>J(M[f])!==J(Rc[f]));
  if(cl.length)out.tasks.updateLocal.push({localId:t.id,todoistId:link.todoist_id,M,fields:cl});
  if(cr.length)out.tasks.updateRemote.push({localId:t.id,todoistId:link.todoist_id,M,fields:cr});
  if(!cl.length&&!cr.length&&(!B||J(M)!==J(B)))out.tasks.touch.push({localId:t.id,todoistId:link.todoist_id,M});
 }
 for(const r of remote.items||[]){
  if(tr.has(r.id)||remoteTask.has(r.id)||r.is_deleted||r.checked)continue;
  if(projName(r.project_id)===undefined||!inSel(projName(r.project_id)))continue;
  out.tasks.createLocal.push({todoistId:r.id,order:r.child_order??0,item:r,norm:normRemote(r,projName,secName)});
 }
 out.tasks.createLocal=depthSort(out.tasks.createLocal.sort((a,b)=>a.order-b.order),x=>x.todoistId,x=>x.item.parent_id||null);
 out.tasks.createRemote=depthSort(out.tasks.createRemote,x=>String(x.localId),x=>x.norm.place.parent&&String(x.norm.place.parent).startsWith('local:')?x.norm.place.parent.slice(6):null);
 out.maps.projRemote=new Map([...projById].map(([id,name])=>[name,id]));
 out.maps.secRemote=new Map();
 for(const [id,s] of secById){const k=sectionKey(s.project,s.name);if(!out.maps.secRemote.has(k)||!dupSec.has(id))out.maps.secRemote.set(k,id);}
 return out;
}
