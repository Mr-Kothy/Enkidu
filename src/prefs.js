const FAV='enkidu-favorites', COL='enkidu-colors', CAL='enkidu-calendars', TT='enkidu-tasktimes', NAMES={[FAV]:'favorites',[COL]:'colors',[CAL]:'calendars',[TT]:'tasktimes'}, KEYS=[FAV,COL,CAL,TT];
let cloud=null, timer=0;
const read=k=>{try{const v=JSON.parse(localStorage.getItem(k));return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}catch{return {};}};
const raw=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch{}};
const pushAll=()=>{if(!cloud)return;clearTimeout(timer);timer=setTimeout(()=>{for(const k of KEYS)cloud.save(NAMES[k],read(k)).catch(()=>{});},600);};
const write=(k,v)=>{raw(k,v);pushAll();};
const key=(kind,name)=>kind+':'+String(name).replace(/^@/,'').trim().toLocaleLowerCase('cs');
export const COLORS=['#d1453b','#eb8909','#d4a800','#4f9d3a','#1f9d8f','#2f81c7','#5b6ee1','#9b5de5','#d6459b','#8a8f98'];
export const getColor=(kind,name)=>read(COL)[key(kind,name)]||'';
export function setColor(kind,name,hex){const all=read(COL);if(hex)all[key(kind,name)]=hex;else delete all[key(kind,name)];write(COL,all);}
export const isFav=(kind,name)=>!!read(FAV)[key(kind,name)];
export function toggleFav(kind,name){const all=read(FAV),k=key(kind,name);if(all[k])delete all[k];else all[k]=1;write(FAV,all);return !!all[k];}
export function getCalConfig(){const v=read(CAL);return {list:Array.isArray(v.list)?v.list.filter(c=>c&&typeof c==='object'&&c.id&&c.url):[],proxy:typeof v.proxy==='string'?v.proxy:''};}
export function setCalConfig(c){write(CAL,{list:c.list||[],proxy:c.proxy||''});}
export function getSlot(id){const v=read(TT)[String(id)];return v&&typeof v==='object'?v:null;}
export function setSlot(id,slot){const all=read(TT),k=String(id);if(slot&&(slot.time||slot.dur))all[k]={time:slot.time||'',dur:slot.dur||0};else delete all[k];write(TT,all);}
export async function bindCloud(api){
 try{
  const remote=await api.load();
  cloud=api;
  let upload=false;
  for(const k of KEYS){
   const value=remote[NAMES[k]];
   if(value&&typeof value==='object'&&!Array.isArray(value))raw(k,value);
   else if(Object.keys(read(k)).length)upload=true;
  }
  if(upload)pushAll();
 }catch{cloud=null;}
}
