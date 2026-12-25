import {getColor} from './prefs.js';
import {iconNode,PROJECT_ICONS,LEGACY_ICONS} from './icons.js';
import {nextOccurrence} from './recurrence.js';
import {taskTime} from './task-time.js';
const pad=n=>String(n).padStart(2,'0');
export const dayK=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
const chip=(cls,text,ic)=>{const e=el('span',cls);if(ic)e.append(iconNode(ic));if(text)e.append(text);return e;};
const api=()=>window.enkidu;
export function dayInfo(day,today){
 const [y,m,d]=day.split('-').map(Number),now=new Date(),tomorrow=dayK(new Date(now.getFullYear(),now.getMonth(),now.getDate()+1));
 const o={day:'numeric',month:'short'};if(y!==now.getFullYear())o.year='numeric';
 const text=day===today?'Dnes':day===tomorrow?'Z\u00edtra':new Intl.DateTimeFormat('cs-CZ',o).format(new Date(y,m-1,d));
 return {text,state:day<today?'overdue':day===today?'today':''};
}
export function arrange(rows){
 const ids=new Set(rows.map(t=>t.id)),kids=new Map(),roots=[],out=[],seen=new Set();
 for(const t of rows){if(t.parentId&&t.parentId!==t.id&&ids.has(t.parentId)){if(!kids.has(t.parentId))kids.set(t.parentId,[]);kids.get(t.parentId).push(t);}else roots.push(t);}
 const walk=(t,depth)=>{if(seen.has(t.id))return;seen.add(t.id);out.push({task:t,depth});for(const c of kids.get(t.id)||[])walk(c,depth+1);};
 roots.forEach(t=>walk(t,0));rows.forEach(t=>walk(t,0));return out;
}
const projIcons=()=>{try{const a=JSON.parse(localStorage.getItem('enkidu-project-icons'));return a&&typeof a==='object'&&!Array.isArray(a)?a:{};}catch{return {};}};
export const iconFor=n=>{const v=projIcons()[n];return PROJECT_ICONS.includes(v)?v:(LEGACY_ICONS[v]||'hash');};
export function pathOf(name){
 const by=new Map((api()?.projects?.()||[]).map(r=>[r.name,r])),out=[name],seen=new Set([name]);let p=by.get(name)?.parent;
 while(p&&!seen.has(p)){out.unshift(p);seen.add(p);p=by.get(p)?.parent;}
 return out.join('/');
}
export function taskContext(all){
 const progress=new Map(),names=new Map(all.map(t=>[t.id,t.title]));
 for(const t of all){if(!t.parentId)continue;const p=progress.get(t.parentId)||{done:0,total:0};p.total++;if(t.done)p.done++;progress.set(t.parentId,p);}
 return {today:dayK(),progress,names};
}
export function buildTaskRow(task,depth,cx,refresh){
 const a=api(),today=cx.today;
 const li=el('li','task'),box=el('input','check'),body=el('div','task-body'),title=el('button','title'),meta=el('div','meta'),sub=cx.progress.get(task.id);
 li.dataset.drop='task';li.dataset.id=String(task.id);li.dataset.priority=String(task.priority??4);if(task.done)li.dataset.done='';
 li.style.paddingInlineStart=Math.min(depth,5)*1.7+'rem';
 box.type='checkbox';box.checked=!!task.done;box.setAttribute('aria-label',(task.done?'Znovu otev\u0159\u00edt: ':'Dokon\u010dit: ')+task.title);
 title.type='button';title.textContent=task.title;title.onclick=()=>a.openDetail(task);
 const time=taskTime(task);
 if(task.day){const info=dayInfo(task.day,today),due=chip('due',info.text,'calendar');if(info.state)due.dataset.state=info.state;if(time)due.append(' \u00b7 '+time);meta.append(due);}
 else if(time)meta.append(chip('due',time));
 if(task.recurrence){const rec=chip('rec','','repeat');rec.title=task.recurrence;meta.append(rec);}
 if(sub)meta.append(chip('sub',sub.done+'/'+sub.total,'subtask'));
 if(depth===0&&task.parentId&&cx.names.has(task.parentId))meta.append(chip('sub',cx.names.get(task.parentId),'subtask'));
 const tagsBox=el('div','tags');
 for(const tag of task.tags||[]){const nm=String(tag).replace(/^@/,''),tc=chip('tag',nm,'tag'),col=getColor('t',nm);if(col)tc.style.color=col;tagsBox.append(tc);}
 if(task.project&&cx.showProject!==false){const path=pathOf(task.project),pc=el('span','proj',path),col=getColor('p',task.project);pc.title=path;pc.append(iconNode(iconFor(task.project)));if(col)pc.style.setProperty('--pc',col);meta.append(pc);}
 box.onchange=async()=>{
  box.disabled=true;
  try{
   if(box.checked&&task.recurrence){
    let next='';try{next=nextOccurrence(task.recurrence,task.day,today);}catch{}
    if(next){await a.patch(task,{day:next});a.say('Opakuj\u00edc\u00ed se \u00fakol posunut na '+dayInfo(next,today).text+'.');refresh?.();return;}
   }
   await a.patch(task,{done:box.checked});a.say(box.checked?'\u00dakol p\u0159esunut do Hotov\u00e9.':'\u00dakol znovu otev\u0159en.');
  }catch{box.checked=!!task.done;a.say('\u00dakol se nepoda\u0159ilo ulo\u017eit.');}
  finally{box.disabled=false;}
  refresh?.();
 };
 body.append(title);if(tagsBox.childNodes.length)body.append(tagsBox);if(meta.childNodes.length)body.append(meta);
 const more=el('button','more-btn','\u22ef');more.type='button';more.setAttribute('aria-label','Dal\u0161\u00ed akce');more.setAttribute('aria-haspopup','menu');more.title='Dal\u0161\u00ed akce';
 li.append(box,body,more);return li;
}
