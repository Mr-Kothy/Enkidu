const FREQS=['DAILY','WEEKLY','MONTHLY','YEARLY'];
const WD=['SU','MO','TU','WE','TH','FR','SA'];
const pad=n=>String(n).padStart(2,'0');
export const dayKeyOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
export function unfold(text){return String(text).replace(/\r\n/g,'\n').replace(/\r/g,'\n').replace(/\n[ \t]/g,'');}
function splitLine(line){
 let q=false,i=0;
 for(;i<line.length;i++){const c=line[i];if(c==='"')q=!q;else if(c===':'&&!q)break;}
 if(i>=line.length)return null;
 const head=line.slice(0,i),value=line.slice(i+1),parts=[];let cur='';q=false;
 for(const c of head){if(c==='"')q=!q;if(c===';'&&!q){parts.push(cur);cur='';}else cur+=c;}
 parts.push(cur);
 const name=parts.shift().toUpperCase(),params={};
 for(const p of parts){const k=p.indexOf('=');if(k>0)params[p.slice(0,k).toUpperCase()]=p.slice(k+1).replace(/^"|"$/g,'');}
 return {name,params,value};
}
const unesc=s=>String(s).replace(/\\[nN]/g,'\n').replace(/\\([,;\\])/g,'$1');
function parseTime(value,params={}){
 const m=String(value).trim().match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/);
 if(!m)return null;
 const allDay=params.VALUE==='DATE'||m[4]===undefined;
 return {y:+m[1],mo:+m[2],d:+m[3],h:+(m[4]||0),mi:+(m[5]||0),s:+(m[6]||0),allDay,tz:allDay?null:(m[7]?'UTC':(params.TZID||null))};
}
const fmts=new Map();
function offsetAt(tz,ms){
 let f=fmts.get(tz);
 if(!f){f=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'});fmts.set(tz,f);}
 const p=Object.fromEntries(f.formatToParts(new Date(ms)).map(x=>[x.type,x.value]));
 return Date.UTC(+p.year,+p.month-1,+p.day,+p.hour%24,+p.minute,+p.second)-Math.floor(ms/1000)*1000;
}
export function toMs(c){
 if(c.allDay||!c.tz)return new Date(c.y,c.mo-1,c.d,c.h,c.mi,c.s).getTime();
 const guess=Date.UTC(c.y,c.mo-1,c.d,c.h,c.mi,c.s);
 if(c.tz==='UTC')return guess;
 try{const o1=offsetAt(c.tz,guess);let t=guess-o1;const o2=offsetAt(c.tz,t);if(o2!==o1)t=guess-o2;return t;}
 catch{return new Date(c.y,c.mo-1,c.d,c.h,c.mi,c.s).getTime();}
}
function parseDuration(v){
 const m=String(v).match(/^([+-])?P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/);
 if(!m)return 0;
 const ms=((+m[2]||0)*7*86400+(+m[3]||0)*86400+(+m[4]||0)*3600+(+m[5]||0)*60+(+m[6]||0))*1000;
 return m[1]==='-'?-ms:ms;
}
function parseRule(v){
 const r={};
 for(const part of String(v).split(';')){
  const k=part.indexOf('=');if(k<1)continue;
  const key=part.slice(0,k).toUpperCase(),val=part.slice(k+1);
  if(key==='FREQ')r.freq=val.toUpperCase();
  else if(key==='INTERVAL')r.interval=Math.max(1,parseInt(val,10)||1);
  else if(key==='COUNT')r.count=parseInt(val,10)||0;
  else if(key==='UNTIL')r.until=parseTime(val);
  else if(key==='WKST')r.wkst=WD.indexOf(val.toUpperCase().slice(0,2));
  else if(key==='BYDAY')r.byday=val.split(',').map(x=>{const m=x.trim().toUpperCase().match(/^([+-]?\d+)?(SU|MO|TU|WE|TH|FR|SA)$/);return m?{n:m[1]?+m[1]:0,wd:WD.indexOf(m[2])}:null;}).filter(Boolean);
  else if(key==='BYMONTHDAY')r.bymonthday=val.split(',').map(Number).filter(n=>n&&Math.abs(n)<=31);
  else if(key==='BYMONTH')r.bymonth=val.split(',').map(Number).filter(n=>n>=1&&n<=12);
 }
 return FREQS.includes(r.freq)?r:null;
}
const WDN=['ne','po','\u00fat','st','\u010dt','p\u00e1','so'];
const UNIT={DAILY:['dny','dn\u00ed','ka\u017ed\u00fd den'],WEEKLY:['t\u00fddny','t\u00fddn\u016f','ka\u017ed\u00fd t\u00fdden'],MONTHLY:['m\u011bs\u00edce','m\u011bs\u00edc\u016f','ka\u017ed\u00fd m\u011bs\u00edc'],YEARLY:['roky','let','ka\u017ed\u00fd rok']};
export function describeRule(r){
 if(!r||!UNIT[r.freq])return '';
 const n=r.interval||1,u=UNIT[r.freq];
 let s=n===1?u[2]:(n<5?'ka\u017ed\u00e9 '+n+' '+u[0]:'ka\u017ed\u00fdch '+n+' '+u[1]);
 if(r.freq==='WEEKLY'&&r.byday?.length)s+=' ('+r.byday.map(b=>WDN[b.wd]).join(', ')+')';
 if(r.freq==='MONTHLY'){
  if(r.byday?.length)s+=' ('+r.byday.map(b=>(b.n>0?b.n+'. ':b.n===-1?'posledn\u00ed ':b.n<0?Math.abs(b.n)+'. od konce ':'')+WDN[b.wd]).join(', ')+')';
  else if(r.bymonthday?.length)s+=' (dne '+r.bymonthday.join(', ')+'.)';
 }
 if(r.count)s+=', celkem '+r.count+'\u00d7';
 else if(r.until)s+=', do '+r.until.d+'. '+r.until.mo+'. '+r.until.y;
 return s;
}
export function parseICS(text){
 const lines=unfold(text).split('\n'),events=[];let cur=null,calName='';
 for(const line of lines){
  if(!line)continue;
  const U=line.toUpperCase();
  if(U==='BEGIN:VEVENT'){cur={props:[]};continue;}
  if(U==='END:VEVENT'){if(cur){const e=build(cur.props);if(e)events.push(e);}cur=null;continue;}
  const p=splitLine(line);if(!p)continue;
  if(cur)cur.props.push(p);else if(p.name==='X-WR-CALNAME'&&!calName)calName=unesc(p.value);
 }
 return {name:calName,events};
}
function build(props){
 const first=n=>props.find(p=>p.name===n),all=n=>props.filter(p=>p.name===n);
 const ds=first('DTSTART');if(!ds)return null;
 const sc=parseTime(ds.value,ds.params);if(!sc)return null;
 if((first('STATUS')?.value||'').toUpperCase()==='CANCELLED')return null;
 const e={uid:first('UID')?.value||'',title:unesc(first('SUMMARY')?.value||'(bez n\u00e1zvu)'),description:unesc(first('DESCRIPTION')?.value||''),location:unesc(first('LOCATION')?.value||''),url:first('URL')?.value||'',startC:sc,allDay:sc.allDay};
 const de=first('DTEND'),du=first('DURATION');
 if(sc.allDay){
  const ec=de?parseTime(de.value,de.params):null;
  const days=ec?Math.max(1,Math.round((Date.UTC(ec.y,ec.mo-1,ec.d)-Date.UTC(sc.y,sc.mo-1,sc.d))/86400000)):(du?Math.max(1,Math.round(parseDuration(du.value)/86400000)):1);
  e.days=days;e.durMs=0;
 }else{
  const s=toMs(sc),ec=de?parseTime(de.value,de.params):null;
  e.durMs=ec?Math.max(0,toMs(ec)-s):(du?Math.max(0,parseDuration(du.value)):0);e.days=0;
 }
 const rr=first('RRULE');e.rule=rr?parseRule(rr.value):null;
 e.ex=new Set();
 for(const x of all('EXDATE'))for(const v of x.value.split(',')){const c=parseTime(v,{...x.params,VALUE:sc.allDay?'DATE':x.params.VALUE});if(c)e.ex.add(sc.allDay?new Date(c.y,c.mo-1,c.d).getTime():toMs(c.tz||!c.allDay?{...c,tz:c.tz||sc.tz}:c));}
 const ri=first('RECURRENCE-ID');
 if(ri){const c=parseTime(ri.value,ri.params);if(c)e.recId=sc.allDay||c.allDay?new Date(c.y,c.mo-1,c.d).getTime():toMs({...c,tz:c.tz||sc.tz});}
 return e;
}
const daysIn=(y,m)=>new Date(Date.UTC(y,m,0)).getUTCDate();
const wdOf=(y,m,d)=>new Date(Date.UTC(y,m-1,d)).getUTCDay();
function monthDays(y,m,r,s){
 const out=new Set(),n=daysIn(y,m);
 if(r.bymonthday)for(const d of r.bymonthday){const x=d>0?d:n+d+1;if(x>=1&&x<=n)out.add(x);}
 if(r.byday){
  for(const b of r.byday){
   const list=[];for(let d=1;d<=n;d++)if(wdOf(y,m,d)===b.wd)list.push(d);
   if(!b.n)list.forEach(d=>out.add(d));
   else{const x=b.n>0?list[b.n-1]:list[list.length+b.n];if(x)out.add(x);}
  }
 }
 if(!r.bymonthday&&!r.byday&&s.d<=n)out.add(s.d);
 return [...out].sort((a,b)=>a-b);
}
function* starts(e,limitMs){
 const r=e.rule,s=e.startC,iv=r.interval||1,wk=r.wkst>=0?r.wkst:1;
 const untilMs=r.until?(r.until.allDay?new Date(r.until.y,r.until.mo-1,r.until.d,23,59,59).getTime():toMs(r.until)):Infinity;
 const mk=(y,mo,d)=>{const c={...s,y,mo,d};return toMs(c);};
 let n=0;
 const emit=(y,mo,d)=>{
  const ms=mk(y,mo,d);
  if(ms<toMs(s))return null;
  if(ms>untilMs||ms>limitMs)return false;
  if(r.count&&++n>r.count)return false;
  return ms;
 };
 const startUTC=Date.UTC(s.y,s.mo-1,s.d);
 if(r.freq==='DAILY'){
  for(let k=0,i=0;i<40000;k+=iv,i++){
   const dt=new Date(startUTC+k*86400000),y=dt.getUTCFullYear(),m=dt.getUTCMonth()+1,d=dt.getUTCDate();
   if(r.bymonth&&!r.bymonth.includes(m))continue;
   if(r.byday&&!r.byday.some(b=>b.wd===dt.getUTCDay()))continue;
   const ms=emit(y,m,d);if(ms===false)return;if(ms!==null)yield ms;
  }
 }else if(r.freq==='WEEKLY'){
  const wds=r.byday?r.byday.map(b=>b.wd):[wdOf(s.y,s.mo,s.d)];
  const off=(new Date(startUTC).getUTCDay()-wk+7)%7,weekStart=startUTC-off*86400000;
  for(let k=0,i=0;i<10000;k+=iv,i++){
   const base=weekStart+k*7*86400000;
   const days=wds.map(w=>(w-wk+7)%7).sort((a,b)=>a-b);
   for(const o of days){
    const dt=new Date(base+o*86400000),y=dt.getUTCFullYear(),m=dt.getUTCMonth()+1,d=dt.getUTCDate();
    if(r.bymonth&&!r.bymonth.includes(m))continue;
    const ms=emit(y,m,d);if(ms===false)return;if(ms!==null)yield ms;
   }
  }
 }else if(r.freq==='MONTHLY'){
  for(let k=0,i=0;i<5000;k+=iv,i++){
   const t=s.mo-1+k,y=s.y+Math.floor(t/12),m=(t%12)+1;
   if(r.bymonth&&!r.bymonth.includes(m))continue;
   for(const d of monthDays(y,m,r,s)){const ms=emit(y,m,d);if(ms===false)return;if(ms!==null)yield ms;}
  }
 }else{
  for(let k=0,i=0;i<2000;k+=iv,i++){
   const y=s.y+k;
   for(const m of (r.bymonth||[s.mo]).slice().sort((a,b)=>a-b))for(const d of monthDays(y,m,r,s)){const ms=emit(y,m,d);if(ms===false)return;if(ms!==null)yield ms;}
  }
 }
}
function occ(e,startMs){
 if(e.allDay){
  const d=new Date(startMs),end=new Date(d.getFullYear(),d.getMonth(),d.getDate()+e.days);
  return {uid:e.uid,title:e.title,description:e.description,location:e.location,url:e.url,allDay:true,start:d,end,rule:e.rule||null};
 }
 return {uid:e.uid,title:e.title,description:e.description,location:e.location,url:e.url,allDay:false,start:new Date(startMs),end:new Date(startMs+e.durMs),rule:e.rule||null};
}
export function expand(events,fromMs,toMs_){
 const out=[],over=new Set();
 for(const e of events)if(e.recId!==undefined)over.add(e.uid+'|'+e.recId);
 const inRange=o=>o.end.getTime()>fromMs&&o.start.getTime()<toMs_||(o.end.getTime()===o.start.getTime()&&o.start.getTime()>=fromMs&&o.start.getTime()<toMs_);
 for(const e of events){
  if(e.recId!==undefined||!e.rule){const o=occ(e,toMs(e.startC));if(inRange(o))out.push(o);continue;}
  const span=e.allDay?e.days*86400000:e.durMs;
  for(const ms of starts(e,toMs_)){
   if(e.ex.has(ms)||over.has(e.uid+'|'+ms))continue;
   if(ms+span<=fromMs&&!(span===0&&ms>=fromMs))continue;
   const o=occ(e,ms);if(inRange(o))out.push(o);
  }
 }
 return out.sort((a,b)=>a.start-b.start||a.title.localeCompare(b.title,'cs'));
}
export function groupByDay(occs){
 const map=new Map();
 for(const o of occs){
  const last=new Date(Math.max(o.start.getTime(),o.end.getTime()-1));
  const d=new Date(o.start.getFullYear(),o.start.getMonth(),o.start.getDate());
  for(let i=0;i<62&&d<=last;i++,d.setDate(d.getDate()+1)){
   const k=dayKeyOf(d);if(!map.has(k))map.set(k,[]);
   map.get(k).push({...o,day:k,first:i===0});
  }
 }
 return map;
}
