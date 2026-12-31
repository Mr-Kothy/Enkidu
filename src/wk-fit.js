import {getCalView,fitState,getVisibleDays} from './prefs.js';
const CSS=`main.cal-full .wk-scroll{overflow-x:auto;overflow-y:auto}
main.cal-full .wk-scroll>.wk-sticky,main.cal-full .wk-scroll>.wk-body{min-width:calc(3.2rem + var(--wk-n,7)*var(--wk-colw,9.5rem))}
main.cal-full .wk-cols{grid-template-columns:repeat(var(--wk-n,7),minmax(var(--wk-colw,9.5rem),1fr))}
main.cal-full .wk-row>div:first-child,main.cal-full .wk-body>.wk-gut{position:sticky;left:0;z-index:5;background:var(--bg)}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
const LANE=22;
let colPx=0,lastFirst='',lastLeft=0,pending=0,busy=false,wantKey='',emitT=0,busyT=0,adjT=0,adjN=0;
function setup(){
 const pane=document.querySelector('main.cal-full'),root=pane?.querySelector('.cal-week'),body=pane?.querySelector('.cal-body');
 if(!(pane&&root&&body))return false;
 const nb=n=>pane.querySelector('.cal-nav [data-shift="'+n+'"]');
 const mode=()=>body.dataset.mode;
 const weekMode=()=>mode()==='week'&&!root.classList.contains('day-mode');
 const dhs=()=>[...root.querySelectorAll('.wk-dh')];
 const colW=()=>root.querySelector('.wk-dh')?.offsetWidth||152;
 const release=()=>{busy=false;clearTimeout(busyT);};
 const applyColW=sc=>{
  if(!weekMode()){if(colPx){root.style.removeProperty('--wk-colw');colPx=0;}return;}
  const rem=parseFloat(getComputedStyle(document.documentElement).fontSize)||16,w=Math.max(rem*6,(sc.clientWidth-3.2*rem)/getVisibleDays());
  if(Math.abs(w-colPx)>.5){colPx=w;root.style.setProperty('--wk-colw',w+'px');}
 };
 const emitView=()=>{
  clearTimeout(emitT);
  emitT=setTimeout(()=>{
   if(!weekMode())return;
   const d=dhs(),w=colW(),k=d[Math.max(0,Math.min(d.length-1,Math.round(lastLeft/w)))]?.dataset.day;
   if(k)document.dispatchEvent(new CustomEvent('enkidu:cal-view',{detail:{key:k}}));
  },220);
 };
 const toKey=(key,smooth)=>{
  const sc=root.querySelector('.wk-scroll'),d=dhs(),i=d.findIndex(x=>x.dataset.day===key);
  if(!sc||i<0)return false;
  sc.scrollTo({left:i*colW(),behavior:smooth?'smooth':'auto'});return true;
 };
 function adjust(){
  const sc=root.querySelector('.wk-scroll'),sticky=sc?.querySelector('.wk-sticky');
  if(!sc||!sticky||pane.hidden)return;
  const cells=[...sticky.querySelectorAll('.wk-adcell')];
  if(!cells.length)return;
  const rem=parseFloat(getComputedStyle(document.documentElement).fontSize)||16,gutW=3.2*rem,w=cells[0].offsetWidth||152;
  const sr=sc.getBoundingClientRect(),ch=root.clientHeight;
  let maxLane=-1;
  for(const b of sticky.querySelectorAll('.wk-bar')){
   const r=b.getBoundingClientRect();
   if(r.right>sr.left+gutW&&r.left<sr.right){const l=Math.round((parseFloat(b.style.top)-3)/LANE);if(l>maxLane)maxLane=l;}
  }
  const spH=(maxLane+1)*LANE;
  for(const sp of sticky.querySelectorAll('.wk-sp'))sp.style.height=spH+'px';
  const i0=Math.max(0,Math.floor(sc.scrollLeft/w)),i1=Math.min(cells.length-1,Math.ceil((sc.scrollLeft+sc.clientWidth-gutW)/w)-1);
  for(const c of cells){c.style.height='';c.style.overflow='';c.style.alignSelf='start';}
  let hv=0;
  for(let i=i0;i<=i1;i++)hv=Math.max(hv,cells[i].offsetHeight);
  hv=Math.max(26,Math.min(hv,Math.floor(ch*0.4)));
  for(const c of cells){c.style.height=hv+'px';c.style.overflow='hidden';}
  const H=sticky.offsetHeight,col=root.querySelector('.wk-col');
  if(!col||!ch)return;
  const v=getCalView(),rangeH=v.only?v.end-v.start:24,cur=Math.round(parseFloat(col.style.height)/rangeH);
  const ht=Math.max(24,Math.min(160,Math.floor((ch-H-2)/rangeH)));
  if(ht!==cur&&adjN<4){
   adjN++;fitState.hours=(ch-110)/(ht+.5);
   document.dispatchEvent(new CustomEvent('enkidu:calendars'));
  }else adjN=0;
 }
 root.addEventListener('scroll',e=>{
  const sc=e.target;if(!sc.classList?.contains('wk-scroll'))return;
  lastLeft=sc.scrollLeft;
  clearTimeout(adjT);adjT=setTimeout(()=>{adjN=0;adjust();},140);
  if(!weekMode()||busy||pending||wantKey)return;
  const n=dhs().length;if(n<14)return;
  const i=lastLeft/colW();
  if(i<5&&nb(-1)){busy=true;pending=7;clearTimeout(busyT);busyT=setTimeout(release,600);nb(-1).click();}
  else if(i>n-12&&nb(1)){busy=true;pending=-7;clearTimeout(busyT);busyT=setTimeout(release,600);nb(1).click();}
  else emitView();
 },true);
 new MutationObserver(()=>{
  const m=mode();
  if(m!=='week'&&m!=='day')return;
  const sc=root.querySelector('.wk-scroll'),d=dhs();
  if(!sc)return;
  applyColW(sc);
  if(weekMode()&&d.length>=14){
   const w=d[0].offsetWidth,first=d[0].dataset.day;
   if(pending){sc.scrollLeft=lastLeft+pending*w;pending=0;lastLeft=sc.scrollLeft;lastFirst=first;release();emitView();}
   else if(wantKey){const i=d.findIndex(x=>x.dataset.day===wantKey);if(i>=0)sc.scrollLeft=i*w;wantKey='';lastLeft=sc.scrollLeft;lastFirst=first;emitView();}
   else if(first!==lastFirst){
    lastFirst=first;wantKey=first;
    const p=nb(-1);if(p){p.click();p.click();}else wantKey='';
    return;
   }
   else sc.scrollLeft=lastLeft;
  }
  adjust();
 }).observe(root,{childList:true});
 new ResizeObserver(()=>{
  const sc=root.querySelector('.wk-scroll');if(!sc||!weekMode())return;
  const old=colPx;applyColW(sc);
  if(old&&colPx&&Math.abs(old-colPx)>.5){sc.scrollLeft=lastLeft*colPx/old;lastLeft=sc.scrollLeft;}
  clearTimeout(adjT);adjT=setTimeout(()=>{adjN=0;adjust();},140);
 }).observe(root);
 const goto=e=>{const k=e.detail?.key;if(!k||!weekMode())return;setTimeout(()=>toKey(k,true),280);};
 document.addEventListener('enkidu:minical-view',goto);
 document.addEventListener('enkidu:cal-goto',goto);
 return true;
}
let tries=0;
const iv=setInterval(()=>{if(setup()||++tries>60)clearInterval(iv);},400);
