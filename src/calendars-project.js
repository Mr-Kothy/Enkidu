import {iconNode} from './icons.js';
import {COLORS} from './prefs.js';
const api=()=>window.enkiduCalendars;
let last='';
const track=e=>{const r=e.target.closest?.('[data-ctx=project]');if(r)last=r.dataset.name||'';};
window.addEventListener('contextmenu',track,true);
window.addEventListener('click',e=>{if(e.target.closest?.('.more-btn'))track(e);},true);
const closeBase=()=>document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
const stamp=ms=>ms?new Intl.DateTimeFormat('cs-CZ',{hour:'2-digit',minute:'2-digit'}).format(new Date(ms)):'';
function statusText(id){
 const s=api().status(id);
 if(s.loading)return 'Načítám…';
 if(s.error)return s.error;
 return s.fetchedAt?s.count+' událostí · aktualizováno '+stamp(s.fetchedAt):'Zatím nenačteno.';
}
function card(c){
 const box=el('div','cal-card');
 const head=el('div','cal-card-head');
 const name=el('input');name.type='text';name.value=c.name||'';name.placeholder='Název kalendáře';name.setAttribute('aria-label','Název kalendáře');name.onchange=()=>api().updateCalendar(c.id,{name:name.value.trim()});
 const on=el('label','set-check');const cb=el('input');cb.type='checkbox';cb.checked=c.enabled!==false;cb.onchange=()=>api().updateCalendar(c.id,{enabled:cb.checked});on.append(cb,document.createTextNode('Zobrazovat'));
 head.append(name,on);
 const sw=el('div','cal-swatches');
 for(const col of ['',...COLORS]){
  const b=el('button','swatch');b.type='button';b.setAttribute('aria-label',col?'Barva '+col:'Bez barvy');b.setAttribute('aria-pressed',String((c.color||'')===col));
  if(col)b.style.background=col;else b.classList.add('none');
  b.onclick=()=>api().updateCalendar(c.id,{color:col});sw.append(b);
 }
 const st=el('p','cal-status-line',statusText(c.id));st.dataset.status=c.id;
 const act=el('div','cal-actions');
 const re=el('button','','Obnovit');re.type='button';re.onclick=()=>api().refresh(c.id,true);
 const rm=el('button','danger','Odebrat');rm.type='button';rm.onclick=()=>{if(window.confirm('Odebrat kalendář „'+(c.name||'bez názvu')+'“? Události se v Enkidu jen přestanou zobrazovat.'))api().removeCalendar(c.id);};
 act.append(re,rm);
 box.append(head,sw,st,act);return box;
}
function openDialog(project){
 const d=el('dialog','cal-proj-dialog');d.style.width='min(34rem,calc(100% - 2rem))';d.setAttribute('aria-label','Kalendáře projektu '+project);
 const body=el('div');d.append(body);
 const render=()=>{
  body.replaceChildren();
  body.append(el('h2','','Kalendáře · '+project));
  body.append(el('p','set-note','Události z těchto kalendářů se zobrazují v kalendáři a v pohledech Dnes a Další týden. Zapnout či vypnout je můžeš i v kalendáři kliknutím na „Kalendář“.'));
  const mine=api().list().filter(c=>(c.project||'')===project);
  if(!mine.length)body.append(el('p','cal-status-line','Tenhle projekt zatím nemá žádný kalendář.'));
  for(const c of mine)body.append(card(c));
  const others=api().list().filter(c=>(c.project||'')!==project);
  if(others.length){
   const row=el('div','cal-field');row.append(document.createTextNode('Přiřadit existující kalendář'));
   const line=el('div','cal-actions');const sel=el('select');sel.setAttribute('aria-label','Existující kalendář');
   for(const c of others){const o=el('option','',(c.name||'Kalendář')+' ('+(c.project||'Inbox')+')');o.value=c.id;sel.append(o);}
   const go=el('button','','Přiřadit sem');go.type='button';go.onclick=()=>api().updateCalendar(sel.value,{project});
   line.append(sel,go);row.append(line);body.append(row);
  }
  const form=el('form','cal-add-form');form.append(el('h3','','Přidat kalendář'));
  const url=el('input');url.type='text';url.placeholder='webcal:// nebo https:// odkaz na kalendář';url.setAttribute('aria-label','Odkaz na kalendář');
  const nm=el('input');nm.type='text';nm.placeholder='Název (volitelné)';nm.setAttribute('aria-label','Název kalendáře');
  const err=el('p','cal-error');err.setAttribute('role','alert');
  const add=el('button','','Přidat kalendář');add.type='submit';
  form.append(url,nm,add,err);
  form.onsubmit=async e=>{e.preventDefault();err.textContent='';add.disabled=true;try{await api().addCalendar({url:url.value,name:nm.value,project});}catch(x){err.textContent=x?.message||'Kalendář se nepodařilo přidat.';}add.disabled=false;};
  body.append(form);
  const actions=el('p','actions');const x=el('button','','Zavřít');x.type='button';x.onclick=()=>d.close();actions.append(x);body.append(actions);
 };
 const onChange=()=>{
  const a=document.activeElement;
  if(d.contains(a)&&['INPUT','SELECT'].includes(a.tagName)){
   for(const c of api().list()){const s=d.querySelector('[data-status="'+c.id+'"]');if(s)s.textContent=statusText(c.id);}
   return;
  }
  render();
 };
 render();
 document.addEventListener('enkidu:calendars',onChange);
 d.addEventListener('close',()=>{document.removeEventListener('enkidu:calendars',onChange);d.remove();});
 document.body.append(d);d.showModal();
}
function extend(menu){
 if(menu.querySelector('[data-calx]')||!last)return;
 const sub=[...menu.querySelectorAll('button')].find(b=>/Přidat podprojekt/.test(b.textContent));if(!sub)return;
 const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');b.dataset.calx='1';
 b.append(iconNode('calendar'),document.createTextNode('Kalendáře projektu…'));
 b.onclick=()=>{const name=last;closeBase();openDialog(name);};
 sub.after(b);
}
const watch=()=>{
 const menu=document.querySelector('.ctx-menu:not(.ctx2)');if(!menu||menu.dataset.calwatch)return false;
 menu.dataset.calwatch='1';
 new MutationObserver(()=>{if(!menu.hidden)extend(menu);}).observe(menu,{childList:true});
 return true;
};
const bodyObs=new MutationObserver(()=>{if(watch())bodyObs.disconnect();});
bodyObs.observe(document.body,{childList:true});watch();
