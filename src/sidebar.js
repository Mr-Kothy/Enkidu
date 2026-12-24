export const dayKey = (date = new Date()) => [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-');
const ICONS = ['#','🏠','💼','📚','🛒','✈️','💡','🎯','❤️','🧾','🚗','🎮','🛠️','📞','🎓','💪','🍽️','🌱','⭐','📁','☕'];
const ICON_KEY = 'enkidu-project-icons';
function loadIcons() {
  try { const all = JSON.parse(localStorage.getItem(ICON_KEY)); return all && typeof all === 'object' && !Array.isArray(all) ? all : {}; } catch { return {}; }
}
function saveIcon(name, icon) {
  const all = loadIcons();
  if (icon === '#') delete all[name]; else all[name] = icon;
  try { localStorage.setItem(ICON_KEY, JSON.stringify(all)); } catch {}
}
export function sidebar(onChange, onAddProject = () => {}, onAddTask = () => {}) {
  const main = document.querySelector('main'), heading = main.querySelector('h1');
  const layout = document.createElement('div'), aside = document.createElement('aside');
  layout.className = 'enkidu-layout';
  aside.innerHTML = `<details><summary aria-label='Levá navigace'><span aria-hidden='true'>☰</span><span class='brand'>Enkidu</span></summary><nav aria-label='Pohledy úkolů'></nav></details><button type='button' class='settings-btn' aria-label='Nastavení' title='Nastavení'>⚙</button>`;
  main.before(layout); layout.append(aside, main);
  const menu = aside.querySelector('details'), summary = aside.querySelector('summary'), nav = aside.querySelector('nav');
  const mobile = matchMedia('(max-width:700px)');
  const key = 'enkidu-sidebar-collapsed';
  let collapsed = false;
  try { collapsed = localStorage.getItem(key) === '1'; } catch {}
  const sync = () => { menu.open = !mobile.matches && !collapsed; layout.toggleAttribute('data-collapsed', !mobile.matches && collapsed); };
  sync(); mobile.addEventListener('change', sync);
  menu.addEventListener('toggle', () => {
    if (mobile.matches) return;
    collapsed = !menu.open;
    layout.toggleAttribute('data-collapsed', collapsed);
    try { localStorage.setItem(key, collapsed ? '1' : '0'); } catch {}
  });
  aside.addEventListener('keydown', e => {
    if (e.key === 'Escape' && mobile.matches && menu.open) { menu.open = false; summary.focus(); }
  });
  aside.querySelector('.settings-btn').onclick = () => { const settings = document.getElementById('settings'); if (settings && !settings.open) settings.showModal(); };
  const picker = document.createElement('dialog');
  picker.className = 'icon-picker'; picker.setAttribute('aria-label', 'Vyber ikonu projektu');
  picker.innerHTML = `<div class='icon-grid'></div><button type='button' data-close>Zavřít</button>`;
  document.body.append(picker);
  picker.querySelector('[data-close]').onclick = () => picker.close();
  const openPicker = name => {
    const grid = picker.querySelector('.icon-grid'); grid.replaceChildren();
    for (const icon of ICONS) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = icon; b.setAttribute('aria-label', 'Ikona ' + icon);
      b.onclick = () => { saveIcon(name, icon); picker.close(); onChange(); };
      grid.append(b);
    }
    picker.showModal();
  };
  let view = {kind:'inbox',label:'Inbox'};
  return {
    current: () => view,
    refresh(tasks, saved = []) {
      const focused = nav.contains(document.activeElement);
      const today = dayKey(), open = tasks.filter(t => !t.done), icons = loadIcons();
      const projects = [...new Set([...tasks.map(t=>t.project), ...saved].filter(Boolean))].sort((a,b)=>a.localeCompare(b,'cs'));
      if (view.kind==='project' && !projects.includes(view.label)) view = {kind:'inbox',label:'Inbox'};
      const labelMap = new Map();
      for (const t of tasks) for (const raw of t.tags || []) {
        const name = String(raw).replace(/^@/, '').trim(); if (!name) continue;
        const k = name.toLocaleLowerCase('cs'), entry = labelMap.get(k) || {name, count: 0};
        if (!t.done) entry.count++; labelMap.set(k, entry);
      }
      const labels = [...labelMap.values()].sort((a,b)=>a.name.localeCompare(b.name,'cs'));
      if (view.kind==='label' && !labelMap.has(view.label.toLocaleLowerCase('cs'))) view = {kind:'inbox',label:'Inbox'};
      heading.replaceChildren();
      if (view.kind === 'project') {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'title-icon';
        b.textContent = icons[view.label] || '#'; b.setAttribute('aria-label', 'Změnit ikonu projektu'); b.onclick = () => openPicker(view.label);
        heading.append(b);
      }
      heading.append(view.kind === 'label' ? '@' + view.label : view.label);
      nav.replaceChildren();
      const addTask = document.createElement('button');
      addTask.type = 'button'; addTask.className = 'add-task';
      addTask.innerHTML = `<span class='ico' aria-hidden='true'>＋</span><span class='name'>Přidat úkol</span>`;
      addTask.onclick = () => { if (mobile.matches) { menu.open = false; summary.focus(); } onAddTask(); };
      nav.append(addTask);
      const add = (kind, label, icon, count) => {
        const button = document.createElement('button'); button.type = 'button';
        const ico = document.createElement('span'), name = document.createElement('span');
        ico.className = 'ico'; ico.setAttribute('aria-hidden', 'true'); ico.textContent = icon;
        name.className = 'name'; name.textContent = label; button.append(ico, name);
        if (count) { const c = document.createElement('span'); c.className = 'count'; c.textContent = count; button.append(c); }
        if (kind === view.kind && label === view.label) button.setAttribute('aria-current', 'page');
        button.onclick = () => { view = {kind,label}; if (mobile.matches) { menu.open = false; summary.focus(); } onChange(); };
        nav.append(button);
      };
      add('search','Hledat','⌕',0);
      add('inbox','Inbox','▤',open.filter(t=>!t.project).length);
      add('today','Dnes','◉',open.filter(t=>t.day && t.day<=today).length);
      add('upcoming','Nadcházející','↗',0);
      add('done','Hotové','✓',0);
      const head = document.createElement('div'), title = document.createElement('h2'), plus = document.createElement('button');
      head.className = 'project-head'; title.textContent = 'Projekty';
      plus.type = 'button'; plus.textContent = '+'; plus.setAttribute('aria-label', 'Přidat projekt');
      plus.onclick = () => { if (mobile.matches) { menu.open = false; summary.focus(); } onAddProject(); };
      head.append(title, plus); nav.append(head);
      projects.forEach(label => add('project', label, icons[label] || '#', open.filter(t=>t.project===label).length));
      const lhead = document.createElement('div'), ltitle = document.createElement('h2');
      lhead.className = 'project-head'; ltitle.textContent = 'Štítky'; lhead.append(ltitle); nav.append(lhead);
      labels.forEach(l => add('label', l.name, '🏷', l.count));
      if (focused && menu.open) nav.querySelector('[aria-current]')?.focus();
    }
  };
}
export function taskGroups(tasks, view, today=dayKey(), sections=[]) {
  const open=tasks.filter(t=>!t.done);
  const group=(label,rows,keepEmpty=false)=>({label,rows,keepEmpty});
  if(view.kind==='today') return [group('Po termínu',open.filter(t=>t.day&&t.day<today).sort((a,b)=>a.day.localeCompare(b.day))),group('Dnes',open.filter(t=>t.day===today))];
  if(view.kind==='upcoming') return [...new Set(open.filter(t=>t.day>today).map(t=>t.day))].sort().map(day=>group(new Intl.DateTimeFormat('cs-CZ',{dateStyle:'long'}).format(new Date(day+'T12:00:00')),open.filter(t=>t.day===day)));
  if(view.kind==='done') return [group('',tasks.filter(t=>t.done))];
  if(view.kind==='project'){
    const base=open.filter(t=>t.project===view.label);
    const known=sections.filter(s=>s.project===view.label).sort((a,b)=>(a.position??0)-(b.position??0)).map(s=>s.name);
    const extra=[...new Set(base.map(t=>t.section).filter(s=>s&&!known.includes(s)))].sort((a,b)=>a.localeCompare(b,'cs'));
    return [group('',base.filter(t=>!t.section)),...[...known,...extra].map(name=>group(name,base.filter(t=>t.section===name),true))];
  }
  if(view.kind==='label'){const k=view.label.toLocaleLowerCase('cs');return [group('',open.filter(t=>(t.tags||[]).some(x=>String(x).replace(/^@/,'').trim().toLocaleLowerCase('cs')===k)))];}
  if(view.kind==='search') return [];
  return [group('',open.filter(t=>!t.project))];
}
