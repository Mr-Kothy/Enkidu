import {projectTree} from './sidebar.js';
import {COLORS,getColor,setColor,isFav,toggleFav} from './prefs.js';
import {iconNode,PROJECT_ICONS,LEGACY_ICONS} from './icons.js';
import {openTasks,listFilters} from './storage.js';
const CSS=`.enkidu-layout main.mg{max-width:56rem}
.mg-tabs{display:flex;gap:.3rem;border-bottom:1px solid var(--line);margin:0 0 .8rem;overflow-x:auto}
.mg-tabs button{border:0;border-bottom:2px solid transparent;border-radius:0;background:transparent;padding:.5rem .8rem;color:var(--muted);white-space:nowrap}
.mg-tabs button[aria-selected=true]{color:var(--accent);border-bottom-color:var(--accent);font-weight:600}
.mg-bar{display:flex;gap:.6rem;margin-bottom:.6rem}.mg-bar input{flex:1}.mg-bar button{white-space:nowrap}
.mg-list{list-style:none;margin:0;padding:0}
.mg-row{display:flex;align-items:center;gap:.4rem;padding:.35rem .2rem;border-bottom:1px solid var(--line)}
.mg-row .name{flex:1;min-width:0;text-align:start;border:0;background:transparent;padding:.2rem;overflow-wrap:anywhere}
.mg-row .name:hover{color:var(--accent);text-decoration:underline}
.mg-row .sub{color:var(--muted);font-size:.8rem;max-width:40%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mg-row .count{color:var(--muted);font-size:.8rem;min-width:1.5rem;text-align:end}
.mg-ib{display:grid;place-items:center;width:2rem;height:2rem;padding:0;border:0;background:transparent;border-radius:var(--r);color:var(--muted);flex:none}
.mg-ib:hover{background:var(--side);color:var(--ink)}.mg-ib[aria-pressed=true]{color:var(--accent)}.mg-ib[aria-pressed=true] .ic{fill:currentColor}
.mg-ib.danger:hover{color:var(--danger)}.mg-ib.look{color:inherit}
.mg-empty{color:var(--muted);padding:1rem 0}
.enkidu-layout nav .project-head h2.mg-link{cursor:pointer;border-radius:var(--r);padding:.1rem .3rem;margin-inline-start:-.3rem}
.enkidu-layout nav .project-head h2.mg-link:hover{color:var(--accent)}`;
const style=document.createElement('style');style.textContent=CSS;document.head.append(style);
const main=document.querySelector('.enkidu-layout main'),nav=document.querySelector('.enkidu-layout nav');
const api=()=>window.enkidu;
const ICON_KEY='enkidu-project-icons';
const iconName=v=>PROJECT_ICONS.includes(v)?v:(LEGACY_ICONS[v]||'hash');
const loadIcons=()=>{try{const a=JSON.parse(localStorage.getItem(ICON_KEY));return a&&typeof a==='object'&&!Array.isArray(a)?a:{};}catch{return {};}};
const saveIcon=(n,ic)=>{const a=loadIcons();if(ic==='hash')delete a[n];else a[n]=ic;try{localStorage.setItem(ICON_KEY,JSON.stringify(a));}catch{}};
const lc=s=>String(s).replace(/^@/,'').trim().toLocaleLowerCase('cs');
const el=(t,text,cls)=>{const n=document.createElement(t);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const pane=document.createElement('main');pane.className='mg';pane.hidden=true;
pane.innerHTML='<h1>Správa</h1><div class="mg-tabs" role="tablist" aria-label="Správa"></div><div class="mg-bar"><input type="search" aria-label="Hledat" placeholder="Hledat" autocomplete="off"><button type="button" data-add></button></div><ul class="mg-list"></ul>';
main.after(pane);
const TABS=[['projects','Projekty'],['labels','Štítky'],['filters','Filtry']];
const tabsEl=pane.querySelector('.mg-tabs'),listEl=pane.querySelector('.mg-list'),search=pane.querySelector('input'),addBtn=pane.querySelector('[data-add]');
let visible=false,tab='projects',proxy=false,filterCache=null,token=0;
const tabBtns={};
for(const [id,label] of TABS){const b=el('button',label);b.type='button';b.setAttribute('role','tab');b.onclick=()=>{tab=id;search.value='';render();};tabBtns[id]=b;tabsEl.append(b);}
search.addEventListener('input',()=>render());
const say=t=>api()?.say(t);
const reload=async()=>{await api()?.reload();render();};
const click=b=>{proxy=true;try{b?.click();}finally{proxy=false;}};
const navButton=label=>nav.querySelector('button[aria-label="'+label+'"]');
function navFind(kind,name){
 const q=lc(name);
 for(const b of nav.querySelectorAll('.proj-row > button:first-child, nav > button')){
  const n=b.querySelector('.name')?.textContent;if(n===undefined||b.classList.contains('fold-toggle'))continue;
  const row=b.closest('.proj-row');
  if(kind==='project'&&row?.dataset.drag==='project'&&row.dataset.id===name)return b;
  if(kind==='label'&&!row?.dataset.drag&&b.querySelector('.ico')&&lc(n)===q&&row)return b;
  if(kind==='filter'&&row?.dataset.drag==='filter'&&n===name)return b;
 }
 return null;
}
function openNav(kind,name){
 let b=navFind(kind,name);
 if(!b&&kind!=='project'){const more=[...nav.querySelectorAll('.more-toggle')].find(x=>kind==='label'?/štítky/.test(x.textContent):/filtry/.test(x.textContent));if(more&&/^Všechny/.test(more.textContent)){click(more);b=navFind(kind,name);}}
 if(b)b.click();else say('Položku se nepodařilo otevřít.');
}
function projectMenu(name,btn){
 const r=btn.getBoundingClientRect(),p=document.createElement('div');
 p.className='proj-row';p.dataset.drag='project';p.dataset.id=name;p.style.cssText='position:fixed;left:-9999px;top:0';document.body.append(p);
 p.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:r.right-8,clientY:r.bottom+4}));p.remove();
}
const look=document.createElement('dialog');look.className='icon-picker';look.setAttribute('aria-label','Vzhled');
look.innerHTML="<div class='icon-grid'></div><div class='color-row'></div><button type='button' data-close>Zavřít</button>";
document.body.append(look);look.querySelector('[data-close]').onclick=()=>look.close();
function openLook(kind,name){
 const grid=look.querySelector('.icon-grid'),row=look.querySelector('.color-row');grid.replaceChildren();row.replaceChildren();grid.hidden=kind!=='p';
 const done=async()=>{look.close();await reload();};
 if(kind==='p')for(const ic of PROJECT_ICONS){const b=el('button');b.type='button';b.append(iconNode(ic));b.setAttribute('aria-label','Ikona '+ic);b.onclick=()=>{saveIcon(name,ic);done();};grid.append(b);}
 const cur=getColor(kind,name),none=el('button');none.type='button';none.className='swatch none';none.append(iconNode('x'));none.setAttribute('aria-label','Bez barvy');none.onclick=()=>{setColor(kind,name,'');done();};row.append(none);
 for(const c of COLORS){const b=el('button');b.type='button';b.className='swatch';b.style.background=c;b.setAttribute('aria-label','Barva '+c);b.setAttribute('aria-pressed',String(cur===c));b.onclick=()=>{setColor(kind,name,c);done();};row.append(b);}
 look.showModal();
}
const ib=(icon,label,fn,cls)=>{const b=el('button');b.type='button';b.className='mg-ib'+(cls?' '+cls:'');b.append(iconNode(icon));b.setAttribute('aria-label',label);b.title=label;b.onclick=fn;return b;};
const lookBtn=(icon,color,label,fn)=>{const b=ib(icon,label,fn,'look');if(color)b.style.color=color;return b;};
const starBtn=(kind,name)=>{const on=isFav(kind,name),b=ib('star',(on?'Odebrat z oblíbených: ':'Přidat do oblíbených: ')+name,async()=>{toggleFav(kind,name);await reload();});b.setAttribute('aria-pressed',String(on));return b;};
function renderProjects(q){
 const a=api();if(!a){return;}
 const rows=a.projects(),open=a.tasks().filter(t=>!t.done),icons=loadIcons();
 const tree=projectTree(rows).filter(n=>!q||lc(n.name).includes(q));
 if(!tree.length){listEl.append(el('li','Žádné projekty.','mg-empty'));return;}
 for(const n of tree){
  const li=el('li',undefined,'mg-row');li.style.paddingInlineStart=(q?0:n.depth*1.4)+'rem';
  const col=getColor('p',n.name);
  li.append(lookBtn(iconName(icons[n.name]),col,'Změnit ikonu a barvu: '+n.name,()=>openLook('p',n.name)));
  const name=el('button',n.name,'name');name.type='button';name.onclick=()=>openNav('project',n.name);
  li.append(name,el('span',String(open.filter(t=>t.project===n.name).length),'count'),ib('plus','Přidat podprojekt do: '+n.name,()=>a.openProject(n.name)));
  const more=ib('sliders','Další možnosti: '+n.name,()=>projectMenu(n.name,more));li.append(more);
  listEl.append(li);
 }
}
function labelsList(){
 const map=new Map();
 for(const t of api()?.tasks()||[])for(const raw of t.tags||[]){const name=String(raw).replace(/^@/,'').trim();if(!name)continue;const k=lc(name),e=map.get(k)||{name,count:0};if(!t.done)e.count++;map.set(k,e);}
 return [...map.values()].sort((x,y)=>x.name.localeCompare(y.name,'cs'));
}
async function retag(oldName,newName){
 const a=api(),k=lc(oldName);let n=0;
 for(const t of a.tasks()){
  const tags=t.tags||[];if(!tags.some(x=>lc(x)===k))continue;
  const out=[];for(const x of tags){const v=lc(x)===k?newName:String(x).replace(/^@/,'').trim();if(v&&!out.some(y=>lc(y)===lc(v)))out.push(v);}
  await a.save({...t,tags:out});n++;
 }
 return n;
}
function renderLabels(q){
 const labels=labelsList().filter(l=>!q||lc(l.name).includes(q));
 if(!labels.length){listEl.append(el('li',q?'Nic nenalezeno.':'Zatím žádné štítky. Štítek vznikne přidáním @štítku k úkolu.','mg-empty'));return;}
 for(const l of labels){
  const li=el('li',undefined,'mg-row');
  li.append(lookBtn('tag',getColor('t',l.name),'Změnit barvu štítku: '+l.name,()=>openLook('t',l.name)));
  const name=el('button','@'+l.name,'name');name.type='button';name.onclick=()=>openNav('label',l.name);
  li.append(name,el('span',String(l.count),'count'),starBtn('t',l.name));
  li.append(ib('pencil','Přejmenovat štítek: '+l.name,async()=>{
   const nn=window.prompt('Nový název štítku:',l.name)?.replace(/^@/,'').trim();if(!nn||nn===l.name)return;
   if(labelsList().some(x=>lc(x.name)===lc(nn)&&lc(x.name)!==lc(l.name))){say('Štítek s tímto názvem už existuje.');return;}
   try{const col=getColor('t',l.name),fav=isFav('t',l.name);const n=await retag(l.name,nn);if(col){setColor('t',nn,col);setColor('t',l.name,'');}if(fav){toggleFav('t',nn);toggleFav('t',l.name);}await reload();say('Štítek přejmenován ('+n+' úkolů).');}catch{say('Štítek se nepodařilo přejmenovat.');}
  }));
  li.append(ib('x','Smazat štítek: '+l.name,async()=>{
   if(!window.confirm('Odebrat štítek „@'+l.name+'“ ze všech úkolů ('+labelsList().find(x=>lc(x.name)===lc(l.name))?.count+' otevřených)? Úkoly zůstanou.'))return;
   try{const k=lc(l.name),a=api();for(const t of a.tasks())if((t.tags||[]).some(x=>lc(x)===k))await a.save({...t,tags:t.tags.filter(x=>lc(x)!==k)});setColor('t',l.name,'');await reload();say('Štítek odebrán.');}catch{say('Štítek se nepodařilo odebrat.');}
  },'danger'));
  listEl.append(li);
 }
}
async function loadFilters(){
 let db;try{db=await openTasks();return await listFilters(db);}catch{return [];}finally{try{db?.close();}catch{}}
}
async function renderFilters(q,my){
 const rows=await loadFilters();if(my!==token)return;filterCache=rows;
 const list=rows.filter(f=>!q||lc(f.name).includes(q)||lc(f.query||'').includes(q));
 listEl.replaceChildren();
 if(!list.length){listEl.append(el('li',q?'Nic nenalezeno.':'Zatím žádné filtry.','mg-empty'));return;}
 for(const f of list){
  const li=el('li',undefined,'mg-row');
  li.append(lookBtn('filter','', 'Filtr: '+f.name,()=>openNav('filter',f.name)));
  const name=el('button',f.name,'name');name.type='button';name.onclick=()=>openNav('filter',f.name);
  const sub=el('span',f.query||'','sub');sub.title=f.query||'';
  li.append(name,sub,starBtn('f',f.name));
  li.append(ib('pencil','Upravit filtr: '+f.name,()=>{let b=navButton('Upravit filtr '+f.name);if(!b){const more=[...nav.querySelectorAll('.more-toggle')].find(x=>/^Všechny filtry/.test(x.textContent));if(more){click(more);b=navButton('Upravit filtr '+f.name);}}if(b)click(b);else say('Filtr se nepodařilo otevřít k úpravě.');}));
  listEl.append(li);
 }
}
function render(){
 if(!visible)return;
 const my=++token,q=lc(search.value);
 for(const [id,label] of TABS){tabBtns[id].setAttribute('aria-selected',String(id===tab));
  const n=id==='projects'?(api()?.projects().length??0):id==='labels'?labelsList().length:(filterCache?filterCache.length:null);
  tabBtns[id].textContent=label+(n===null?'':' ('+n+')');}
 addBtn.hidden=tab==='labels';addBtn.textContent=tab==='projects'?'＋ Přidat projekt':'＋ Přidat filtr';
 listEl.replaceChildren();
 if(tab==='projects')renderProjects(q);else if(tab==='labels')renderLabels(q);else renderFilters(q,my);
}
addBtn.onclick=()=>{click(navButton(tab==='projects'?'Přidat projekt':'Přidat filtr'));};
function openPane(t){
 if(document.body.dataset.calendar==='open'){const inbox=[...nav.querySelectorAll('button')].find(b=>b.querySelector('.name')?.textContent==='Inbox');click(inbox);}
 tab=t||tab;visible=true;main.hidden=true;pane.hidden=false;filterCache=null;search.value='';render();
 if(matchMedia('(max-width:700px)').matches)document.querySelector('.drawer-backdrop')?.click();
}
function closePane(){if(!visible)return;visible=false;pane.hidden=true;main.hidden=false;}
nav.addEventListener('click',e=>{
 if(!visible||proxy)return;
 const b=e.target.closest('button');
 if(b&&!b.closest('.project-head')&&!b.matches('.more-btn,.fold-toggle,.star,.more-toggle'))closePane();
},true);
const KINDS={'Projekty':'projects','Štítky':'labels','Filtry':'filters'};
nav.addEventListener('click',e=>{const h=e.target.closest('.project-head h2');if(!h||!KINDS[h.textContent])return;openPane(KINDS[h.textContent]);});
nav.addEventListener('keydown',e=>{const h=e.target.closest?.('.project-head h2');if(h&&KINDS[h.textContent]&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openPane(KINDS[h.textContent]);}});
function decorate(){for(const h of nav.querySelectorAll('.project-head h2')){if(!KINDS[h.textContent]||h.classList.contains('mg-link'))continue;h.classList.add('mg-link');h.tabIndex=0;h.setAttribute('role','button');h.title='Spravovat: '+h.textContent;}}
new MutationObserver(decorate).observe(nav,{childList:true});decorate();
document.addEventListener('close',()=>{if(visible)setTimeout(()=>{filterCache=null;render();},60);},true);
const status=document.getElementById('status');
if(status)new MutationObserver(()=>{if(visible)setTimeout(render,0);}).observe(status,{childList:true,characterData:true,subtree:true});
