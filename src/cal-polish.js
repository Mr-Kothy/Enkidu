const CSS=`html body .enkidu-layout nav .ic-today b{font-size:6.5px!important;top:.42rem;bottom:.05rem}
html body .proj-note .pn-view[data-empty]{font-size:0;color:transparent;min-height:2.2rem}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
let lastRight='',lastDisp='';
function fixSplit(){
 if(document.querySelector('.fab.dragging'))return;
 const body=document.querySelector('main.cal-full .cal-body'),sp=body?.querySelector(':scope>.split');
 if(!sp)return;
 const main=body.closest('main');
 if(main?.hidden)return;
 const side=body.querySelector(':scope>.cal-side');
 let vis=false;
 if(side){const cs=getComputedStyle(side);vis=cs.display!=='none'&&cs.visibility!=='hidden'&&side.offsetWidth>40;}
 const disp=vis?'':'none';
 if(disp!==lastDisp){sp.style.display=disp;lastDisp=disp;}
 if(!vis)return;
 const right=Math.round(body.getBoundingClientRect().right-side.getBoundingClientRect().left-4)+'px';
 if(right!==lastRight){sp.style.right=right;lastRight=right;}
}
setInterval(fixSplit,500);
addEventListener('resize',fixSplit);
document.addEventListener('enkidu:calview',fixSplit);
