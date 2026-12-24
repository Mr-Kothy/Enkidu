export const dayKey = (date = new Date()) => [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-');
export function sidebar(onChange) {
  const main = document.querySelector('main'), heading = main.querySelector('h1');
  const layout = document.createElement('div'), aside = document.createElement('aside'), css = document.createElement('style');
  layout.className = 'enkidu-layout';
  css.textContent = '.enkidu-layout{display:grid;grid-template-columns:14rem minmax(0,1fr);max-width:66rem;margin:auto}.enkidu-layout aside{padding:1rem;border-inline-end:1px solid var(--line,#ddd)}.enkidu-layout main{width:100%;margin:0}.enkidu-layout nav{display:grid;gap:.3rem;margin-top:.7rem}.enkidu-layout nav button{text-align:start;border:0;border-radius:.4rem;background:transparent;color:inherit;overflow-wrap:anywhere}.enkidu-layout nav button[aria-current]{background:color-mix(in srgb,var(--accent,#5542b0) 20%,transparent)}.enkidu-layout nav h2{font-size:.85rem;margin:.75rem 0 0}@media(max-width:700px){.enkidu-layout{grid-template-columns:1fr}.enkidu-layout aside{border-inline-end:0;border-bottom:1px solid var(--line,#ddd)}}';
  document.head.append(css);
  aside.innerHTML = '<details><summary>Menu</summary><nav aria-label="Pohledy úkolů"></nav></details>';
  main.before(layout); layout.append(aside,main);
  const menu = aside.querySelector('details'), summary = aside.querySelector('summary'), nav = aside.querySelector('nav');
  const mobile = matchMedia('(max-width:700px)');
  const sync = () => { menu.open = !mobile.matches; };
  sync(); mobile.addEventListener('change',sync);
  let view = {kind:'inbox',label:'Inbox'};
  return {
    current: () => view,
    refresh(tasks) {
      const focused = nav.contains(document.activeElement);
      const projects = [...new Set(tasks.map(t=>t.project).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'cs'));
      if(view.kind==='project'&&!projects.includes(view.label)) view={kind:'inbox',label:'Inbox'};
      heading.textContent=view.label; nav.replaceChildren();
      const add=(kind,label)=>{
        const button=document.createElement('button'); button.type='button'; button.textContent=label;
        if(kind===view.kind&&label===view.label) button.setAttribute('aria-current','page');
        button.onclick=()=>{view={kind,label}; if(mobile.matches){menu.open=false;summary.focus();} onChange();}; nav.append(button);
      };
      add('inbox','Inbox'); add('today','Dnes'); add('upcoming','Nadcházející'); add('done','Hotové');
      if(projects.length){const title=document.createElement('h2');title.textContent='Projekty';nav.append(title);projects.forEach(label=>add('project',label));}
      if(focused&&menu.open) nav.querySelector('[aria-current]')?.focus();
    }
  };
}
export function taskGroups(tasks, view, today=dayKey()) {
  const open=tasks.filter(t=>!t.done);
  const group=(label,rows)=>({label,rows});
  if(view.kind==='today') return [group('Po termínu',open.filter(t=>t.day&&t.day<today).sort((a,b)=>a.day.localeCompare(b.day))),group('Dnes',open.filter(t=>t.day===today))];
  if(view.kind==='upcoming') return [...new Set(open.filter(t=>t.day>today).map(t=>t.day))].sort().map(day=>group(new Intl.DateTimeFormat('cs-CZ',{dateStyle:'long'}).format(new Date(day+'T12:00:00')),open.filter(t=>t.day===day)));
  if(view.kind==='done') return [group('',tasks.filter(t=>t.done))];
  return [group('',open.filter(t=>view.kind==='project'?t.project===view.label:!t.project))];
}
