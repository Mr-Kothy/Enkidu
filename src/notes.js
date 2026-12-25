import {getNotes,setNotes,getColor} from './prefs.js';
import {dot,mark,rowFor,navFilter,dropOnNav,pickMenu} from './proj.js';
import {iconNode} from './icons.js';
const nav=document.querySelector('.enkidu-layout nav'),main=document.querySelector('main');
export function mountNotes(cfg){
if(!(nav&&main))return;
const CSS=`html .enkidu-layout main.notes-full{max-width:none;margin:0;padding:0;height:100vh;display:grid;grid-template-columns:var(--nl-w,21rem) minmax(0,1fr);min-width:0;min-height:0;position:relative}
.nt-list{display:flex;flex-direction:column;min-height:0;border-inline-end:1px solid var(--line);background:var(--side)}
.nt-top{display:flex;gap:.4rem;padding:.7rem .7rem .4rem}.nt-top input{flex:1;border-radius:99px!important;padding:.4rem .8rem!important}
.nt-top button{width:2.2rem;height:2.2rem;padding:0;border-radius:50%;display:grid;place-items:center;background:var(--accent);color:var(--bg);border:0}.nt-top button .ic{width:1.1rem;height:1.1rem}
.nt-tags{display:flex;flex-wrap:wrap;gap:.3rem;padding:.2rem .7rem .5rem}.nt-tags:empty{display:none}
.nt-chip{display:inline-flex;align-items:center;gap:.3rem;padding:.08rem .6rem;border-radius:99px;font-size:.8rem;background:transparent;color:var(--muted)}.nt-chip[aria-pressed=true]{background:color-mix(in srgb,var(--accent) 20%,transparent);color:var(--accent);border-color:var(--accent)}
.nt-items{flex:1;min-height:0;overflow:auto;padding:0 .4rem 5rem;margin:0;list-style:none}
.nt-item{display:block;width:100%;text-align:start;border:0;border-radius:var(--r);background:transparent;padding:.55rem .7rem;margin:.05rem 0;color:var(--ink)}.nt-item:hover{background:color-mix(in srgb,var(--ink) 6%,transparent)}.nt-item[aria-current=true]{background:color-mix(in srgb,var(--accent) 16%,transparent)}
.nt-item b{display:block;font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.nt-item span{display:block;color:var(--muted);font-size:.82rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.nt-item small{color:var(--muted);font-size:.72rem}
.nt-empty{color:var(--muted);padding:1rem .8rem;font-size:.9rem}
.nt-edit{display:flex;flex-direction:column;min-width:0;min-height:0}
.nt-bar{display:flex;flex-wrap:wrap;align-items:center;gap:.2rem;padding:.5rem .9rem;border-bottom:1px solid var(--line)}
.nt-bar button{min-width:2rem;height:2rem;padding:0 .4rem;border:0;background:transparent;border-radius:var(--r);color:var(--muted);display:inline-grid;place-items:center;font-weight:700}.nt-bar button:hover{background:var(--side);color:var(--ink)}.nt-bar button[aria-pressed=true]{color:var(--accent)}.nt-bar .ic{width:1.1rem;height:1.1rem}
.nt-bar .sp{flex:1}.nt-bar i{width:1px;height:1.2rem;background:var(--line);margin:0 .3rem}
.nt-back{display:none!important}
.nt-scroll{flex:1;min-height:0;overflow:auto}
.nt-ed{max-width:46rem;margin:0 auto;padding:1.6rem 1.6rem 6rem;min-height:100%;outline:0;white-space:pre-wrap;overflow-wrap:anywhere;font-size:1.02rem;line-height:1.65;caret-color:var(--accent);tab-size:2}
.nt-ed .mk{color:var(--muted);opacity:.55;font-weight:400}
.nt-ed .h{font-weight:750;letter-spacing:-.01em;color:var(--ink)}.nt-ed .h1{font-size:1.7rem;line-height:1.3}.nt-ed .h2{font-size:1.35rem}.nt-ed .h3{font-size:1.15rem}.nt-ed .h4,.nt-ed .h5,.nt-ed .h6{font-size:1.02rem}
.nt-ed .b{font-weight:700}.nt-ed .i{font-style:italic}.nt-ed .s{text-decoration:line-through;opacity:.7}
.nt-ed .c{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.92em;background:color-mix(in srgb,var(--ink) 9%,transparent);border-radius:.25rem;padding:.05em .25em}
.nt-ed .cb{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.92em;background:color-mix(in srgb,var(--ink) 7%,transparent)}
.nt-ed .lk{color:var(--accent);text-decoration:underline;text-decoration-color:color-mix(in srgb,var(--accent) 40%,transparent)}
.nt-ed .tg{color:var(--tagc);font-weight:600}
.nt-ed .q{color:var(--muted);border-inline-start:3px solid var(--line);padding-inline-start:.6rem}
.nt-ed .hr{color:var(--muted);letter-spacing:.2em}
.nt-ed .chk{cursor:pointer;color:var(--accent);font-weight:700}.nt-ed .done{text-decoration:line-through;opacity:.55}
.nt-info{padding:.3rem .9rem;border-top:1px solid var(--line);font-size:.78rem;color:var(--muted);display:flex;justify-content:space-between}
.nt-none{display:grid;place-content:center;gap:.8rem;text-align:center;color:var(--muted);height:100%}.nt-none button{justify-self:center;background:var(--accent);color:var(--bg);border:0;padding:.5rem 1.2rem}
.nt-split{position:absolute;top:0;bottom:0;left:calc(var(--nl-w,21rem) - 4px);width:8px;cursor:col-resize;z-index:6;touch-action:none}.nt-split:hover,.nt-split[data-active]{background:color-mix(in srgb,var(--accent) 35%,transparent)}
@media(max-width:700px){html .enkidu-layout main.notes-full{height:calc(100dvh - 3.2rem);grid-template-columns:1fr}.nt-split{display:none}.notes-full[data-v=list] .nt-edit{display:none}.notes-full[data-v=edit] .nt-list{display:none}.nt-back{display:inline-grid!important}.nt-ed{padding:1rem 1rem 6rem}}`;
if(!document.getElementById('nt-css')){const st=document.createElement('style');st.id='nt-css';st.textContent=CSS+'.nt-date{max-width:46rem;margin:1.1rem auto 0;padding:0 1.6rem;font-size:.85rem;color:var(--muted);text-transform:capitalize}.nt-edit .nt-date+.nt-ed{padding-top:.4rem}';document.head.append(st);}
const pane=document.createElement('main');pane.className='notes-full';pane.hidden=true;pane.dataset.v='list';
pane.innerHTML='<section class="nt-list"><div class="nt-top"><input type="search" placeholder="Hledat v pozn\u00e1mk\u00e1ch" aria-label="Hledat v pozn\u00e1mk\u00e1ch" autocomplete="off"><button type="button" class="nt-new" aria-label="Nov\u00e1 pozn\u00e1mka" title="Nov\u00e1 pozn\u00e1mka"></button></div><div class="nt-tags" role="group" aria-label="\u0160t\u00edtky"></div><ul class="nt-items"></ul></section><section class="nt-edit"></section><div class="nt-split" role="separator" aria-orientation="vertical" title="P\u0159eta\u017een\u00edm zm\u011bn\u00ed\u0161 \u0161\u00ed\u0159ku"></div>';
main.after(pane);
const $=s=>pane.querySelector(s);
const searchEl=$('.nt-top input'),newBtn=$('.nt-new'),tagsEl=$('.nt-tags'),itemsEl=$('.nt-items'),editEl=$('.nt-edit'),splitEl=$('.nt-split');
newBtn.append(iconNode('plus'));if(cfg.newLabel){newBtn.title=cfg.newLabel;newBtn.setAttribute('aria-label',cfg.newLabel);}if(cfg.search){searchEl.placeholder=cfg.search;searchEl.setAttribute('aria-label',cfg.search);}
const tab=document.createElement('button');tab.type='button';
const ti=document.createElement('span');ti.className='ico';ti.setAttribute('aria-hidden','true');ti.append(iconNode(cfg.icon));
const tn=document.createElement('span');tn.className='name';tn.textContent=cfg.name;tab.append(ti,tn);
let open=false,notes={},cur=null,filter={tag:'',trash:false,pr:null},q='';
const MIME='application/x-enkidu-'+cfg.flag;
const say=t=>{const s=document.getElementById('status');if(s)s.textContent=t;};
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const load=()=>{notes=cfg.get();};
let saveT=0;const save=()=>{clearTimeout(saveT);saveT=setTimeout(()=>cfg.set(notes),350);};
const strip=l=>l.replace(/^\s*(#{1,6}\s+|[-*+]\s+(\[[ xX]\]\s+)?|\d+\.\s+|>\s*)/,'').replace(/[*_~`]/g,'').trim();
const lines=b=>b.split('\n');
const titleOf=b=>{for(const l of lines(b)){const t=strip(l);if(t&&!/^#[^\s#]/.test(l.trim()))return t;}return 'Nov\u00e1 pozn\u00e1mka';};
const snippetOf=b=>{let seen=false;for(const l of lines(b)){const t=strip(l);if(!t)continue;if(!seen){seen=true;continue;}if(/^(#[\p{L}\p{N}_\/-]+\s*)+$/u.test(t))continue;return t;}return '';};
const tagsOf=b=>{const out=new Set();let code=false;for(const l of lines(b)){if(/^```/.test(l)){code=!code;continue;}if(code)continue;for(const m of l.matchAll(/(^|\s)#([\p{L}\p{N}_][\p{L}\p{N}_\/-]*)/gu))out.add(m[2]);}return [...out];};
const parseKey=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d);};
const dayLabel=k=>{const d=String(k).slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(d)?new Intl.DateTimeFormat('cs-CZ',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(parseKey(d)):k;};
const firstLine=b=>{for(const l of lines(b)){const t=strip(l);if(t&&!/^(#[\p{L}\p{N}_\/-]+\s*)+$/u.test(t))return t;}return '';};
const todayKey=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const fmtD=ms=>{const d=new Date(ms),n=new Date();return d.toDateString()===n.toDateString()?new Intl.DateTimeFormat('cs-CZ',{hour:'2-digit',minute:'2-digit'}).format(d):new Intl.DateTimeFormat('cs-CZ',{day:'numeric',month:'numeric',year:d.getFullYear()===n.getFullYear()?undefined:'numeric'}).format(d);};
/* ---------- list ---------- */
function visible(){
 const ql=q.toLocaleLowerCase('cs');
 return Object.entries(notes).filter(([id,n])=>{
  if(!!n.d!==filter.trash)return false;
  if(filter.pr!==null&&(n.pr||'')!==filter.pr)return false;
  if(filter.tag&&!tagsOf(n.b).some(t=>t===filter.tag||t.startsWith(filter.tag+'/')))return false;
  if(ql&&!n.b.toLocaleLowerCase('cs').includes(ql))return false;
  return true;
 }).sort((a,b)=>cfg.journal?b[0].localeCompare(a[0]):(b[1].p?1:0)-(a[1].p?1:0)||b[1].u-a[1].u);
}
function renderTags(){
 tagsEl.replaceChildren();
 const counts=new Map();let trash=0;
 for(const n of Object.values(notes)){if(n.d){trash++;continue;}for(const t of tagsOf(n.b))counts.set(t,(counts.get(t)||0)+1);}
 const mk=(label,on,fn)=>{const b=document.createElement('button');b.type='button';b.className='nt-chip';b.setAttribute('aria-pressed',String(on));b.textContent=label;b.onclick=fn;tagsEl.append(b);};
 if(filter.pr!==null){const pb=document.createElement('button');pb.type='button';pb.className='nt-chip';pb.setAttribute('aria-pressed','true');pb.append(dot(filter.pr),document.createTextNode((filter.pr||'Inbox')+' \u2715'));pb.onclick=()=>{filter={...filter,pr:null};mark(null);renderList();};tagsEl.append(pb);}
 mk('Vše',!filter.tag&&!filter.trash,()=>{filter={tag:'',trash:false,pr:null};mark(null);renderList();});
 for(const t of [...counts.keys()].sort((a,b)=>a.localeCompare(b,'cs')))mk('#'+t+' '+counts.get(t),filter.tag===t&&!filter.trash,()=>{filter={tag:filter.tag===t?'':t,trash:false,pr:filter.pr};renderList();});
 mk('Koš'+(trash?' '+trash:''),filter.trash,()=>{filter={tag:'',trash:!filter.trash,pr:filter.pr};renderList();});
}
function renderList(){
 renderTags();itemsEl.replaceChildren();
 const rows=visible();
 if(!rows.length){const e=document.createElement('li');e.className='nt-empty';e.textContent=filter.trash?'Koš je pr\u00e1zdn\u00fd.':q?'Nic nenalezeno.':(cfg.empty||'Zat\u00edm \u017e\u00e1dn\u00e9 pozn\u00e1mky. Klikni na \uff0b.');itemsEl.append(e);}
 for(const [id,n] of rows){
  const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.className='nt-item';b.setAttribute('aria-current',String(id===cur));
  const t=document.createElement('b');t.textContent=cfg.journal?dayLabel(id):(n.p?'\ud83d\udccc ':'')+titleOf(n.b);t.prepend(dot(n.pr));
  const s=document.createElement('span');s.textContent=(cfg.journal?firstLine(n.b):snippetOf(n.b))||(cfg.journal?'Pr\u00e1zdn\u00fd z\u00e1znam':'Bez dal\u0161\u00edho textu');
  const d=document.createElement('small');d.textContent=fmtD(n.u)+(n.pr?' \u00b7 '+n.pr:'');
  b.append(t,s,d);b.draggable=true;b.ondragstart=ev=>{ev.dataTransfer.setData(MIME,id);ev.dataTransfer.effectAllowed='move';};b.onclick=()=>{select(id);pane.dataset.v='edit';};li.append(b);itemsEl.append(li);
 }
}
/* ---------- editor rendering ---------- */
const INL=/(`[^`\n]+`)|(\*\*[^*\n]+\*\*)|(__[^_\n]+__)|(~~[^~\n]+~~)|(\*[^*\s][^*\n]*\*)|(\b_[^_\s][^_\n]*_\b)|(\[[^\]\n]+\]\([^)\s]+\))|((?:^|(?<=\s))#[\p{L}\p{N}_][\p{L}\p{N}_\/-]*)/gu;
function inl(s){
 let out='',last=0;
 for(const m of s.matchAll(INL)){
  out+=esc(s.slice(last,m.index));const t=m[0];last=m.index+t.length;
  const wrap=(n,cls)=>'<span class="mk">'+esc(t.slice(0,n))+'</span><span class="'+cls+'">'+esc(t.slice(n,t.length-n))+'</span><span class="mk">'+esc(t.slice(t.length-n))+'</span>';
  if(m[1])out+=wrap(1,'c');else if(m[2]||m[3])out+=wrap(2,'b');else if(m[4])out+=wrap(2,'s');else if(m[5]||m[6])out+=wrap(1,'i');
  else if(m[7]){const k=t.indexOf('](');out+='<span class="mk">[</span><span class="lk" data-url="'+esc(t.slice(k+2,-1))+'">'+esc(t.slice(1,k))+'</span><span class="mk">]('+esc(t.slice(k+2))+'</span>';}
  else out+='<span class="tg">'+esc(t)+'</span>';
 }
 return out+esc(s.slice(last));
}
function lineHtml(l,i,code){
 if(/^```/.test(l))return '<span class="cb">'+esc(l)+'</span>';
 if(code)return '<span class="cb">'+esc(l)+'</span>';
 let m;
 if((m=l.match(/^(#{1,6}) (.*)$/)))return '<span class="h h'+Math.min(m[1].length,6)+'"><span class="mk">'+m[1]+' </span>'+inl(m[2])+'</span>';
 if((m=l.match(/^(\s*)([-*+]) \[( |x|X)\] (.*)$/)))return esc(m[1])+'<span class="mk">'+m[2]+' </span><span class="chk" data-ln="'+i+'">['+m[3]+']</span> <span class="'+(m[3]===' '?'':'done')+'">'+inl(m[4])+'</span>';
 if((m=l.match(/^(\s*)([-*+]) (.*)$/)))return esc(m[1])+'<span class="mk">'+m[2]+' </span>'+inl(m[3]);
 if((m=l.match(/^(\s*)(\d+\.) (.*)$/)))return esc(m[1])+'<span class="mk">'+m[2]+' </span>'+inl(m[3]);
 if((m=l.match(/^> ?(.*)$/)))return '<span class="q"><span class="mk">'+esc(l.slice(0,l.length-m[1].length))+'</span>'+inl(m[1])+'</span>';
 if(/^(-{3,}|\*{3,}|_{3,})$/.test(l))return '<span class="hr">'+esc(l)+'</span>';
 return inl(l);
}
function html(v){
 let code=false;const out=[];
 lines(v).forEach((l,i)=>{const f=/^```/.test(l);out.push(lineHtml(l,i,code&&!f));if(f)code=!code;});
 return out.join('\n')+'\n';
}
/* ---------- editor ---------- */
let ed=null,value='',hist=[],hi=-1,lastPush=0,composing=false,infoEl=null,pinBtn=null;
const readValue=()=>{let t=ed.textContent;if(t.endsWith('\n'))t=t.slice(0,-1);return t;};
function offsetOf(node,off){const r=document.createRange();r.selectNodeContents(ed);try{r.setEnd(node,off);}catch{return 0;}return r.toString().length;}
function getSel(){const s=getSelection();if(!s.rangeCount||!ed.contains(s.anchorNode))return [value.length,value.length];const a=offsetOf(s.anchorNode,s.anchorOffset),b=offsetOf(s.focusNode,s.focusOffset);return [Math.min(a,b),Math.max(a,b)];}
function locate(n){
 const w=document.createTreeWalker(ed,NodeFilter.SHOW_TEXT);let node,acc=0,lastN=null;
 while((node=w.nextNode())){const l=node.data.length;if(n<=acc+l)return [node,n-acc];acc+=l;lastN=node;}
 return lastN?[lastN,lastN.data.length]:[ed,0];
}
function setSel(a,b=a){const [n1,o1]=locate(a),[n2,o2]=locate(b),r=document.createRange();r.setStart(n1,o1);r.setEnd(n2,o2);const s=getSelection();s.removeAllRanges();s.addRange(r);}
function paint(sel){ed.innerHTML=html(value);if(sel)setSel(sel[0],sel[1]);}
function record(sel,group){
 hist=hist.slice(0,hi+1);
 if(group&&Date.now()-lastPush<700&&hi>0){hist[hi]={v:value,s:sel};}
 else{hist.push({v:value,s:sel});hi=hist.length-1;if(hist.length>300){hist.shift();hi--;}}
 lastPush=Date.now();
}
function commit(newVal,sel,group){value=newVal;paint(sel);record(sel,group);persist();}
function persist(){
 const n=notes[cur];if(!n||n.b===value)return;
 n.b=value;n.u=Date.now();save();
 if(infoEl)infoEl.textContent=info();
 renderList();
}
const info=()=>{const w=(value.match(/\S+/g)||[]).length;return w+' slov \u00b7 '+value.length+' znak\u016f';};
function undo(dir){
 const t=hi+dir;if(t<0||t>=hist.length)return;
 hi=t;const h=hist[hi];value=h.v;paint(h.s);lastPush=0;persist();
}
function lineBounds(v,a,b){const s=v.lastIndexOf('\n',a-1)+1;let e=v.indexOf('\n',b);if(e<0)e=v.length;return [s,e];}
function edit(fn){const [a,b]=getSel(),r=fn(value,a,b);if(r)commit(r.v,[r.a,r.b??r.a],false);}
const wrapSel=(l,r=l)=>edit((v,a,b)=>{
 if(a===b)return {v:v.slice(0,a)+l+r+v.slice(b),a:a+l.length};
 if(v.slice(a-l.length,a)===l&&v.slice(b,b+r.length)===r)return {v:v.slice(0,a-l.length)+v.slice(a,b)+v.slice(b+r.length),a:a-l.length,b:b-l.length};
 return {v:v.slice(0,a)+l+v.slice(a,b)+r+v.slice(b),a:a+l.length,b:b+l.length};
});
const prefixLines=(fn)=>edit((v,a,b)=>{const [s,e]=lineBounds(v,a,b),block=v.slice(s,e).split('\n'),out=block.map(fn).join('\n');return {v:v.slice(0,s)+out+v.slice(e),a:s,b:s+out.length};});
const heading=n=>prefixLines(l=>{const m=l.match(/^(#{1,6}) /);const body=l.replace(/^#{1,6} /,'');return m&&m[1].length===n?body:'#'.repeat(n)+' '+body;});
const listify=(mk)=>prefixLines(l=>{if(!l.trim())return l;const body=l.replace(/^(\s*)([-*+] (\[[ xX]\] )?|\d+\. )/,'$1');return body===l?l.replace(/^(\s*)/,'$1'+mk):body;});
const link=()=>edit((v,a,b)=>{const t=v.slice(a,b)||'text';const ins='['+t+'](https://)';return {v:v.slice(0,a)+ins+v.slice(b),a:a+t.length+3,b:a+ins.length-1};});
function enter(){
 edit((v,a,b)=>{
  const [s]=lineBounds(v,a,a),line=v.slice(s,a);
  const m=line.match(/^(\s*)([-*+] \[[ xX]\] |[-*+] |(\d+)\. |> )(.*)$/);
  if(m&&a===b){
   if(!m[4].trim()){return {v:v.slice(0,s)+v.slice(a),a:s};}
   let mk=m[2];if(m[3])mk=(Number(m[3])+1)+'. ';else if(/\[[ xX]\]/.test(mk))mk=mk.replace(/\[[xX]\]/,'[ ]');
   const ins='\n'+m[1]+mk;return {v:v.slice(0,a)+ins+v.slice(b),a:a+ins.length};
  }
  const ind=(line.match(/^\s*/)||[''])[0];
  const ins='\n'+(m?'':ind);return {v:v.slice(0,a)+ins+v.slice(b),a:a+ins.length};
 });
}
function select(id){
 cur=id;renderEditor();renderList();
}
function renderEditor(){
 editEl.replaceChildren();ed=null;
 const n=notes[cur];
 if(!n){const none=document.createElement('div');none.className='nt-none';const p=document.createElement('p');p.textContent='Vyber nebo vytvo\u0159 pozn\u00e1mku.';const b=document.createElement('button');b.type='button';b.textContent='Nov\u00e1 pozn\u00e1mka';b.onclick=create;none.append(p,b);editEl.append(none);return;}
 const bar=document.createElement('div');bar.className='nt-bar';
 const btn=(label,title,fn,cls)=>{const b=document.createElement('button');b.type='button';b.title=title;b.setAttribute('aria-label',title);if(typeof label==='string')b.textContent=label;else b.append(label);b.onmousedown=e=>e.preventDefault();b.onclick=fn;if(cls)b.className=cls;bar.append(b);return b;};
 const sep=()=>{bar.append(document.createElement('i'));};
 const back=btn('\u2039','Zp\u011bt na seznam',()=>{pane.dataset.v='list';},'nt-back');
 if(n.d){
  btn('Obnovit','Obnovit z ko\u0161e',()=>{n.d=0;n.u=Date.now();cfg.set(notes);say('Pozn\u00e1mka obnovena.');cur=null;renderEditor();renderList();});
  btn('Smazat nav\u017edy','Smazat nav\u017edy',()=>{if(!confirm('Smazat poznámku navždy?'))return;delete notes[cur];cfg.set(notes);say('Pozn\u00e1mka smaz\u00e1na.');cur=null;renderEditor();renderList();});
 }else{
  btn('B','Tu\u010dn\u011b (Ctrl+B)',()=>wrapSel('**'));btn('I','Kurz\u00edva (Ctrl+I)',()=>wrapSel('*'));btn('S','P\u0159e\u0161krtnout',()=>wrapSel('~~'));btn('`','K\u00f3d',()=>wrapSel('`'));sep();
  btn('H1','Nadpis 1',()=>heading(1));btn('H2','Nadpis 2',()=>heading(2));btn('H3','Nadpis 3',()=>heading(3));sep();
  btn('\u2022','Odr\u00e1\u017eky',()=>listify('- '));btn('1.','\u010c\u00edslovan\u00fd seznam',()=>listify('1. '));btn('\u2611','\u00dakoly',()=>listify('- [ ] '));btn('\u275d','Citace',()=>prefixLines(l=>l.startsWith('> ')?l.slice(2):'> '+l));btn('\ud83d\udd17','Odkaz (Ctrl+K)',link);
  bar.append(Object.assign(document.createElement('span'),{className:'sp'}));
  const pb=btn(iconNode('folder'),'Projekt: '+(n.pr||'Inbox'),()=>pickMenu(pb,n.pr||'',v=>{n.pr=v;n.u=Date.now();cfg.set(notes);say((cfg.journal?'Z\u00e1znam p\u0159esunut':'Pozn\u00e1mka p\u0159esunuta')+(v?' do projektu '+v:' do Inboxu')+'.');renderEditor();renderList();}));
  if(n.pr)pb.style.color=getColor('p',n.pr)||'';
  if(!cfg.journal){pinBtn=btn(iconNode('star'),'P\u0159ipnout',()=>{n.p=n.p?0:1;n.u=Date.now();cfg.set(notes);pinBtn.setAttribute('aria-pressed',String(!!n.p));say(n.p?'Pozn\u00e1mka p\u0159ipnuta.':'Pozn\u00e1mka odepnuta.');renderList();});
  pinBtn.setAttribute('aria-pressed',String(!!n.p));}
  btn(iconNode('copy'),'Zkop\u00edrovat jako Markdown',()=>{navigator.clipboard?.writeText(value);say('Markdown zkop\u00edrov\u00e1n.');});
  btn(iconNode('trash'),'P\u0159esunout do ko\u0161e',()=>{n.d=1;n.u=Date.now();cfg.set(notes);say('Pozn\u00e1mka p\u0159esunuta do ko\u0161e.');cur=null;pane.dataset.v='list';renderEditor();renderList();});
 }
 const sc=document.createElement('div');sc.className='nt-scroll';
 ed=document.createElement('div');ed.className='nt-ed';
 ed.setAttribute('contenteditable',n.d?'false':'plaintext-only');if(!n.d&&ed.contentEditable!=='plaintext-only')ed.setAttribute('contenteditable','true');
 ed.setAttribute('role','textbox');ed.setAttribute('aria-multiline','true');ed.setAttribute('aria-label','Text pozn\u00e1mky');ed.spellcheck=true;
 value=n.b;hist=[{v:value,s:[value.length,value.length]}];hi=0;lastPush=0;
 ed.innerHTML=html(value);
 if(cfg.journal){const dh=document.createElement('div');dh.className='nt-date';dh.textContent=dayLabel(cur)+(cur.slice(0,10)===todayKey()?' \u00b7 dnes':'');sc.append(dh);}
 sc.append(ed);
 sc.addEventListener('mousedown',e=>{if(e.target===sc)setTimeout(()=>{ed.focus();setSel(value.length);},0);});
 infoEl=document.createElement('span');infoEl.textContent=info();
 const when=document.createElement('span');when.textContent='Upraveno '+new Intl.DateTimeFormat('cs-CZ',{dateStyle:'medium',timeStyle:'short'}).format(new Date(n.u));
 const wrap=document.createElement('div');wrap.className='nt-info';wrap.append(infoEl,when);
 editEl.append(bar,sc,wrap);
 ed.addEventListener('compositionstart',()=>{composing=true;});
 ed.addEventListener('compositionend',()=>{composing=false;onInput();});
 ed.addEventListener('input',()=>{if(!composing)onInput();});
 ed.addEventListener('beforeinput',e=>{
  if(e.inputType==='historyUndo'){e.preventDefault();undo(-1);}
  else if(e.inputType==='historyRedo'){e.preventDefault();undo(1);}
  else if(e.inputType==='insertParagraph'||e.inputType==='insertLineBreak'){e.preventDefault();enter();}
  else if(e.inputType==='insertFromPaste'||e.inputType==='insertFromDrop'){e.preventDefault();const t=e.dataTransfer?.getData('text/plain')||'';if(t)edit((v,a,b)=>({v:v.slice(0,a)+t+v.slice(b),a:a+t.length}));}
 });
 ed.addEventListener('paste',e=>{e.preventDefault();const t=e.clipboardData?.getData('text/plain')||'';if(t)edit((v,a,b)=>({v:v.slice(0,a)+t+v.slice(b),a:a+t.length}));});
 ed.addEventListener('keydown',e=>{
  const mod=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
  if(mod&&k==='b'){e.preventDefault();wrapSel('**');}
  else if(mod&&k==='i'){e.preventDefault();wrapSel('*');}
  else if(mod&&k==='k'){e.preventDefault();link();}
  else if(mod&&k==='z'){e.preventDefault();undo(e.shiftKey?1:-1);}
  else if(mod&&k==='y'){e.preventDefault();undo(1);}
  else if(e.key==='Enter'&&!e.shiftKey&&!mod&&!composing){e.preventDefault();enter();}
  else if(e.key==='Tab'&&!mod){
   e.preventDefault();
   if(e.shiftKey)prefixLines(l=>l.replace(/^( {1,2}|\t)/,''));
   else edit((v,a,b)=>{const m=v.slice(lineBounds(v,a,a)[0],a).match(/^\s*([-*+] |\d+\. )/);if(m&&a===b)return {v:v.slice(0,lineBounds(v,a,a)[0])+'  '+v.slice(lineBounds(v,a,a)[0]),a:a+2};return {v:v.slice(0,a)+'  '+v.slice(b),a:a+2};});
  }
 });
 ed.addEventListener('mousedown',e=>{if(e.target.closest?.('.chk')){e.preventDefault();toggleChk(+e.target.dataset.ln);}});
 ed.addEventListener('click',e=>{const l=e.target.closest?.('.lk');if(l&&(e.ctrlKey||e.metaKey)){const u=l.dataset.url;if(/^https?:\/\//i.test(u))window.open(u,'_blank','noopener');}});
 if(!n.d&&!n.b)setTimeout(()=>ed.focus(),0);
}
function onInput(){
 const sel=getSel(),nv=readValue();
 if(nv===value)return;
 value=nv;paint(sel);record(sel,true);persist();
}
function toggleChk(i){
 const ls=lines(value),m=ls[i]?.match(/^(\s*[-*+] )\[( |x|X)\](.*)$/);if(!m)return;
 const [a,b]=getSel();ls[i]=m[1]+(m[2]===' '?'[x]':'[ ]')+m[3];commit(ls.join('\n'),[a,b],false);
}
const prOf=()=>filter.pr||'';
const addTagText=(b,tag)=>(b.trim()?b.replace(/\s+$/,'')+'\n\n':'')+'#'+tag;
function openDay(day,pr=prOf(),tag=''){
 const now=Date.now(),key=String(day).slice(0,10)+(pr?'@'+pr:'');
 if(!notes[key])notes[key]={b:tag?'\n\n#'+tag:'',p:0,d:0,c:now,u:now,pr};
 else{if(notes[key].d)notes[key].d=0;if(tag&&!tagsOf(notes[key].b).some(x=>x.toLocaleLowerCase('cs')===tag.toLocaleLowerCase('cs')))notes[key].b=addTagText(notes[key].b,tag);}
 filter={...filter,tag:'',trash:false};q='';searchEl.value='';cfg.set(notes);
 select(key);pane.dataset.v='edit';
 setTimeout(()=>{if(ed){ed.focus();setSel(value.length);}},0);
}
function createWith(pr,tag){
 if(cfg.journal)return openDay(todayKey(),pr,tag);
 const id=uid(),now=Date.now();
 notes[id]={b:tag?'\n\n#'+tag:'',p:0,d:0,c:now,u:now,pr};
 filter.trash=false;cfg.set(notes);
 select(id);pane.dataset.v='edit';
 setTimeout(()=>{if(ed){ed.focus();setSel(0);}},0);
}
function create(){return createWith(prOf(),filter.tag);}
newBtn.onclick=()=>create();
searchEl.addEventListener('input',()=>{q=searchEl.value.trim();renderList();});
/* ---------- split ---------- */
try{const v=localStorage.getItem('enkidu-nl-w');if(v&&/^\d+px$/.test(v))pane.style.setProperty('--nl-w',v);}catch{}
splitEl.addEventListener('pointerdown',e=>{
 e.preventDefault();try{splitEl.setPointerCapture(e.pointerId);}catch{}splitEl.dataset.active='';
 const move=ev=>{const r=pane.getBoundingClientRect(),w=Math.max(200,Math.min(ev.clientX-r.left,r.width*0.6));pane.style.setProperty('--nl-w',Math.round(w)+'px');};
 const up=()=>{splitEl.removeEventListener('pointermove',move);splitEl.removeEventListener('pointerup',up);splitEl.removeAttribute('data-active');try{localStorage.setItem('enkidu-nl-w',pane.style.getPropertyValue('--nl-w'));}catch{}};
 splitEl.addEventListener('pointermove',move);splitEl.addEventListener('pointerup',up);
});
/* ---------- nav integration ---------- */
function decorate(){
 let calTab=null;for(const nm of cfg.after){calTab=[...nav.children].find(c=>c.matches('button')&&c.querySelector('.name')?.textContent===nm);if(calTab)break;}
 if(calTab){if(tab.previousElementSibling!==calTab)calTab.after(tab);}else if(!tab.isConnected)nav.append(tab);
 if(open){nav.querySelectorAll('[aria-current]').forEach(b=>{if(b!==tab)b.removeAttribute('aria-current');});tab.setAttribute('aria-current','page');}
}
new MutationObserver(decorate).observe(nav,{childList:true});decorate();
function show(on){
 open=on;pane.hidden=!on;
 if(on){pane.dataset.v='list';main.hidden=true;load();if(filter.pr!==null)mark(rowFor(filter.pr));if(cur&&!notes[cur])cur=null;if(!cur){const r=visible();if(r.length)cur=r[0][0];}renderList();renderEditor();decorate();document.body.dataset[cfg.flag]='open';}
 else{tab.removeAttribute('aria-current');document.body.dataset[cfg.flag]='';mark(null);if(document.body.dataset.calendar!=='open')main.hidden=false;}
}
tab.onclick=()=>show(true);
if(cfg.journal)document.addEventListener('enkidu:minical-pick',e=>{if(!open)return;e.preventDefault();load();{const k=String(e.detail.key);openDay(k,k.length>10?k.slice(11):prOf());}});
navFilter(nav,()=>open,t=>{
 if(t.kind==='label')filter={...filter,tag:t.name,trash:false};
 else filter={...filter,pr:t.kind==='inbox'?'':t.name,trash:false};
 mark(t.row);pane.dataset.v='list';renderList();
});
dropOnNav(MIME,(t,id)=>{
 if(!open)return;const n=notes[id];if(!n)return;
 const noun=cfg.journal?'Z\u00e1znam':'Pozn\u00e1mka';
 if(t.kind==='label'){
  if(tagsOf(n.b).some(x=>x.toLocaleLowerCase('cs')===t.name.toLocaleLowerCase('cs'))){say(noun+' u\u017e m\u00e1 \u0161t\u00edtek #'+t.name+'.');return;}
  n.b=addTagText(n.b,t.name);say('\u0160t\u00edtek #'+t.name+' p\u0159id\u00e1n.');
 }else{n.pr=t.kind==='inbox'?'':t.name;say(noun+(cfg.journal?' p\u0159esunut':' p\u0159esunuta')+(n.pr?' do projektu '+n.pr:' do Inboxu')+'.');}
 n.u=Date.now();cfg.set(notes);
 if(id===cur){value=n.b;renderEditor();}
 renderList();
});
document.addEventListener('enkidu:fab-create',e=>{
 const d=e.detail||{};if(!open||d.kind!==(cfg.journal?'journal':'note'))return;
 load();filter={...filter,tag:'',trash:false,pr:d.pr||''};mark(rowFor(filter.pr));q='';searchEl.value='';
 createWith(d.pr||'',d.tag||'');
});
nav.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b!==tab&&!b.classList.contains('more-btn')&&open)show(false);},true);
window.addEventListener('beforeunload',()=>{if(open)clearTimeout(saveT),cfg.set(notes);});
}
mountNotes({name:'Pozn\u00e1mky',icon:'book',flag:'notes',get:getNotes,set:setNotes,after:['Kalend\u00e1\u0159']});
