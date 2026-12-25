const CSS=`main.cal-full .wk-scroll{overflow-x:auto;overflow-y:auto}
main.cal-full .wk-scroll>.wk-sticky,main.cal-full .wk-scroll>.wk-body{min-width:calc(3.2rem + var(--wk-n,7)*var(--wk-colw,9.5rem))}
main.cal-full .wk-cols{grid-template-columns:repeat(var(--wk-n,7),minmax(var(--wk-colw,9.5rem),1fr))}
main.cal-full .wk-row>div:first-child,main.cal-full .wk-body>.wk-gut{position:sticky;left:0;z-index:5;background:var(--bg)}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
let lastFirst='',lastLeft=0;
function setup(){
 const root=document.querySelector('main.cal-full .cal-week');
 if(!root)return false;
 root.addEventListener('scroll',e=>{if(e.target.classList?.contains('wk-scroll'))lastLeft=e.target.scrollLeft;},true);
 new MutationObserver(()=>{
  const sc=root.querySelector('.wk-scroll');if(!sc)return;
  const first=root.querySelector('.wk-dh')?.dataset.day||'';
  if(first===lastFirst){sc.scrollLeft=lastLeft;return;}
  lastFirst=first;
  const t=root.querySelector('.wk-dh[data-today]')||root.querySelector('.wk-dh[data-selected]');
  if(!t){sc.scrollLeft=0;lastLeft=0;return;}
  const target=t.getBoundingClientRect().left-sc.getBoundingClientRect().left+sc.scrollLeft-(sc.clientWidth-t.offsetWidth)/2;
  sc.scrollLeft=Math.max(0,target);lastLeft=sc.scrollLeft;
 }).observe(root,{childList:true});
 return true;
}
let tries=0;
const iv=setInterval(()=>{if(setup()||++tries>60)clearInterval(iv);},400);
