import {iconNode} from './icons.js';
const bar=document.querySelector('.enkidu-layout>.tb'),layout=document.querySelector('.enkidu-layout');
if(bar&&layout){
const aside=layout.querySelector(':scope>aside'),settings=aside?.querySelector('.settings-btn');
const toggle=bar.querySelector(':scope>.tb-ic:first-child'),cats=bar.querySelector(':scope>.tb-cats'),search=bar.querySelector('button[aria-label="Hledat"]');
if(toggle&&cats&&search){
const CSS=`@media(min-width:701px){
.tb{display:grid;grid-template-columns:1fr auto 1fr}
.tb-l{display:flex;align-items:center;gap:.6rem;min-width:0}
.tb-r{display:flex;align-items:center;gap:.3rem;justify-content:flex-end}
.tb-cats{justify-self:center;max-width:100%}
html body .enkidu-layout[data-collapsed]{grid-template-columns:0 minmax(0,1fr)}
.enkidu-layout[data-collapsed]>aside,.enkidu-layout[data-collapsed]>.nav-split{display:none}
.tb-date{display:none;color:var(--muted);white-space:nowrap;font-size:.95rem}
.enkidu-layout[data-collapsed] .tb-date{display:inline}
.enkidu-layout:not([data-collapsed]) .tb-gear{display:none!important}
}
@media(max-width:700px){.tb-l,.tb-r{display:contents}.tb-date,.tb-gear{display:none!important}}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
const L=document.createElement('div');L.className='tb-l';
const date=document.createElement('span');date.className='tb-date';
L.append(toggle,date);
const R=document.createElement('div');R.className='tb-r';
const gear=document.createElement('button');gear.type='button';gear.className='tb-ic tb-gear';gear.title='Nastavení';gear.setAttribute('aria-label','Nastavení');gear.append(iconNode('sliders'));
gear.onclick=()=>settings?.click();
R.append(search,gear);
bar.replaceChildren(L,cats,R);
const fmt=new Intl.DateTimeFormat('cs-CZ',{weekday:'long',day:'numeric',month:'long'});
const upd=()=>{date.textContent=fmt.format(new Date());};
upd();setInterval(upd,60000);
}
}
