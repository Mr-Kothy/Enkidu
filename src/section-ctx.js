import {openTasks,cloud} from './storage.js';
import {iconNode} from './icons.js';
const CSS=`.section-head .sec-more{flex:none;width:1.8rem;height:1.8rem;display:grid;place-items:center;border:0;background:transparent;color:var(--muted);border-radius:var(--r);padding:0;line-height:1;opacity:0}
@media(hover:hover){.section-head:hover .sec-more,.sec-more:focus-visible{opacity:1}}
@media(hover:none){.section-head .sec-more{opacity:.7}}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
const chk=r=>{if(r.error)throw new Error(r.error.message||'Chyba datab\u00e1ze.');return r.data;};
const api=()=>window.enkidu;
const lc=s=>String(s??'').toLocaleLowerCase('cs');
const inSection=(t,p,n)=>(t.project||'')===p&&(t.section||'')===n;
async function removeSection(project,name){
 const c=await cloud();
 if(c){
  const {client,user}=c;
  chk(await client.from('enkidu_tasks').update({section:''}).eq('user_id',user.id).eq('project',project).eq('section',name));
  chk(await client.from('enkidu_sections').delete().eq('user_id',user.id).eq('project',project).eq('name',name));
  return;
 }
 const db=await openTasks();
 await new Promise((res,rej)=>{
  const tx=db.transaction(['tasks','sections'],'readwrite'),ts=tx.objectStore('tasks'),ss=tx.objectStore('sections');
  ss.delete([project,name]);
  const r=ts.getAll();r.onsuccess=()=>{for(const t of r.result)if(inSection(t,project,name))ts.put({...t,section:''});};
  tx.oncomplete=()=>res();tx.onabort=()=>rej(tx.error);
 });
 db.close();
}
async function renameSection(project,old,nw){
 const row=(api().sections()||[]).find(s=>s.project===project&&s.name===old);
 const position=row?.position??0;
 const c=await cloud();
 if(c){
  const {client,user}=c;
  chk(await client.from('enkidu_sections').upsert({user_id:user.id,project,name:nw,position},{onConflict:'user_id,project,name'}));
  chk(await client.from('enkidu_tasks').update({section:nw}).eq('user_id',user.id).eq('project',project).eq('section',old));
  chk(await client.from('enkidu_sections').delete().eq('user_id',user.id).eq('project',project).eq('name',old));
  return;
 }
 const db=await openTasks();
 await new Promise((res,rej)=>{
  const tx=db.transaction(['tasks','sections'],'readwrite'),ts=tx.objectStore('tasks'),ss=tx.objectStore('sections');
  ss.put({project,name:nw,position});ss.delete([project,old]);
  const r=ts.getAll();r.onsuccess=()=>{for(const t of r.result)if(inSection(t,project,old))ts.put({...t,section:nw});};
  tx.oncomplete=()=>res();tx.onabort=()=>rej(tx.error);
 });
 db.close();
}
let menu=null,anchor=null;
const close=()=>{menu?.remove();menu=null;anchor=null;};
function openMenu(head,x,y,fromBtn){
 close();
 const project=head.dataset.project||'',name=head.dataset.section||'';
 if(!name)return;
 const m=document.createElement('div');m.className='ctx-menu ctx2';m.setAttribute('role','menu');menu=m;
 const item=(label,icon,fn,danger)=>{
  const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');
  b.append(iconNode(icon),document.createTextNode(label));if(danger)b.className='danger';
  b.onclick=async()=>{close();try{await fn();}catch(e){api()?.say(e?.message||'Akce se nepoda\u0159ila.');}};
  m.append(b);
 };
 item('P\u0159ejmenovat\u2026','pencil',async()=>{
  const nn=window.prompt('Nov\u00fd n\u00e1zev sekce:',name)?.trim();
  if(!nn||nn===name)return;
  if((api().sections()||[]).some(s=>s.project===project&&lc(s.name)===lc(nn)&&s.name!==name)){api().say('Sekce s t\u00edmto n\u00e1zvem u\u017e v projektu je.');return;}
  await renameSection(project,name,nn);
  await api().reload();api().say('Sekce p\u0159ejmenov\u00e1na.');
 });
 item('Smazat sekci\u2026','trash',async()=>{
  const n=(api().tasks()||[]).filter(t=>inSection(t,project,name)).length;
  const msg='Smazat sekci \u201e'+name+'\u201c?'+(n?' '+n+' \u00fakol\u016f z\u016fstane v projektu bez sekce.':'');
  if(!window.confirm(msg))return;
  await removeSection(project,name);
  await api().reload();api().say('Sekce smaz\u00e1na.');
 },true);
 m.style.left='0px';m.style.top='0px';document.body.append(m);
 const w=m.offsetWidth,h=m.offsetHeight;
 m.style.left=Math.max(8,Math.min(fromBtn?x-w:x,innerWidth-w-8))+'px';
 m.style.top=Math.max(8,Math.min(y,innerHeight-h-8))+'px';
 m.querySelector('button')?.focus({preventScroll:true});
}
const headOf=t=>t?.closest?.('li.section-head[data-section]');
window.addEventListener('contextmenu',e=>{
 const h=headOf(e.target);if(!h||e.target.closest('input,textarea,select'))return;
 e.preventDefault();e.stopPropagation();anchor=null;openMenu(h,e.clientX,e.clientY,false);
},true);
window.addEventListener('click',e=>{
 const b=e.target.closest?.('.sec-more');if(!b)return;
 e.preventDefault();e.stopPropagation();
 if(menu&&anchor===b){close();return;}
 const r=b.getBoundingClientRect();openMenu(headOf(b),r.right,r.bottom+4,true);anchor=b;
},true);
document.addEventListener('pointerdown',e=>{if(menu&&!menu.contains(e.target)&&!e.target.closest?.('.sec-more'))close();},true);
document.addEventListener('keydown',e=>{if(menu&&e.key==='Escape')close();});
addEventListener('resize',close);
const list=document.getElementById('tasks');
const decorate=()=>{
 if(!list)return;
 for(const li of list.children){
  if(!li.classList.contains('section-head')||!li.dataset.section||li.querySelector(':scope>.sec-more'))continue;
  const b=document.createElement('button');b.type='button';b.className='sec-more';b.textContent='\u22ef';
  b.setAttribute('aria-label','Dal\u0161\u00ed akce sekce');b.setAttribute('aria-haspopup','menu');b.title='Dal\u0161\u00ed akce';
  li.append(b);
 }
};
if(list){new MutationObserver(decorate).observe(list,{childList:true});decorate();}
