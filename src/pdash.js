import {getNotes,getJournal,getColor} from './prefs.js';
import {iconNode} from './icons.js';
import {buildTaskRow,taskContext,arrange,iconFor,pathOf} from './task-row.js';
const api=()=>window.enkidu;
const nav=document.querySelector('.enkidu-layout nav');
const dashPane=document.querySelector('main.dash-full');
if(nav&&dashPane){
const sty=document.createElement('style');sty.textContent='.ep-dot{display:none!important}.ev-item.compact .tm.ev-when,.ds-row .tm{color:var(--faint,var(--muted))!important;font-size:.78rem;opacity:.8}';document.head.append(sty);
const pane=document.createElement('main');pane.className='dash-full pdash';pane.hidden=true;dashPane.after(pane);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const cs=(a,b)=>String(a).localeCompare(String(b),'cs');
const pad=n=>String(n).padStart(2,'0');
const addDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());};
const dm=d=>d.getDate()+'.'+(d.getMonth()+1)+'.';
const hm=d=>pad(d.getHours())+':'+pad(d.getMinutes());
const strip=l=>l.replace(/^\s*(#{1,6}\s+|[-*+]\s+(\[[ xX]\]\s+)?|\d+\.\s+|>\s*)/,'').replace(/[*_~`]/g,'').trim();
const titleOf=b=>{for(const l of String(b).split('\n')){const t=strip(l);if(t&&!/^#[^\s#]/.test(l.trim()))return t;}return 'Nov\u00e1 pozn\u00e1mka';};
const firstLine=b=>{for(const l of String(b).split('\n')){const t=strip(l);if(t&&!/^(#[\p{L}\p{N}_\/-]+\s*)+$/u.test(t))return t;}return '';};
const TAGRE=/(^|\s)#([\p{L}\p{N}_][\p{L}\p{N}_\/-]*)/gu;
const tagsOf=b=>{const out=new Set();let code=false;for(const l of String(b||'').split('\n')){if(/^```/.test(l)){code=!code;continue;}if(code)continue;for(const m of l.matchAll(TAGRE))out.add(m[2]);}return [...out];};
let cur=null;
const navBtn=name=>[...nav.children].find(c=>c.matches?.('button')&&c.querySelector('.name')?.textContent===name);
async function openNote(title){navBtn('Pozn\u00e1mky')?.click();await wait(120);const p=document.querySelector('main.notes-full:not([hidden])');[...(p?.querySelectorAll('.nt-item')||[])].find(i=>i.querySelector('b')?.textContent.replace(/^\ud83d\udccc\s*/,'')===title)?.click();}
async function openJournal(key){navBtn('Den\u00edk')?.click();await wait(120);document.dispatchEvent(new CustomEvent('enkidu:minical-pick',{detail:{key},cancelable:true}));}
function card(title,ic,right){const c=el('section','ds-card'),h=el('h2');h.style.cursor='default';h.append(iconNode(ic),title);if(right!=null&&right!=='')h.append(el('span','',String(right)));c.append(h);return c;}
function eventsOf(name){
 const cal=window.enkiduCalendars;if(!cal?.byDay)return [];
 const now=new Date(),from=new Date(now.getFullYear(),now.getMonth(),now.getDate()),to=new Date(now.getFullYear(),now.getMonth(),now.getDate()+31);
 const seen=new Set(),out=[];
 try{for(const list of [...cal.byDay(from,to).values()])for(const o of list){if(o.project!==name)continue;const k=o.calId+'|'+(o.uid||o.title);if(seen.has(k))continue;seen.add(k);out.push(o);}}catch{}
 return out.sort((a,b)=>a.start-b.start).slice(0,15);
}
function render(){
 if(cur==null)return;
 const a=api();if(!a)return;
 const name=cur,all=a.tasks(),mine=all.filter(t=>(t.project||'')===name),openAll=mine.filter(t=>!t.done),lim=addDays(30),open=openAll.filter(t=>t.day&&t.day<=lim).sort((x,y)=>cs(x.day,y.day)),later=openAll.length-open.length;
 const notes=Object.entries(getNotes()).filter(([,n])=>n&&!n.d&&(n.pr||'')===name).sort((x,y)=>y[1].u-x[1].u);
 const jr=Object.entries(getJournal()).filter(([,n])=>n&&!n.d&&(n.pr||'')===name&&String(n.b).trim()).sort((x,y)=>y[0].localeCompare(x[0]));
 const subs=(a.projects()||[]).filter(r=>r.parent===name).map(r=>r.name).sort(cs);
 pane.replaceChildren();
 const top=el('div','ds-top'),back=el('button','ds-btn alt','\u2039 Dashboard');back.type='button';back.onclick=close;
 const h1=el('h1'),col=getColor('p',name);h1.style.display='flex';h1.style.alignItems='center';h1.style.gap='.5rem';
 const ic=iconNode(iconFor(name));if(col)ic.style.color=col;h1.append(ic,name===''?'Inbox':pathOf(name));top.append(back,h1);
 const sub=el('p','ds-sub',open.length+' \u00fakol\u016f na 30 dn\u00ed \u00b7 '+notes.length+' pozn\u00e1mek \u00b7 '+jr.length+' z\u00e1znam\u016f den\u00edku');
 pane.append(top,sub);
 const cols=el('div','ds-cols'),c1=el('div','ds-col'),c2=el('div','ds-col');cols.append(c1,c2);pane.append(cols);
 const tc=card('\u00dakoly','done',open.length?String(open.length):'');
 const cx={...taskContext(all),showProject:false},ul=el('ul','ds-list');
 const sections=(a.sections()||[]).filter(s=>s.project===name).sort((x,y)=>(x.position??0)-(y.position??0)).map(s=>s.name);
 const extra=[...new Set(open.map(t=>t.section).filter(s=>s&&!sections.includes(s)))].sort(cs);
 for(const g of [{label:'',key:''},...[...sections,...extra].map(s=>({label:s,key:s}))]){
  const rows=open.filter(t=>(t.section||'')===g.key);if(!rows.length)continue;
  if(g.label){const head=el('li','section-head'),h2=el('h2','',g.label);head.append(h2,el('span','count',String(rows.length)));ul.append(head);}
  for(const {task,depth} of arrange(rows))ul.append(buildTaskRow(task,depth,cx,render));
 }
 if(ul.children.length)tc.append(ul);else tc.append(el('p','ds-empty','Na p\u0159\u00ed\u0161t\u00edch 30 dn\u00ed nejsou \u017e\u00e1dn\u00e9 \u00fakoly.'));
 if(later>0){const lb=el('button','ds-btn alt','+ '+later+' \u00fakol\u016f bez term\u00ednu nebo pozd\u011bji');lb.type='button';lb.style.marginTop='.5rem';lb.onclick=()=>[...nav.querySelectorAll('[data-ctx=project]')].find(r=>r.dataset.name===name)?.querySelector('button')?.click();tc.append(lb);}
 const f=el('form','ds-add'),inp=el('input');inp.type='text';inp.maxLength=300;inp.placeholder='P\u0159idat \u00fakol do projektu';inp.setAttribute('aria-label','Nov\u00fd \u00fakol');
 const go=el('button','','P\u0159idat');go.type='submit';f.append(inp,go);
 f.onsubmit=async e=>{e.preventDefault();const title=inp.value.trim();if(!title)return;go.disabled=true;
  try{const pos=Math.max(0,...a.tasks().map(t=>t.position??0))+1024;await a.save({title,day:'',project:name,section:'',recurrence:'',position:pos,bodyMarkdown:'',done:false,tags:[],priority:4,parentId:null});await a.reload();a.say('\u00dakol p\u0159id\u00e1n.');}catch{a.say('\u00dakol se nepoda\u0159ilo ulo\u017eit.');}render();};
 tc.append(f);c1.append(tc);
 if(subs.length){
  const pc=card('Podprojekty','hash',String(subs.length));
  for(const s of subs){const b=el('button','ds-note');b.type='button';const n=all.filter(t=>t.project===s&&!t.done).length;b.append(el('b','',s),el('small','',n+' otev\u0159en\u00fdch \u00fakol\u016f'));b.onclick=()=>{cur=s;render();};pc.append(b);}
  c1.append(pc);
 }
 const evs=eventsOf(name);
 if(evs.length){
  const ec=card('Ud\u00e1losti','calendar',String(evs.length));
  for(const o of evs){
   const r=el('button','ds-row');r.type='button';r.style.setProperty('--c',o.color||'var(--accent)');
   const t=el('span','t',o.title);if(o.calendar)t.append(el('small','',o.calendar));
   const tm=el('span','tm');const dd=el('span','ev-date',dm(o.start));tm.append(dd,o.allDay?' cel\u00fd den':' '+hm(o.start));
   r.append(el('span','bar'),t,tm);r.onclick=()=>window.enkiduEventPopup?.(o,r);ec.append(r);
  }
  c2.append(ec);
 }
 const nc=card('Pozn\u00e1mky','book',notes.length?String(notes.length):'');
 if(!notes.length)nc.append(el('p','ds-empty','\u017d\u00e1dn\u00e9 pozn\u00e1mky v tomto projektu.'));
 for(const [,n] of notes.slice(0,12)){
  const b=el('button','ds-note'),t=titleOf(n.b);b.type='button';b.append(el('b','',t));
  const tg=tagsOf(n.b);if(tg.length){const row=el('div','nt-pills');for(const x of tg){const p=el('em','nt-pill','#'+x);const c=getColor('t',x);if(c)p.style.setProperty('--c',c);row.append(p);}b.append(row);}
  b.append(el('small','',new Intl.DateTimeFormat('cs-CZ',{day:'numeric',month:'numeric',year:'numeric'}).format(new Date(n.u))));
  b.onclick=()=>openNote(t);nc.append(b);
 }
 c2.append(nc);
 const jc=card('Den\u00edk','pencil',jr.length?String(jr.length):'');
 if(!jr.length)jc.append(el('p','ds-empty','\u017d\u00e1dn\u00e9 z\u00e1znamy v tomto projektu.'));
 for(const [key,n] of jr.slice(0,12)){
  const day=key.slice(0,10),[y,m,d]=day.split('-').map(Number);
  const b=el('button','ds-note');b.type='button';
  b.append(el('b','',new Intl.DateTimeFormat('cs-CZ',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date(y,m-1,d))),el('small','',firstLine(n.b)));
  b.onclick=()=>openJournal(key);jc.append(b);
 }
 c2.append(jc);
}
function open(name){
 if(document.body.dataset.dashboard!=='open'||!api())return false;
 cur=name;render();dashPane.hidden=true;pane.hidden=false;
 if(matchMedia('(max-width:700px)').matches)document.querySelector('.drawer-backdrop')?.click();
 return true;
}
function close(){cur=null;pane.hidden=true;if(document.body.dataset.dashboard==='open')dashPane.hidden=false;}
new MutationObserver(()=>{if(!dashPane.hidden&&!pane.hidden){pane.hidden=true;cur=null;}}).observe(dashPane,{attributes:true,attributeFilter:['hidden']});
new MutationObserver(()=>{if(document.body.dataset.dashboard!=='open'&&!pane.hidden){pane.hidden=true;cur=null;}}).observe(document.body,{attributes:true,attributeFilter:['data-dashboard']});
window.addEventListener('click',e=>{
 if(document.body.dataset.dashboard!=='open'||!e.isTrusted)return;
 const b=e.target.closest?.('button');if(!b||b.classList.contains('more-btn')||b.classList.contains('fold-toggle'))return;
 const row=b.closest?.('nav [data-ctx=project]');if(!row||b.parentElement!==row)return;
 e.preventDefault();e.stopImmediatePropagation();open(row.dataset.name);
},true);
window.enkiduProjectDash={open,close,render:()=>{if(!pane.hidden)render();},isOpen:()=>!pane.hidden};
}
