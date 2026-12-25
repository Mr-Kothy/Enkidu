const FAV='enkidu-favorites', COL='enkidu-colors', CAL='enkidu-calendars', TT='enkidu-tasktimes', CV='enkidu-calview', PN='enkidu-projnotes', NT='enkidu-notes', HB='enkidu-habits', JN='enkidu-journal', NAMES={[FAV]:'favorites',[COL]:'colors',[CAL]:'calendars',[TT]:'tasktimes',[CV]:'calview',[PN]:'projnotes',[NT]:'notes',[HB]:'habits',[JN]:'journal'}, KEYS=[FAV,COL,CAL,TT,CV,PN,NT,HB,JN];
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
export function setSlot(id,slot){const all=read(TT),k=String(id),prev=all[k]||{};if(slot&&slot.dl===undefined&&prev.dl)slot={...slot,dl:prev.dl};if(slot&&(slot.time||slot.dur||slot.dl))all[k]={time:slot.time||'',dur:slot.dur||0,...(slot.dl?{dl:slot.dl}:{})};else delete all[k];write(TT,all);}
export const getDeadline=id=>String(getSlot(id)?.dl||'');
export function setDeadline(id,v){const s=getSlot(id)||{};setSlot(id,{time:s.time||'',dur:s.dur||0,dl:v||''});}
export const getNote=n=>String(read(PN)[String(n)]||'');
export function setNote(n,t){const all=read(PN),k=String(n);if(String(t).trim())all[k]=String(t);else delete all[k];write(PN,all);}
export const getNotes=()=>read(NT);
export function setNotes(o){write(NT,o);}
export const getHabits=()=>read(HB);
export function setHabits(o){write(HB,o);}
export const getJournal=()=>read(JN);
export function setJournal(o){write(JN,o);}
const CVD={days:7,from:'week',start:8,end:24,only:true,hours:0,dur:90,weeks:6};
export function getCalView(){
 const v=read(CV),n=(x,a,b,d)=>{x=Number(x);return Number.isFinite(x)?Math.min(b,Math.max(a,Math.round(x))):d;};
 const start=n(v.start,0,23,CVD.start),end=n(v.end,start+1,24,CVD.end);
 return {days:v.days===5?5:7,from:v.from==='today'?'today':'week',start,end,only:v.only===undefined?CVD.only:!!v.only,hours:[6,8,10,12,14].includes(Number(v.hours))?Number(v.hours):0,dur:[15,30,45,60,90,120].includes(Number(v.dur))?Number(v.dur):CVD.dur,weeks:[3,4,5,6,7,8].includes(Number(v.weeks))?Number(v.weeks):CVD.weeks};
}
export function setCalView(patch){write(CV,{...getCalView(),...patch});document.dispatchEvent(new CustomEvent('enkidu:calview'));}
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
