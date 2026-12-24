import {getCalConfig,setCalConfig} from './prefs.js';
import {parseICS,expand,groupByDay} from './ics.js';
const TTL=15*60*1000;
const feeds=new Map();
const pending=new Map();
const emit=()=>document.dispatchEvent(new CustomEvent('enkidu:calendars'));
const idb=()=>new Promise((res,rej)=>{const r=indexedDB.open('enkidu-ics',1);r.onupgradeneeded=()=>{r.result.createObjectStore('feeds',{keyPath:'id'});};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});
async function idbGet(id){try{const db=await idb();return await new Promise(res=>{const q=db.transaction('feeds').objectStore('feeds').get(id);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null);});}catch{return null;}}
async function idbPut(rec){try{const db=await idb();await new Promise(res=>{const tx=db.transaction('feeds','readwrite');tx.objectStore('feeds').put(rec);tx.oncomplete=()=>res();tx.onerror=()=>res();});}catch{}}
async function idbDel(id){try{const db=await idb();await new Promise(res=>{const tx=db.transaction('feeds','readwrite');tx.objectStore('feeds').delete(id);tx.oncomplete=()=>res();tx.onerror=()=>res();});}catch{}}
export function normalizeUrl(u){
 const s=String(u||'').trim().replace(/^webcals?:\/\//i,'https://');
 try{const x=new URL(s);return /^https?:$/.test(x.protocol)?x.href:'';}catch{return '';}
}
export const list=()=>getCalConfig().list;
export const proxyUrl=()=>getCalConfig().proxy;
export function setProxy(p){const c=getCalConfig();setCalConfig({...c,proxy:String(p||'').trim()});emit();}
async function cloudInfo(){try{const m=await import('./storage.js');return await m.cloud();}catch{return null;}}
async function direct(url){
 const r=await fetch(url,{cache:'no-store'});
 if(!r.ok){const e=new Error('Server vrátil '+r.status+'.');e.http=true;throw e;}
 return r.text();
}
async function viaProxy(url){
 const c=await cloudInfo();
 let base=getCalConfig().proxy;
 if(!base&&c)base=c.client.supabaseUrl+'/functions/v1/ics-proxy';
 if(!base)throw new Error('Prohlížeč odkaz sám nenačte (CORS) a není nastavená proxy.');
 const token=c?(await c.client.auth.getSession()).data?.session?.access_token:'';
 if(!token)throw new Error('Proxy vyžaduje přihlášení do Enkidu.');
 let r;
 try{r=await fetch(base+(base.includes('?')?'&':'?')+'url='+encodeURIComponent(url),{headers:{Authorization:'Bearer '+token}});}
 catch{throw new Error('Proxy je nedostupná (je nasazená funkce ics-proxy?).');}
 if(!r.ok)throw new Error('Proxy vrátila '+r.status+(r.status===404?' (funkce ics-proxy není nasazená).':'.'));
 return r.text();
}
export async function fetchText(url){
 let text;
 try{text=await direct(url);}
 catch(e){if(e.http)throw e;text=await viaProxy(url);}
 if(!/BEGIN:VCALENDAR/i.test(text))throw new Error('Odkaz nevrací kalendář ve formátu ICS.');
 return text;
}
function load(cal,text,fetchedAt){
 const p=parseICS(text);
 feeds.set(cal.id,{events:p.events,name:p.name,fetchedAt,error:'',loading:false,count:p.events.length});
}
export function refresh(id,force=true){
 const cal=list().find(c=>c.id===id);if(!cal)return Promise.resolve();
 const cur=feeds.get(id);
 if(!force&&cur?.fetchedAt&&Date.now()-cur.fetchedAt<TTL)return Promise.resolve();
 if(pending.has(id))return pending.get(id);
 feeds.set(id,{...(cur||{events:[]}),loading:true});emit();
 const job=(async()=>{
  try{
   const url=normalizeUrl(cal.url);if(!url)throw new Error('Neplatný odkaz.');
   const text=await fetchText(url),now=Date.now();
   load(cal,text,now);await idbPut({id,text,fetchedAt:now});
  }catch(e){feeds.set(id,{...(feeds.get(id)||{events:[]}),loading:false,error:e?.message||'Načtení se nezdařilo.'});}
  pending.delete(id);emit();
 })();
 pending.set(id,job);return job;
}
export async function refreshAll(force=false){await Promise.all(list().filter(c=>c.enabled!==false).map(c=>refresh(c.id,force)));}
export async function addCalendar({url,name='',project='',color=''}){
 const clean=normalizeUrl(url);if(!clean)throw new Error('Zadej platný odkaz (https:// nebo webcal://).');
 const conf=getCalConfig();
 if(conf.list.some(c=>normalizeUrl(c.url)===clean))throw new Error('Tenhle kalendář už je přidaný.');
 const cal={id:crypto.randomUUID(),name:String(name).trim(),url:String(url).trim(),project,color,enabled:true};
 setCalConfig({...conf,list:[...conf.list,cal]});emit();
 await refresh(cal.id,true);
 const f=feeds.get(cal.id);
 if(!cal.name){updateCalendar(cal.id,{name:f?.name||new URL(clean).hostname});}
 return cal.id;
}
export function updateCalendar(id,patch){
 const conf=getCalConfig();
 setCalConfig({...conf,list:conf.list.map(c=>c.id===id?{...c,...patch}:c)});
 emit();
 if(patch.enabled===true||patch.url)refresh(id,!!patch.url);
}
export function removeCalendar(id){
 const conf=getCalConfig();setCalConfig({...conf,list:conf.list.filter(c=>c.id!==id)});
 feeds.delete(id);idbDel(id);emit();
}
export function status(id){const f=feeds.get(id)||{};return {count:f.count||0,fetchedAt:f.fetchedAt||0,error:f.error||'',loading:!!f.loading,name:f.name||''};}
export function occurrences(from,to){
 const out=[];
 for(const cal of list()){
  if(cal.enabled===false)continue;
  const f=feeds.get(cal.id);if(!f?.events?.length)continue;
  for(const o of expand(f.events,from.getTime(),to.getTime()))out.push({...o,calId:cal.id,calendar:cal.name,project:cal.project||'',color:cal.color||''});
 }
 return out.sort((a,b)=>a.start-b.start);
}
export function byDay(from,to){return groupByDay(occurrences(from,to));}
export function upcoming(id,n=3){
 const now=new Date(),end=new Date(now.getFullYear()+1,now.getMonth(),now.getDate());
 return occurrences(now,end).filter(o=>o.calId===id).slice(0,n);
}
async function init(){
 for(const cal of list()){
  const rec=await idbGet(cal.id);
  if(rec?.text){try{load(cal,rec.text,rec.fetchedAt||0);}catch{}}
 }
 emit();
 await refreshAll(false);
}
window.enkiduCalendars={list,addCalendar,updateCalendar,removeCalendar,refresh,refreshAll,status,occurrences,byDay,upcoming,setProxy,proxyUrl,normalizeUrl};
setTimeout(init,1500);
setInterval(()=>refreshAll(false),5*60*1000);
