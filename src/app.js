import {parseQuickAdd} from './quick-add.js';
import {openTasks,tasksOperation} from './storage.js';
const get=id=>document.getElementById(id);
const form=get('add'), quick=get('quick'), status=get('status');
const fields=['title','day','project'];
const report=()=>{status.textContent='Úložiště se nepodařilo načíst nebo zapsat.';};
form.addEventListener('submit',e=>e.preventDefault());
quick.addEventListener('input',()=>{
  const draft=parseQuickAdd(quick.value);
  for(const field of fields) get(field).value=draft[field];
});
document.addEventListener('keydown',e=>{
  if(e.key.toLowerCase()==='q'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('input,textarea,select,[contenteditable]')){e.preventDefault();quick.focus();}
});
try {
  const db=await openTasks();
  const read=()=>tasksOperation(db,'readonly',s=>s.getAll());
  const save=task=>tasksOperation(db,'readwrite',s=>s.put(task));
  async function render(){
    const rows=(await read()).reverse().map(task=>{
      const li=document.createElement('li'), label=document.createElement('label'), box=document.createElement('input');
      box.type='checkbox';box.checked=task.done;
      label.append(box,document.createTextNode([task.title,task.day,task.project&&'#'+task.project].filter(Boolean).join(' · ')));
      box.onchange=async()=>{box.disabled=true;try{await save({...task,done:box.checked});}catch{box.checked=!box.checked;report();}finally{box.disabled=false;}};
      li.append(label);return li;
    });
    get('tasks').replaceChildren(...rows);
  }
  form.addEventListener('submit',async()=>{
    const task=Object.fromEntries(fields.map(key=>[key,get(key).value.trim()]));
    if(!task.title)return;
    const button=form.querySelector('button');button.disabled=true;
    try{await save({...task,done:false,bodyMarkdown:''});form.reset();status.textContent='Úkol uložen.';await render();quick.focus();}catch{report();}finally{button.disabled=false;}
  });
  await render();
}catch{report();}
