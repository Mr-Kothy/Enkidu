import {validateRecurrence} from './recurrence.js';
import {taskTime} from './task-time.js';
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
const PRIO=['P1 – nejvyšší','P2 – vysoká','P3 – střední','P4 – běžná'],PCOL=['#d1453b','#eb8909','#246fe0','#8a8f98'];
const CSS=`.td-view h2{margin:0 0 .8rem;font-size:1.25rem;overflow-wrap:anywhere}.td-view h2[data-done]{text-decoration:line-through;opacity:.7}
.td-kv{display:grid;grid-template-columns:7rem minmax(0,1fr);gap:.45rem 1rem;margin:0 0 1rem}.td-kv dt{color:var(--muted);font-size:.85rem}.td-kv dd{margin:0;overflow-wrap:anywhere}
.td-tag{display:inline-block;margin:0 .5rem .2rem 0}.td-desc{border-top:1px solid var(--line);padding-top:.8rem;margin-bottom:1rem}.td-desc h3{margin:0 0 .4rem;font-size:.8rem;color:var(--muted);text-transform:uppercase;letter-spacing:.04em}
.td-subs{margin:0;padding-inline-start:1.1rem}.td-subs li[data-done]{text-decoration:line-through;opacity:.65}
.td-view .actions{display:flex;justify-content:flex-end;gap:.5rem}.td-view .actions button{background:transparent;color:var(--ink);border:1px solid var(--line);padding:.45rem 1rem}.td-view .actions .td-edit{background:var(--accent);color:var(--bg);border-color:transparent}`;
export function taskDetail(save){
 const style=document.createElement('style');style.textContent=CSS;document.head.append(style);
 const dialog=document.createElement('dialog');dialog.style.cssText='width:min(38rem,calc(100% - 2rem));max-height:90vh';
 dialog.innerHTML='<div class="td-view"></div><form hidden><h2 id="task-edit-title">Upravit úkol</h2><label>Název<input name="title" required></label><div class="fields"><label>Den<input type="date" name="day"></label><label>Projekt<input name="project"></label></div><div class="fields"><label>Opakování<input name="recurrence" maxlength="200" placeholder="např. every week, každý pátek"></label><label>Priorita<select name="priority"><option value="1">P1 – nejvyšší</option><option value="2">P2 – vysoká</option><option value="3">P3 – střední</option><option value="4">P4 – běžná</option></select></label></div><label>Štítky (oddělené čárkou)<input name="tags" placeholder="auto, práce"></label><label>Popis (Markdown)<textarea name="bodyMarkdown" rows="7" placeholder="- První bod"></textarea></label><section aria-label="Náhled Markdownu"><h3>Náhled</h3><div data-preview></div></section><p role="status" hidden></p><div class="actions"><button type="button" data-cancel>Zpět</button><button type="submit">Uložit</button></div></form>';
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
  const h=el('h2',task.title);h.id='task-detail-title';if(task.done)h.dataset.done='';view.append(h);
  const dl=el('dl',undefined,'td-kv');view.append(dl);
  const row=(k,v)=>{dl.append(el('dt',k));const dd=el('dd');if(v instanceof Node)dd.append(v);else dd.textContent=v;dl.append(dd);return dd;};
  const time=taskTime(task);
  if(task.day||time)row('Termín',(task.day?fmtDay(task.day):'')+(time?(task.day?' · ':'')+time:''));
  if(task.recurrence)row('Opakování',task.recurrence);
  row('Projekt',task.project?task.project+(task.section?' › '+task.section:''):'Inbox');
  const pr=el('span',PRIO[(task.priority??4)-1]);pr.style.color=PCOL[(task.priority??4)-1];row('Priorita',pr);
  if((task.tags||[]).length){const w=el('span');for(const t of task.tags){const s=el('span','@'+String(t).replace(/^@/,''),'td-tag');s.style.color='var(--tagc)';w.append(s);}row('Štítky',w);}
  row('Stav',task.done?'Hotovo':'Otevřený');
  const all=window.enkidu?.tasks?.()||[];
  const parent=task.parentId!=null?all.find(t=>String(t.id)===String(task.parentId)):null;
  if(parent)row('Nadřazený úkol',parent.title);
  const subs=all.filter(t=>t.parentId!=null&&String(t.parentId)===String(task.id));
  if(subs.length){const ul=el('ul',undefined,'td-subs');for(const s of subs){const li=el('li',s.title);if(s.done)li.dataset.done='';ul.append(li);}row('Podúkoly ('+subs.filter(s=>s.done).length+'/'+subs.length+')',ul);}
  const desc=el('section',undefined,'td-desc');desc.append(el('h3','Popis'));const body=el('div');renderMarkdown(body,task.bodyMarkdown||'');desc.append(body);view.append(desc);
  const actions=el('div',undefined,'actions');
  const close=el('button','Zavřít');close.type='button';close.onclick=()=>dialog.close();
  const edit=el('button','Upravit','td-edit');edit.type='button';edit.onclick=showForm;
  actions.append(close,edit);view.append(actions);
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
  if(!values.title){status.hidden=false;status.textContent='Zadej název úkolu.';return;}
  const problem=validateRecurrence(values.recurrence);
  if(problem){form.elements.recurrence.setAttribute('aria-invalid','true');status.hidden=false;status.textContent=problem;form.elements.recurrence.focus();return;}
  values.priority=Number(form.elements.priority.value)||4;values.tags=parseTags(form.elements.tags.value);
  busy=true;submit.disabled=true;status.hidden=false;status.textContent='Ukládám…';
  try{const next={...task,...values};await save(next);task=next;showView();}catch{status.textContent='Změny se nepodařilo uložit. Zkus to znovu.';}finally{busy=false;submit.disabled=false;}
 };
 return value=>{task=value;showView();if(!dialog.open)dialog.showModal();};
}
