const UI='enkidu-ui';
const read=()=>{try{const v=JSON.parse(localStorage.getItem(UI)||'{}');return v&&typeof v==='object'?v:{};}catch{return {};}};
const write=u=>{try{localStorage.setItem(UI,JSON.stringify(u));}catch{}};
function apply(u){
 const r=document.documentElement;
 if(u.theme==='catppuccin'){r.dataset.theme='catppuccin';if(u.flavor)r.dataset.flavor=u.flavor;else delete r.dataset.flavor;}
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
 const themeRow=row('Barevné téma',[['Výchozí',''],['Catppuccin','catppuccin']],u0.theme==='catppuccin'?'catppuccin':'',v=>{
  const u=read();if(v)u.theme=v;else{delete u.theme;delete u.flavor;}write(u);apply(u);sync();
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
