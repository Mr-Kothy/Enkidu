import {cloud} from './storage.js';
import {runSync,listRemoteProjects} from './todoist-sync.js';
const settings=document.getElementById('settings'),closeRow=document.getElementById('settings-close')?.parentElement;
const chk=r=>{if(r.error)throw new Error(r.error.message||'Chyba databáze.');return r.data;};
const loadCfg=async c=>chk(await c.client.from('enkidu_prefs').select('value').eq('user_id',c.user.id).eq('name','todoist').maybeSingle())?.value||{};
const saveCfg=async(c,v)=>chk(await c.client.from('enkidu_prefs').upsert({user_id:c.user.id,name:'todoist',value:v,updated_at:new Date().toISOString()},{onConflict:'user_id,name'}));
const V=2;
let busy=false,syncing=false;
const reloadApp=async()=>{const a=window.enkidu;if(a&&typeof a.reload==='function')await a.reload();else location.reload();};
async function sync(c,cfg,mode,opts={}){
 const out=await runSync({client:c.client,user:c.user,settings:cfg,mode,force:!!opts.force,quick:!!opts.quick});
 if(mode==='apply'){cfg.syncToken=out.syncToken;cfg.lastSync=Date.now();cfg.initialized=true;cfg.v=V;await saveCfg(c,cfg);}
 return out.summary;
}
if(settings&&closeRow){
 const box=document.createElement('details');
 box.innerHTML='<summary>Synchronizace s Todoistem</summary><p>Obousměrná synchronizace úkolů, sekcí a projektů včetně času, délky, deadlinu a mazání. Token najdeš v Todoistu v Nastavení → Integrace → Vývojář. Ukládá se do tvého účtu v Supabase, nikomu ho neposílej.</p><label>API token<input type=\"password\" autocomplete=\"off\" data-token></label><label><input type=\"checkbox\" data-all checked> Synchronizovat celý Todoist (všechny projekty)</label><label><input type=\"checkbox\" data-live checked> Živá synchronizace (změny se přenášejí do ~minuty)</label><p><button type=\"button\" data-load>Načíst projekty</button></p><div data-projects hidden></div><p data-actions hidden><button type=\"button\" data-save>Uložit nastavení</button> <button type=\"button\" data-preview>Náhled změn</button> <button type=\"button\" data-run>Synchronizovat</button></p><div data-result></div><p role=\"status\"></p><details><summary>Poslední běhy živého syncu</summary><pre data-log></pre></details>';
 settings.insertBefore(box,closeRow);
 const $=s=>box.querySelector(s),status=$('[role=status]'),result=$('[data-result]'),list=$('[data-projects]');
 let c=null,cfg={};
 const say=t=>{status.textContent=t;};
 const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 const getToken=()=>$('[data-token]').value.trim()||cfg.token||'';
 const selectedNow=()=>[...list.querySelectorAll('input[type=checkbox]')].filter(i=>i.checked).map(i=>i.value);
 const showProjects=names=>{
  list.replaceChildren();
  const sel=new Set(cfg.selected||[]);
  for(const n of names){const l=el('label');const i=el('input');i.type='checkbox';i.value=n;i.checked=sel.has(n);l.append(i,document.createTextNode(' '+(n===''?'Inbox':n)));list.append(l);}
  list.hidden=!!$('[data-all]').checked;
 };
 const persist=async()=>{
  const token=getToken(),all=$('[data-all]').checked,live=$('[data-live]').checked,selected=list.hidden&&cfg.selected?cfg.selected:selectedNow();
  const changed=JSON.stringify([...selected].sort())!==JSON.stringify([...(cfg.selected||[])].sort())||token!==(cfg.token||'')||all!==(cfg.all!==false);
  cfg={...cfg,token,selected,all,live};
  if(changed||(cfg.v||0)<V)cfg.syncToken='';
  await saveCfg(c,cfg);
 };
 const render=s=>{
  result.replaceChildren();const ul=el('ul');
  const rows=[['Nové projekty',s.projectsNew],['Nové sekce',s.sectionsNew],['Spárované existující úkoly',s.matched],['Úkoly do Todoistu',s.toTodoist],['Úkoly z Todoistu',s.fromTodoist],['Změněno v Enkidu',s.updatedLocal],['Změněno v Todoistu',s.updatedRemote],['Smazáno v Enkidu',s.deletedLocal],['Smazáno v Todoistu',s.deletedRemote],['Konflikty (vyhrává Todoist)',s.conflicts]];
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
  $('[data-all]').checked=cfg.all!==false;$('[data-live]').checked=cfg.live!==false;
  $('[data-actions]').hidden=false;
  if(cfg.token){$('[data-token]').placeholder='Token je uložený';
   const lp=chk(await c.client.from('enkidu_projects').select('name').eq('user_id',c.user.id));
   showProjects([...new Set(['',...(cfg.selected||[]),...lp.map(p=>p.name)])]);}
 };
 $('[data-all]').onchange=()=>{list.hidden=$('[data-all]').checked||!list.childNodes.length;};
 box.addEventListener('toggle',()=>{if(box.open){act(init);try{$('[data-log]').textContent=JSON.parse(localStorage.getItem('enkidu-todoist-log')||'[]').map(x=>JSON.stringify(x)).join('\n')||'Zatím nic.';}catch{}}});
 $('[data-load]').onclick=()=>act(async()=>{
  await init();if(!c)return;
  const token=getToken();if(!token){say('Zadej token.');return;}
  say('Načítám projekty…');
  const remote=await listRemoteProjects(token);
  const lp=chk(await c.client.from('enkidu_projects').select('name').eq('user_id',c.user.id));
  cfg={...cfg,token};
  showProjects([...new Set(['',...remote.filter(p=>!p.inbox_project&&!p.is_inbox_project).map(p=>p.name),...lp.map(p=>p.name)])].sort((a,b)=>a===''?-1:b===''?1:a.localeCompare(b,'cs')));
  say($('[data-all]').checked?'Synchronizuje se celý Todoist, výběr projektů se nepoužije.':'Vyber projekty, které se mají synchronizovat.');
 });
 $('[data-save]').onclick=()=>act(async()=>{await persist();say('Uloženo.');});
 const need=()=>{if(!getToken()){say('Zadej token.');return false;}if(!cfg.all&&!(cfg.selected||[]).length){say('Vyber aspoň jeden projekt.');return false;}return true;};
 $('[data-preview]').onclick=()=>act(async()=>{await persist();if(!need())return;say('Počítám změny…');const s=await sync(c,cfg,'preview');render(s);say(s.blocked?'Pozor: plánuje se hromadné mazání ('+s.blocked.local+' v Enkidu, '+s.blocked.remote+' v Todoistu). Nic se zatím nezapsalo.':s.full?'První synchronizace porovná vše. Nic se zatím nezapsalo.':'Nic se zatím nezapsalo.');});
 $('[data-run]').onclick=()=>act(async()=>{
  await persist();if(!need())return;
  if((cfg.v||0)<V&&!window.confirm('Synchronizace se rozšiřuje na celý Todoist včetně času, délky, deadlinů a mazání úkolů na obou stranách. Úkol smazaný na jedné straně se smaže i na druhé. Máš zálohu? Pokračovat?'))return;
  say('Synchronizuji…');let s=await sync(c,cfg,'apply');
  if(s.blocked&&window.confirm('Plánuje se hromadné mazání: '+s.blocked.local+' úkolů v Enkidu a '+s.blocked.remote+' v Todoistu. Opravdu je smazat?')){say('Mažu…');s=await sync(c,cfg,'apply',{force:true});}
  render(s);say(s.errors.length?'Hotovo s chybami: '+s.errors.length+'.':s.blocked?'Hromadné mazání přeskočeno.':'Hotovo.');
  if(s.changed)setTimeout(()=>reloadApp(),600);
 });
}
const live={timer:0,last:0,wait:0,deep:0,errUntil:0};
const LOG='enkidu-todoist-log';
const logRun=e=>{try{const a=JSON.parse(localStorage.getItem(LOG)||'[]');a.push({t:new Date().toISOString().slice(11,19),...e});localStorage.setItem(LOG,JSON.stringify(a.slice(-30)));}catch{}};
const typing=()=>{const a=document.activeElement;return !!a&&(/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||a.isContentEditable);};
async function liveRun(quick){
 if(busy||document.hidden||Date.now()<live.errUntil)return;
 if(typing()){clearTimeout(live.wait);live.wait=setTimeout(()=>liveRun(quick),5000);return;}
 if(Date.now()-live.last<8000)return;
 busy=true;syncing=true;if(!quick)live.deep=Date.now();
 try{
  const c=await cloud();if(!c)return;
  const cfg=await loadCfg(c);
  if(cfg.live===false||(cfg.v||0)<V||!cfg.initialized||!cfg.token)return;
  const s=await sync(c,cfg,'apply',{quick});
  logRun({q:quick?1:0,ch:s.changed,u:[s.toTodoist,s.fromTodoist,s.updatedLocal,s.updatedRemote,s.deletedLocal,s.deletedRemote],err:s.errors.length});
  if(s.changed)await reloadApp();
 }catch(e){live.errUntil=Date.now()+300000;logRun({err:String(e&&e.message||e)});}finally{busy=false;syncing=false;live.last=Date.now();}
}
const schedule=ms=>{clearTimeout(live.timer);live.timer=setTimeout(()=>liveRun(false),ms);};
const f0=window.fetch.bind(window);
window.fetch=(u,o)=>{
 try{
  const url=String(u&&u.url||u),m=String(o&&o.method||u&&u.method||'GET').toUpperCase();
  if(!syncing&&m!=='GET'&&m!=='HEAD'){
   if(/\/rest\/v1\/enkidu_tasks/.test(url))schedule(4000);
   else if(/\/rest\/v1\/enkidu_prefs/.test(url)&&String(o&&o.body||'').includes('tasktimes'))schedule(4000);
  }
 }catch{}
 return f0(u,o);
};
setInterval(()=>{if(!document.hidden&&Date.now()-live.last>20000)liveRun(Date.now()-live.deep<300000);},10000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-live.last>10000)liveRun(Date.now()-live.deep<300000);});
setTimeout(()=>liveRun(false),3000);
