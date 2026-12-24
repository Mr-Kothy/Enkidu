import {cloud} from './storage.js';
import {runSync,listRemoteProjects} from './todoist-sync.js';
const settings=document.getElementById('settings'),closeRow=document.getElementById('settings-close')?.parentElement;
const chk=r=>{if(r.error)throw new Error(r.error.message||'Chyba databáze.');return r.data;};
const loadCfg=async c=>chk(await c.client.from('enkidu_prefs').select('value').eq('user_id',c.user.id).eq('name','todoist').maybeSingle())?.value||{};
const saveCfg=async(c,v)=>chk(await c.client.from('enkidu_prefs').upsert({user_id:c.user.id,name:'todoist',value:v,updated_at:new Date().toISOString()},{onConflict:'user_id,name'}));
const FIVE=5*60*1000;
async function sync(c,cfg,mode){
 const out=await runSync({client:c.client,user:c.user,settings:cfg,mode});
 if(mode==='apply'){cfg.syncToken=out.syncToken;cfg.lastSync=Date.now();cfg.initialized=true;await saveCfg(c,cfg);}
 return out.summary;
}
if(settings&&closeRow){
 const box=document.createElement('details');
 box.innerHTML='<summary>Synchronizace s Todoistem</summary><p>Obousměrná synchronizace úkolů, sekcí a projektů. Token najdeš v Todoistu v Nastavení → Integrace → Vývojář. Ukládá se do tvého účtu v Supabase, nikomu ho neposílej.</p><label>API token<input type="password" autocomplete="off" data-token></label><p><button type="button" data-load>Načíst projekty</button></p><div data-projects hidden></div><label data-autolabel hidden><input type="checkbox" data-auto> Synchronizovat při otevření aplikace (nejvýš jednou za 5 minut)</label><p data-actions hidden><button type="button" data-save>Uložit výběr</button> <button type="button" data-preview>Náhled změn</button> <button type="button" data-run>Synchronizovat</button></p><div data-result></div><p role="status"></p>';
 settings.insertBefore(box,closeRow);
 const $=s=>box.querySelector(s),status=$('[role=status]'),result=$('[data-result]'),list=$('[data-projects]');
 let c=null,cfg={},busy=false;
 const say=t=>{status.textContent=t;};
 const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 const getToken=()=>$('[data-token]').value.trim()||cfg.token||'';
 const selectedNow=()=>[...list.querySelectorAll('input[type=checkbox]')].filter(i=>i.checked).map(i=>i.value);
 const showProjects=names=>{
  list.replaceChildren();
  const sel=new Set(cfg.selected||[]);
  for(const n of names){const l=el('label');const i=el('input');i.type='checkbox';i.value=n;i.checked=sel.has(n);l.append(i,document.createTextNode(' '+(n===''?'Inbox':n)));list.append(l);}
  list.hidden=false;$('[data-actions]').hidden=false;$('[data-autolabel]').hidden=false;$('[data-auto]').checked=!!cfg.auto;
 };
 const persist=async()=>{
  const token=getToken(),selected=selectedNow(),auto=$('[data-auto]').checked;
  const changed=JSON.stringify([...selected].sort())!==JSON.stringify([...(cfg.selected||[])].sort())||token!==(cfg.token||'');
  cfg={...cfg,token,selected,auto};
  if(changed)cfg.syncToken='';
  await saveCfg(c,cfg);
 };
 const render=s=>{
  result.replaceChildren();const ul=el('ul');
  const rows=[['Nové projekty',s.projectsNew],['Nové sekce',s.sectionsNew],['Spárované existující úkoly',s.matched],['Úkoly do Todoistu',s.toTodoist],['Úkoly z Todoistu',s.fromTodoist],['Změněno v Enkidu',s.updatedLocal],['Změněno v Todoistu',s.updatedRemote],['Konflikty (vyhrává Todoist)',s.conflicts]];
  for(const [a,b] of rows)ul.append(el('li',a+': '+b));
  result.append(ul);
  for(const w of [...s.warnings,...s.errors])result.append(el('p',w));
 };
 const act=async fn=>{if(busy)return;busy=true;box.querySelectorAll('button').forEach(b=>b.disabled=true);try{await fn();}catch(e){say(e.message||'Operace se nepodařila.');}finally{busy=false;box.querySelectorAll('button').forEach(b=>b.disabled=false);}};
 const init=async()=>{
  if(c)return;
  c=await cloud();
  if(!c){say('Synchronizace funguje jen po přihlášení (Cloudový režim).');box.querySelectorAll('input,button').forEach(i=>{i.disabled=true;});return;}
  cfg=await loadCfg(c);
  if(cfg.token){$('[data-token]').placeholder='Token je uložený';
   const lp=chk(await c.client.from('enkidu_projects').select('name').eq('user_id',c.user.id));
   showProjects([...new Set(['',...(cfg.selected||[]),...lp.map(p=>p.name)])]);}
 };
 box.addEventListener('toggle',()=>{if(box.open)act(init);});
 $('[data-load]').onclick=()=>act(async()=>{
  await init();if(!c)return;
  const token=getToken();if(!token){say('Zadej token.');return;}
  say('Načítám projekty…');
  const remote=await listRemoteProjects(token);
  const lp=chk(await c.client.from('enkidu_projects').select('name').eq('user_id',c.user.id));
  cfg={...cfg,token};
  showProjects([...new Set(['',...remote.filter(p=>!p.inbox_project&&!p.is_inbox_project).map(p=>p.name),...lp.map(p=>p.name)])].sort((a,b)=>a===''?-1:b===''?1:a.localeCompare(b,'cs')));
  say('Vyber projekty, které se mají synchronizovat.');
 });
 $('[data-save]').onclick=()=>act(async()=>{await persist();say('Uloženo.');});
 $('[data-preview]').onclick=()=>act(async()=>{await persist();if(!cfg.selected.length){say('Vyber aspoň jeden projekt.');return;}say('Počítám změny…');const s=await sync(c,cfg,'preview');render(s);say(s.full?'První synchronizace porovná vše. Nic se zatím nezapsalo.':'Nic se zatím nezapsalo.');});
 $('[data-run]').onclick=()=>act(async()=>{
  await persist();if(!cfg.selected.length){say('Vyber aspoň jeden projekt.');return;}
  if(!cfg.initialized&&!window.confirm('První synchronizace zapíše změny do Todoistu i do Enkidu. Doporučuji nejdřív zkusit jeden testovací projekt. Pokračovat?'))return;
  say('Synchronizuji…');const s=await sync(c,cfg,'apply');render(s);
  say(s.errors.length?'Hotovo s chybami: '+s.errors.length+'.':'Hotovo.');
  if(s.changed)setTimeout(()=>location.reload(),1500);
 });
}
(async()=>{
 try{
  const c=await cloud();if(!c)return;
  const cfg=await loadCfg(c);
  if(!cfg.auto||!cfg.initialized||!cfg.token||!(cfg.selected||[]).length)return;
  if(Date.now()-(cfg.lastSync||0)<FIVE)return;
  const last=Number(sessionStorage.getItem('enkidu-autosync')||0);
  if(Date.now()-last<30000)return;
  sessionStorage.setItem('enkidu-autosync',String(Date.now()));
  const s=await sync(c,cfg,'apply');
  if(s.changed)location.reload();
 }catch{}
})();
