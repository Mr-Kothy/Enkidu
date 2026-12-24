const KEY='enkidu-nav-items';
const ITEMS=[['inbox','Inbox'],['today','Dnes'],['nextweek','Další týden'],['upcoming','Nadcházející'],['done','Hotové'],['all','Vše']];
const SECS=[['favorites','Oblíbené'],['projects','Projekty'],['labels','Štítky'],['filters','Filtry']];
const read=()=>{try{const a=JSON.parse(localStorage.getItem(KEY));return new Set(Array.isArray(a)?a:[]);}catch{return new Set();}};
const write=s=>{try{localStorage.setItem(KEY,JSON.stringify([...s]));}catch{}document.dispatchEvent(new Event('enkidu:nav-config'));};
function build(){
 const tabs=document.querySelector('#settings .set-tabs'),body=document.querySelector('#settings .set-body');
 if(!tabs||!body||tabs.dataset.nav)return false;
 tabs.dataset.nav='1';
 const tab=document.createElement('button');tab.type='button';tab.textContent='Navigace';tab.setAttribute('role','tab');tab.id='set-tab-nav';tab.setAttribute('aria-controls','set-pane-nav');tab.setAttribute('aria-selected','false');tab.tabIndex=-1;
 const pane=document.createElement('div');pane.className='set-pane';pane.id='set-pane-nav';pane.setAttribute('role','tabpanel');pane.setAttribute('aria-labelledby','set-tab-nav');pane.hidden=true;
 const group=(title,list)=>{
  const h=document.createElement('h3');h.textContent=title;pane.append(h);
  for(const [id,label] of list){
   const row=document.createElement('label');row.className='set-check';
   const box=document.createElement('input');box.type='checkbox';box.checked=!read().has(id);
   box.onchange=()=>{const s=read();if(box.checked)s.delete(id);else s.add(id);write(s);};
   row.append(box,document.createTextNode(label));pane.append(row);
  }
 };
 const note=document.createElement('p');note.className='set-note';note.textContent='Zaškrtni, co má být v levé liště. Kalendář je vždy nahoře.';pane.append(note);
 group('Pohledy',ITEMS);group('Sekce',SECS);
 const reset=document.createElement('button');reset.type='button';reset.textContent='Zobrazit vše';reset.style.marginTop='.8rem';
 reset.onclick=()=>{write(new Set());pane.querySelectorAll('input').forEach(i=>{i.checked=true;});};
 pane.append(reset);
 tabs.children[0]?.after(tab);body.append(pane);
 tab.onclick=()=>{
  document.querySelectorAll('#settings .set-pane').forEach(p=>{p.hidden=p!==pane;});
  tabs.querySelectorAll('button').forEach(b=>{const on=b===tab;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;});
 };
 tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b!==tab){pane.hidden=true;tab.setAttribute('aria-selected','false');tab.tabIndex=-1;}},true);
 return true;
}
const timer=setInterval(()=>{if(build())clearInterval(timer);},300);
setTimeout(()=>clearInterval(timer),20000);
