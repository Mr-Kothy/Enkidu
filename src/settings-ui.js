const dlg=document.getElementById('settings'),foot=document.getElementById('settings-close')?.parentElement;
const UI='enkidu-ui',REPO='Mr-Kothy/Enkidu',BKEY='enkidu-build';
const ACCENTS=[['Výchozí',''],['Modrá','#2f81c7'],['Zelená','#2e9d5b'],['Fialová','#8b5cf6'],['Růžová','#d6459b'],['Červená','#d1453b']];
const readUi=()=>{try{const v=JSON.parse(localStorage.getItem(UI)||'{}');return v&&typeof v==='object'?v:{};}catch{return {};}};
function applyUi(u){
 const r=document.documentElement;
 if(u.density)r.dataset.density=u.density;else delete r.dataset.density;
 if(u.font&&u.font!==100)r.style.fontSize=u.font+'%';else r.style.removeProperty('font-size');
 if(u.accent)r.style.setProperty('--accent',u.accent);else r.style.removeProperty('--accent');
 if(u.motion==='reduce')r.dataset.motion='reduce';else delete r.dataset.motion;
}
const saveUi=u=>{try{localStorage.setItem(UI,JSON.stringify(u));}catch{}applyUi(u);};
const fmt=iso=>{try{return new Intl.DateTimeFormat('cs-CZ',{day:'numeric',month:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(iso));}catch{return iso;}};
let loadedSha=null;
async function getBuild(force){
 let c=null;try{c=JSON.parse(localStorage.getItem(BKEY)||'null');}catch{}
 if(c&&!force&&Date.now()-c.at<60000)return c;
 try{
  const r=await fetch('https://api.github.com/repos/'+REPO+'/commits/main',{headers:{Accept:'application/vnd.github+json'}});
  if(!r.ok)throw new Error('http');
  const j=await r.json();
  const b={sha:j.sha,date:j.commit.committer.date,msg:String(j.commit.message||'').split('\n')[0],at:Date.now()};
  try{localStorage.setItem(BKEY,JSON.stringify(b));}catch{}
  return b;
 }catch{return c;}
}
if(dlg&&foot){
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
 const PANES=[['general','Obecné'],['account','Účet'],['todoist','Todoist'],['data','Data'],['about','O aplikaci']];
 const shell=el('div',undefined,'set-shell'),nav=el('div',undefined,'set-tabs'),body=el('div',undefined,'set-body');
 nav.setAttribute('role','tablist');nav.setAttribute('aria-label','Sekce nastavení');
 shell.append(nav,body);dlg.insertBefore(shell,foot);
 const panes={},tabs={};
 const show=id=>{
  for(const k of Object.keys(panes)){const on=k===id;panes[k].hidden=!on;tabs[k].setAttribute('aria-selected',String(on));tabs[k].tabIndex=on?0:-1;}
  if(id==='todoist'){const d=panes.todoist.querySelector('details');if(d&&!d.open&&!d.dataset.autoOpened){d.dataset.autoOpened='1';d.open=true;}}
  if(id==='about')refreshAbout();
 };
 for(const [id,label] of PANES){
  const b=el('button',label);b.type='button';b.setAttribute('role','tab');b.id='set-tab-'+id;b.setAttribute('aria-controls','set-pane-'+id);b.onclick=()=>show(id);
  const p=el('div',undefined,'set-pane');p.id='set-pane-'+id;p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',b.id);p.hidden=true;
  tabs[id]=b;panes[id]=p;nav.append(b);body.append(p);
 }
 nav.addEventListener('keydown',e=>{
  const ids=PANES.map(x=>x[0]),cur=ids.findIndex(k=>tabs[k].getAttribute('aria-selected')==='true');
  const step=['ArrowDown','ArrowRight'].includes(e.key)?1:['ArrowUp','ArrowLeft'].includes(e.key)?-1:0;
  if(!step)return;e.preventDefault();const next=ids[(cur+step+ids.length)%ids.length];show(next);tabs[next].focus();
 });
 const ui=readUi();
 const g=panes.general;
 g.append(el('h3','Vzhled'));
 const themeSlot=el('div',undefined,'set-row');themeSlot.append(el('span','Barevný režim'));g.append(themeSlot);
 const selectRow=(label,options,value,onChange)=>{
  const row=el('div',undefined,'set-row'),lab=el('label',label),sel=document.createElement('select');
  for(const [t,v] of options){const o=el('option',t);o.value=String(v);sel.append(o);}
  sel.value=String(value);sel.onchange=()=>onChange(sel.value);lab.append(sel);row.append(el('span',label),sel);sel.setAttribute('aria-label',label);return row;
 };
 g.append(selectRow('Hustota seznamu',[['Pohodlná','comfortable'],['Kompaktní','compact']],ui.density||'comfortable',v=>{const u=readUi();if(v==='comfortable')delete u.density;else u.density=v;saveUi(u);}));
 const FONTS=[75,85,100,112,125],nearestFont=n=>FONTS.reduce((a,b)=>Math.abs(b-n)<Math.abs(a-n)?b:a,100);
 g.append(selectRow('Velikost písma',[['Nejmenší',75],['Normální',85],['Velká',100],['Větší',112],['Největší',125]],nearestFont(ui.font||100),v=>{const u=readUi();if(Number(v)===100)delete u.font;else u.font=Number(v);saveUi(u);}));
 const accRow=el('div',undefined,'set-row');accRow.append(el('span','Zvýrazňovací barva'));
 const sw=el('div',undefined,'set-swatches');
 const markAcc=()=>{const cur=readUi().accent||'';sw.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.c||'')===cur)));};
 for(const [name,c] of ACCENTS){const b=el('button');b.type='button';b.className='swatch'+(c?'':' none');b.dataset.c=c;b.title=name;b.setAttribute('aria-label',name);if(c)b.style.background=c;else b.textContent='↺';b.onclick=()=>{const u=readUi();if(c)u.accent=c;else delete u.accent;saveUi(u);markAcc();};sw.append(b);}
 accRow.append(sw);g.append(accRow);markAcc();
 const motionRow=el('div',undefined,'set-row'),mLab=el('label'),mBox=document.createElement('input');mBox.type='checkbox';mBox.checked=ui.motion==='reduce';
 mBox.onchange=()=>{const u=readUi();if(mBox.checked)u.motion='reduce';else delete u.motion;saveUi(u);};
 mLab.append(mBox,document.createTextNode(' Omezit animace'));motionRow.append(mLab);g.append(motionRow);
 const reset=el('button','Obnovit výchozí vzhled');reset.type='button';reset.style.marginTop='.8rem';
 reset.onclick=()=>{try{localStorage.removeItem(UI);}catch{}applyUi({});const ts=document.getElementById('theme-select');if(ts){ts.value='system';ts.dispatchEvent(new Event('change'));}location.reload();};
 g.append(reset);
 g.append(el('p','Tyto volby se ukládají jen v tomto prohlížeči.','set-note'));
 const about=panes.about;
 about.append(el('h3','Enkidu'));
 const kv=el('dl',undefined,'set-kv');about.append(kv);
 const kvAdd=(k,v)=>{const dd=el('dd');if(v instanceof Node)dd.append(v);else dd.textContent=v;kv.append(el('dt',k),dd);return dd;};
 const ddBuild=kvAdd('Build','Načítám…'),ddMode=kvAdd('Režim','…');
 const link=el('a','github.com/'+REPO);link.href='https://github.com/'+REPO;link.target='_blank';link.rel='noopener';kvAdd('Zdrojový kód',link);
 about.append(el('h3','Zkratky'));
 const keys=el('dl',undefined,'set-kv');about.append(keys);
 for(const [k,v] of [['Q','Přidat úkol'],['Pravé tlačítko / ⋯','Menu úkolu nebo projektu'],['Esc','Zavřít okno nebo menu']]){keys.append(el('dt',k),el('dd',v));}
 const upd=el('button','Zkontrolovat aktualizace');upd.type='button';upd.style.marginTop='.8rem';about.append(upd);
 const updMsg=el('p',undefined,'set-note');updMsg.setAttribute('role','status');about.append(updMsg);
 const buildEl=el('span',undefined,'build');buildEl.id='build-info';buildEl.setAttribute('aria-live','polite');foot.append(buildEl);
 const render=(b,stale)=>{
  buildEl.replaceChildren();
  if(!b){buildEl.textContent='Build neznámý';ddBuild.textContent='neznámý (GitHub je nedostupný)';return;}
  const text='Build '+b.sha.slice(0,7)+' · '+fmt(b.date);
  buildEl.append(document.createTextNode(text));buildEl.title=b.msg||'';
  ddBuild.textContent=b.sha.slice(0,7)+' · '+fmt(b.date)+(b.msg?' – '+b.msg:'');
  if(stale){const r=el('button','Nová verze – obnovit');r.type='button';r.onclick=()=>location.reload();buildEl.append(r);}
 };
 async function refresh(force){
  const b=await getBuild(force);
  if(b&&!loadedSha)loadedSha=b.sha;
  render(b,!!(b&&loadedSha&&b.sha!==loadedSha));
  return b;
 }
 async function refreshAbout(){
  try{const {cloud}=await import('./storage.js');const c=await cloud();ddMode.textContent=c?'Cloudový účet ('+(c.user.email||'přihlášen')+')':'Lokální (jen tento prohlížeč)';}catch{ddMode.textContent='nezjištěno';}
 }
 upd.onclick=async()=>{
  upd.disabled=true;updMsg.textContent='Kontroluji…';
  const b=await refresh(true);
  updMsg.textContent=!b?'GitHub není dostupný.':b.sha===loadedSha?'Máš nejnovější verzi.':'Je dostupná novější verze, použij odkaz dole.';
  upd.disabled=false;
 };
 const classify=n=>{
  if(n.tagName==='HEADER')return 'account';
  if(n.tagName==='DETAILS'){const t=n.querySelector('summary')?.textContent||'';return /Todoistem/.test(t)?'todoist':'data';}
  return null;
 };
 const organize=()=>{
  for(const n of [...dlg.children]){
   if(n===shell||n===foot||n.tagName==='H2')continue;
   const id=classify(n);if(!id)continue;
   if(n.tagName==='HEADER'){const lab=n.querySelector('label');if(lab){lab.removeAttribute('style');themeSlot.append(lab.querySelector('select')||lab);lab.remove();}}
   panes[id].append(n);
  }
 };
 new MutationObserver(organize).observe(dlg,{childList:true});
 organize();
 show('general');
 new MutationObserver(()=>{if(dlg.open){refresh(false);}}).observe(dlg,{attributes:true,attributeFilter:['open']});
 refresh(false);
}
applyUi(readUi());
