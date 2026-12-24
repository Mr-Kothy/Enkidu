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
export function taskDetail(save){
 const dialog=document.createElement('dialog');dialog.setAttribute('aria-labelledby','task-detail-title');dialog.style.cssText='width:min(38rem,calc(100% - 2rem));max-height:90vh;border:1px solid var(--line);border-radius:.7rem;padding:1.2rem;background:Canvas;color:CanvasText';
 dialog.innerHTML='<h2 id="task-detail-title">Detail úkolu</h2><form><label>Název<input name="title" required></label><div class="fields"><label>Den<input type="date" name="day"></label><label>Projekt<input name="project"></label></div><label>Popis (Markdown)<textarea name="bodyMarkdown" rows="7" placeholder="- První bod" style="font:inherit;width:100%;padding:.5rem"></textarea></label><section aria-label="Náhled Markdownu"><h3>Náhled</h3><div data-preview></div></section><p role="status" hidden></p><div><button type="submit">Uložit</button> <button type="button" data-close>Zrušit</button></div></form>';
 document.body.append(dialog);
 const form=dialog.querySelector('form'), preview=dialog.querySelector('[data-preview]'), status=dialog.querySelector('[role=status]'), submit=form.querySelector('[type=submit]');
 const fields=['title','day','project','bodyMarkdown'];let task, busy=false;
 const update=()=>renderMarkdown(preview,form.elements.bodyMarkdown.value);
 form.elements.bodyMarkdown.addEventListener('input',update);
 dialog.querySelector('[data-close]').onclick=()=>{if(!busy)dialog.close();};
 dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault();});
 form.onsubmit=async e=>{
  e.preventDefault();if(busy)return;
  const values=Object.fromEntries(fields.map(key=>[key,form.elements[key].value]));values.title=values.title.trim();values.project=values.project.trim();
  if(!values.title){status.hidden=false;status.textContent='Zadej název úkolu.';return;}
  busy=true;submit.disabled=true;status.hidden=false;status.textContent='Ukládám…';
  try{await save({...task,...values});dialog.close();}catch{status.textContent='Změny se nepodařilo uložit. Zkus to znovu.';}finally{busy=false;submit.disabled=false;}
 };
 return value=>{task=value;for(const key of fields)form.elements[key].value=value[key]||'';status.hidden=true;update();dialog.showModal();form.elements.title.focus();};
}
