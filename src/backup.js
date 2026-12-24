import {openTasks,tasksOperation} from './storage.js';
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const format='enkidu-task-backup';
const read=db=>tasksOperation(db,'readonly',s=>s.getAll());
const put=(db,task)=>tasksOperation(db,'readwrite',s=>s.put(task));
function portable(t,id){return {id,title:t.title,day:t.day||'',project:t.project||'',bodyMarkdown:t.bodyMarkdown||'',done:!!t.done};}
function validate(data){
 if(data?.format!==format||data.version!==1||!Array.isArray(data.tasks))throw new Error('Tohle není podporovaná záloha Enkidu.');
 const ids=new Set();
 return data.tasks.map(t=>{
  if(!t||typeof t.id!=='string'||!uuid.test(t.id)||!['title','day','project','bodyMarkdown'].every(k=>typeof t[k]==='string')||!t.title.trim()||typeof t.done!=='boolean')throw new Error('Záloha obsahuje neplatný úkol.');
  if(t.day){const date=new Date(t.day+'T00:00:00Z');if(!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(t.day)||!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==t.day||t.day.startsWith('0000-'))throw new Error('Záloha obsahuje neplatné datum.');}
  const id=t.id.toLowerCase();if(ids.has(id))throw new Error('Záloha obsahuje duplicitní identifikátor.');ids.add(id);return portable(t,id);
 });
}
const menu=document.createElement('details');
menu.innerHTML='<summary>Záloha</summary><button type="button">Stáhnout JSON</button> <label>Obnovit z JSON<input type="file" accept=".json,application/json"></label><p role="status"></p>';
const header=document.querySelector('header');header.after(menu);menu.style.cssText='max-width:66rem;margin:auto;padding:.45rem 1rem';
const download=menu.querySelector('button'), input=menu.querySelector('input'), status=menu.querySelector('[role=status]');
const error=e=>{status.textContent=e.message||'Operace se nezdařila.';};
download.onclick=async()=>{
 let db;download.disabled=true;
 try{
  db=await openTasks();const tasks=[];
  for(const t of await read(db)){
   if(!db.cloud&&!t.syncId){t.syncId=crypto.randomUUID();await put(db,t);}
   tasks.push(portable(t,db.cloud?t.id:t.syncId));
  }
  const blob=new Blob([JSON.stringify({format,version:1,exportedAt:new Date().toISOString(),tasks},null,2)],{type:'application/json'});
  const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='enkidu-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  status.textContent=`Exportováno úkolů: ${tasks.length}. Soubor obsahuje jejich texty v čitelné podobě.`;
 }catch(e){error(e);}finally{db?.close();download.disabled=false;}
};
input.onchange=async()=>{
 const file=input.files[0];if(!file)return;
 let db, added=0;input.disabled=true;
 try{
  if(file.size>20*1024*1024)throw new Error('Soubor je větší než 20 MiB.');
  const tasks=validate(JSON.parse(await file.text()));db=await openTasks();
  const existing=new Set((await read(db)).map(t=>db.cloud?t.id:t.syncId));
  const pending=tasks.filter(t=>!existing.has(t.id));
  if(!pending.length){status.textContent='Žádné nové úkoly k obnovení.';return;}
  if(!window.confirm(`Přidat ${pending.length} úkolů do ${db.cloud?'cloudového účtu':'tohoto prohlížeče'}? Existující úkoly se nepřepíšou.`))return;
  for(const {id,...task} of pending){await put(db,db.cloud?{...task,id}:{...task,syncId:id});added++;}
  location.reload();
 }catch(e){error(e);if(added)status.textContent+=` Úspěšně přidáno: ${added}. Po obnovení stránky lze import zopakovat.`;}
 finally{db?.close();input.value='';input.disabled=false;}
};
