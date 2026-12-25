const nav=document.querySelector('.enkidu-layout nav');
if(nav){
const CSS=`.ic-today{position:relative;display:inline-grid;place-items:center;width:1.2rem;height:1.2rem;flex:none}
.ic-today svg{width:100%;height:100%}
.ic-today b{position:absolute;left:0;right:0;bottom:.1rem;top:.32rem;display:grid;place-items:center;font-size:.36rem;font-weight:800;line-height:1;font-variant-numeric:tabular-nums;letter-spacing:-.02em}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
function decorate(){
 const b=[...nav.querySelectorAll(':scope>button')].find(x=>x.querySelector('.name')?.textContent==='Dnes');
 if(!b)return;
 const day=String(new Date().getDate());
 let w=b.querySelector('.ic-today');
 if(w){if(w.dataset.d!==day){w.dataset.d=day;w.querySelector('b').textContent=day;}return;}
 const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg');
 s.setAttribute('class','ic');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.8');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.setAttribute('aria-hidden','true');
 const r=document.createElementNS(ns,'rect');r.setAttribute('x','3');r.setAttribute('y','4.5');r.setAttribute('width','18');r.setAttribute('height','16.5');r.setAttribute('rx','3');
 const p=document.createElementNS(ns,'path');p.setAttribute('d','M3 9.5h18M8 2.5v4M16 2.5v4');
 s.append(r,p);
 w=document.createElement('span');w.className='ic-today';w.dataset.d=day;
 const n=document.createElement('b');n.textContent=day;w.append(s,n);
 const ico=b.querySelector('.ico');
 if(ico)ico.replaceChildren(w);
 else{b.querySelectorAll(':scope>svg.ic,:scope>.ic').forEach(x=>x.remove());b.prepend(w);}
}
new MutationObserver(decorate).observe(nav,{childList:true});
setInterval(decorate,60000);
decorate();
}
