const layout=document.querySelector('.enkidu-layout');
const aside=layout?.querySelector(':scope>aside'),bar=layout?.querySelector(':scope>.tb');
if(layout&&aside){
const mq=matchMedia('(max-width:700px)');
const CSS=`@media(max-width:700px){
html,body{overscroll-behavior-x:none}
html:root{--tb:0px}
html body .enkidu-layout>.tb{position:fixed;top:var(--ab);left:0;right:0;z-index:25;height:3.3rem;transform:translateY(-130%);opacity:0;pointer-events:none;transition:transform .22s cubic-bezier(.2,.8,.2,1),opacity .18s ease;box-shadow:0 10px 24px rgb(0 0 0/.25)}
html body .enkidu-layout[data-cats-open]>.tb{transform:none;opacity:1;pointer-events:auto}
html body .enkidu-layout>aside>.mob-toggle{display:inline-flex;align-items:center;justify-content:center;flex:none;width:2.4rem;height:2.4rem;padding:0;border:0;background:transparent;color:var(--ink);border-radius:var(--r);position:relative;z-index:3}
html body .enkidu-layout>aside>.mob-toggle .ic{width:1.3rem;height:1.3rem}
html body .enkidu-layout .mob-date{pointer-events:auto;cursor:pointer;display:flex;align-items:center;gap:.4rem;z-index:2;padding:.3rem .6rem;border-radius:99px;-webkit-tap-highlight-color:transparent}
html body .enkidu-layout .mob-date::after{content:'';width:.42rem;height:.42rem;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg) translateY(-2px);transition:transform .2s ease;opacity:.7}
html body .enkidu-layout[data-cats-open] .mob-date::after{transform:rotate(-135deg) translate(-1px,-1px)}
html body .enkidu-layout[data-cats-open] .mob-date{background:var(--side)}
}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
const LABEL='Skrýt nebo zobrazit levý panel';
function place(){
 const t=bar?.querySelector('button[aria-label="'+LABEL+'"]')||aside.querySelector('.mob-toggle');
 if(!t)return;
 if(mq.matches){if(t.parentElement!==aside){t.classList.add('mob-toggle');aside.prepend(t);}}
 else if(t.parentElement===aside&&bar){t.classList.remove('mob-toggle');(bar.querySelector('.tb-l')||bar).prepend(t);layout.removeAttribute('data-cats-open');}
}
mq.addEventListener?.('change',place);
const date=()=>aside.querySelector('.mob-date');
const close=()=>{layout.removeAttribute('data-cats-open');date()?.setAttribute('aria-expanded','false');};
function wire(){
 const d=date();if(!d||d.dataset.mb)return;
 d.dataset.mb='1';d.removeAttribute('aria-hidden');d.setAttribute('role','button');d.tabIndex=0;d.setAttribute('aria-expanded','false');d.setAttribute('aria-label','Kategorie');
 const tog=()=>{const on=layout.toggleAttribute('data-cats-open');d.setAttribute('aria-expanded',String(on));};
 d.addEventListener('click',e=>{e.stopPropagation();tog();});
 d.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tog();}});
}
document.addEventListener('click',e=>{
 if(!layout.hasAttribute('data-cats-open'))return;
 if(e.target.closest?.('.mob-date'))return;
 if(e.target.closest?.('.tb-cat')){setTimeout(close,120);return;}
 if(!e.target.closest?.('.enkidu-layout>.tb'))close();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
let n=0;
const iv=setInterval(()=>{place();wire();if(++n>40)clearInterval(iv);},250);
new MutationObserver(()=>{place();wire();}).observe(aside,{childList:true});
place();wire();
}
