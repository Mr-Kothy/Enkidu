import {getNotes,getJournal,getColor,composeFm} from './prefs.js';
const body=document.body,nav=document.querySelector('.enkidu-layout nav');
const CSS=`.nt-grp{list-style:none;padding:.8rem .7rem .2rem;font-size:.7rem;font-weight:650;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}
nav [data-ntf]{background:color-mix(in srgb,var(--accent) 26%,transparent)!important;border-radius:var(--r);font-weight:650;box-shadow:inset 3px 0 0 var(--accent)}
.nt-items li[hidden]{display:none}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
const TAGRE=/(^|\s)#([\p{L}\p{N}_][\p{L}\p{N}_\/-]*)/gu;
const tagsOf=b=>{const out=new Set();let code=false;for(const l of String(b||'').split('\n')){if(/^```/.test(l)){code=!code;continue;}if(code)continue;for(const m of l.matchAll(TAGRE))out.add(m[2]);}return [...out];};
const unionTags=n=>[...new Set([...(n.t||[]),...tagsOf(n.b)])];
const isJournal=pane=>pane.querySelector('.nt-new')?.title==='Dnešní záznam';
const idOf=btn=>{let id=null;try{btn.ondragstart?.({dataTransfer:{setData:(m,v)=>{id=v;},effectAllowed:''}});}catch{}return id;};
const notesOpen=()=>body.dataset.notes==='open'||body.dataset.journal==='open';
const MONTHS=['leden','únor','březen','duben','květen','červen','červenec','srpen','září','říjen','listopad','prosinec'];
const cap=s=>s[0].toUpperCase()+s.slice(1);
let tagFilter='';
const matches=(n,f)=>!f||unionTags(n).some(t=>t===f||t.startsWith(f+'/'));
function groupOf(ms,pinned){
 if(pinned)return 'Připnuté';
 const d=new Date(ms),n=new Date(),sod=new Date(n.getFullYear(),n.getMonth(),n.getDate()).getTime();
 if(ms>=sod)return 'Dnes';
 if(ms>=sod-6*864e5)return 'Poslední týden';
 return cap(MONTHS[d.getMonth()])+(d.getFullYear()!==n.getFullYear()?' '+d.getFullYear():'');
}
function process(pane){
 const itemsEl=pane.querySelector('.nt-items');if(!itemsEl)return;
 const journal=isJournal(pane),store=journal?getJournal():getNotes();
 const lis=[...itemsEl.children].filter(li=>!li.classList.contains('nt-grp')&&li.querySelector('.nt-item'));
 const want=[];
 for(const li of lis){
  const btn=li.querySelector('.nt-item'),id=idOf(btn),n=id&&store[id];
  if(!n)continue;
  const hide=!!tagFilter&&!matches(n,tagFilter);
  if(li.hidden!==hide)li.hidden=hide;
  const tags=unionTags(n),curr=[...li.querySelectorAll('.nt-pills .nt-pill')].map(x=>x.textContent.slice(1)).join('|');
  if(curr!==tags.join('|')){
   li.querySelector('.nt-pills')?.remove();
   if(tags.length){const row=document.createElement('div');row.className='nt-pills';for(const t of tags){const p=document.createElement('em');p.className='nt-pill';p.textContent='#'+t;const c=getColor('t',t);if(c)p.style.setProperty('--c',c);row.append(p);}li.querySelector('.nt-item b')?.after(row);}
  }
  if(hide)continue;
  let ms=n.u;
  if(journal){const [y,m,d]=String(id).slice(0,10).split('-').map(Number);if(y)ms=new Date(y,m-1,d).getTime();}
  want.push({li,label:groupOf(ms,!journal&&n.p)});
 }
 const cur=[...itemsEl.children].filter(c=>c.classList.contains('nt-grp')||(!c.hidden&&c.querySelector('.nt-item'))).map(c=>c.classList.contains('nt-grp')?'H:'+c.textContent:'I');
 const des=[],dn=new Set();
 for(const w of want){if(!dn.has(w.label)){dn.add(w.label);des.push('H:'+w.label);}des.push('I');}
 if(cur.join('|')===des.join('|'))return;
 const heads=[...itemsEl.querySelectorAll(':scope>.nt-grp')];
 heads.forEach(h=>h.remove());
 const done=new Set();
 for(const w of want){if(done.has(w.label))continue;done.add(w.label);const h=document.createElement('li');h.className='nt-grp';h.textContent=w.label;w.li.before(h);}
}
const processAll=()=>document.querySelectorAll('main.notes-full').forEach(process);
const setup=pane=>{
 if(pane.dataset.ntxx)return;pane.dataset.ntxx='1';
 const items=pane.querySelector('.nt-items');
 if(items)new MutationObserver(()=>process(pane)).observe(items,{childList:true});
 process(pane);
};
const scan=()=>document.querySelectorAll('main.notes-full').forEach(setup);
scan();new MutationObserver(scan).observe(body,{childList:true});
function syncNf(){
 nav?.querySelectorAll('[data-ntf]').forEach(x=>x.removeAttribute('data-ntf'));
 if(!tagFilter||!notesOpen())return;
 const row=[...nav.querySelectorAll('[data-ctx=label]')].find(r=>String(r.dataset.name).replace(/^@/,'')===tagFilter);
 row?.querySelector('button:not(.more-btn):not(.fold-toggle)')?.setAttribute('data-ntf','');
}
window.addEventListener('click',e=>{
 if(!notesOpen())return;
 const btn=e.target.closest?.('nav [data-ctx=label] button:not(.more-btn):not(.fold-toggle)');
 if(btn&&e.isTrusted){
  const name=String(btn.closest('[data-ctx=label]').dataset.name).replace(/^@/,'');
  e.preventDefault();e.stopImmediatePropagation();
  tagFilter=tagFilter===name?'':name;syncNf();processAll();
  if(matchMedia('(max-width:700px)').matches)document.querySelector('.drawer-backdrop')?.click();
  return;
 }
 const chip=e.target.closest?.('main.notes-full .nt-chip');
 if(chip&&/^Vše/.test(chip.textContent.trim())){tagFilter='';syncNf();setTimeout(processAll,0);return;}
 if(e.target.closest?.('nav [data-ctx=project],nav [data-drop=inbox]')){tagFilter='';syncNf();setTimeout(processAll,0);}
},true);
function setCount(b,n){let c=b.querySelector(':scope>.count');if(n){if(!c){c=document.createElement('span');c.className='count';b.append(c);}if(c.textContent!==String(n))c.textContent=String(n);}else c?.remove();}
function fixCounts(){
 if(!nav||!notesOpen())return;
 const store=body.dataset.journal==='open'?getJournal():getNotes(),all=Object.values(store).filter(n=>n&&!n.d&&typeof n.b==='string').map(unionTags);
 for(const row of nav.querySelectorAll('[data-ctx=label]')){
  const name=String(row.dataset.name).replace(/^@/,''),b=row.querySelector('button:not(.more-btn):not(.fold-toggle)');
  if(b)setCount(b,all.filter(ts=>ts.some(t=>t===name||t.startsWith(name+'/'))).length);
 }
}
setInterval(()=>{fixCounts();syncNf();if(notesOpen())processAll();},1000);
if(nav)new MutationObserver(()=>setTimeout(()=>{fixCounts();syncNf();},0)).observe(nav,{childList:true});
document.addEventListener('enkidu:notes-tags',()=>{
 const tab=[...nav.children].find(c=>c.matches?.('button')&&c.querySelector('.name')?.textContent===(body.dataset.journal==='open'?'Deník':'Poznámky'));
 tab?.click();
});
const cb=navigator.clipboard;
if(cb?.writeText){
 const w=cb.writeText.bind(cb);
 cb.writeText=t=>{
  try{
   const pane=document.querySelector('main.notes-full:not([hidden])');
   if(pane&&typeof t==='string'&&t){
    const store=isJournal(pane)?getJournal():getNotes(),curId=idOf(pane.querySelector('.nt-item[aria-current=true]')||document.createElement('b'));
    const hit=(curId&&store[curId]&&store[curId].b===t?store[curId]:null)||Object.values(store).find(n=>n&&n.b===t&&((n.t||[]).length||(n.fm||[]).length));
    if(hit&&((hit.t||[]).length||(hit.fm||[]).length))t=composeFm(hit.t,hit.fm,hit.b);
   }
  }catch{}
  return w(t);
 };
}
