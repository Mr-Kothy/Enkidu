const body=document.body,nav=document.querySelector('.enkidu-layout nav');
if(nav&&!matchMedia('(max-width:700px)').matches){
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const CATS={dashboard:'Dashboard',calendar:'Kalendář',notes:'Poznámky',journal:'Deník',habits:'Návyky'};
const catOf=()=>Object.keys(CATS).find(k=>body.dataset[k]==='open')||'todo';
let lastProj=null,stack=[],idx=0,cur='',ready=false,restoring=false,ignore=0;
function desc(){
 const c=catOf();
 if(c==='todo'){const v=window.enkiduView?.get?.();return v?{c,k:v.kind,l:v.label}:{c};}
 if(c==='dashboard')return {c,p:window.enkiduProjectDash?.isOpen?.()?lastProj:null};
 return {c};
}
const sig=d=>JSON.stringify(d);
const navBtn=name=>[...nav.children].find(x=>x.matches?.('button')&&x.querySelector('.name')?.textContent===name);
const rowBtn=r=>r?.querySelector('button:not(.more-btn):not(.fold-toggle)');
function findTodo(d){
 if(d.k==='inbox')return nav.querySelector(':scope>button[data-drop=inbox]');
 if(d.k==='project')return rowBtn([...nav.querySelectorAll('[data-ctx=project]')].find(r=>r.dataset.name===d.l));
 if(d.k==='label')return rowBtn([...nav.querySelectorAll('[data-ctx=label]')].find(r=>String(r.dataset.name).replace(/^@/,'')===d.l));
 return [...nav.querySelectorAll('button')].find(b=>b.querySelector('.name')?.textContent===d.l);
}
async function restore(d){
 const pd=window.enkiduProjectDash;
 if(d.c==='todo'){findTodo(d)?.click();return;}
 navBtn(CATS[d.c])?.click();
 if(d.c==='dashboard'&&d.p){await wait(250);pd?.open?.(d.p);}
}
function hook(){
 const pd=window.enkiduProjectDash;
 if(!pd||pd.__h)return;
 const o=pd.open;pd.open=n=>{lastProj=n;return o(n);};pd.__h=1;
}
setInterval(()=>{
 hook();
 if(!ready||restoring)return;
 const d=desc(),s=sig(d);
 if(s!==cur){cur=s;idx++;stack.length=idx;stack[idx]=d;history.pushState({n:idx},'');}
},250);
addEventListener('popstate',async e=>{
 if(ignore>0){ignore--;return;}
 const dlg=[...document.querySelectorAll('dialog[open]')].pop();
 if(dlg){dlg.close();ignore=1;history.forward();return;}
 const st=e.state;
 if(!st||st.guard){ignore=1;history.forward();return;}
 if(st.n===idx||!stack[st.n])return;
 idx=st.n;restoring=true;
 try{await restore(stack[idx]);}catch{}
 await wait(500);cur=sig(desc());restoring=false;
});
document.addEventListener('keydown',e=>{
 if(e.key!=='Backspace'||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
 if(e.target.closest?.('input,textarea,select,[contenteditable],dialog')||document.querySelector('dialog[open]'))return;
 e.preventDefault();history.back();
});
let tries=0;
const iv=setInterval(()=>{
 if(window.enkiduView||++tries>30){
  clearInterval(iv);
  history.replaceState({guard:true},'');history.pushState({n:0},'');
  stack=[desc()];cur=sig(stack[0]);idx=0;ready=true;
 }
},200);
}
