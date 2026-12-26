import {iconNode} from './icons.js';
const CSS=`body[data-notes=open] .tb .tb-sort,body[data-journal=open] .tb .tb-sort,body[data-dashboard=open] .tb .tb-sort,body[data-calendar=open] .tb .tb-sort,body[data-habits=open] .tb .tb-sort,body[data-pomo=open] .tb .tb-sort{display:none!important}
.tb .tb-sort[aria-pressed=true]{background:color-mix(in srgb,var(--accent) 18%,transparent);color:var(--accent)}
.sort-menu{min-width:15rem;max-height:calc(100vh - 5rem);overflow:auto}
.sort-menu .vm-sep{height:1px;background:var(--line);margin:.3rem 0}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
function sortIcon(){
 const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
 s.setAttribute('class','ic');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.8');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.setAttribute('aria-hidden','true');
 p.setAttribute('d','M4 6h16M7 12h10M10 18h4');s.append(p);return s;
}
let menu=null,btn=null;
const closeMenu=()=>{menu?.remove();menu=null;};
function build(m){
 const V=window.enkiduView;if(!V)return;
 const st=V.get(),cfg=st.cfg;
 m.replaceChildren();
 const head=t=>{const h=document.createElement('h3');h.textContent=t;m.append(h);};
 const item=(label,on,fn,disabled)=>{
  const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitemcheckbox');b.setAttribute('aria-checked',String(!!on));
  if(on)b.append(iconNode('check'));else{const sp=document.createElement('span');sp.style.cssText='display:inline-block;width:1.1rem;flex:none';b.append(sp);}
  b.append(document.createTextNode(label));if(disabled)b.disabled=true;
  b.onclick=()=>{fn();build(m);sync();};m.append(b);
 };
 const BD=window.enkiduBoard;
 if(BD?.available()){
  head('Rozložení');
  item('Seznam',!BD.isOn(),()=>BD.set(false));
  item('Tabule',BD.isOn(),()=>BD.set(true));
  const sepL=document.createElement('div');sepL.className='vm-sep';m.append(sepL);
 }
 head('Seskupit podle');
 for(const [id,label] of V.GROUPS){if(id==='project'&&st.kind==='project')continue;item(label,cfg.group===id,()=>V.set({group:id}));}
 const sep=document.createElement('div');sep.className='vm-sep';m.append(sep);
 head('Řadit podle');
 for(const [id,label] of V.SORTS)item(label,cfg.sort===id,()=>V.set({sort:id}));
 item('Sestupně',cfg.desc,()=>V.set({desc:!cfg.desc}),cfg.sort==='manual');
 const sep2=document.createElement('div');sep2.className='vm-sep';m.append(sep2);
 const reset=document.createElement('button');reset.type='button';reset.setAttribute('role','menuitem');reset.append(iconNode('x'),document.createTextNode('Obnovit výchozí'));
 reset.onclick=()=>{V.set({group:'none',sort:'manual',desc:false});build(m);sync();};m.append(reset);
}
function open(){
 if(menu){closeMenu();return;}
 const m=document.createElement('div');m.className='ctx-menu ctx2 sort-menu';m.setAttribute('role','menu');
 build(m);m.style.left='0px';m.style.top='0px';document.body.append(m);menu=m;
 const r=btn.getBoundingClientRect(),w=m.offsetWidth;
 m.style.left=Math.max(8,Math.min(r.right-w,innerWidth-w-8))+'px';m.style.top=Math.max(8,r.bottom+4)+'px';
}
function sync(){
 if(!btn)return;
 const s=window.enkiduView?.get?.();
 btn.setAttribute('aria-pressed',String(!!s&&(s.cfg.group!=='none'||s.cfg.sort!=='manual')));
}
function boot(){
 const search=document.querySelector('.tb button[aria-label="Hledat"]');
 if(!search)return false;
 btn=document.createElement('button');btn.type='button';btn.className='tb-ic tb-sort';btn.append(sortIcon());
 btn.title='Zobrazení: rozložení, seskupení a řazení';btn.setAttribute('aria-label','Zobrazení: rozložení, seskupení a řazení');btn.setAttribute('aria-haspopup','menu');
 btn.onclick=e=>{e.stopPropagation();open();};
 search.before(btn);
 document.addEventListener('pointerdown',e=>{if(menu&&!menu.contains(e.target)&&!e.target.closest?.('.tb-sort'))closeMenu();},true);
 document.addEventListener('keydown',e=>{if(menu&&e.key==='Escape')closeMenu();});
 document.querySelector('.enkidu-layout nav')?.addEventListener('click',closeMenu,true);
 addEventListener('resize',closeMenu);
 setInterval(sync,700);sync();
 return true;
}
let tries=0;
const iv=setInterval(()=>{
 const s=document.querySelector('.tb button[aria-label="Hledat"]');
 const ready=s&&(s.parentElement?.classList.contains('tb-r')||tries>10);
 if(ready&&boot()){clearInterval(iv);return;}
 if(++tries>60)clearInterval(iv);
},200);
