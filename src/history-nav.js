import {catOf,navBtn,findTodo,lastProject} from './nav-util.js';
const body=document.body,nav=document.querySelector('.enkidu-layout nav');
if(nav&&!matchMedia('(max-width:700px)').matches){
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const CATS={dashboard:'Dashboard',calendar:'Kalend\u00e1\u0159',notes:'Pozn\u00e1mky',journal:'Den\u00edk',habits:'N\u00e1vyky',pomo:'Pomo'};
let stack=[],idx=0,cur='',ready=false,restoring=false,ignore=0;
function desc(){
 const c=catOf();
 if(c==='todo'){const v=window.enkiduView?.get?.();return v?{c,k:v.kind,l:v.label}:{c};}
 if(c==='dashboard')return {c,p:window.enkiduProjectDash?.isOpen?.()?lastProject():null};
 return {c};
}
const sig=d=>JSON.stringify(d);
async function restore(d){
 if(d.c==='todo'){findTodo({kind:d.k,label:d.l})?.click();return;}
 navBtn(CATS[d.c])?.click();
 if(d.c==='dashboard'&&d.p){await wait(250);window.enkiduProjectDash?.open?.(d.p);}
}
setInterval(()=>{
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
