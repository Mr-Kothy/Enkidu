import {getNotes,getJournal,getHabits} from './prefs.js';
import {iconNode} from './icons.js';
const nav=document.querySelector('.enkidu-layout nav');
if(nav){
const CSS=`dialog.srch{width:min(40rem,94vw);max-height:78vh;margin:6vh auto auto;padding:0;border:1px solid var(--line);border-radius:var(--r-lg);background:var(--card);color:var(--ink);overflow:hidden;box-shadow:0 18px 50px rgb(0 0 0/.45)}
dialog.srch[open]{display:flex;flex-direction:column}dialog.srch::backdrop{background:rgb(0 0 0/.45)}
.sr-head{display:flex;align-items:center;gap:.6rem;padding:.7rem .9rem;border-bottom:1px solid var(--line)}.sr-head .ic{width:1.2rem;height:1.2rem;color:var(--muted);flex:none}
.sr-head input{flex:1;min-width:0;border:0!important;background:transparent!important;font-size:1.1rem;padding:.2rem!important;outline:0}
.sr-head button{border:0;background:transparent;color:var(--muted);padding:.2rem .5rem;border-radius:var(--r)}.sr-head button:hover{background:var(--side)}
.sr-res{overflow:auto;padding:.3rem .5rem .6rem;min-height:4rem}
.sr-empty{color:var(--muted);padding:1.2rem .6rem;text-align:center}
.sr-grp h3{display:flex;align-items:center;gap:.5rem;margin:.8rem .3rem .2rem;font-size:.75rem;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}.sr-grp h3 .ic{width:.95rem;height:.95rem}.sr-grp h3 span{margin-inline-start:auto;font-weight:500;text-transform:none;letter-spacing:0}
.sr-item{display:block;width:100%;text-align:start;border:0;background:transparent;color:var(--ink);padding:.45rem .6rem;border-radius:var(--r)}.sr-item:hover,.sr-item:focus-visible{background:color-mix(in srgb,var(--accent) 14%,transparent);outline:0}
.sr-item b{display:block;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sr-item small{display:block;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sr-item[data-done] b{text-decoration:line-through;opacity:.65}
.sr-item mark{background:color-mix(in srgb,var(--accent) 35%,transparent);color:inherit;border-radius:.2rem}
.sr-more{border:0;background:transparent;color:var(--accent);padding:.25rem .6rem;font-size:.85rem}
.sr-foot{padding:.4rem .9rem;border-top:1px solid var(--line);font-size:.75rem;color:var(--muted)}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
const fold=s=>{let o='';for(const c of String(s??'')){const n=c.normalize('NFD');o+=(c.length===1&&n.length>1)?n[0]:c;}return o.toLowerCase();};
const pad=n=>String(n).padStart(2,'0');
const K=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const P=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d);};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const fmtDay=k=>new Intl.DateTimeFormat('cs-CZ',{weekday:'short',day:'numeric',month:'numeric',year:'numeric'}).format(P(k));
const strip=l=>l.replace(/^\s*(#{1,6}\s+|[-*+]\s+(\[[ xX]\]\s+)?|\d+\.\s+|>\s*)/,'').replace(/[*_~`]/g,'').trim();
const titleOf=b=>{for(const l of String(b).split('\n')){const t=strip(l);if(t&&!/^#[^\s#]/.test(l.trim()))return t;}return 'Nov\u00e1 pozn\u00e1mka';};
const dlg=el('dialog','srch');dlg.setAttribute('aria-label','Hled\u00e1n\u00ed');
const head=el('div','sr-head'),inp=el('input');inp.type='search';inp.placeholder='Hledat v \u00fakolech, ud\u00e1lostech, pozn\u00e1mk\u00e1ch, den\u00edku a n\u00e1vyc\u00edch';inp.setAttribute('aria-label','Hledat');inp.autocomplete='off';
const x=el('button','','Zav\u0159\u00edt');x.type='button';x.onclick=()=>dlg.close();
head.append(iconNode('search'),inp,x);
const res=el('div','sr-res'),foot=el('div','sr-foot','Enter otev\u0159e prvn\u00ed v\u00fdsledek \u00b7 Esc zav\u0159e');
dlg.append(head,res,foot);document.body.append(dlg);
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});
let words=[],expanded=new Set(),timer=0;
function mark(node,text){
 const f=fold(text),ranges=[];
 for(const w of words){let i=0;while((i=f.indexOf(w,i))>=0){ranges.push([i,i+w.length]);i+=w.length;}}
 ranges.sort((a,b)=>a[0]-b[0]);const m=[];for(const r of ranges){const l=m[m.length-1];if(l&&r[0]<=l[1])l[1]=Math.max(l[1],r[1]);else m.push(r);}
 let p=0;for(const [a,b] of m){if(a>p)node.append(text.slice(p,a));const mk=el('mark','',text.slice(a,b));node.append(mk);p=b;}
 if(p<text.length)node.append(text.slice(p));
}
function snippet(body){
 const t=String(body).replace(/\s+/g,' ').trim(),f=fold(t);let at=-1;
 for(const w of words){const i=f.indexOf(w);if(i>=0&&(at<0||i<at))at=i;}
 if(at<0)at=0;const s=Math.max(0,at-35),e=Math.min(t.length,at+90);
 return (s>0?'\u2026':'')+t.slice(s,e)+(e<t.length?'\u2026':'');
}
const hit=h=>{const f=fold(h);return words.every(w=>f.includes(w));};
const api=()=>window.enkidu;
function openTab(n){const b=[...nav.children].find(c=>c.matches?.('button')&&c.querySelector('.name')?.textContent===n);b?.click();return b;}
async function openNote(title){
 dlg.close();openTab('Pozn\u00e1mky');await wait(150);
 const p=document.querySelector('main.notes-full:not([hidden])'),box=p?.querySelector('.nt-top input');if(!p)return;
 const find=()=>[...p.querySelectorAll('.nt-item')].find(i=>i.querySelector('b').textContent.replace(/^\ud83d\udccc\s*/,'')===title);
 box.value=title;box.dispatchEvent(new Event('input',{bubbles:true}));await wait(40);
 let it=find();if(!it){box.value='';box.dispatchEvent(new Event('input',{bubbles:true}));await wait(40);it=find();}
 it?.click();box.value='';box.dispatchEvent(new Event('input',{bubbles:true}));
}
async function openJournal(key){dlg.close();openTab('Den\u00edk');await wait(150);document.dispatchEvent(new CustomEvent('enkidu:minical-pick',{detail:{key},cancelable:true}));}
async function openDay(key){dlg.close();openTab('Dashboard');await wait(150);document.dispatchEvent(new CustomEvent('enkidu:minical-pick',{detail:{key},cancelable:true}));}
async function openHabit(name){dlg.close();openTab('N\u00e1vyky');await wait(150);[...document.querySelectorAll('main.habits-full:not([hidden]) .hb-open')].find(b=>b.querySelector('.hb-name')?.textContent===name)?.click();}
function collect(){
 const g=[];
 const now=Date.now();
 const tasks=(api()?.tasks?.()||[]).filter(t=>hit([t.title,t.bodyMarkdown,(t.tags||[]).join(' '),t.project,t.section].join(' '))).sort((a,b)=>(a.done-b.done)||String(a.day||'9').localeCompare(String(b.day||'9')));
 g.push({id:'tasks',title:'\u00dakoly',icon:'done',items:tasks.map(t=>({title:t.title,sub:[t.done?'hotovo':'',t.day?fmtDay(t.day):'bez term\u00ednu',t.project||'',(t.tags||[]).map(x=>'@'+String(x).replace(/^@/,'')).join(' ')].filter(Boolean).join(' \u00b7 '),done:t.done,go:()=>{dlg.close();api().openDetail(t);}}))});
 const evs=[],seen=new Set();
 try{const by=window.enkiduCalendars?.byDay?.(new Date(now-400*864e5),new Date(now+400*864e5));
  if(by)for(const l of by.values())for(const o of l){const id=(o.calId||'')+'|'+o.uid+'|'+o.start.getTime();if(seen.has(id))continue;seen.add(id);if(hit([o.title,o.calendar,o.location,o.description].join(' ')))evs.push(o);}}catch{}
 evs.sort((a,b)=>Math.abs(a.start-now)-Math.abs(b.start-now));
 g.push({id:'events',title:'Ud\u00e1losti',icon:'calendar',items:evs.map(o=>({title:o.title,sub:fmtDay(K(o.start))+(o.allDay?'':' \u00b7 '+pad(o.start.getHours())+':'+pad(o.start.getMinutes()))+(o.calendar?' \u00b7 '+o.calendar:''),go:()=>openDay(K(o.start))}))});
 const notes=Object.entries(getNotes()).filter(([,n])=>!n.d&&hit(n.b)).sort((a,b)=>b[1].u-a[1].u);
 g.push({id:'notes',title:'Pozn\u00e1mky',icon:'book',items:notes.map(([,n])=>({title:titleOf(n.b),sub:snippet(n.b),go:()=>openNote(titleOf(n.b))}))});
 const jr=Object.entries(getJournal()).filter(([,n])=>!n.d&&hit(n.b)).sort((a,b)=>b[0].localeCompare(a[0]));
 g.push({id:'journal',title:'Den\u00edk',icon:'pencil',items:jr.map(([k,n])=>({title:/^\d{4}-\d{2}-\d{2}$/.test(k)?fmtDay(k):k,sub:snippet(n.b),go:()=>openJournal(k)}))});
 const hb=Object.values(getHabits()).filter(h=>hit(h.n));
 g.push({id:'habits',title:'N\u00e1vyky',icon:'repeat',items:hb.map(h=>({title:h.e+' '+h.n,sub:(h.a?'archivov\u00e1no':'')+(h.t>1?(h.a?' \u00b7 ':'')+h.t+'\u00d7 denn\u011b':''),go:()=>openHabit(h.n)}))});
 return g.filter(x=>x.items.length);
}
function render(){
 res.replaceChildren();
 const q=inp.value.trim();words=fold(q).split(/\s+/).filter(Boolean);
 if(!words.length){res.append(el('p','sr-empty','Za\u010dni ps\u00e1t. Hled\u00e1 se ve v\u0161ech kategori\u00edch najednou.'));return;}
 const groups=collect();
 if(!groups.length){res.append(el('p','sr-empty','Nic nenalezeno.'));return;}
 for(const g of groups){
  const sec=el('section','sr-grp'),h=el('h3');h.append(iconNode(g.icon),g.title,el('span','',String(g.items.length)));sec.append(h);
  const lim=expanded.has(g.id)?g.items.length:6;
  for(const it of g.items.slice(0,lim)){
   const b=el('button','sr-item');b.type='button';if(it.done)b.dataset.done='';
   const t=el('b');mark(t,it.title);b.append(t);
   if(it.sub){const s=el('small');mark(s,it.sub);b.append(s);}
   b.onclick=it.go;sec.append(b);
  }
  if(g.items.length>lim){const m=el('button','sr-more','Zobrazit v\u0161ech '+g.items.length);m.type='button';m.onclick=()=>{expanded.add(g.id);render();};sec.append(m);}
  res.append(sec);
 }
}
inp.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(()=>{expanded.clear();render();},120);});
inp.addEventListener('keydown',e=>{
 if(e.key==='Enter'){e.preventDefault();render();res.querySelector('.sr-item')?.click();}
 else if(e.key==='ArrowDown'){e.preventDefault();res.querySelector('.sr-item')?.focus();}
});
res.addEventListener('keydown',e=>{
 const items=[...res.querySelectorAll('.sr-item')],i=items.indexOf(document.activeElement);
 if(e.key==='ArrowDown'){e.preventDefault();items[Math.min(items.length-1,i+1)]?.focus();}
 else if(e.key==='ArrowUp'){e.preventDefault();if(i<=0)inp.focus();else items[i-1].focus();}
});
function openSearch(){if(!dlg.open){dlg.showModal();}inp.focus();inp.select();render();}
window.addEventListener('click',e=>{
 const b=e.target.closest?.('.tb button[aria-label="Hledat"]');
 if(b){e.stopImmediatePropagation();e.preventDefault();openSearch();}
},true);
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!e.target.closest?.('[contenteditable],dialog')){e.preventDefault();openSearch();}
},true);
}
