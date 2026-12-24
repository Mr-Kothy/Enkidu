import {getSlot,getCalView} from './prefs.js';
const pad=(h,m)=>String(h).padStart(2,'0')+':'+m;
const RES=[/\b(?:v|ve|at|@)\s*([01]?\d|2[0-3])[.:]([0-5]\d)\b/i,/\b([01]?\d|2[0-3]):([0-5]\d)\b/];
export function taskDuration(t){const d=Number(getSlot(t?.id)?.dur);return d>=5&&d<=1440?d:getCalView().dur;}
export function taskTime(t){
 const sl=t?getSlot(t.id):null;
 if(sl&&typeof sl.time==='string'){if(sl.time==='-')return '';if(/^\d{1,2}:\d{2}$/.test(sl.time)){const [h,m]=sl.time.split(':');return pad(Number(h),m);}}
 if(t&&typeof t.time==='string'&&/^\d{1,2}:\d{2}$/.test(t.time)){const [h,m]=t.time.split(':');return pad(Number(h),m);}
 for(const s of [t?.recurrence,t?.title]){
  const text=String(s||'');
  for(const re of RES){const m=text.match(re);if(m)return pad(Number(m[1]),m[2]);}
  const ap=text.match(/\bat\s*(\d{1,2})(?::([0-5]\d))?\s*(am|pm)\b/i);
  if(ap){let h=Number(ap[1])%12;if(/pm/i.test(ap[3]))h+=12;return pad(h,ap[2]||'00');}
 }
 return '';
}
