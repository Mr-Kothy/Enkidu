import {sidebar as base} from './sidebar.js?real';
import {getNotes,getJournal} from './prefs.js';
export {dayKey,nextWeekRange,projectTree,taskGroups} from './sidebar.js?real';
const TAGRE=/(^|\s)#([\p{L}\p{N}_][\p{L}\p{N}_\/-]*)/gu;
function noteTags(){
 const out=new Set();
 for(const st of [getNotes(),getJournal()])for(const n of Object.values(st)){
  if(!n||n.d)continue;let code=false;
  for(const l of String(n.b||'').split('\n')){if(/^```/.test(l)){code=!code;continue;}if(code)continue;for(const m of l.matchAll(TAGRE))out.add(m[2]);}
 }
 return [...out];
}
export function sidebar(...args){
 const s=base(...args),refresh=s.refresh;
 s.refresh=(tasks,...rest)=>{
  const tags=noteTags();
  return refresh(tags.length?[...tasks,{id:'__note_tags__',title:'',day:'',project:'',section:'',recurrence:'',done:true,tags,priority:4,parentId:null,position:0,bodyMarkdown:''}]:tasks,...rest);
 };
 return s;
}
