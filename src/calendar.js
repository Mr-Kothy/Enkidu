import './app.js';
import {dayKey} from './sidebar.js';
import {openTasks,tasksOperation} from './storage.js';
const main=document.querySelector('main'), nav=document.querySelector('.enkidu-layout nav'), menu=nav.closest('details');
const pane=document.createElement('main');pane.hidden=true;
pane.innerHTML='<h1>Kalendář</h1><div class="calendar-head"><h2 aria-live="polite"></h2><button type="button" data-shift="-1" aria-label="Předchozí měsíc">‹</button><button type="button" data-today>Dnes</button><button type="button" data-shift="1" aria-label="Další měsíc">›</button></div><div class="calendar-scroll"></div><p role="status"></p>';
main.after(pane);
const tab=document.createElement('button');tab.type='button';tab.textContent='▦  Kalendář';
let month=new Date(), visible=false, revision=0;
const label=pane.querySelector('h2'), scroll=pane.querySelector('.calendar-scroll'), status=pane.querySelector('[role=status]');
const icons={Inbox:'▤',Dnes:'◉',Nadcházející:'↗',Hotové:'✓'};
function decorate(){
  for(const button of nav.children){const icon=icons[button.textContent];if(button.tagName==='BUTTON'&&icon&&!button.querySelector('span')){const mark=document.createElement('span');mark.setAttribute('aria-hidden','true');mark.textContent=icon+'  ';button.prepend(mark);}}
  if(!tab.isConnected)nav.append(tab);
  if(visible){nav.querySelectorAll('[aria-current]').forEach(button=>{if(button!==tab)button.removeAttribute('aria-current');});tab.setAttribute('aria-current','page');}
}
new MutationObserver(decorate).observe(nav,{childList:true});decorate();
function show(open){visible=open;main.hidden=open;pane.hidden=!open;document.body.dataset.calendar=open?'open':'';if(!open)tab.removeAttribute('aria-current');if(open){decorate();render();if(matchMedia('(max-width:700px)').matches){menu.open=false;menu.querySelector('summary').focus();}}}
nav.addEventListener('click',event=>{const button=event.target.closest('button');if(button&&button!==tab&&visible)show(false);},true);
tab.onclick=()=>show(true);
pane.querySelectorAll('button').forEach(button=>{button.onclick=()=>{month=button.hasAttribute('data-today')?new Date():new Date(month.getFullYear(),month.getMonth()+Number(button.dataset.shift),1);render();};});
async function render(){
  const request=++revision, year=month.getFullYear(), index=month.getMonth();
  label.textContent=new Intl.DateTimeFormat('cs-CZ',{month:'long',year:'numeric'}).format(month);status.textContent='';
  const table=document.createElement('table');table.className='calendar-grid';table.setAttribute('aria-label',label.textContent);
  const header=table.createTHead().insertRow();for(const name of ['Po','Út','St','Čt','Pá','So','Ne']){const th=document.createElement('th');th.scope='col';th.textContent=name;header.append(th);}
  const first=new Date(year,index,1), offset=(first.getDay()+6)%7, count=new Date(year,index+1,0).getDate(), cells=new Map();
  const tbody=table.createTBody();for(let i=0;i<Math.ceil((offset+count)/7)*7;i++){const row=i%7===0?tbody.insertRow():tbody.rows[tbody.rows.length-1];const cell=row.insertCell(), day=i-offset+1;if(day<1||day>count)continue;const key=dayKey(new Date(year,index,day));cell.textContent=String(day);if(key===dayKey())cell.dataset.today='';const list=document.createElement('ul');cell.append(list);cells.set(key,list);}
  scroll.replaceChildren(table);
  try{const db=await openTasks();let tasks;try{tasks=await tasksOperation(db,'readonly',store=>store.getAll());}finally{db.close();}if(request!==revision)return;for(const task of tasks){const list=cells.get(task.day);if(!list)continue;const item=document.createElement('li');item.textContent=task.title;if(task.done)item.dataset.done='';list.append(item);}}
  catch{if(request===revision)status.textContent='Naplánované úkoly se nepodařilo načíst.';}
}
