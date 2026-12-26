const UI='enkidu-ui';
const read=()=>{try{const v=JSON.parse(localStorage.getItem(UI)||'{}');return v&&typeof v==='object'?v:{};}catch{return {};}};
const write=u=>{try{localStorage.setItem(UI,JSON.stringify(u));}catch{}};
const TD=`html[data-theme=todoist]{--bg:light-dark(#ffffff,#1e1e1e);--ink:light-dark(#202020,#f5f5f5);--muted:light-dark(#666666,#a3a3a3);--side:light-dark(#fcfaf8,#282828);--card:light-dark(#ffffff,#2b2b2b);--line:light-dark(#ececec,#3b3b3b);--accent:light-dark(#dc4c3e,#e44332);--danger:light-dark(#d1453b,#ff7066);--ok:light-dark(#299438,#3eb157);--tagc:light-dark(#808080,#a3a3a3);--tag:light-dark(#246fe0,#5297ff);--tag-bg:light-dark(#f1f1f1,#363636)}
html[data-theme=todoist] #tasks .task{--p:light-dark(#808080,#b8b8b8)}
html[data-theme=todoist] #tasks .task[data-priority='1']{--p:light-dark(#d1453b,#ff7066)}
html[data-theme=todoist] #tasks .task[data-priority='2']{--p:light-dark(#eb8909,#ff9a14)}
html[data-theme=todoist] #tasks .task[data-priority='3']{--p:light-dark(#246fe0,#5297ff)}
html[data-theme=todoist] .ic{stroke-width:1.5}
html[data-theme=todoist] .fab,html[data-theme=todoist] .fab .ic{color:#fff}
html[data-theme=todoist] .enkidu-layout nav button:hover{background:light-dark(#f0eeec,#333333)}
html[data-theme=todoist] .enkidu-layout nav button[aria-current]{background:light-dark(#ffefe5,#3a2c29);color:light-dark(#dc4c3e,#ff7066)}
html[data-theme=todoist] .enkidu-layout nav [data-drop=inbox] .ic{color:light-dark(#246fe0,#5297ff)}
html[data-theme=todoist] .enkidu-layout nav [data-drop=today] .ic,html[data-theme=todoist] .enkidu-layout nav [data-drop=today] .ic-today{color:light-dark(#058527,#25b84c)}`;
const tst=document.createElement('style');tst.textContent=TD;document.head.append(tst);
const THEMES=['catppuccin','todoist'];
function apply(u){
 const r=document.documentElement,t=u.theme===undefined?'todoist':u.theme;
 if(t==='catppuccin'){r.dataset.theme='catppuccin';if(u.flavor)r.dataset.flavor=u.flavor;else delete r.dataset.flavor;}
 else if(t==='todoist'){r.dataset.theme='todoist';delete r.dataset.flavor;}
 else{delete r.dataset.theme;delete r.dataset.flavor;}
}
apply(read());
const row=(label,opts,val,fn)=>{
 const r=document.createElement('div');r.className='set-row';
 const s=document.createElement('span');s.textContent=label;
 const sel=document.createElement('select');
 for(const [t,v] of opts){const o=document.createElement('option');o.value=v;o.textContent=t;sel.append(o);}
 sel.value=val;sel.setAttribute('aria-label',label);sel.onchange=()=>fn(sel.value);
 r.append(s,sel);return r;
};
function build(){
 const pane=document.getElementById('set-pane-general');
 const first=pane?.querySelector('.set-row');
 if(!pane||!first||pane.dataset.themed)return false;
 pane.dataset.themed='1';
 const u0=read();
 const themeRow=row('Barevné téma',[['Todoist','todoist'],['Původní','default'],['Catppuccin','catppuccin']],u0.theme===undefined?'todoist':THEMES.includes(u0.theme)?u0.theme:'default',v=>{
  const u=read(),was=u.theme===undefined?'todoist':u.theme;u.theme=v;if(v!=='catppuccin')delete u.flavor;write(u);apply(u);sync();
  if(v==='todoist'||was==='todoist')location.reload();
 });
 const flavorRow=row('Tmavá varianta',[['Mocha','mocha'],['Macchiato','macchiato'],['Frappé','frappe']],u0.flavor||'mocha',v=>{
  const u=read();u.flavor=v;write(u);apply(u);
 });
 const note=document.createElement('p');note.className='set-note';note.textContent='Světlý režim používá Latte, tmavý zvolenou tmavou variantu. Přepíná se v „Barevný režim“.';
 first.after(themeRow,flavorRow,note);
 const sync=()=>{const on=read().theme==='catppuccin';flavorRow.hidden=!on;note.hidden=!on;};
 sync();return true;
}
const timer=setInterval(()=>{if(build())clearInterval(timer);},300);
setTimeout(()=>clearInterval(timer),20000);
