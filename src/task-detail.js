import {validateRecurrence} from './recurrence.js';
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
export function taskDetail(save){
 const dialog=document.createElement('dialog');dialog.setAttribute('aria-labelledby','task-detail-title');dialog.style.cssText='width:min(38rem,calc(100% - 2rem));max-height:90vh';
 dialog.innerHTML='<h2 id="task-detail-title">Detail úkolu</h2><form><label>Název<input name="title" required></label><div class="fields"><label>Den<input type="date" name="day"></label><label>Projekt<input name="project"></label></div><div class="fields"><label>Opakování<input name="recurrence" maxlength="200" placeholder="např. every week, každý pátek"></label><label>Priorita<select name="priority"><option value="1">P1 – nejvyšší</option><option value="2">P2 – vysoká</option><option value="3">P3 – střední</option><option value="4">P4 – běžná</option></select></label></div><label>Štítky (oddělené čárkou)<input name="tags" placeholder="auto, práce"></label><label>Popis (Markdown)<textarea name="bodyMarkdown" rows="7" placeholder="- První bod"></textarea></label><section aria-label="Náhled Markdownu"><h3>Náhled</h3><div data-preview></div></section><p role="status" hidden></p><div class="actions"><button type="button" data-close>Zrušit</button><button type="submit">Uložit</button></div></form>';
 document.body.append(dialog);
 const form=dialog.querySelector('form'), preview=dialog.querySelector('[data-preview]'), status=dialog.querySelector('[role=status]'), submit=form.querySelector('[type=submit]');
 const fields=['title','day','project','recurrence','bodyMarkdown'];let task, busy=false;
 const previewBox=dialog.querySelector('section');let showTimer;
 const update=()=>renderMarkdown(preview,form.elements.bodyMarkdown.value);
 form.elements.bodyMarkdown.addEventListener('focus',()=>{clearTimeout(showTimer);previewBox.hidden=true;});
 form.elements.bodyMarkdown.addEventListener('blur',()=>{clearTimeout(showTimer);showTimer=setTimeout(()=>{previewBox.hidden=false;},300);});
 form.elements.bodyMarkdown.addEventListener('input',update);
 form.elements.recurrence.addEventListener('input',()=>{form.elements.recurrence.removeAttribute('aria-invalid');status.hidden=true;});
 dialog.querySelector('[data-close]').onclick=()=>{if(!busy)dialog.close();};
 dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault();});
 form.onsubmit=async e=>{
  e.preventDefault();if(busy)return;
  const values=Object.fromEntries(fields.map(key=>[key,form.elements[key].value]));values.title=values.title.trim();values.project=values.project.trim();values.recurrence=values.recurrence.trim();
  if(!values.title){status.hidden=false;status.textContent='Zadej název úkolu.';return;}
  const problem=validateRecurrence(values.recurrence);
  if(problem){form.elements.recurrence.setAttribute('aria-invalid','true');status.hidden=false;status.textContent=problem;form.elements.recurrence.focus();return;}
  values.priority=Number(form.elements.priority.value)||4;values.tags=parseTags(form.elements.tags.value);
  busy=true;submit.disabled=true;status.hidden=false;status.textContent='Ukládám…';
  try{await save({...task,...values});dialog.close();}catch{status.textContent='Změny se nepodařilo uložit. Zkus to znovu.';}finally{busy=false;submit.disabled=false;}
 };
 return value=>{task=value;for(const key of fields)form.elements[key].value=value[key]||'';form.elements.priority.value=String(value.priority??4);form.elements.tags.value=(value.tags||[]).map(t=>String(t).replace(/^@/,'')).join(', ');form.elements.recurrence.removeAttribute('aria-invalid');status.hidden=true;update();clearTimeout(showTimer);previewBox.hidden=false;dialog.showModal();form.elements.title.focus();};
}
