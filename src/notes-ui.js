import {getNotes,setNotes,getJournal,setJournal,getColor} from './prefs.js';
import {iconNode} from './icons.js';
import {pickMenu} from './proj.js';
const body=document.body,nav=document.querySelector('.enkidu-layout nav');
const TAGRE=/(^|\s)#([\p{L}\p{N}_][\p{L}\p{N}_\/-]*)/gu;
const tagsOf=b=>{const out=new Set();let code=false;for(const l of String(b||'').split('\n')){if(/^```/.test(l)){code=!code;continue;}if(code)continue;for(const m of l.matchAll(TAGRE))out.add(m[2]);}return [...out];};
const allTags=()=>{const s=new Set();for(const st of [getNotes(),getJournal()])for(const n of Object.values(st))if(n&&!n.d)for(const t of tagsOf(n.b))s.add(t);return [...s].sort();};
const CSS=`.nt-pills{display:flex;flex-wrap:wrap;gap:.25rem;margin:.2rem 0 .1rem}
.nt-pills .nt-pill{display:inline-block;font-style:normal;font-size:.72rem;line-height:1.35;padding:.02rem .55rem;border-radius:99px;color:var(--c,var(--accent));background:color-mix(in srgb,var(--c,var(--accent)) 16%,transparent)}
.nt-tags .nt-chip:not([data-keep]){display:none}
.nt-tags:not(:has(.nt-chip[data-keep])){display:none}
nav [data-nf]{background:color-mix(in srgb,var(--accent) 26%,transparent)!important;border-radius:var(--r);font-weight:650;box-shadow:inset 3px 0 0 var(--accent)}
.nt-edit{position:relative}
.nt-fmt{display:flex;position:absolute;bottom:3rem;top:auto;left:50%;z-index:7;flex-wrap:wrap;align-items:center;justify-content:center;gap:.2rem;padding:.3rem .5rem;max-width:calc(100% - 1.5rem);background:var(--card);border:1px solid var(--line);border-radius:.9rem;box-shadow:0 8px 28px rgb(0 0 0/.25);opacity:0;visibility:hidden;pointer-events:none;transform:translate(-50%,16px) scale(.97);transition:opacity .18s ease,transform .24s cubic-bezier(.2,.8,.2,1),visibility 0s linear .24s}
body[data-ntfmt] .nt-fmt{opacity:1;visibility:visible;pointer-events:auto;transform:translate(-50%,0) scale(1);transition-delay:0s}
html[data-motion=reduce] .nt-fmt{transition:none}
@media(prefers-reduced-motion:reduce){.nt-fmt{transition:none}}
.nt-edit>.nt-bar{display:none}
@media(max-width:700px){.nt-edit>.nt-bar{display:flex;padding:.3rem .5rem}.nt-edit>.nt-bar>:not(.nt-back){display:none!important}}
.nt-fmt button{min-width:2rem;height:2rem;padding:0 .4rem;border:0;background:transparent;border-radius:var(--r);color:var(--muted);display:inline-grid;place-items:center;font-weight:700}
.nt-fmt button:hover{background:var(--side);color:var(--ink)}
.nt-fmt .ic{width:1.1rem;height:1.1rem}
.nt-fmt i{width:1px;height:1.2rem;background:var(--line);margin:0 .3rem}
.tb .tb-fmt{font-weight:700;font-size:.95rem;letter-spacing:-.02em}
.tb .tb-fmt[aria-pressed=true]{background:color-mix(in srgb,var(--accent) 18%,transparent);color:var(--accent)}
body:not([data-notes=open]):not([data-journal=open]) .tb .tb-fmt,body:not([data-notes=open]):not([data-journal=open]) .tb .tb-trash{display:none!important}
.tb .tb-trash{position:relative}
.tb .tb-trash[aria-pressed=true]{background:color-mix(in srgb,var(--accent) 18%,transparent);color:var(--accent)}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
const isJournal=pane=>pane.querySelector('.nt-new')?.title==='Dne\u0161n\u00ed z\u00e1znam';
const storeOf=pane=>isJournal(pane)?{get:getJournal,set:setJournal,tab:'Den\u00edk'}:{get:getNotes,set:setNotes,tab:'Pozn\u00e1mky'};
const idOf=btn=>{let id=null;try{btn.ondragstart?.({dataTransfer:{setData:(m,v)=>{id=v;},effectAllowed:''}});}catch{}return id;};
function decorateItems(pane){
 const itemsEl=pane.querySelector('.nt-items');if(!itemsEl)return;
 const store=storeOf(pane),data=store.get();
 for(const btn of itemsEl.querySelectorAll('.nt-item')){
  if(btn.querySelector('.nt-pills'))continue;
  const id=idOf(btn),n=id&&data[id];if(!n)continue;
  const title=btn.querySelector('b');
  if(n.p&&isJournal(pane)&&title)title.append(' \u2605');
  const tags=tagsOf(n.b);if(!tags.length||!title)continue;
  const row=document.createElement('div');row.className='nt-pills';
  for(const t of tags){const p=document.createElement('em');p.className='nt-pill';p.textContent='#'+t;const c=getColor('t',t);if(c)p.style.setProperty('--c',c);row.append(p);}
  title.after(row);
 }
}
function markRow(row){if(!row)return;(row.matches('button')?row:row.querySelector('button')||row).setAttribute('data-nf','');}
function syncHighlight(){
 if(!nav)return;
 const pane=document.querySelector('main.notes-full:not([hidden])');
 if(!pane||!(body.dataset.notes==='open'||body.dataset.journal==='open'))return;
 nav.querySelectorAll('[data-nf]').forEach(x=>x.removeAttribute('data-nf'));
 for(const chip of pane.querySelectorAll('.nt-tags .nt-chip[aria-pressed=true]')){
  const txt=chip.textContent.trim();
  if(txt.endsWith('\u2715')){let name=txt.slice(0,-1).trim();if(name==='Inbox')name='';markRow(name===''?nav.querySelector('[data-drop=inbox]'):[...nav.querySelectorAll('[data-ctx=project]')].find(r=>r.dataset.name===name));}
  else if(txt.startsWith('#')){const tag=txt.slice(1).replace(/\s+\d+$/,'');markRow([...nav.querySelectorAll('[data-ctx=label]')].find(r=>String(r.dataset.name).replace(/^@/,'')===tag));}
 }
}
function trimChips(pane){
 const el=pane.querySelector('.nt-tags');if(!el)return;
 for(const c of el.querySelectorAll('.nt-chip')){const t=c.textContent.trim();if(/^V\u0161e/.test(t))c.dataset.keep='';else c.removeAttribute('data-keep');}
 syncHighlight();
}
function splitBar(pane){
 const edit=pane.querySelector('.nt-edit');if(!edit)return;
 const bar=edit.querySelector(':scope>.nt-bar');
 if(!bar||bar.dataset.split)return;
 const kids=[...bar.children],sp=kids.findIndex(k=>k.classList.contains('sp'));
 bar.dataset.split='1';
 if(sp<0)return;
 const fmt=document.createElement('div');fmt.className='nt-fmt';fmt.setAttribute('role','toolbar');fmt.setAttribute('aria-label','Form\u00e1tov\u00e1n\u00ed');
 for(const k of kids.slice(1,sp))fmt.append(k);
 for(const k of kids.slice(sp+2))k.style.display='none';
 edit.append(fmt);
}
function setupPane(pane){
 if(pane.dataset.ntx)return;pane.dataset.ntx='1';
 const items=pane.querySelector('.nt-items'),tags=pane.querySelector('.nt-tags'),edit=pane.querySelector('.nt-edit');
 if(items){new MutationObserver(()=>decorateItems(pane)).observe(items,{childList:true});decorateItems(pane);}
 if(tags){new MutationObserver(()=>trimChips(pane)).observe(tags,{childList:true});trimChips(pane);}
 if(edit){new MutationObserver(()=>splitBar(pane)).observe(edit,{childList:true});splitBar(pane);}
}
const scan=()=>document.querySelectorAll('main.notes-full').forEach(setupPane);
scan();new MutationObserver(scan).observe(document.body,{childList:true});
if(nav)new MutationObserver(syncHighlight).observe(nav,{childList:true});
const search=document.querySelector('.tb button[aria-label="Hledat"]');
if(search){
 const b=document.createElement('button');b.type='button';b.className='tb-ic tb-fmt';b.textContent='Aa';b.title='Form\u00e1tov\u00e1n\u00ed textu';b.setAttribute('aria-label','Form\u00e1tov\u00e1n\u00ed textu');
 let on=false;try{on=localStorage.getItem('enkidu-ntfmt')==='1';}catch{}
 const apply=()=>{body.toggleAttribute('data-ntfmt',on);b.setAttribute('aria-pressed',String(on));};apply();
 b.onclick=()=>{on=!on;try{localStorage.setItem('enkidu-ntfmt',on?'1':'0');}catch{}apply();};
 search.before(b);
}
const pad2=x=>String(x).padStart(2,'0');
const dayK=()=>{const d=new Date();return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate());};
const btnOf=row=>row.querySelector(':scope>button:not(.fold-toggle):not(.more-btn)');
function setCount(btn,n){let c=btn.querySelector(':scope>.count');if(n){if(!c){c=document.createElement('span');c.className='count';btn.append(c);}c.textContent=String(n);}else c?.remove();}
let notesMode=false;
const modeStore=()=>body.dataset.journal==='open'?getJournal():body.dataset.notes==='open'?getNotes():null;
function todoCounts(){
 const a=window.enkidu;if(!a?.tasks||!nav)return;
 const ts=a.tasks(),td=dayK(),open=ts.filter(t=>!t.done);
 const set={'Nadch\u00e1zej\u00edc\u00ed':open.filter(t=>t.day&&t.day>td).length,'Hotov\u00e9':ts.filter(t=>t.done).length,'V\u0161e':ts.length};
 for(const b of nav.querySelectorAll(':scope>button')){const nm=b.querySelector('.name')?.textContent;if(nm&&nm in set)setCount(b,set[nm]);}
}
function syncCounts(){
 if(!nav)return;
 const data=modeStore();
 if(!data){
  if(notesMode){notesMode=false;window.enkidu?.reload?.();return;}
  todoCounts();return;
 }
 notesMode=true;
 const pr=new Map(),tg=[];let inbox=0;
 for(const n of Object.values(data)){if(!n||n.d)continue;if(n.pr)pr.set(n.pr,(pr.get(n.pr)||0)+1);else inbox++;tg.push(tagsOf(n.b));}
 for(const row of nav.querySelectorAll('[data-ctx=project]')){const b=btnOf(row);if(b)setCount(b,pr.get(row.dataset.name)||0);}
 for(const row of nav.querySelectorAll('[data-ctx=label]')){const name=String(row.dataset.name).replace(/^@/,''),b=btnOf(row);if(b)setCount(b,tg.filter(ts=>ts.some(t=>t===name||t.startsWith(name+'/'))).length);}
 const inb=nav.querySelector(':scope>button[data-drop=inbox]');if(inb)setCount(inb,inbox);
 for(const b of nav.querySelectorAll(':scope>button')){const nm=b.querySelector('.name')?.textContent;if(['Dnes','Dal\u0161\u00ed t\u00fdden','Nadch\u00e1zej\u00edc\u00ed','Hotov\u00e9','V\u0161e'].includes(nm))setCount(b,0);}
}
if(nav){
 new MutationObserver(syncCounts).observe(nav,{childList:true});
 new MutationObserver(syncCounts).observe(body,{attributes:true,attributeFilter:['data-notes','data-journal']});
 setTimeout(syncCounts,800);
}
let ct=0;
let menu=null;
const closeMenu=()=>{menu?.remove();menu=null;};
function refreshPane(store){[...nav.children].find(c=>c.matches?.('button')&&c.querySelector('.name')?.textContent===store.tab)?.click();}
function say(t){const s=document.getElementById('status');if(s)s.textContent=t;}

{
 const tb=document.querySelector('.tb button[aria-label="Hledat"]');
 if(tb){
  const t=document.createElement('button');t.type='button';t.className='tb-ic tb-trash';t.append(iconNode('trash'));t.title='Ko\u0161';t.setAttribute('aria-label','Ko\u0161');t.setAttribute('aria-haspopup','menu');
  const pane=()=>document.querySelector('main.notes-full:not([hidden])');
  const chipOf=(p,re)=>[...(p?.querySelectorAll('.nt-tags .nt-chip')||[])].find(c=>re.test(c.textContent.trim()));
  const sync=()=>{const p=pane();t.setAttribute('aria-pressed',String(!!p&&chipOf(p,/^Ko\u0161/)?.getAttribute('aria-pressed')==='true'));};
  setInterval(sync,500);
  let tm=null;
  const closeT=()=>{tm?.remove();tm=null;};
  t.onclick=e=>{
   e.stopPropagation();
   if(tm){closeT();return;}
   const p=pane();if(!p)return;
   const store=storeOf(p),data=store.get(),dead=Object.entries(data).filter(([,n])=>n&&n.d);
   const inTrash=chipOf(p,/^Ko\u0161/)?.getAttribute('aria-pressed')==='true';
   const m=document.createElement('div');m.className='ctx-menu ctx2';m.setAttribute('role','menu');tm=m;
   const add=(label,icon,fn,danger,disabled)=>{const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');b.append(iconNode(icon),document.createTextNode(label));if(danger)b.className='danger';if(disabled)b.disabled=true;b.onclick=()=>{closeT();fn();};m.append(b);};
   add(inTrash?'Zav\u0159\u00edt ko\u0161':'Zobrazit ko\u0161 ('+dead.length+')','trash',()=>(inTrash?chipOf(p,/^V\u0161e/):chipOf(p,/^Ko\u0161/))?.click());
   add('Vysypat ko\u0161'+(dead.length?' ('+dead.length+')':''),'x',()=>{
    if(!window.confirm('Trvale smazat '+dead.length+' polo\u017eek z ko\u0161e?'))return;
    for(const [id] of dead)delete data[id];
    store.set(data);say('Ko\u0161 vysypan.');refreshPane(store);
   },true,!dead.length);
   m.style.left='0px';m.style.top='0px';document.body.append(m);
   const r=t.getBoundingClientRect(),w=m.offsetWidth;
   m.style.left=Math.max(8,Math.min(r.right-w,innerWidth-w-8))+'px';m.style.top=Math.max(8,r.bottom+4)+'px';
  };
  document.addEventListener('pointerdown',e=>{if(tm&&!tm.contains(e.target)&&!e.target.closest?.('.tb-trash'))closeT();},true);
  document.addEventListener('keydown',e=>{if(tm&&e.key==='Escape')closeT();});
  tb.before(t);
 }
}
function openCtx(btn,x,y){
 closeMenu();
 const pane=btn.closest('main.notes-full'),store=storeOf(pane),id=idOf(btn),data=store.get(),n=data[id];
 if(!n)return;
 const m=document.createElement('div');m.className='ctx-menu ctx2';m.setAttribute('role','menu');menu=m;
 const item=(label,icon,fn,danger)=>{const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');b.append(iconNode(icon),document.createTextNode(label));if(danger)b.className='danger';b.onclick=async()=>{closeMenu();try{await fn();}catch(e){say(e?.message||'Akce se nepoda\u0159ila.');}};m.append(b);};
 const commit=msg=>{store.set(data);say(msg);refreshPane(store);};
 if(n.d){
  item('Obnovit z ko\u0161e','check',()=>{n.d=0;n.u=Date.now();commit('Obnoveno.');});
  item('Smazat nav\u017edy','trash',()=>{if(!window.confirm('Smazat nav\u017edy?'))return;delete data[id];commit('Smaz\u00e1no.');},true);
 }else{
  item(n.p?'Odebrat z obl\u00edben\u00fdch':'P\u0159idat do obl\u00edben\u00fdch','star',()=>{n.p=n.p?0:1;n.u=Date.now();commit(n.p?'P\u0159id\u00e1no do obl\u00edben\u00fdch.':'Odebr\u00e1no z obl\u00edben\u00fdch.');});
  item('Zkop\u00edrovat jako Markdown','copy',async()=>{await navigator.clipboard?.writeText(n.b||'');say('Markdown zkop\u00edrov\u00e1n.');});
  item('P\u0159esunout do projektu\u2026','folder',()=>{pickMenu(btn,n.pr||'',v=>{n.pr=v;n.u=Date.now();commit(v?'P\u0159esunuto do projektu '+v+'.':'P\u0159esunuto do Inboxu.');});});
  item('P\u0159esunout do ko\u0161e','trash',()=>{n.d=1;n.u=Date.now();commit('P\u0159esunuto do ko\u0161e.');},true);
 }
 m.style.left='0px';m.style.top='0px';document.body.append(m);
 const w=m.offsetWidth,h=m.offsetHeight;
 m.style.left=Math.max(8,Math.min(x,innerWidth-w-8))+'px';m.style.top=Math.max(8,Math.min(y,innerHeight-h-8))+'px';
 m.querySelector('button')?.focus({preventScroll:true});
}
window.addEventListener('contextmenu',e=>{
 const it=e.target.closest?.('main.notes-full .nt-item');if(!it)return;
 e.preventDefault();e.stopPropagation();openCtx(it,e.clientX,e.clientY);
},true);
let lp=null,swallow=false;
window.addEventListener('pointerdown',e=>{
 if(menu&&!menu.contains(e.target))closeMenu();
 if(e.pointerType!=='touch')return;
 const it=e.target.closest?.('main.notes-full .nt-item');if(!it)return;
 const sx=e.clientX,sy=e.clientY;
 const cancel=()=>{clearTimeout(lp);window.removeEventListener('pointermove',mv,true);window.removeEventListener('pointerup',cancel,true);window.removeEventListener('pointercancel',cancel,true);};
 const mv=ev=>{if(Math.hypot(ev.clientX-sx,ev.clientY-sy)>8)cancel();};
 window.addEventListener('pointermove',mv,true);window.addEventListener('pointerup',cancel,true);window.addEventListener('pointercancel',cancel,true);
 lp=setTimeout(()=>{cancel();swallow=true;setTimeout(()=>{swallow=false;},600);openCtx(it,sx,sy);},500);
},true);
window.addEventListener('click',e=>{if(swallow&&e.target.closest?.('main.notes-full .nt-item')){e.preventDefault();e.stopPropagation();}},true);
document.addEventListener('keydown',e=>{if(menu&&e.key==='Escape')closeMenu();});
addEventListener('resize',closeMenu);
let lastSig=allTags().join('\n'),tt=0;
const origSet=Storage.prototype.setItem;
Storage.prototype.setItem=function(k,v){
 origSet.call(this,k,v);
 if(this===localStorage&&(k==='enkidu-notes'||k==='enkidu-journal')){
  clearTimeout(ct);ct=setTimeout(syncCounts,250);
  clearTimeout(tt);tt=setTimeout(()=>{const s=allTags().join('\n');if(s!==lastSig){lastSig=s;window.enkidu?.reload?.();}},700);
 }
};
