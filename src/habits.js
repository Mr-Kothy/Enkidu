import {getHabits,setHabits,COLORS} from './prefs.js';
import {projects,dot,mark,rowFor,navFilter,dropOnNav} from './proj.js';
import {iconNode,PROJECT_ICONS,habitIcon} from './icons.js';
const nav=document.querySelector('.enkidu-layout nav'),main=document.querySelector('main');
if(nav&&main){
const CSS=`main.habits-full .hb-top{display:flex;align-items:center;gap:.6rem;margin-bottom:.2rem}main.habits-full .hb-top h1{flex:1;margin:0}main.habits-full .hb-top h1 .ic{width:1.5rem;height:1.5rem;color:var(--hc,var(--accent))}
main.habits-full button.hb-round{width:2.4rem;height:2.4rem;padding:0;border-radius:50%;display:grid;place-items:center;background:var(--accent);color:var(--bg);border:0;flex:none}
main.habits-full button.hb-ghost{width:2.2rem;height:2.2rem;padding:0;border:0;background:transparent;color:var(--muted);border-radius:var(--r);display:grid;place-items:center}main.habits-full button.hb-ghost:hover{background:var(--side);color:var(--ink)}
.hb-sub{color:var(--muted);font-size:.85rem}
.hb-sum{margin:.8rem 0 .2rem;display:grid;gap:.35rem}.hb-sum b{font-size:.95rem}.hb-bar{height:.55rem;border-radius:99px;background:var(--side);overflow:hidden}.hb-bar i{display:block;height:100%;background:var(--accent);border-radius:99px;transition:width .3s}
.hb-card{background:var(--card);border:1px solid var(--line);border-radius:var(--r-lg);padding:.75rem .85rem;margin-top:.7rem;--hc:#2f81c7}
.hb-head{display:flex;align-items:center;gap:.6rem}
main.habits-full button.hb-open{flex:1;min-width:0;display:flex;align-items:center;gap:.7rem;text-align:start;background:transparent;border:0;padding:0;color:inherit}
.hb-badge{width:2.5rem;height:2.5rem;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--hc) 22%,transparent);color:var(--hc);flex:none}.hb-badge .ic{width:1.3rem;height:1.3rem}
.hb-txt{min-width:0;display:grid}.hb-name{font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hb-meta{font-size:.78rem;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hb-strip{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:.15rem;margin-top:.65rem}
.hb-cell{display:grid;justify-items:center;gap:.15rem;font-size:.66rem;color:var(--muted);min-width:0}
main.habits-full button.hb-day{width:2rem;height:2rem;padding:0;border-radius:50%;border:2px solid color-mix(in srgb,var(--hc) 50%,transparent)!important;background:transparent;color:var(--ink);font-size:.76rem;display:grid;place-items:center;flex:none}
main.habits-full button.hb-day.big{width:2.7rem;height:2.7rem;font-size:.95rem}
main.habits-full button.hb-day[data-state=part]{background:conic-gradient(var(--hc) var(--p),transparent 0)}
main.habits-full button.hb-day[data-state=done]{background:var(--hc);color:#fff;border-color:var(--hc)!important}
main.habits-full button.hb-day[data-off]{border-style:dashed!important;opacity:.5}
main.habits-full button.hb-day:disabled{opacity:.22;cursor:default}
main.habits-full button.hb-day[data-today]{box-shadow:0 0 0 2px var(--card),0 0 0 3.5px var(--hc)}
.hb-day .ic{width:1.05rem;height:1.05rem;stroke-width:3}
.hb-empty{margin-top:1.2rem;color:var(--muted)}.hb-presets{display:flex;flex-wrap:wrap;gap:.4rem;margin-top:.6rem}
main.habits-full button.hb-chip{border:1px solid var(--line)!important;background:var(--card);border-radius:99px;padding:.3rem .8rem;font-size:.9rem;display:inline-flex;align-items:center;gap:.4rem}main.habits-full button.hb-chip .ic{width:1rem;height:1rem}
main.habits-full button.hb-link{border:0;background:transparent;color:var(--muted);padding:.4rem 0;margin-top:1rem}
.hb-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(7rem,1fr));gap:.6rem;margin-top:.9rem}
.hb-tile{background:var(--card);border:1px solid var(--line);border-radius:var(--r-lg);padding:.6rem .8rem}.hb-tile b{display:block;font-size:1.5rem;line-height:1.2;color:var(--hc)}.hb-tile span{font-size:.78rem;color:var(--muted)}
.hb-mon{display:flex;align-items:center;gap:.4rem;margin-top:1.2rem}.hb-mon h2{flex:1;margin:0;font-size:1rem;text-align:center;text-transform:capitalize}
.hb-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:.3rem;margin-top:.5rem;justify-items:center}.hb-grid>small{color:var(--muted);font-size:.7rem}
.hb-weeks{display:flex;align-items:flex-end;gap:.4rem;height:5.5rem;margin-top:.5rem}.hb-weeks div{flex:1;display:grid;align-items:end;height:100%;justify-items:center;font-size:.65rem;color:var(--muted)}.hb-weeks i{display:block;width:100%;background:var(--hc);border-radius:.3rem .3rem 0 0;min-height:2px;opacity:.85}
.hb-dlg{width:min(26rem,calc(100vw - 1.5rem))}.hb-dlg .hb-icons{margin:0}.hb-dlg .hb-icons button{color:var(--ink)}.hb-dlg .hb-icons button[aria-pressed=true]{background:var(--side);color:var(--accent)}
.hb-dlg .dow{display:flex;gap:.25rem}.hb-dlg .dow button{flex:1;padding:.35rem 0;border:1px solid var(--line)!important;background:transparent;color:var(--muted);border-radius:var(--r);font-size:.8rem}.hb-dlg .dow button[aria-pressed=true]{background:var(--accent);color:var(--bg);border-color:transparent!important}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
const pane=document.createElement('main');pane.className='habits-full';pane.hidden=true;main.after(pane);
const tab=document.createElement('button');tab.type='button';
const ti=document.createElement('span');ti.className='ico';ti.setAttribute('aria-hidden','true');ti.append(iconNode('repeat'));
const tn=document.createElement('span');tn.className='name';tn.textContent='N\u00e1vyky';tab.append(ti,tn);
const PRESETS=[['drop','P\u00edt vodu',8],['bike','Cvi\u010den\u00ed',1],['book','\u010cten\u00ed',1],['sprout','Meditace',1],['bed','J\u00edt sp\u00e1t do 23:00',1]];
const WD=['Ne','Po','\u00dat','St','\u010ct','P\u00e1','So'],MON=['leden','\u00fanor','b\u0159ezen','duben','kv\u011bten','\u010derven','\u010dervenec','srpen','z\u00e1\u0159\u00ed','\u0159\u00edjen','listopad','prosinec'];
let open=false,habits={},view='list',month=new Date(),arch=false,fl={pr:null,tag:''};
const MIME='application/x-enkidu-habits';
const hasTag=(h,t)=>(h.tg||[]).some(x=>x.toLocaleLowerCase('cs')===t.toLocaleLowerCase('cs'));
const say=t=>{const s=document.getElementById('status');if(s)s.textContent=t;};
const pad=n=>String(n).padStart(2,'0');
const K=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x;};
const noon=d=>{const x=d?new Date(d):new Date();x.setHours(12,0,0,0);return x;};
const parse=k=>new Date(k+'T12:00:00');
const cnt=(h,k)=>h.x[k]||0,isDone=(h,k)=>cnt(h,k)>=h.t,due=(h,d)=>h.d.includes(d.getDay());
const save=()=>setHabits(habits);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
const first=h=>{const ks=Object.keys(h.x).sort(),c=K(new Date(h.s||Date.now()));return ks.length&&ks[0]<c?ks[0]:c;};
function stats(h){
 const today=noon(),f=parse(first(h));let run=0,best=0,total=0;
 for(const d=new Date(f);d<=today;d.setDate(d.getDate()+1)){
  const k=K(d),dn=isDone(h,k);if(dn)total++;
  if(dn){run++;best=Math.max(best,run);}else if(due(h,d)&&k!==K(today))run=0;
 }
 let dd=0,dn=0;for(let i=29;i>=0;i--){const x=addD(today,-i);if(x<f)continue;if(due(h,x)){dd++;if(isDone(h,K(x)))dn++;}}
 const ws=addD(today,-((today.getDay()+6)%7));let wd=0,wn=0;
 for(let i=0;i<7;i++){const x=addD(ws,i);if(due(h,x)){wd++;if(isDone(h,K(x)))wn++;}}
 return {cur:run,best,total,rate:dd?Math.round(dn/dd*100):0,wd,wn};
}
const list=arc=>Object.entries(habits).filter(([,h])=>!!h.a===arc&&(fl.pr===null||(h.pr||'')===fl.pr)&&(!fl.tag||hasTag(h,fl.tag))).sort((a,b)=>(a[1].o||0)-(b[1].o||0)||(a[1].s||0)-(b[1].s||0));
function bump(id,k){
 const h=habits[id],c=cnt(h,k);let n;
 if(h.t<=1)n=c>=1?0:1;else n=c>=h.t?0:c+1;
 if(n)h.x[k]=n;else delete h.x[k];
 save();if(n>=h.t&&k===K(noon())){const s=stats(h);say(h.n+' spln\u011bno'+(s.cur>1?', s\u00e9rie '+s.cur+' dn\u00ed v \u0159ad\u011b':'')+'.');}
 render();
}
function dayBtn(id,h,d,big){
 const k=K(d),c=cnt(h,k),today=noon(),b=el('button','hb-day'+(big?' big':''));b.type='button';
 b.dataset.state=c>=h.t?'done':c>0?'part':'';
 if(!due(h,d))b.dataset.off='';if(K(d)===K(today))b.dataset.today='';
 b.style.setProperty('--p',Math.min(1,c/h.t)*360+'deg');
 if(d>today&&K(d)!==K(today))b.disabled=true;
 if(c>=h.t)b.append(iconNode('check'));else b.textContent=h.t>1&&c>0?c+'/'+h.t:big?'':String(d.getDate());
 if(big&&c<h.t&&!b.textContent)b.append(iconNode('check'));
 b.setAttribute('aria-label',h.n+', '+d.getDate()+'. '+(d.getMonth()+1)+'.'+(c>=h.t?' spln\u011bno':''));b.setAttribute('aria-pressed',String(c>=h.t));
 b.onclick=()=>bump(id,k);return b;
}
function card(id,h){
 const s=stats(h),c=el('div','hb-card');c.style.setProperty('--hc',h.c);
 const head=el('div','hb-head'),op=el('button','hb-open');op.type='button';
 const meta=(s.cur?'S\u00e9rie '+s.cur+' dn\u00ed \u00b7 ':'')+s.wn+'/'+s.wd+' tento t\u00fdden'+(h.t>1?' \u00b7 '+h.t+'\u00d7 denn\u011b':'')+(h.pr?' \u00b7 '+h.pr:'')+(h.tg&&h.tg.length?' \u00b7 '+h.tg.map(x=>'#'+x).join(' '):'');
 const nm=el('span','hb-name',h.n);nm.prepend(dot(h.pr));const txt=el('span','hb-txt');txt.append(nm,el('span','hb-meta',meta));
 c.draggable=true;c.ondragstart=ev=>{ev.dataTransfer.setData(MIME,id);ev.dataTransfer.effectAllowed='move';};
 const bd=el('span','hb-badge');bd.append(iconNode(habitIcon(h.e)));
 op.append(bd,txt);op.onclick=()=>{view=id;month=new Date();render();};
 head.append(op,dayBtn(id,h,noon(),true));c.append(head);
 const strip=el('div','hb-strip');
 for(let i=6;i>=0;i--){const d=addD(noon(),-i),cell=el('div','hb-cell');cell.append(el('span','',WD[d.getDay()]),dayBtn(id,h,d,false));strip.append(cell);}
 c.append(strip);return c;
}
function head(title,right){
 const t=el('div','hb-top');t.append(el('h1','',title));if(right)t.append(...right);return t;
}
function renderList(){
 pane.replaceChildren();
 const add=el('button','hb-round');add.type='button';add.append(iconNode('plus'));add.title='Nov\u00fd n\u00e1vyk';add.setAttribute('aria-label','Nov\u00fd n\u00e1vyk');add.onclick=()=>editor();
 pane.append(head('N\u00e1vyky',[add]));
 const act=list(false),today=noon();
 const dueNow=act.filter(([,h])=>due(h,today)),doneNow=dueNow.filter(([,h])=>isDone(h,K(today))).length;
 pane.append(el('p','hb-sub',new Intl.DateTimeFormat('cs-CZ',{weekday:'long',day:'numeric',month:'long'}).format(today)));
 if(fl.pr!==null||fl.tag){
  const fr=el('div','hb-presets');
  if(fl.pr!==null){const b=el('button','hb-chip');b.type='button';b.append(dot(fl.pr),document.createTextNode((fl.pr||'Inbox')+' \u2715'));b.onclick=()=>{fl.pr=null;mark(null);render();};fr.append(b);}
  if(fl.tag){const b=el('button','hb-chip','#'+fl.tag+' \u2715');b.type='button';b.onclick=()=>{fl.tag='';render();};fr.append(b);}
  pane.append(fr);
 }
 if(act.length){
  const sum=el('div','hb-sum'),bar=el('div','hb-bar'),i=el('i');i.style.width=(dueNow.length?doneNow/dueNow.length*100:0)+'%';bar.append(i);
  sum.append(el('b','','Dnes '+doneNow+' z '+dueNow.length),bar);pane.append(sum);
  for(const [id,h] of act)pane.append(card(id,h));
 }else{
  pane.append(el('p','hb-empty','Zat\u00edm \u017e\u00e1dn\u00e9 n\u00e1vyky. Za\u010dni t\u0159eba n\u011bkter\u00fdm z t\u011bchto:'));
  const pr=el('div','hb-presets');
  for(const [e,n,t] of PRESETS){const b=el('button','hb-chip');b.append(iconNode(e),document.createTextNode(n));b.type='button';b.onclick=()=>{const id=uid();habits[id]={n,e,c:COLORS[Object.keys(habits).length%COLORS.length],d:[0,1,2,3,4,5,6],t,a:0,o:Date.now(),s:Date.now(),x:{}};save();render();};pr.append(b);}
  pane.append(pr);
 }
 const ar=list(true);
 if(ar.length){
  const b=el('button','hb-link',(arch?'Skr\u00fdt':'Zobrazit')+' archivovan\u00e9 ('+ar.length+')');b.type='button';b.onclick=()=>{arch=!arch;render();};pane.append(b);
  if(arch)for(const [id,h] of ar){const c=card(id,h);c.style.opacity='.6';pane.append(c);}
 }
}
function renderDetail(){
 pane.replaceChildren();const h=habits[view];if(!h){view='list';return renderList();}
 const back=el('button','hb-ghost','\u2039');back.type='button';back.style.fontSize='1.6rem';back.setAttribute('aria-label','Zp\u011bt');back.onclick=()=>{view='list';render();};
 const ed=el('button','hb-ghost');ed.type='button';ed.append(iconNode('pencil'));ed.setAttribute('aria-label','Upravit');ed.onclick=()=>editor(view);
 const t=head(h.n,[ed]);t.querySelector('h1').prepend(iconNode(habitIcon(h.e)));t.prepend(back);pane.append(t);pane.style.setProperty('--hc',h.c);
 const s=stats(h),tiles=el('div','hb-tiles');tiles.style.setProperty('--hc',h.c);
 for(const [v,l] of [[s.cur,'Aktu\u00e1ln\u00ed s\u00e9rie'],[s.best,'Nejdel\u0161\u00ed s\u00e9rie'],[s.total,'Spln\u011bn\u00fdch dn\u00ed'],[s.rate+' %','Posledn\u00edch 30 dn\u00ed']]){const x=el('div','hb-tile');x.append(el('b','',String(v)),el('span','',l));tiles.append(x);}
 pane.append(tiles);
 const mon=el('div','hb-mon'),pv=el('button','hb-ghost','\u2039'),nx=el('button','hb-ghost','\u203a');pv.type=nx.type='button';
 pv.setAttribute('aria-label','P\u0159edchoz\u00ed m\u011bs\u00edc');nx.setAttribute('aria-label','Dal\u0161\u00ed m\u011bs\u00edc');
 pv.onclick=()=>{month=new Date(month.getFullYear(),month.getMonth()-1,1);render();};nx.onclick=()=>{month=new Date(month.getFullYear(),month.getMonth()+1,1);render();};
 mon.append(pv,el('h2','',MON[month.getMonth()]+' '+month.getFullYear()),nx);pane.append(mon);
 const g=el('div','hb-grid');g.style.setProperty('--hc',h.c);
 for(const i of [1,2,3,4,5,6,0])g.append(el('small','',WD[i]));
 const y=month.getFullYear(),m=month.getMonth(),off=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate();
 for(let i=0;i<off;i++)g.append(el('span'));
 for(let d=1;d<=n;d++)g.append(dayBtn(view,h,new Date(y,m,d,12),false));
 pane.append(g);
 pane.append(el('h2','hb-sub','Posledn\u00edch 8 t\u00fdn\u016f'));
 const wk=el('div','hb-weeks');wk.style.setProperty('--hc',h.c);
 const ws=addD(noon(),-((noon().getDay()+6)%7));
 for(let w=7;w>=0;w--){let dn=0,dd=0;for(let i=0;i<7;i++){const x=addD(ws,-w*7+i);if(x>noon())continue;if(due(h,x)){dd++;if(isDone(h,K(x)))dn++;}}
  const c=el('div');c.title=dn+'/'+dd;const b=el('i');b.style.height=(dd?dn/dd*100:0)+'%';c.append(b);wk.append(c);}
 pane.append(wk);
}
function editor(id,preset){
 const h=id?habits[id]:{n:'',e:'check',c:COLORS[5],d:[0,1,2,3,4,5,6],t:1,pr:preset?preset.pr:(fl.pr||''),tg:preset?preset.tg:(fl.tag?[fl.tag]:[])},v={...h,d:[...h.d]};
 const dlg=el('dialog','hb-dlg'),f=el('form');dlg.append(f);
 f.append(el('h2','',id?'Upravit n\u00e1vyk':'Nov\u00fd n\u00e1vyk'));
 const lab=(t,node)=>{const l=el('label','',t);l.append(node);f.append(l);return l;};
 const name=el('input');name.value=v.n;name.placeholder='Nap\u0159. P\u00edt vodu';name.maxLength=60;lab('N\u00e1zev',name);
 let cur=habitIcon(v.e);
 const row=el('div'),rl=el('span','','Ikona'),grid=el('div','icon-grid hb-icons');
 row.style.cssText='display:grid;gap:.3rem';rl.style.cssText='font-size:.85rem;color:var(--muted)';
 for(const n of PROJECT_ICONS){const b=el('button');b.type='button';b.append(iconNode(n));b.title=n;b.setAttribute('aria-pressed',String(n===cur));b.onclick=()=>{cur=n;grid.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));};grid.append(b);}
 row.append(rl,grid);f.append(row);
 const cr=el('div','color-row');cr.style.margin='0';
 for(const c of COLORS){const b=el('button','swatch');b.type='button';b.style.background=c;b.setAttribute('aria-pressed',String(c===v.c));b.setAttribute('aria-label',c);b.onclick=()=>{v.c=c;cr.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));};cr.append(b);}
 lab('Barva',cr);
 const ps=el('select');for(const p of ['',...projects(),...(v.pr&&!projects().includes(v.pr)?[v.pr]:[])]){const o=el('option','',p||'Inbox');o.value=p;ps.append(o);}ps.value=v.pr||'';ps.onchange=()=>{v.pr=ps.value;};lab('Projekt',ps);
 const dow=el('div','dow');
 for(const i of [1,2,3,4,5,6,0]){const b=el('button','',WD[i]);b.type='button';b.setAttribute('aria-pressed',String(v.d.includes(i)));b.onclick=()=>{v.d=v.d.includes(i)?v.d.filter(x=>x!==i):[...v.d,i];b.setAttribute('aria-pressed',String(v.d.includes(i)));};dow.append(b);}
 lab('Dny v t\u00fddnu',dow);
 const tg=el('input');tg.type='number';tg.min=1;tg.max=99;tg.value=v.t;lab('Kolikr\u00e1t za den (nap\u0159. 8 sklenic)',tg);
 const err=el('p');err.setAttribute('role','alert');f.append(err);
 const act=el('div','actions');
 if(id){const del=el('button','','Smazat');del.type='button';del.dataset.delete='';del.onclick=()=>{if(!confirm('Smazat n\u00e1vyk v\u010detn\u011b historie?'))return;delete habits[id];save();view='list';dlg.close();say('N\u00e1vyk smaz\u00e1n.');render();};
  const ar=el('button','',h.a?'Obnovit':'Archivovat');ar.type='button';ar.onclick=()=>{h.a=h.a?0:1;save();view='list';dlg.close();say(h.a?'N\u00e1vyk archivov\u00e1n.':'N\u00e1vyk obnoven.');render();};act.append(del,ar);}
 const cancel=el('button','','Zru\u0161it');cancel.type='button';cancel.onclick=()=>dlg.close();
 const ok=el('button','','Ulo\u017eit');ok.type='submit';act.append(cancel,ok);f.append(act);
 f.onsubmit=e=>{e.preventDefault();
  const n=name.value.trim();if(!n){err.textContent='Zadej n\u00e1zev n\u00e1vyku.';name.focus();return;}
  if(!v.d.length){err.textContent='Vyber alespo\u0148 jeden den.';return;}
  const t=Math.max(1,Math.min(99,Math.round(Number(tg.value))||1));
  if(id)Object.assign(h,{n,e:cur,c:v.c,d:v.d,t,pr:v.pr||''});
  else habits[uid()]={n,e:cur,c:v.c,d:v.d,t,pr:v.pr||'',tg:v.tg||[],a:0,o:Date.now(),s:Date.now(),x:{}};
  save();dlg.close();render();};
 dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});
 dlg.addEventListener('close',()=>dlg.remove());
 document.body.append(dlg);dlg.showModal();name.focus();
}
function render(){if(!open)return;if(view==='list')renderList();else renderDetail();}
function decorate(){
 const notes=[...nav.children].find(c=>c.matches('button')&&c.querySelector('.name')?.textContent==='Pozn\u00e1mky');
 const cal=[...nav.children].find(c=>c.matches('button')&&c.querySelector('.name')?.textContent==='Kalend\u00e1\u0159');
 const anchor=notes||cal;
 if(anchor){if(tab.previousElementSibling!==anchor)anchor.after(tab);}else if(!tab.isConnected)nav.append(tab);
 if(open){nav.querySelectorAll('[aria-current]').forEach(b=>{if(b!==tab)b.removeAttribute('aria-current');});tab.setAttribute('aria-current','page');}
}
new MutationObserver(decorate).observe(nav,{childList:true});decorate();
function show(on){
 open=on;pane.hidden=!on;
 if(on){habits=getHabits();view='list';main.hidden=true;decorate();if(fl.pr!==null)mark(rowFor(fl.pr));render();document.body.dataset.habits='open';}
 else{tab.removeAttribute('aria-current');document.body.dataset.habits='';mark(null);if(document.body.dataset.calendar!=='open'&&document.body.dataset.notes!=='open')main.hidden=false;}
}
tab.onclick=()=>show(true);
navFilter(nav,()=>open,t=>{
 if(t.kind==='label')fl.tag=t.name;else fl.pr=t.kind==='inbox'?'':t.name;
 view='list';mark(t.row);render();
});
dropOnNav(MIME,(t,id)=>{
 if(!open)return;const h=habits[id];if(!h)return;
 if(t.kind==='label'){
  if(hasTag(h,t.name)){say('N\u00e1vyk u\u017e m\u00e1 \u0161t\u00edtek #'+t.name+'.');return;}
  h.tg=[...(h.tg||[]),t.name];say('\u0160t\u00edtek #'+t.name+' p\u0159id\u00e1n.');
 }else{h.pr=t.kind==='inbox'?'':t.name;say('N\u00e1vyk p\u0159esunut '+(h.pr?'do projektu '+h.pr:'do Inboxu')+'.');}
 save();render();
});
document.addEventListener('enkidu:fab-create',e=>{
 const d=e.detail||{};if(!open||d.kind!=='habit')return;
 fl={pr:d.pr||'',tag:''};mark(rowFor(fl.pr));view='list';render();
 editor(null,{pr:d.pr||'',tg:d.tag?[d.tag]:[]});
});
nav.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b!==tab&&!b.classList.contains('more-btn')&&open)show(false);},true);
}
