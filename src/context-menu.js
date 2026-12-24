const CSS=`.ctx-menu{position:fixed;z-index:60;min-width:13rem;max-width:min(20rem,calc(100vw - 1rem));max-height:calc(100vh - 1rem);overflow:auto;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:var(--r-lg);padding:.3rem;box-shadow:0 10px 30px rgb(0 0 0/.28);animation:pop-in .14s ease-out;transform-origin:top left}
.ctx-menu[hidden]{display:none}
.ctx-menu button{display:flex;align-items:center;gap:.6rem;width:100%;text-align:start;border:0;background:transparent;padding:.45rem .6rem;border-radius:var(--r);color:inherit}
.ctx-menu button:hover,.ctx-menu button:focus-visible{background:var(--side)}
.ctx-menu .danger{color:var(--danger)}
.ctx-menu h3{margin:.45rem .6rem .1rem;font-size:.75rem;color:var(--muted);font-weight:650}
.ctx-menu hr{border:0;border-top:1px solid var(--line);margin:.3rem 0}
.ctx-menu .row{display:flex;flex-wrap:wrap;gap:.25rem;padding:.15rem .3rem}
.ctx-menu .row button{width:auto;padding:.3rem .55rem;border:1px solid var(--line);font-size:.85rem}
.ctx-menu .ic{width:1rem;height:1rem}
#tasks .task{position:relative;padding-inline-end:2rem}
.more-btn{position:absolute;inset-inline-end:.1rem;top:.35rem;width:1.8rem;height:1.8rem;display:grid;place-items:center;border:0;background:transparent;color:var(--muted);border-radius:var(--r);opacity:0;padding:0;line-height:1}
@media(hover:hover){#tasks .task:hover .more-btn,.proj-row:hover .more-btn,.more-btn:focus-visible{opacity:1}}
@media(hover:none){.more-btn{opacity:.7}}
.enkidu-layout .proj-row .more-btn{position:static;flex:none;width:1.6rem;height:1.6rem}
.ctx-edit form{margin:0;display:grid;gap:.8rem}`;
const lc=s=>String(s??'').toLocaleLowerCase('cs');
export function contextMenu(api){
 window.enkidu=api;
 const {iconNode}=api;
 const style=document.createElement('style');style.textContent=CSS;document.head.append(style);
 const menu=document.createElement('div');menu.className='ctx-menu';menu.setAttribute('role','menu');menu.hidden=true;document.body.append(menu);
 let where=null;
 const close=()=>{if(menu.hidden)return;menu.hidden=true;menu.replaceChildren();};
 const place=(x,y,anchor)=>{
  menu.hidden=false;menu.style.left='0px';menu.style.top='0px';
  const w=menu.offsetWidth,h=menu.offsetHeight;
  let left=anchor?x-w:x,top=y;
  left=Math.max(8,Math.min(left,innerWidth-w-8));top=Math.max(8,Math.min(top,innerHeight-h-8));
  menu.style.left=left+'px';menu.style.top=top+'px';
  menu.querySelector('button')?.focus();
 };
 const run=fn=>async()=>{try{await fn();}catch(e){api.say(e?.message||'Akce se nepodařila.');}};
 const item=(label,fn,o={})=>{const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');if(o.icon)b.append(iconNode(o.icon));b.append(document.createTextNode(label));if(o.danger)b.className='danger';b.onclick=o.keep?fn:()=>{close();run(fn)();};menu.append(b);return b;};
 const heading=t=>{const h=document.createElement('h3');h.textContent=t;menu.append(h);};
 const sep=()=>menu.append(document.createElement('hr'));
 const row=list=>{const d=document.createElement('div');d.className='row';for(const x of list){const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');b.textContent=x.label;if(x.color)b.style.color=x.color;if(x.title)b.title=x.title;b.onclick=()=>{close();run(x.fn)();};d.append(b);}menu.append(d);};
 const subtree=id=>{const all=api.tasks(),out=[],seen=new Set([String(id)]);let queue=[String(id)];while(queue.length){const next=[];for(const t of all)if(t.parentId!=null&&queue.includes(String(t.parentId))&&!seen.has(String(t.id))){seen.add(String(t.id));next.push(String(t.id));}out.push(...queue);queue=next;}return out;};
 const descendants=name=>{const rows=api.projects(),out=new Set([name]);let grew=true;while(grew){grew=false;for(const r of rows)if(r.parent&&out.has(r.parent)&&!out.has(r.name)){out.add(r.name);grew=true;}}return out;};
 const depthOf=(rows,name)=>{let d=0,cur=rows.find(r=>r.name===name);const seen=new Set();while(cur&&cur.parent&&!seen.has(cur.name)){seen.add(cur.name);d++;cur=rows.find(r=>r.name===cur.parent);}return d;};
 const migrate=(o,n)=>{
  try{const k='enkidu-project-icons',m=JSON.parse(localStorage.getItem(k)||'{}');if(m&&m[o]){m[n]=m[o];delete m[o];localStorage.setItem(k,JSON.stringify(m));}}catch{}
  try{const k='enkidu-project-folded',a=JSON.parse(localStorage.getItem(k)||'[]');if(Array.isArray(a))localStorage.setItem(k,JSON.stringify(a.map(x=>x===o?n:x)));}catch{}
  const c=api.getColor('p',o);if(c){api.setColor('p',n,c);api.setColor('p',o,'');}
 };
 function taskMenu(task){
  const today=api.dayKey();
  menu.replaceChildren();
  item('Upravit',()=>api.openDetail(task),{icon:'pencil'});
  heading('Datum');
  row([...api.quickDates(today).map(([label,key])=>({label,fn:()=>api.patch(task,{day:key})})),{label:'Bez data',fn:()=>api.patch(task,{day:''})}]);
  heading('Priorita');
  row([1,2,3,4].map(p=>({label:'P'+p,title:'Priorita '+p,color:['#d1453b','#eb8909','#246fe0','#8a8f98'][p-1],fn:()=>api.patch(task,{priority:p})})));
  sep();
  item(task.done?'Znovu otevřít':'Dokončit',()=>{const box=document.querySelector('li.task[data-id="'+String(task.id).replace(/"/g,'')+'"] .check');if(box)box.click();else return api.patch(task,{done:!task.done});},{icon:'check'});
  item('Přidat podúkol…',async()=>{const t=window.prompt('Název podúkolu:')?.trim();if(!t)return;await api.save({title:t,day:'',project:task.project||'',section:task.section||'',tags:[],priority:4,recurrence:'',parentId:task.id,done:false,bodyMarkdown:''});await api.reload();api.say('Podúkol přidán.');},{icon:'subtask'});
  item('Duplikovat',async()=>{const {id:_id,...copy}=task;await api.save({...copy,position:(task.position??0)+1,done:false});await api.reload();api.say('Úkol duplikován.');});
  item('Přesunout do projektu…',()=>moveMenu(task),{keep:true,icon:'hash'});
  sep();
  item('Smazat',async()=>{const ids=subtree(task.id);if(!window.confirm('Smazat úkol „'+task.title+'“'+(ids.length>1?' a '+(ids.length-1)+' podúkolů':'')+'?'))return;await api.remove([...ids].reverse());await api.reload();api.say('Úkol smazán.');},{danger:true});
 }
 function moveMenu(task){
  menu.replaceChildren();
  item('‹ Zpět',()=>taskMenu(task),{keep:true});
  sep();
  const rows=api.projects(),names=[...rows].sort((a,b)=>a.name.localeCompare(b.name,'cs')).map(r=>r.name);
  const go=project=>async()=>{const ids=subtree(task.id),all=api.tasks();for(const id of ids){const t=all.find(x=>String(x.id)===String(id));if(!t)continue;const root=String(t.id)===String(task.id);await api.save({...t,project,section:'',parentId:root?null:t.parentId});}await api.reload();api.say('Úkol přesunut.');};
  item('Inbox',go(''),{icon:'inbox'});
  for(const n of names){const b=item(n,go(n),{icon:'hash'});b.style.paddingInlineStart=(0.6+depthOf(rows,n)*0.9)+'rem';}
  place(parseFloat(menu.style.left),parseFloat(menu.style.top));
 }
 function projectMenu(name){
  menu.replaceChildren();
  item('Upravit',()=>editDialog(name),{icon:'pencil'});
  item('Přidat podprojekt',()=>api.openProject(name),{icon:'plus'});
  item('Přidat oddíl…',async()=>{const n=window.prompt('Název oddílu:')?.trim();if(!n)return;if(api.sections().some(s=>s.project===name&&lc(s.name)===lc(n))){api.say('Oddíl s tímto názvem už v projektu je.');return;}await api.addSection(name,n);await api.reload();api.say('Oddíl přidán.');});
  sep();
  item('Smazat…',async()=>{
   const names=descendants(name),tasks=api.tasks().filter(t=>names.has(t.project||''));
   const msg='Smazat projekt „'+name+'“'+(names.size>1?', '+(names.size-1)+' podprojektů':'')+' a '+tasks.length+' úkolů? Tuto akci nejde vrátit.';
   if(!window.confirm(msg))return;
   const ids=new Set(tasks.map(t=>String(t.id)));
   const ordered=api.tasks().filter(t=>ids.has(String(t.id)));
   const depth=t=>{let d=0,c=t;const seen=new Set();while(c&&c.parentId!=null&&ids.has(String(c.parentId))&&!seen.has(String(c.id))){seen.add(String(c.id));d++;c=ordered.find(x=>String(x.id)===String(c.parentId));}return d;};
   ordered.sort((a,b)=>depth(b)-depth(a));
   await api.removeProject([...names],ordered.map(t=>t.id));await api.reload();api.say('Projekt smazán.');
  },{danger:true});
 }
 const dialog=document.createElement('dialog');dialog.className='ctx-edit';dialog.setAttribute('aria-labelledby','ctx-edit-title');dialog.style.cssText='width:min(26rem,calc(100% - 2rem))';
 dialog.innerHTML='<h2 id="ctx-edit-title">Upravit projekt</h2><form><label>Název projektu<input name="name" required maxlength="120"></label><label>Nadřazený projekt<select name="parent"></select></label><p role="alert"></p><div class="actions"><button type="button" data-cancel>Zrušit</button><button type="submit">Uložit</button></div></form>';
 document.body.append(dialog);
 const form=dialog.querySelector('form'),err=form.querySelector('[role=alert]');let editing='',busy=false;
 form.querySelector('[data-cancel]').onclick=()=>dialog.close();
 dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault();});
 function editDialog(name){
  const rows=api.projects(),row=rows.find(r=>r.name===name),bad=descendants(name);
  editing=name;form.elements.name.value=name;err.textContent='';
  const sel=form.elements.parent;sel.replaceChildren();
  const none=document.createElement('option');none.value='';none.textContent='— žádný (hlavní projekt) —';sel.append(none);
  for(const r of [...rows].sort((a,b)=>a.name.localeCompare(b.name,'cs')))if(!bad.has(r.name)){const o=document.createElement('option');o.value=r.name;o.textContent=r.name;sel.append(o);}
  sel.value=row?.parent||'';dialog.showModal();form.elements.name.focus();form.elements.name.select();
 }
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(busy)return;
  const nw=form.elements.name.value.trim(),parent=form.elements.parent.value||null,rows=api.projects(),row=rows.find(r=>r.name===editing);
  if(!nw){err.textContent='Zadej název projektu.';return;}
  if(nw!==editing&&rows.some(r=>lc(r.name)===lc(nw))){err.textContent='Projekt s tímto názvem už existuje.';return;}
  busy=true;form.querySelectorAll('button').forEach(b=>b.disabled=true);
  try{
   let name=editing;
   if(nw!==editing){await api.rename(editing,nw);migrate(editing,nw);name=nw;}
   if((row?.parent||null)!==parent)await api.setParent(name,parent);
   dialog.close();await api.reload();api.say('Projekt upraven.');
  }catch(ex){err.textContent=ex?.message||'Projekt se nepodařilo upravit.';}
  finally{busy=false;form.querySelectorAll('button').forEach(b=>b.disabled=false);}
 });
 const taskOf=el=>api.tasks().find(t=>String(t.id)===el.dataset.id);
 const open=(target,x,y,anchor)=>{
  const li=target.closest?.('li.task'),pr=target.closest?.('.proj-row[data-drag=project]');
  if(li){const t=taskOf(li);if(!t)return false;taskMenu(t);place(x,y,anchor);return true;}
  if(pr){projectMenu(pr.dataset.id);place(x,y,anchor);return true;}
  return false;
 };
 document.addEventListener('contextmenu',e=>{
  if(e.target.closest?.('input,textarea,select,dialog'))return;
  if(open(e.target,e.clientX,e.clientY,false))e.preventDefault();
 });
 document.addEventListener('click',e=>{
  const b=e.target.closest?.('.more-btn');if(!b)return;
  e.preventDefault();e.stopPropagation();
  const r=b.getBoundingClientRect(),host=b.closest('li.task,.proj-row');
  if(!menu.hidden&&where===b){close();where=null;return;}
  where=b;open(host,r.right,r.bottom+4,true);
 },true);
 document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!menu.contains(e.target)&&!e.target.closest?.('.more-btn'))close();},true);
 document.addEventListener('keydown',e=>{
  if(menu.hidden)return;
  if(e.key==='Escape'){close();return;}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){const items=[...menu.querySelectorAll('button')],i=items.indexOf(document.activeElement);if(!items.length)return;e.preventDefault();items[(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus();}
 });
 addEventListener('resize',close);document.addEventListener('scroll',close,true);
 const list=document.getElementById('tasks'),nav=document.querySelector('.enkidu-layout nav');
 const mk=()=>{const b=document.createElement('button');b.type='button';b.className='more-btn';b.textContent='⋯';b.setAttribute('aria-label','Další akce');b.setAttribute('aria-haspopup','menu');b.title='Další akce';return b;};
 const decorate=()=>{
  if(list)for(const li of list.children)if(li.classList.contains('task')&&!li.querySelector(':scope>.more-btn'))li.append(mk());
  if(nav)for(const r of nav.children)if(r.classList?.contains('proj-row')&&r.dataset.drag==='project'&&!r.querySelector(':scope>.more-btn'))r.append(mk());
 };
 if(list)new MutationObserver(decorate).observe(list,{childList:true});
 if(nav)new MutationObserver(decorate).observe(nav,{childList:true});
 decorate();
}
