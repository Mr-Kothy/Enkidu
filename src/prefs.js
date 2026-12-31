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
const FM=/^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;
const cleanTag=s=>String(s).trim().replace(/^["']|["']$/g,'').replace(/^#/,'').trim();
export function splitFm(text){
 const s=String(text??''),m=s.match(FM);
 if(!m)return {tags:[],rest:[],body:s};
 const tags=[],rest=[];let inTags=false;
 for(const line of m[1].split(/\r?\n/)){
  const t=line.match(/^tags\s*:\s*(.*)$/i);
  if(t){inTags=true;const v=t[1].trim();if(v){inTags=false;for(const x of v.replace(/^\[|\]$/g,'').split(','))if(cleanTag(x))tags.push(cleanTag(x));}continue;}
  const li=line.match(/^\s*-\s+(.*)$/);
  if(inTags&&li){if(cleanTag(li[1]))tags.push(cleanTag(li[1]));continue;}
  if(inTags&&!line.trim())continue;
  inTags=false;rest.push(line);
 }
 return {tags:[...new Set(tags)],rest,body:s.slice(m[0].length)};
}
export function composeFm(tags,rest,body){
 tags=tags||[];rest=rest||[];
 if(!tags.length&&!rest.length)return body;
 return '---\n'+(rest.length?rest.join('\n')+'\n':'')+(tags.length?'tags:\n'+tags.map(t=>'  - '+t).join('\n')+'\n':'')+'---\n'+body;
}
export const noteMarkdown=n=>composeFm(n.t,n.fm,n.b||'');
const openNotes=k=>{
 const o=read(k),out={};
 for(const [id,n] of Object.entries(o)){
  if(n&&typeof n==='object'&&typeof n.b==='string'){const s=splitFm(n.b);out[id]={...n,b:s.body,t:s.tags,fm:s.rest};}
  else out[id]=n;
 }
 return out;
};
const TAILTAGS=/(?:^|\n\n)((?:#[\p{L}\p{N}_][\p{L}\p{N}_\/-]*[ \t]*)+)$/u;
const packNotes=(k,o)=>{
 const prev=read(k),editing=!!document.activeElement?.closest?.('.nt-ed'),out={};let moved=false;
 for(const [id,n] of Object.entries(o)){
  if(!n||typeof n!=='object'||typeof n.b!=='string'){out[id]=n;continue;}
  const {t:t0,fm:f0,...rest}=n;let body=n.b,t=Array.isArray(t0)?[...t0]:[];const fm=Array.isArray(f0)?f0:[];
  if(!editing){
   const pb=typeof prev[id]?.b==='string'?splitFm(prev[id].b).body:'';
   const m=body.match(TAILTAGS);
   if(m&&body!==pb&&body.slice(0,m.index).replace(/\s+$/,'')===pb.replace(/\s+$/,'')){
    for(const x of m[1].trim().split(/\s+/))t.push(x.replace(/^#/,''));
    body=pb;moved=true;
   }
  }
  out[id]={...rest,b:composeFm([...new Set(t)],fm,body)};
 }
 write(k,out);
 if(moved)setTimeout(()=>document.dispatchEvent(new CustomEvent('enkidu:notes-tags')),0);
};
export const getNotes=()=>openNotes(NT);
export function setNotes(o){packNotes(NT,o);}
export const getHabits=()=>read(HB);
export function setHabits(o){write(HB,o);}
export const getJournal=()=>openNotes(JN);
export function setJournal(o){packNotes(JN,o);}
const CVD={days:7,from:'week',start:8,end:24,only:true,hours:0,dur:90,weeks:6};
export const fitState={hours:0};
export const getVisibleDays=()=>read(CV).days===5?5:7;
export function getCalView(){
 const v=read(CV),n=(x,a,b,d)=>{x=Number(x);return Number.isFinite(x)?Math.min(b,Math.max(a,Math.round(x))):d;};
 const start=n(v.start,0,23,CVD.start),end=n(v.end,start+1,24,CVD.end),only=v.only===undefined?CVD.only:!!v.only;
 const legacy=[6,8,10,12,14].includes(Number(v.hours))?Number(v.hours):0;
 return {days:v.fit===false?(v.days===5?5:7):42,from:v.from==='today'?'today':'week',start,end,only,hours:v.fit===false?legacy:(fitState.hours||(only?end-start:24)),dur:[15,30,45,60,90,120].includes(Number(v.dur))?Number(v.dur):CVD.dur,weeks:[3,4,5,6,7,8].includes(Number(v.weeks))?Number(v.weeks):CVD.weeks};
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
