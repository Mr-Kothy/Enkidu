const FONT_URL='https://fonts.googleapis.com/css2?family=Literata:ital,opsz,wght@0,7..72,400..700;1,7..72,400..700&display=swap';
const add=(rel,href,extra)=>{const l=document.createElement('link');l.rel=rel;l.href=href;if(extra)Object.assign(l,extra);document.head.append(l);};
add('preconnect','https://fonts.googleapis.com');
add('preconnect','https://fonts.gstatic.com',{crossOrigin:''});
add('stylesheet',FONT_URL);
const CSS=`:root{--font-read:Literata,Bookerly,Charter,Georgia,'Iowan Old Style',serif}
html body .nt-ed{font-family:var(--font-read);font-size:1.05rem;line-height:1.7;font-optical-sizing:auto}
html body .nt-ed .h{font-family:var(--font-read)}
html body .td-desc{font-family:var(--font-read);font-size:.98rem;line-height:1.65}
html body dialog textarea,html body textarea{font-family:var(--font-read);line-height:1.6}
html body .nt-date{font-family:var(--font-read)}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
