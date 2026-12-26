const nav=document.querySelector('.enkidu-layout nav');
const FLAGS=['dashboard','calendar','notes','habits','journal','pomo'];
export const catOf=()=>FLAGS.find(k=>document.body.dataset[k]==='open')||'todo';
export const navBtn=name=>nav?[...nav.children].find(x=>x.matches?.('button')&&x.querySelector('.name')?.textContent===name):null;
const rowBtn=r=>r?.querySelector('button:not(.more-btn):not(.fold-toggle)');
export function findTodo(d){
 if(!nav||!d)return null;
 if(d.kind==='inbox')return nav.querySelector(':scope>button[data-drop=inbox]');
 if(d.kind==='project')return rowBtn([...nav.querySelectorAll('[data-ctx=project]')].find(r=>r.dataset.name===d.label));
 if(d.kind==='label')return rowBtn([...nav.querySelectorAll('[data-ctx=label]')].find(r=>String(r.dataset.name).replace(/^@/,'')===d.label));
 return [...nav.querySelectorAll('button')].find(b=>b.querySelector('.name')?.textContent===d.label)||null;
}
let lastProj=null;
export const lastProject=()=>lastProj;
let tries=0;
const iv=setInterval(()=>{
 const pd=window.enkiduProjectDash;
 if(pd){
  if(!pd.__nu){pd.__nu=1;const o=pd.open;pd.open=function(n){lastProj=n;return o.apply(this,arguments);};}
  clearInterval(iv);
 }else if(++tries>100)clearInterval(iv);
},300);
