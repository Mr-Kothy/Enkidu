import {COLORS} from './prefs.js';
const api=()=>window.enkiduCalendars;
const projectNames=()=>{
 const a=window.enkidu;let names=[];
 try{const p=a?.projects?.();if(Array.isArray(p))names=p.map(x=>typeof x==='string'?x:x?.name);}catch{}
 if(!names.filter(Boolean).length)try{names=a.tasks().map(t=>t.project);}catch{}
 return [...new Set(names.filter(Boolean))].sort((x,y)=>x.localeCompare(y,'cs'));
};
const when=o=>{
 const d=new Intl.DateTimeFormat('cs-CZ',{weekday:'short',day:'numeric',month:'numeric'}).format(o.start);
 if(o.allDay)return d+' · celý den';
 return d+' · '+new Intl.DateTimeFormat('cs-CZ',{hour:'2-digit',minute:'2-digit'}).format(o.start);
};
const stamp=ms=>ms?new Intl.DateTimeFormat('cs-CZ',{hour:'2-digit',minute:'2-digit'}).format(new Date(ms)):'';
function projectSelect(value){
 const s=document.createElement('select');s.setAttribute('aria-label','Projekt kalendáře');
 const o0=document.createElement('option');o0.value='';o0.textContent='Inbox (bez projektu)';s.append(o0);
 const names=projectNames();if(value&&!names.includes(value))names.push(value);
 for(const n of names){const o=document.createElement('option');o.value=n;o.textContent=n;s.append(o);}
 s.value=value||'';return s;
}
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
function statusText(id){
 const s=api().status(id);
 if(s.loading)return 'Načítám…';
 if(s.error)return s.error;
 return s.fetchedAt?s.count+' událostí · aktualizováno '+stamp(s.fetchedAt):'Zatím nenačteno.';
}
function card(c){
 const box=el('div','cal-card');box.dataset.id=c.id;
 const head=el('div','cal-card-head');
 const sw=el('div','cal-swatches');
 for(const col of ['',...COLORS]){
  const b=el('button','swatch');b.type='button';b.setAttribute('aria-label',col?'Barva '+col:'Bez barvy');b.setAttribute('aria-pressed',String((c.color||'')===col));
  if(col)b.style.background=col;else b.classList.add('none');
  b.onclick=()=>api().updateCalendar(c.id,{color:col});sw.append(b);
 }
 const name=el('input');name.type='text';name.value=c.name||'';name.placeholder='Název kalendáře';name.setAttribute('aria-label','Název kalendáře');name.onchange=()=>api().updateCalendar(c.id,{name:name.value.trim()});
 const on=el('label','set-check');const box2=el('input');box2.type='checkbox';box2.checked=c.enabled!==false;box2.onchange=()=>api().updateCalendar(c.id,{enabled:box2.checked});on.append(box2,document.createTextNode('Zobrazovat'));
 head.append(name,on);
 const prow=el('label','cal-field');prow.append(document.createTextNode('Projekt'));const sel=projectSelect(c.project);sel.onchange=()=>api().updateCalendar(c.id,{project:sel.value});prow.append(sel);
 const st=el('p','cal-status-line',statusText(c.id));st.dataset.status=c.id;
 const up=el('ul','cal-upcoming');for(const o of api().upcoming(c.id,3)){up.append(el('li','',when(o)+'  '+o.title));}
 const url=el('p','cal-url',c.url.replace(/^(\w+:\/\/[^/]+\/).*/,'$1…'));
 const act=el('div','cal-actions');
 const re=el('button','',"Obnovit");re.type='button';re.onclick=()=>api().refresh(c.id,true);
 const rm=el('button','danger','Odebrat');rm.type='button';rm.onclick=()=>{if(window.confirm('Odebrat kalendář „'+(c.name||'bez názvu')+'“? Události se v Enkidu jen přestanou zobrazovat.'))api().removeCalendar(c.id);};
 act.append(re,rm);
 box.append(head,sw,prow,url,st,up,act);return box;
}
function build(){
 const tabs=document.querySelector('#settings .set-tabs'),body=document.querySelector('#settings .set-body');
 if(!tabs||!body||tabs.dataset.cal)return false;
 tabs.dataset.cal='1';
 const tab=el('button','','Kalendáře');tab.type='button';tab.setAttribute('role','tab');tab.id='set-tab-cal';tab.setAttribute('aria-controls','set-pane-cal');tab.setAttribute('aria-selected','false');tab.tabIndex=-1;
 const pane=el('div','set-pane');pane.id='set-pane-cal';pane.setAttribute('role','tabpanel');pane.setAttribute('aria-labelledby','set-tab-cal');pane.hidden=true;
 let ids='';
 const render=()=>{
  pane.replaceChildren();
  pane.append(el('p','set-note','Přidej odkaz na kalendář (u iCloudu: Sdílet kalendář → Veřejný kalendář → zkopíruj odkaz, může být webcal://). Události se jen zobrazují, nic se do kalendáře nezapisuje. Každý kalendář patří pod jeden projekt.'));
  const dn=document.querySelector('.cal-toggle input[data-done]');
  if(dn){const dl=el('label','set-check');const dc=el('input');dc.type='checkbox';dc.checked=dn.checked;dc.onchange=()=>{dn.checked=dc.checked;dn.dispatchEvent(new Event('change',{bubbles:true}));};dl.append(dc,document.createTextNode('Zobrazovat v kalendáři i hotové úkoly'));pane.append(dl);}
  const list=api().list();ids=list.map(c=>c.id).join();
  for(const c of list)pane.append(card(c));
  const form=el('form','cal-add-form');
  form.append(el('h3','','Přidat kalendář'));
  const url=el('input');url.type='text';url.placeholder='webcal:// nebo https:// odkaz na kalendář';url.setAttribute('aria-label','Odkaz na kalendář');
  const nm=el('input');nm.type='text';nm.placeholder='Název (volitelné)';nm.setAttribute('aria-label','Název kalendáře');
  const pl=el('label','cal-field');pl.append(document.createTextNode('Projekt'));const ps=projectSelect('');pl.append(ps);
  const err=el('p','cal-error');err.setAttribute('role','alert');
  const go=el('button','','Přidat kalendář');go.type='submit';
  form.append(url,nm,pl,go,err);
  form.onsubmit=async e=>{e.preventDefault();err.textContent='';go.disabled=true;try{await api().addCalendar({url:url.value,name:nm.value,project:ps.value});}catch(x){err.textContent=x?.message||'Kalendář se nepodařilo přidat.';}go.disabled=false;};
  pane.append(form);
  const pr=el('label','cal-field');pr.append(document.createTextNode('Adresa proxy (nepovinné)'));
  const pi=el('input');pi.type='text';pi.value=api().proxyUrl();pi.placeholder='výchozí: funkce ics-proxy v Supabase';pi.onchange=()=>api().setProxy(pi.value);pr.append(pi);
  pane.append(pr,el('p','set-note','Některé servery odkaz do prohlížeče nepustí (CORS). V tom případě Enkidu použije proxy, kterou nasadíš do Supabase (soubor supabase/functions/ics-proxy).'));
 };
 const onChange=()=>{
  if(pane.hidden)return;
  const a=document.activeElement;
  if(pane.contains(a)&&['INPUT','SELECT'].includes(a.tagName)){
   for(const c of api().list()){const st=pane.querySelector('[data-status="'+c.id+'"]');if(st)st.textContent=statusText(c.id);}
   return;
  }
  render();
 };
 render();
 document.addEventListener('enkidu:calendars',onChange);
 const after=tabs.querySelector('#set-tab-nav')||tabs.children[0];after?.after(tab);body.append(pane);
 tab.onclick=()=>{
  render();
  document.querySelectorAll('#settings .set-pane').forEach(p=>{p.hidden=p!==pane;});
  tabs.querySelectorAll('button').forEach(b=>{const on=b===tab;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;});
 };
 tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b!==tab){pane.hidden=true;tab.setAttribute('aria-selected','false');tab.tabIndex=-1;}},true);
 return true;
}
const timer=setInterval(()=>{if(build())clearInterval(timer);},300);
setTimeout(()=>clearInterval(timer),20000);
