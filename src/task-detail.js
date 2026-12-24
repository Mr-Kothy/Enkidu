import {validateRecurrence} from './recurrence.js';
import {taskTime,taskDuration} from './task-time.js';
import {iconNode} from './icons.js';
function appendInline(parent,text){
 const tokens=/(`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g;
 let start=0;
 for(const match of text.matchAll(tokens)){
  const token=match[0], bold=token.startsWith('**'), edge=bold?2:1;
  parent.append(text.slice(start,match.index));
  const node=document.createElement(bold?'strong':token.startsWith('`')?'code':'em');
  node.textContent=token.slice(edge,-edge);parent.append(node);start=match.index+token.length;
 }
 parent.append(text.slice(start));
}
function renderMarkdown(target,text){
 target.replaceChildren();let list=null;
 for(const line of text.split(/\r?\n/)){
  const item=line.match(/^\s*[-*] (.+)$/);
  if(item){if(!list){list=document.createElement('ul');target.append(list);}const li=document.createElement('li');appendInline(li,item[1]);list.append(li);continue;}
  list=null;if(!line.trim())continue;
  const title=line.match(/^(#{1,4}) (.+)$/);
  const node=document.createElement(title?'h'+Math.min(6,title[1].length+2):'p');appendInline(node,title?title[2]:line);target.append(node);
 }
 if(!target.childNodes.length)target.textContent='Zatím bez popisu.';
}
const parseTags=text=>{const seen=new Set(),out=[];for(const raw of String(text).split(/[,;]/)){const name=raw.replace(/^\s*@/,'').trim(),k=name.toLocaleLowerCase('cs');if(name&&!seen.has(k)){seen.add(k);out.push(name);}}return out;};
const PRIO=['P1 \u2013 nejvy\u0161\u0161\u00ed','P2 \u2013 vysok\u00e1','P3 \u2013 st\u0159edn\u00ed','P4 \u2013 b\u011b\u017en\u00e1'],PCOL=['#d1453b','#eb8909','#246fe0','#8a8f98'];
const CSS=`.td-dialog{padding:0;overflow:auto}.td-dialog>form{margin:0;padding:1.25rem}.td-view{--c:var(--muted)}
.td-head{display:flex;gap:.8rem;padding:1.1rem 1.2rem .9rem;background:color-mix(in srgb,var(--c) 13%,var(--card));border-bottom:1px solid var(--line)}
.td-bar{width:.3rem;border-radius:99px;background:var(--c);flex:none}.td-hw{min-width:0;flex:1}
.td-head h2{margin:0 0 .5rem;font-size:1.2rem;line-height:1.3;overflow-wrap:anywhere}.td-head h2[data-done]{text-decoration:line-through;opacity:.7}
.td-chips{display:flex;flex-wrap:wrap;gap:.35rem}
.td-chip{display:inline-flex;align-items:center;gap:.3rem;padding:.1rem .6rem;border-radius:99px;font-size:.8rem;background:color-mix(in srgb,var(--k,var(--muted)) 16%,transparent);color:var(--k,var(--ink))}.td-chip .ic{width:.9rem;height:.9rem}
.td-body{display:grid;gap:.8rem;padding:1rem 1.2rem 1.2rem}
.td-row{display:grid;grid-template-columns:1.1rem minmax(0,1fr);gap:.65rem;align-items:start}.td-row>.ic{color:var(--muted);margin-top:.15rem}
.td-main{font-weight:600;overflow-wrap:anywhere}.td-sub{color:var(--muted);font-size:.85rem;margin-top:.1rem}
.td-subs{list-style:none;margin:.3rem 0 0;padding:0;display:grid;gap:.25rem}.td-subs li{display:flex;align-items:center;gap:.5rem;overflow-wrap:anywhere}
.td-subs li::before{content:'';width:.8rem;height:.8rem;flex:none;border-radius:50%;border:2px solid var(--muted);box-sizing:border-box}
.td-subs li[data-done]{text-decoration:line-through;opacity:.6}.td-subs li[data-done]::before{background:var(--ok);border-color:var(--ok)}
.td-desc{padding:.6rem .8rem;border-radius:var(--r);background:var(--side);overflow-wrap:anywhere;font-size:.92rem}
.td-desc p{margin:.25rem 0}.td-desc ul{margin:.25rem 0;padding-inline-start:1.2rem}.td-desc h3,.td-desc h4,.td-desc h5{margin:.5rem 0 .2rem}
.td-view .actions{display:flex;justify-content:flex-end;gap:.5rem;margin:0}.td-view .actions button{background:transparent;color:var(--ink);border:1px solid var(--line);padding:.45rem 1rem}.td-view .actions .td-edit{background:var(--accent);color:var(--bg);border-color:transparent}`;
export function taskDetail(save){
 const style=document.createElement('style');style.textContent=CSS;document.head.append(style);
 const dialog=document.createElement('dialog');dialog.className='td-dialog';dialog.style.cssText='width:min(38rem,calc(100% - 2rem));max-height:90vh';
 dialog.innerHTML='<div class="td-view"></div><form hidden><h2 id="task-edit-title">Upravit \u00fakol</h2><label>N\u00e1zev<input name="title" required></label><div class="fields"><label>Den<input type="date" name="day"></label><label>Projekt<input name="project"></label></div><div class="fields"><label>Opakov\u00e1n\u00ed<input name="recurrence" maxlength="200" placeholder="nap\u0159. every week, ka\u017ed\u00fd p\u00e1tek"></label><label>Priorita<select name="priority"><option value="1">P1 \u2013 nejvy\u0161\u0161\u00ed</option><option value="2">P2 \u2013 vysok\u00e1</option><option value="3">P3 \u2013 st\u0159edn\u00ed</option><option value="4">P4 \u2013 b\u011b\u017en\u00e1</option></select></label></div><label>\u0160t\u00edtky (odd\u011blen\u00e9 \u010d\u00e1rkou)<input name="tags" placeholder="auto, pr\u00e1ce"></label><label>Popis (Markdown)<textarea name="bodyMarkdown" rows="7" placeholder="- Prvn\u00ed bod"></textarea></label><section aria-label="N\u00e1hled Markdownu"><h3>N\u00e1hled</h3><div data-preview></div></section><p role="status" hidden></p><div class="actions"><button type="button" data-cancel>Zp\u011bt</button><button type="submit">Ulo\u017eit</button></div></form>';
 document.body.append(dialog);
 const outside=e=>{const r=dialog.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom;};
 const dismiss=e=>{if(e.target!==dialog||!outside(e))return;e.preventDefault();if(!busy&&form.hidden)dialog.close();};
 dialog.addEventListener('pointerdown',dismiss);dialog.addEventListener('contextmenu',dismiss);
 const view=dialog.querySelector('.td-view'),form=dialog.querySelector('form'),preview=dialog.querySelector('[data-preview]'),status=dialog.querySelector('[role=status]'),submit=form.querySelector('[type=submit]');
 const fields=['title','day','project','recurrence','bodyMarkdown'];let task,busy=false;
 const previewBox=dialog.querySelector('section');let showTimer;
 const update=()=>renderMarkdown(preview,form.elements.bodyMarkdown.value);
 form.elements.bodyMarkdown.addEventListener('focus',()=>{clearTimeout(showTimer);previewBox.hidden=true;});
 form.elements.bodyMarkdown.addEventListener('blur',()=>{clearTimeout(showTimer);showTimer=setTimeout(()=>{previewBox.hidden=false;},300);});
 form.elements.bodyMarkdown.addEventListener('input',update);
 form.elements.recurrence.addEventListener('input',()=>{form.elements.recurrence.removeAttribute('aria-invalid');status.hidden=true;});
 const el=(t,text,cls)=>{const n=document.createElement(t);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
 const fmtDay=key=>{const [y,m,d]=key.split('-').map(Number);return new Intl.DateTimeFormat('cs-CZ',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date(y,m-1,d));};
 function showView(){
  form.hidden=true;view.hidden=false;dialog.setAttribute('aria-labelledby','task-detail-title');
  view.replaceChildren();
  const p=Math.min(3,Math.max(0,(task.priority??4)-1)),pc=PCOL[p],now=new Date(),today=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
  view.style.setProperty('--c',pc);
  const head=el('div',undefined,'td-head'),hw=el('div',undefined,'td-hw');head.append(el('span',undefined,'td-bar'),hw);
  const h=el('h2',task.title);h.id='task-detail-title';if(task.done)h.dataset.done='';hw.append(h);
  const chips=el('div',undefined,'td-chips');hw.append(chips);
  const chip=(icon,text,col)=>{const s=el('span',undefined,'td-chip');if(col)s.style.setProperty('--k',col);s.append(iconNode(icon),document.createTextNode(text));chips.append(s);};
  const time=taskTime(task);
  const short=new Intl.DateTimeFormat('cs-CZ',{weekday:'short',day:'numeric',month:'numeric'});
  if(task.done)chip('check','Hotovo','var(--ok)');
  if(task.day){const st=task.done?'':task.day<today?'var(--danger)':task.day===today?'var(--ok)':'';const [y,m,d]=task.day.split('-').map(Number);chip('calendar',short.format(new Date(y,m-1,d))+(time?' \u00b7 '+time:''),st);}
  chip(task.project?'hash':'inbox',task.project?task.project+(task.section?' \u203a '+task.section:''):'Inbox');
  if(p<3)chip('flag',PRIO[p],pc);
  if(task.recurrence)chip('repeat',task.recurrence);
  for(const t of task.tags||[])chip('tag',String(t).replace(/^@/,'').trim(),'var(--tagc)');
  view.append(head);
  const body=el('div',undefined,'td-body');view.append(body);
  const row=(icon,main,sub)=>{const r=el('div',undefined,'td-row');r.append(iconNode(icon));const w=el('div');w.append(el('div',main,'td-main'));if(sub)w.append(el('div',sub,'td-sub'));r.append(w);body.append(r);return w;};
  if(task.day)row('calendar',fmtDay(task.day),time?time+(taskDuration(task)?' \u00b7 '+taskDuration(task)+' min':''):'');
  const all=window.enkidu?.tasks?.()||[];
  const parent=task.parentId!=null?all.find(t=>String(t.id)===String(task.parentId)):null;
  if(parent)row('subtask',parent.title,'Nad\u0159azen\u00fd \u00fakol');
  const subs=all.filter(t=>t.parentId!=null&&String(t.parentId)===String(task.id));
  if(subs.length){const w=row('subtask','Pod\u00fakoly',subs.filter(s=>s.done).length+' z '+subs.length+' hotovo');const ul=el('ul',undefined,'td-subs');for(const s of subs){const li=el('li',s.title);if(s.done)li.dataset.done='';ul.append(li);}w.append(ul);}
  if((task.bodyMarkdown||'').trim()){const desc=el('div',undefined,'td-desc');renderMarkdown(desc,task.bodyMarkdown);body.append(desc);}
  const actions=el('div',undefined,'actions');
  const close=el('button','Zav\u0159\u00edt');close.type='button';close.onclick=()=>dialog.close();
  const edit=el('button','Upravit','td-edit');edit.type='button';edit.onclick=showForm;
  actions.append(close,edit);body.append(actions);
 }
 function showForm(){
  for(const key of fields)form.elements[key].value=task[key]||'';
  form.elements.priority.value=String(task.priority??4);form.elements.tags.value=(task.tags||[]).map(t=>String(t).replace(/^@/,'')).join(', ');
  form.elements.recurrence.removeAttribute('aria-invalid');status.hidden=true;update();clearTimeout(showTimer);previewBox.hidden=false;
  view.hidden=true;form.hidden=false;dialog.setAttribute('aria-labelledby','task-edit-title');form.elements.title.focus();
 }
 form.querySelector('[data-cancel]').onclick=()=>{if(!busy)showView();};
 dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault();});
 form.onsubmit=async e=>{
  e.preventDefault();if(busy)return;
  const values=Object.fromEntries(fields.map(key=>[key,form.elements[key].value]));values.title=values.title.trim();values.project=values.project.trim();values.recurrence=values.recurrence.trim();
  if(!values.title){status.hidden=false;status.textContent='Zadej n\u00e1zev \u00fakolu.';return;}
  const problem=validateRecurrence(values.recurrence);
  if(problem){form.elements.recurrence.setAttribute('aria-invalid','true');status.hidden=false;status.textContent=problem;form.elements.recurrence.focus();return;}
  values.priority=Number(form.elements.priority.value)||4;values.tags=parseTags(form.elements.tags.value);
  busy=true;submit.disabled=true;status.hidden=false;status.textContent='Ukl\u00e1d\u00e1m\u2026';
  try{const next={...task,...values};await save(next);task=next;showView();}catch{status.textContent='Zm\u011bny se nepoda\u0159ilo ulo\u017eit. Zkus to znovu.';}finally{busy=false;submit.disabled=false;}
 };
 return value=>{task=value;showView();if(!dialog.open)dialog.showModal();};
}
