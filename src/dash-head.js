const CSS=`html body main.dash-full:not(.pdash) .ds-top>*:not(h1):not(.wx-chip){display:none!important}
html body .wx-chip{border:0;background:transparent;padding:0 .2rem;gap:.55rem;font-size:clamp(1.8rem,3.6vw,2.2rem);font-weight:700;letter-spacing:-.03em;color:var(--ink);line-height:1.2}
html body .wx-chip svg{width:2.4rem;height:2.4rem;stroke-width:1.5}
html body .wx-chip:hover{background:transparent;opacity:.85}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
