const CSS=`html body .enkidu-layout nav .ic-today b{font-size:6.5px!important;top:.42rem;bottom:.05rem}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
function fixSplit(){
 const body=document.querySelector('main.cal-full .cal-body'),sp=body?.querySelector(':scope>.split');
 if(!sp)return;
 const side=body.querySelector(':scope>.cal-side');
 let vis=false;
 if(side&&!body.closest('main')?.hidden){const cs=getComputedStyle(side);vis=cs.display!=='none'&&cs.visibility!=='hidden'&&side.offsetWidth>40;}
 if(!vis){sp.style.display='none';return;}
 sp.style.display='';
 sp.style.right=Math.round(body.getBoundingClientRect().right-side.getBoundingClientRect().left-4)+'px';
}
setInterval(fixSplit,400);
addEventListener('resize',fixSplit);
document.addEventListener('enkidu:calview',fixSplit);
