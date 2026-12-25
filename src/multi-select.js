import {getNotes,setNotes,getJournal,setJournal} from './prefs.js';
import {pickMenu} from './proj.js';
const api=()=>window.enkidu;
const TASKSEL='#tasks li.task[data-id],.ds-list li.task[data-id]',NOTESEL='main.notes-full:not([hidden]) .nt-item';
const CSS=`[data-msel]{background:color-mix(in srgb,var(--accent) 22%,transparent)!important;box-shadow:inset 3px 0 0 var(--accent)}
.msel-bar{position:fixed;left:50%;bottom:1.4rem;transform:translateX(-50%);z-index:58;display:flex;align-items:center;gap:.25rem;flex-wrap:wrap;justify-content:center;max-width:calc(100vw - 1rem);padding:.35rem .5rem;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:99px;box-shadow:0 10px 30px rgb(0 0 0/.35)}
.msel-bar[hidden]{display:none}
.msel-bar b{padding:0 .6rem;font-weight:650;font-size:.9rem;white-space:nowrap}
.msel-bar button{display:inline-flex;align-items:center;gap:.35rem;border:0;background:transparent;color:inherit;padding:.35rem .7rem;border-radius:99px;font-size:.85rem}
.msel-bar button:hover{background:var(--side)}
.msel-bar .danger{color:var(--danger)}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
const sel=new Set();let kind='',anchor=null,menu=null;
const idOf=btn=>{let id=null;try{btn.ondragstart?.({dataTransfer:{setData:(m,v)=>{id=v;},effectAllowed:''}});}catch{}return id;};
const kindOf=el=>el.matches('li.task')?'t':'n';
const keyOf=el=>kindOf(el)==='t'?'t:'+el.dataset.id:'n:'+idOf(el);
const itemsAll=()=>[...document.querySelectorAll(TASKSEL+','+NOTESEL)];
const visibleIn=el=>{
 if(kindOf(el)==='t'){const c=el.closest('#tasks,.ds-list');return [...c.querySelectorAll('li.task[data-id]')];}
 return [...el.closest('main.notes-full').querySelectorAll('.nt-item')].filter(b=>!b.closest('li')?.hidden);
};
const bar=document.createElement('div');bar.className='msel-bar';bar.hidden=true;document.body.append(bar);
const closeMenu=()=>{menu?.remove();menu=null;};
function pop(anchorEl,items){
 closeMenu();
 const m=document.createElement('div');m.className='ctx-menu ctx2';m.setAttribute('role','menu');
 for(const [label,fn,danger] of items){const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');b.textContent=label;if(danger)b.className='danger';b.onclick=()=>{closeMenu();fn();};m.append(b);}
 m.style.left='0px';m.style.top='0px';document.body.append(m);menu=m;
 const r=anchorEl.getBoundingClientRect(),w=m.offsetWidth,h=m.offsetHeight;
 m.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';m.style.top=Math.max(8,r.top-h-6)+'px';
}
const say=t=>api()?.say?.(t);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const ids=k=>[...sel].filter(x=>x[0]===k).map(x=>x.slice(2));
const tasksSel=snap=>{const all=api()?.tasks?.()||[],s=new Set(snap||ids('t'));return all.filter(t=>s.has(String(t.id)));};
async function eachTask(fn,msg,snap){const ts=tasksSel(snap);for(const t of ts)await fn(t);say(msg.replace('{n}',ts.length));clear();}
const subtree=id=>{const all=api().tasks(),out=[],seen=new Set([String(id)]);let queue=[String(id)];while(queue.length){const next=[];for(const t of all)if(t.parentId!=null&&queue.includes(String(t.parentId))&&!seen.has(String(t.id))){seen.add(String(t.id));next.push(String(t.id));}out.push(...queue);queue=next;}return out;};
const noteStore=()=>{const p=document.querySelector('main.notes-full:not([hidden])');const j=p?.querySelector('.nt-new')?.title==='Dnešní záznam';return j?{get:getJournal,set:setJournal,tab:'Deník'}:{get:getNotes,set:setNotes,tab:'Poznámky'};};
function refreshNotes(s){[...document.querySelectorAll('.enkidu-layout nav>button')].find(c=>c.querySelector('.name')?.textContent===s.tab)?.click();}
function noteAct(fn,msg,snap){
 const s=noteStore(),data=s.get();
 for(const id of (snap||ids('n')))if(data[id])fn(data[id],id,data);
 s.set(data);say(msg);clear();refreshNotes(s);
}
function build(){
 bar.replaceChildren();
 const n=sel.size;
 if(!n){bar.hidden=true;return;}
 bar.hidden=false;
 const add=(label,fn,danger)=>{const b=document.createElement('button');b.type='button';b.textContent=label;if(danger)b.className='danger';b.onclick=()=>fn(b);bar.append(b);return b;};
 const cnt=document.createElement('b');cnt.textContent='Vybráno: '+n;bar.append(cnt);
 if(kind==='t'){
  add('Dokončit',()=>eachTask(async t=>{const box=document.querySelector('li.task[data-id="'+String(t.id).replace(/"/g,'')+'"] .check');if(box){box.click();await wait(120);}else await api().patch(t,{done:true});},'Dokončeno: {n}.'));
  add('Termín',b=>{const td=api().dayKey();pop(b,[...api().quickDates(td).map(([l,k])=>[l,()=>eachTask(t=>api().patch(t,{day:k}),'Termín nastaven: {n}.')]),['Bez data',()=>eachTask(t=>api().patch(t,{day:''}),'Termín odstraněn: {n}.')]]);});
  add('Priorita',b=>pop(b,[1,2,3,4].map(p=>['Priorita '+p,()=>eachTask(t=>api().patch(t,{priority:p}),'Priorita nastavena: {n}.')])));
  add('Projekt…',b=>{const snap=ids('t');pickMenu(b,'',v=>eachTask(t=>api().patch(t,{project:v,section:''}),'Přesunuto: {n}.',snap));});
  add('Smazat',async()=>{
   const ts=tasksSel();if(!window.confirm('Smazat vybrané úkoly ('+ts.length+') včetně podúkolů?'))return;
   const all=new Set();for(const t of ts)for(const x of subtree(t.id))all.add(x);
   await api().remove([...all].reverse());await api().reload();say('Smazáno úkolů: '+all.size+'.');clear();
  },true);
 }else{
  const data=noteStore().get(),trash=ids('n').some(id=>data[id]?.d);
  add('Projekt…',b=>{const snap=ids('n');pickMenu(b,'',v=>noteAct(x=>{x.pr=v;x.u=Date.now();},'Přesunuto: '+n+'.',snap));});
  if(trash){
   add('Obnovit',()=>noteAct(x=>{x.d=0;x.u=Date.now();},'Obnoveno: '+n+'.'));
   add('Smazat navždy',()=>{if(!window.confirm('Trvale smazat vybrané položky ('+n+')?'))return;noteAct((x,id,d)=>{delete d[id];},'Smazáno: '+n+'.');},true);
  }else add('Do koše',()=>noteAct(x=>{x.d=1;x.u=Date.now();},'Do koše: '+n+'.'),true);
 }
 add('✕',()=>clear());
}
function clear(){sel.clear();anchor=null;kind='';apply();}
function apply(){
 const els=itemsAll(),present=new Set();
 for(const el of els){const k=keyOf(el);present.add(k);const on=sel.has(k);if(el.hasAttribute('data-msel')!==on)el.toggleAttribute('data-msel',on);}
 let changed=false;
 for(const k of [...sel])if(!present.has(k)){sel.delete(k);changed=true;}
 if(!sel.size)kind='';
 const sig=[...sel].join(',');
 if(changed||bar.dataset.sig!==sig){bar.dataset.sig=sig;build();}
}
window.addEventListener('mousedown',e=>{if(e.shiftKey&&e.target.closest?.(TASKSEL+','+NOTESEL))e.preventDefault();},true);
window.addEventListener('click',e=>{
 if(e.target.closest?.('.msel-bar,.ctx-menu,.tui-menu,.proj-menu'))return;
 const el=e.target.closest?.(TASKSEL+','+NOTESEL),mod=e.ctrlKey||e.metaKey;
 if(el&&(mod||e.shiftKey)){
  e.preventDefault();e.stopImmediatePropagation();
  const k=kindOf(el);if(k!==kind){sel.clear();kind=k;anchor=null;}
  if(e.shiftKey&&anchor&&anchor.isConnected&&kindOf(anchor)===k){
   const list=visibleIn(el),a=list.indexOf(anchor),b=list.indexOf(el);
   if(a>=0&&b>=0){if(!mod)sel.clear();for(let i=Math.min(a,b);i<=Math.max(a,b);i++)sel.add(keyOf(list[i]));}
  }else{const key=keyOf(el);if(sel.has(key))sel.delete(key);else sel.add(key);anchor=el;}
  apply();return;
 }
 if(sel.size)clear();
},true);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&sel.size&&!document.querySelector('dialog[open]')){clear();}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='a'&&!e.target.closest?.('input,textarea,select,[contenteditable]')){
  const first=itemsAll()[0];if(!first)return;
  e.preventDefault();kind=kindOf(first);sel.clear();for(const el of visibleIn(first))sel.add(keyOf(el));anchor=first;apply();
 }
});
document.addEventListener('pointerdown',e=>{if(menu&&!menu.contains(e.target))closeMenu();},true);
setInterval(apply,350);
