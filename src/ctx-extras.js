import {iconNode} from './icons.js';
import {COLORS,getColor,setColor,isFav,toggleFav} from './prefs.js';
const api=()=>window.enkidu;
const nav=document.querySelector('.enkidu-layout nav');
const lc=s=>String(s).replace(/^@/,'').trim().toLocaleLowerCase('cs');
let last=null;
const rowOf=t=>{const r=t?.closest?.('[data-ctx]');if(r)return {kind:r.dataset.ctx,name:r.dataset.name,row:r};const p=t?.closest?.('.proj-row[data-drag=project]');return p?{kind:'project',name:p.dataset.id,row:p._real||p}:null;};
const direct=t=>!!t?.closest?.('.proj-row[data-drag=project]');
const viaProxy=(info,x,y)=>{const p=document.createElement('div');p.className='proj-row';p.dataset.drag='project';p.dataset.id=info.name;p._real=info.row;p.style.cssText='position:fixed;left:-9999px;top:0';document.body.append(p);p.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:x,clientY:y}));p.remove();};
window.addEventListener('contextmenu',e=>{last=rowOf(e.target);if(last&&last.kind==='project'&&!direct(e.target)){e.preventDefault();e.stopPropagation();viaProxy(last,e.clientX,e.clientY);}},true);
window.addEventListener('click',e=>{const b=e.target.closest?.('.more-btn');if(!b)return;last=rowOf(b);if(last&&last.kind==='project'&&!direct(b)){e.preventDefault();e.stopImmediatePropagation();const r=b.getBoundingClientRect();viaProxy(last,r.right-8,r.bottom+4);}},true);
const labelOf=b=>[...b.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim()||b.textContent.trim();
const ICONS=[[/^Duplikovat/,'copy'],[/^Smazat/,'trash'],[/^Přidat oddíl/,'plus'],[/^(Dnes)$/,'today'],[/^Zítra/,'sun'],[/víkend/i,'week'],[/týden/i,'week'],[/^Bez data/,'x'],[/^‹/,'chevron']];
const HEAD={'Datum':'calendar','Priorita':'flag'};
function decorateMenu(menu){
 for(const b of menu.querySelectorAll('button')){
  if(b.querySelector('.ic')||b.classList.contains('sw'))continue;
  const t=labelOf(b);let name=null;
  if(/^P[1-4]$/.test(t))name='flag';else for(const [re,n] of ICONS)if(re.test(t)){name=n;break;}
  if(name){const i=iconNode(name);if(name==='chevron')i.style.transform='rotate(90deg)';b.prepend(i);}
 }
 for(const h of menu.querySelectorAll('h3')){if(h.querySelector('.ic'))continue;const n=HEAD[h.textContent.trim()];if(n){h.style.display='flex';h.style.alignItems='center';h.style.gap='.4rem';h.prepend(iconNode(n));}}
}
const closeBase=()=>document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));
const swatches=(kind,name,after)=>{
 const d=document.createElement('div');d.className='row';
 const cur=getColor(kind,name);
 const mk=(c,label)=>{const b=document.createElement('button');b.type='button';b.className='sw';b.setAttribute('role','menuitem');b.setAttribute('aria-label',label);b.title=label;
  b.style.cssText='width:1.4rem;height:1.4rem;padding:0;border-radius:50%;display:grid;place-items:center;'+(c?'background:'+c+';border:2px solid '+(cur===c?'var(--ink)':'transparent'):'border:1px dashed var(--line)');
  if(!c)b.append(iconNode('x'));b.firstChild&&(b.firstChild.style.width='.8rem');
  b.onclick=async()=>{setColor(kind,name,c);after();await api()?.reload();};return b;};
 d.append(mk('','Bez barvy'));for(const c of COLORS)d.append(mk(c,'Barva '+c));return d;
};
function extendProjectMenu(menu){
 if(menu.querySelector('[data-ext]')||!last||last.kind!=='project')return;
 if(![...menu.querySelectorAll('button')].some(b=>/^Přidat podprojekt/.test(labelOf(b))))return;
 const {name,row}=last;
 const first=menu.firstChild;
 const mk=(label,icon,fn)=>{const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');b.append(iconNode(icon),document.createTextNode(label));b.onclick=()=>{closeBase();fn();};return b;};
 const openB=mk('Otevřít','open',()=>row.querySelector('button')?.click());openB.dataset.ext='1';menu.insertBefore(openB,first);
 menu.insertBefore(mk(isFav('p',name)?'Odebrat z oblíbených':'Přidat do oblíbených','star',async()=>{toggleFav('p',name);await api()?.reload();}),first);
 const h=document.createElement('h3');h.textContent='Barva';h.style.cssText='display:flex;align-items:center;gap:.4rem';h.prepend(iconNode('palette'));
 menu.insertBefore(h,first);menu.insertBefore(swatches('p',name,closeBase),first);menu.insertBefore(document.createElement('hr'),first);
}
const watch=()=>{
 const menu=document.querySelector('.ctx-menu:not(.ctx2)');if(!menu||menu.dataset.watched)return false;menu.dataset.watched='1';
 new MutationObserver(()=>{if(menu.hidden)return;extendProjectMenu(menu);decorateMenu(menu);}).observe(menu,{childList:true});return true;
};
const bodyObs=new MutationObserver(()=>{if(watch())bodyObs.disconnect();});bodyObs.observe(document.body,{childList:true});watch();
let own=null,openedAt=0;
const closeOwn=()=>{own?.remove();own=null;};
function place(m,x,y,anchor){
 m.style.left='0px';m.style.top='0px';document.body.append(m);const w=m.offsetWidth,h=m.offsetHeight;
 m.style.left=Math.max(8,Math.min(anchor?x-w:x,innerWidth-w-8))+'px';m.style.top=Math.max(8,Math.min(y,innerHeight-h-8))+'px';m.querySelector('button')?.focus({preventScroll:true});openedAt=performance.now();
}
function ownMenu(info,x,y,anchor){
 closeOwn();const {kind,name,row}=info,m=document.createElement('div');m.className='ctx-menu ctx2';m.setAttribute('role','menu');own=m;
 const item=(label,icon,fn,danger)=>{const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');b.append(iconNode(icon),document.createTextNode(label));if(danger)b.className='danger';b.onclick=async()=>{closeOwn();try{await fn();}catch(err){api()?.say(err?.message||'Akce se nepodařila.');}};m.append(b);};
 const fk=kind==='label'?'t':'f';
 item('Otevřít','open',()=>row.querySelector('button')?.click());
 item(isFav(fk,name)?'Odebrat z oblíbených':'Přidat do oblíbených','star',async()=>{toggleFav(fk,name);await api()?.reload();});
 if(kind==='label'){
  const h=document.createElement('h3');h.style.cssText='display:flex;align-items:center;gap:.4rem';h.append(iconNode('palette'),document.createTextNode('Barva'));m.append(h,swatches('t',name,closeOwn));
  m.append(document.createElement('hr'));
  item('Přejmenovat…','pencil',async()=>{
   const nn=window.prompt('Nový název štítku:',name)?.replace(/^@/,'').trim();if(!nn||nn===name)return;
   const a=api(),k=lc(name);let col=getColor('t',name),fav=isFav('t',name);
   for(const t of a.tasks()){const tags=t.tags||[];if(!tags.some(x=>lc(x)===k))continue;const out=[];for(const x of tags){const v=lc(x)===k?nn:String(x).replace(/^@/,'').trim();if(v&&!out.some(y=>lc(y)===lc(v)))out.push(v);}await a.save({...t,tags:out});}
   if(col){setColor('t',nn,col);setColor('t',name,'');}if(fav){toggleFav('t',nn);toggleFav('t',name);}
   await a.reload();a.say('Štítek přejmenován.');
  });
  item('Odebrat ze všech úkolů','trash',async()=>{
   if(!window.confirm('Odebrat štítek „@'+name+'“ ze všech úkolů? Úkoly zůstanou.'))return;
   const a=api(),k=lc(name);for(const t of a.tasks())if((t.tags||[]).some(x=>lc(x)===k))await a.save({...t,tags:t.tags.filter(x=>lc(x)!==k)});
   setColor('t',name,'');await a.reload();a.say('Štítek odebrán.');
  },true);
 }else{
  m.append(document.createElement('hr'));
  item('Upravit filtr…','pencil',()=>{const b=nav.querySelector('button[aria-label="Upravit filtr '+name.replace(/"/g,'')+'"]');if(b)b.click();else api()?.say('Filtr se nepodařilo otevřít k úpravě.');});
 }
 place(m,x,y,anchor);
}
window.addEventListener('contextmenu',e=>{
 const info=rowOf(e.target);if(!info||(info.kind!=='label'&&info.kind!=='filter'))return;
 e.preventDefault();e.stopPropagation();ownMenu(info,e.clientX,e.clientY,false);
},true);
window.addEventListener('click',e=>{
 const b=e.target.closest?.('.more-btn');if(!b)return;
 const info=rowOf(b);if(!info||(info.kind!=='label'&&info.kind!=='filter'))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(own){closeOwn();return;}
 const r=b.getBoundingClientRect();ownMenu(info,r.right,r.bottom+4,true);
},true);
document.addEventListener('pointerdown',e=>{if(own&&!own.contains(e.target)&&!e.target.closest?.('.more-btn'))closeOwn();},true);
document.addEventListener('keydown',e=>{if(own&&e.key==='Escape')closeOwn();});
addEventListener('resize',closeOwn);document.addEventListener('scroll',e=>{if(own&&performance.now()-openedAt>300&&!own.contains(e.target))closeOwn();},true);
const mkBtn=()=>{const b=document.createElement('button');b.type='button';b.className='more-btn';b.textContent='⋯';b.setAttribute('aria-label','Další akce');b.setAttribute('aria-haspopup','menu');b.title='Další akce';return b;};
function decorate(){for(const r of nav.querySelectorAll('.proj-row[data-ctx]'))if(!r.querySelector(':scope>.more-btn'))r.append(mkBtn());}
new MutationObserver(decorate).observe(nav,{childList:true});decorate();
