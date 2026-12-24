import {orderRows} from './dnd.js';
import {icon,iconNode,PROJECT_ICONS,LEGACY_ICONS} from './icons.js';
import {COLORS,getColor,setColor,isFav} from './prefs.js';
export const dayKey = (date = new Date()) => [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-');
export function nextWeekRange(today = dayKey()) {
  const [y, m, d] = today.split('-').map(Number), dow = (new Date(y, m - 1, d).getDay() + 6) % 7;
  return [dayKey(new Date(y, m - 1, d + 7 - dow)), dayKey(new Date(y, m - 1, d + 13 - dow))];
}
const iconName = v => PROJECT_ICONS.includes(v) ? v : (LEGACY_ICONS[v] || 'hash');
const ICON_KEY = 'enkidu-project-icons';
function loadIcons() {
  try { const all = JSON.parse(localStorage.getItem(ICON_KEY)); return all && typeof all === 'object' && !Array.isArray(all) ? all : {}; } catch { return {}; }
}
function saveIcon(name, ic) {
  const all = loadIcons();
  if (ic === 'hash') delete all[name]; else all[name] = ic;
  try { localStorage.setItem(ICON_KEY, JSON.stringify(all)); } catch {}
}
export function projectTree(rows, folded = new Set()) {
  const names = new Set(rows.map(r => r.name)), kids = new Map(), roots = [], out = [], seen = new Set();
  const rowOf = new Map(rows.map(r => [r.name, r])), cmp = (a, b) => orderRows(rowOf.get(a), rowOf.get(b));
  for (const r of rows) {
    if (r.parent && r.parent !== r.name && names.has(r.parent)) { if (!kids.has(r.parent)) kids.set(r.parent, []); kids.get(r.parent).push(r.name); }
    else roots.push(r.name);
  }
  const skip = name => { for (const c of kids.get(name) || []) { if (seen.has(c)) continue; seen.add(c); skip(c); } };
  const walk = (name, depth) => {
    if (seen.has(name)) return; seen.add(name);
    const children = (kids.get(name) || []).sort(cmp);
    out.push({name, depth, hasChildren: children.length > 0, folded: folded.has(name)});
    if (folded.has(name)) skip(name); else for (const c of children) walk(c, depth + 1);
  };
  roots.sort(cmp).forEach(n => walk(n, 0));
  rows.map(r => r.name).sort(cmp).forEach(n => walk(n, 0));
  return out;
}
const FOLD_KEY = 'enkidu-project-folded';
function loadFolded() { try { const raw = JSON.parse(localStorage.getItem(FOLD_KEY)); return new Set(Array.isArray(raw) ? raw.filter(x => typeof x === 'string') : []); } catch { return new Set(); } }
const SEC_KEY = 'enkidu-nav-order', SEC_DEFAULT = ['favorites', 'projects', 'labels', 'filters'];
function secOrder() {
  let saved = []; try { const a = JSON.parse(localStorage.getItem(SEC_KEY)); if (Array.isArray(a)) saved = a.filter(x => SEC_DEFAULT.includes(x)); } catch {}
  return [...new Set([...saved, ...SEC_DEFAULT])];
}
export function sidebar(onChange, onAddProject = () => {}, onAddTask = () => {}, filterActions = {}) {
  const main = document.querySelector('main'), heading = main.querySelector('h1');
  const layout = document.createElement('div'), aside = document.createElement('aside');
  layout.className = 'enkidu-layout';
  aside.innerHTML = `<details><summary aria-label='Levá navigace'><span aria-hidden='true' class='ico-menu'></span></summary><nav aria-label='Pohledy úkolů'></nav></details><button type='button' class='settings-btn' aria-label='Nastavení' title='Nastavení'></button>`;
  main.before(layout); layout.append(aside, main);
  aside.querySelector('.ico-menu').append(iconNode('menu'));
  aside.querySelector('.settings-btn').append(iconNode('sliders'));
  const fab = document.createElement('button');
  fab.type = 'button'; fab.className = 'fab'; fab.title = 'Přidat úkol'; fab.setAttribute('aria-label', 'Přidat úkol'); fab.append(iconNode('plus'));
  fab.onclick = () => onAddTask();
  layout.append(fab);
  const backdrop = document.createElement('div'); backdrop.className = 'drawer-backdrop'; layout.append(backdrop);
  const menu = aside.querySelector('details'), summary = aside.querySelector('summary'), nav = aside.querySelector('nav');
  const mobile = matchMedia('(max-width:700px)');
  let drawerOpen = false;
  const setDrawer = open => {
    drawerOpen = open;
    layout.dataset.drawer = open ? 'open' : 'closed';
    layout.removeAttribute('data-dragging');
    layout.style.setProperty('--dp', open ? '1' : '0');
    summary.setAttribute('aria-expanded', String(open));
  };
  backdrop.onclick = () => setDrawer(false);
  summary.addEventListener('click', e => { if (mobile.matches) { e.preventDefault(); setDrawer(!drawerOpen); } });
  let drag = null;
  const width = () => nav.offsetWidth || 1;
  document.addEventListener('touchstart', e => {
    drag = null;
    if (!mobile.matches || e.touches.length !== 1 || document.querySelector('dialog[open]')) return;
    const t = e.touches[0], base = {x: t.clientX, y: t.clientY, live: false, p: 0, hist: [[t.clientX, performance.now()]]};
    if (!drawerOpen && t.clientX <= 24) drag = {...base, p0: 0};
    else if (drawerOpen && (nav.contains(e.target) || e.target === backdrop)) drag = {...base, p0: 1, p: 1};
  }, {passive: true});
  document.addEventListener('touchmove', e => {
    if (!drag) return;
    const t = e.touches[0], dx = t.clientX - drag.x, dy = t.clientY - drag.y;
    if (!drag.live) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx) || (drag.p0 === 0 ? dx < 0 : dx > 0)) { drag = null; return; }
      drag.live = true; layout.setAttribute('data-dragging', '');
    }
    if (e.cancelable) e.preventDefault();
    drag.p = Math.min(1, Math.max(0, drag.p0 + dx / width()));
    layout.style.setProperty('--dp', drag.p.toFixed(3));
    drag.hist.push([t.clientX, performance.now()]); if (drag.hist.length > 6) drag.hist.shift();
  }, {passive: false});
  const endDrag = () => {
    if (!drag) return;
    const d = drag; drag = null;
    if (!d.live) return;
    const a = d.hist[0], b = d.hist[d.hist.length - 1], v = b[1] > a[1] ? (b[0] - a[0]) / (b[1] - a[1]) : 0;
    setDrawer(Math.abs(v) > 0.35 ? v > 0 : d.p > 0.5);
  };
  document.addEventListener('touchend', endDrag, {passive: true});
  document.addEventListener('touchcancel', endDrag, {passive: true});
  const key = 'enkidu-sidebar-collapsed';
  let collapsed = false;
  try { collapsed = localStorage.getItem(key) === '1'; } catch {}
  const sync = () => {
    if (mobile.matches) { menu.open = true; layout.removeAttribute('data-collapsed'); setDrawer(false); }
    else { layout.removeAttribute('data-drawer'); layout.removeAttribute('data-dragging'); layout.style.removeProperty('--dp'); summary.removeAttribute('aria-expanded'); menu.open = !collapsed; layout.toggleAttribute('data-collapsed', collapsed); }
  };
  sync(); mobile.addEventListener('change', sync);
  menu.addEventListener('toggle', () => {
    if (mobile.matches) { if (!menu.open) menu.open = true; return; }
    collapsed = !menu.open;
    layout.toggleAttribute('data-collapsed', collapsed);
    try { localStorage.setItem(key, collapsed ? '1' : '0'); } catch {}
  });
  nav.addEventListener('click', e => { if (mobile.matches && drawerOpen && e.target.closest('button') && !e.target.closest('.fold-toggle,.more-toggle,.more-btn')) setDrawer(false); });
  aside.addEventListener('keydown', e => {
    if (e.key === 'Escape' && mobile.matches && drawerOpen) { setDrawer(false); summary.focus(); }
  });
  aside.querySelector('.settings-btn').onclick = () => { const settings = document.getElementById('settings'); if (settings && !settings.open) settings.showModal(); };
  const picker = document.createElement('dialog');
  picker.className = 'icon-picker'; picker.setAttribute('aria-label', 'Vyber ikonu projektu');
  picker.innerHTML = `<div class='icon-grid'></div><div class='color-row'></div><button type='button' data-close>Zavřít</button>`;
  document.body.append(picker);
  const style = document.createElement('style');
  style.textContent = '.proj-row{display:flex;align-items:center}.proj-row>button:not(.fold-toggle):not(.more-btn){flex:1;min-width:0}.fold-toggle,.fold-spacer{flex:none;width:1.3rem;text-align:center}.fold-toggle{border:0!important;background:transparent!important;padding:0!important;color:var(--muted);transition:transform .15s}.fold-toggle[aria-expanded=false]{transform:rotate(-90deg)}.nav-sec{display:grid;gap:.1rem}.nav-sec[data-sec-drop=before]{box-shadow:0 -2px 0 var(--accent)}.nav-sec[data-sec-drop=after]{box-shadow:0 2px 0 var(--accent)}.nav-sec[data-sec-dragging]{opacity:.45}.nav-sec>.project-head[draggable=true]{cursor:grab}';
  document.head.append(style);
  picker.querySelector('[data-close]').onclick = () => picker.close();
  const openPicker = (kind, name) => {
    const grid = picker.querySelector('.icon-grid'), row = picker.querySelector('.color-row');
    grid.replaceChildren(); row.replaceChildren(); grid.hidden = kind !== 'p';
    if (kind === 'p') for (const ic of PROJECT_ICONS) {
      const b = document.createElement('button'); b.type = 'button'; b.append(iconNode(ic)); b.setAttribute('aria-label', 'Ikona ' + ic);
      b.onclick = () => { saveIcon(name, ic); picker.close(); onChange(); };
      grid.append(b);
    }
    const current = getColor(kind, name);
    const none = document.createElement('button'); none.type = 'button'; none.className = 'swatch none'; none.append(iconNode('x')); none.setAttribute('aria-label', 'Bez barvy'); none.title = 'Bez barvy';
    none.onclick = () => { setColor(kind, name, ''); picker.close(); onChange(); }; row.append(none);
    for (const c of COLORS) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'swatch'; b.style.background = c; b.setAttribute('aria-label', 'Barva ' + c); b.setAttribute('aria-pressed', String(current === c));
      b.onclick = () => { setColor(kind, name, c); picker.close(); onChange(); }; row.append(b);
    }
    picker.showModal();
  };
  let view = {kind:'inbox',label:'Inbox'}, secDrag = null;
  return {
    current: () => view,
    select(kind, label) { view = {kind, label}; },
    refresh(tasks, saved = [], filters = []) {
      const focused = nav.contains(document.activeElement);
      const today = dayKey(), open = tasks.filter(t => !t.done), icons = loadIcons();
      const [nwA, nwB] = nextWeekRange(today);
      const rowMap = new Map();
      for (const item of saved) { const row = typeof item === 'string' ? {name: item, parent: null, position: 0} : {name: item.name, parent: item.parent || null, position: item.position ?? 0}; if (row.name) rowMap.set(row.name, row); }
      for (const t of tasks) if (t.project && !rowMap.has(t.project)) rowMap.set(t.project, {name: t.project, parent: null, position: 0});
      const folded = loadFolded(), tree = projectTree([...rowMap.values()], folded), projects = [...rowMap.keys()];
      if (view.kind==='project' && !projects.includes(view.label)) view = {kind:'inbox',label:'Inbox'};
      const labelMap = new Map();
      for (const t of tasks) for (const raw of t.tags || []) {
        const name = String(raw).replace(/^@/, '').trim(); if (!name) continue;
        const k = name.toLocaleLowerCase('cs'), entry = labelMap.get(k) || {name, count: 0};
        if (!t.done) entry.count++; labelMap.set(k, entry);
      }
      const labels = [...labelMap.values()].sort((a,b)=>a.name.localeCompare(b.name,'cs'));
      if (view.kind==='label' && !labelMap.has(view.label.toLocaleLowerCase('cs'))) view = {kind:'inbox',label:'Inbox'};
      if (view.kind==='filter' && !filters.some(f => f.name === view.label)) view = {kind:'inbox',label:'Inbox'};
      heading.replaceChildren();
      if (view.kind === 'project' || view.kind === 'label') {
        const ck = view.kind === 'project' ? 'p' : 't';
        const b = document.createElement('button'); b.type = 'button'; b.className = 'title-icon';
        b.append(iconNode(view.kind === 'project' ? iconName(icons[view.label]) : 'tag'));
        const col = getColor(ck, view.label); if (col) b.style.color = col;
        b.setAttribute('aria-label', view.kind === 'project' ? 'Změnit ikonu a barvu projektu' : 'Změnit barvu štítku'); b.onclick = () => openPicker(ck, view.label);
        heading.append(b);
      }
      heading.append(view.kind === 'label' ? '@' + view.label : view.label);
      nav.replaceChildren();
      const closeDrawer = () => { if (mobile.matches) { setDrawer(false); summary.focus(); } };
      const add = (kind, label, ic, count, node, host = nav) => {
        const button = document.createElement('button'); button.type = 'button';
        const ico = document.createElement('span'), name = document.createElement('span');
        ico.className = 'ico'; ico.setAttribute('aria-hidden', 'true'); ico.append(iconNode(ic));
        const colKey = kind === 'project' ? 'p' : kind === 'label' ? 't' : '', colVal = colKey ? getColor(colKey, label) : ''; if (colVal) ico.style.color = colVal;
        name.className = 'name'; name.textContent = label; button.append(ico, name);
        if (count) { const c = document.createElement('span'); c.className = 'count'; c.textContent = count; button.append(c); }
        if (kind === view.kind && label === view.label) button.setAttribute('aria-current', 'page');
        if (kind === 'inbox') button.dataset.drop = 'inbox';
        else if (kind === 'today') button.dataset.drop = 'today';
        else if (kind === 'label') { button.dataset.drop = 'label'; button.dataset.name = label; }
        button.onclick = () => { view = {kind,label}; closeDrawer(); onChange(); };
        const ctx = row => { row.dataset.ctx = kind; row.dataset.name = label; };
        if (kind === 'filter') {
          const frow = document.createElement('div'); frow.className = 'proj-row'; ctx(frow); if (node?.id) { frow.draggable = true; frow.dataset.drag = 'filter'; frow.dataset.id = node.id; frow.dataset.drop = 'filter'; }
          const edit = document.createElement('button'); edit.type = 'button'; edit.className = 'fold-toggle'; edit.append(iconNode('pencil'));
          edit.setAttribute('aria-label', 'Upravit filtr ' + label); edit.onclick = () => { closeDrawer(); filterActions.edit?.(label); };
          frow.append(button, edit); host.append(frow); return;
        }
        if (kind === 'label') { const lrow = document.createElement('div'); lrow.className = 'proj-row'; ctx(lrow); lrow.append(button); host.append(lrow); return; }
        if (!node) {
          if (kind === 'project') { const prow = document.createElement('div'); prow.className = 'proj-row'; ctx(prow); prow.append(button); host.append(prow); }
          else host.append(button);
          return;
        }
        const row = document.createElement('div'); row.className = 'proj-row'; row.style.paddingInlineStart = node.depth * 1 + 'rem';
        row.draggable = true; row.dataset.drag = 'project'; row.dataset.id = label; row.dataset.drop = 'project'; ctx(row);
        row.append(button);
        if (node.hasChildren) {
          const fold = document.createElement('button'); fold.type = 'button'; fold.className = 'fold-toggle'; fold.append(iconNode('chevron'));
          fold.setAttribute('aria-expanded', String(!node.folded)); fold.setAttribute('aria-label', (node.folded ? 'Rozbalit: ' : 'Sbalit: ') + label);
          fold.onclick = () => { const set = loadFolded(); if (node.folded) set.delete(label); else set.add(label); try { localStorage.setItem(FOLD_KEY, JSON.stringify([...set])); } catch {} onChange(); };
          row.append(fold);
        }
        host.append(row);
      };
      add('search','Hledat','search',0);
      add('inbox','Inbox','inbox',open.filter(t=>!t.project).length);
      add('today','Dnes','today',open.filter(t=>t.day && t.day<=today).length);
      add('nextweek','Další týden','week',open.filter(t=>t.day && t.day>=nwA && t.day<=nwB).length);
      add('upcoming','Nadcházející','upcoming',0);
      add('done','Hotové','done',0);
      add('all','Vše','layers',0);
      const secs = new Map();
      const section = (id, title, plus) => {
        const sec = document.createElement('section'); sec.className = 'nav-sec'; sec.dataset.sec = id;
        const head = document.createElement('div'), h = document.createElement('h2');
        head.className = 'project-head'; h.textContent = title; head.append(h);
        if (plus) {
          const b = document.createElement('button'); b.type = 'button'; b.append(iconNode('plus')); b.setAttribute('aria-label', plus.label);
          b.onclick = () => { closeDrawer(); plus.fn(); }; head.append(b);
        }
        head.draggable = true; head.title = 'Přetažením změníš pořadí sekcí';
        head.addEventListener('dragstart', e => { secDrag = id; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', 'enkidu-sec:' + id); sec.setAttribute('data-sec-dragging', ''); });
        head.addEventListener('dragend', () => { secDrag = null; nav.querySelectorAll('[data-sec-dragging],[data-sec-drop]').forEach(n => { n.removeAttribute('data-sec-dragging'); n.removeAttribute('data-sec-drop'); }); });
        sec.addEventListener('dragover', e => {
          if (!secDrag || secDrag === id) return;
          e.preventDefault(); e.dataTransfer.dropEffect = 'move';
          const r = sec.getBoundingClientRect();
          nav.querySelectorAll('[data-sec-drop]').forEach(n => { if (n !== sec) n.removeAttribute('data-sec-drop'); });
          sec.dataset.secDrop = e.clientY > r.top + r.height / 2 ? 'after' : 'before';
        });
        sec.addEventListener('dragleave', e => { if (!sec.contains(e.relatedTarget)) sec.removeAttribute('data-sec-drop'); });
        sec.addEventListener('drop', e => {
          if (!secDrag || secDrag === id) return;
          e.preventDefault();
          const after = sec.dataset.secDrop === 'after', order = secOrder().filter(x => x !== secDrag), at = order.indexOf(id) + (after ? 1 : 0);
          order.splice(at, 0, secDrag);
          try { localStorage.setItem(SEC_KEY, JSON.stringify(order)); } catch {}
          secDrag = null; onChange();
        });
        sec.append(head); secs.set(id, sec); return sec;
      };
      const favP = tree.map(n => n.name).filter(n => isFav('p', n)), favL = labels.filter(l => isFav('t', l.name)), favF = filters.filter(f => isFav('f', f.name));
      if (favP.length || favL.length || favF.length) {
        const s = section('favorites', 'Oblíbené');
        favP.forEach(n => add('project', n, iconName(icons[n]), open.filter(t => t.project === n).length, null, s));
        favL.forEach(l => add('label', l.name, 'tag', l.count, null, s));
        favF.forEach(f => add('filter', f.name, 'filter', 0, {id: f.id}, s));
      }
      const ps = section('projects', 'Projekty', {label: 'Přidat projekt', fn: () => onAddProject()});
      tree.forEach(node => add('project', node.name, iconName(icons[node.name]), open.filter(t=>t.project===node.name).length, node, ps));
      const ls = section('labels', 'Štítky');
      labels.forEach(l => add('label', l.name, 'tag', l.count, null, ls));
      const fs = section('filters', 'Filtry', {label: 'Přidat filtr', fn: () => filterActions.add?.()});
      filters.forEach(f => add('filter', f.name, 'filter', 0, {id: f.id}, fs));
      for (const id of secOrder()) if (secs.has(id)) nav.append(secs.get(id));
      if (focused && (!mobile.matches || drawerOpen)) nav.querySelector('[aria-current]')?.focus();
    }
  };
}
export function taskGroups(tasks, view, today=dayKey(), sections=[], projectRows=[]) {
  const open=tasks.filter(t=>!t.done);
  const group=(label,rows,keepEmpty=false,drop=null,sortable=false)=>({label,rows,keepEmpty,drop,sortable});
  if(view.kind==='today') return [group('Po termínu',open.filter(t=>t.day&&t.day<today).sort((a,b)=>a.day.localeCompare(b.day))),group('Dnes',open.filter(t=>t.day===today))];
  if(view.kind==='nextweek'){const [a,b]=nextWeekRange(today),rows=open.filter(t=>t.day&&t.day>=a&&t.day<=b);return [...new Set(rows.map(t=>t.day))].sort().map(day=>group(new Intl.DateTimeFormat('cs-CZ',{weekday:'long',day:'numeric',month:'long'}).format(new Date(day+'T12:00:00')),rows.filter(t=>t.day===day)));}
  if(view.kind==='upcoming') return [...new Set(open.filter(t=>t.day>today).map(t=>t.day))].sort().map(day=>group(new Intl.DateTimeFormat('cs-CZ',{dateStyle:'long'}).format(new Date(day+'T12:00:00')),open.filter(t=>t.day===day)));
  if(view.kind==='done') return [group('',tasks.filter(t=>t.done))];
  if(view.kind==='all') return [group('Otevřené',open),group('Hotové',tasks.filter(t=>t.done))];
  if(view.kind==='project'){
    const base=open.filter(t=>t.project===view.label);
    const known=sections.filter(s=>s.project===view.label).sort((a,b)=>(a.position??0)-(b.position??0)).map(s=>s.name);
    const extra=[...new Set(base.map(t=>t.section).filter(s=>s&&!known.includes(s)))].sort((a,b)=>a.localeCompare(b,'cs'));
    const subs = [], seenSub = new Set([view.label]);
    const walk = parent => { for (const c of projectRows.filter(p => p.parent === parent).sort(orderRows).map(p => p.name)) { if (seenSub.has(c)) continue; seenSub.add(c); subs.push(c); walk(c); } };
    walk(view.label);
    return [group('',base.filter(t=>!t.section)),...known.map(name=>group(name,base.filter(t=>t.section===name),true,{project:view.label,section:name},true)),...extra.map(name=>group(name,base.filter(t=>t.section===name),true,{project:view.label,section:name})),...subs.map(name=>group('# '+name,open.filter(t=>t.project===name),true,{project:name,section:''}))];
  }
  if(view.kind==='label'){const k=view.label.toLocaleLowerCase('cs');return [group('',open.filter(t=>(t.tags||[]).some(x=>String(x).replace(/^@/,'').trim().toLocaleLowerCase('cs')===k)))];}
  if(view.kind==='search') return [];
  return [group('',open.filter(t=>!t.project))];
}
