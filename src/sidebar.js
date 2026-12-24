import {orderRows} from './dnd.js';
import {icon,iconNode,PROJECT_ICONS,LEGACY_ICONS} from './icons.js';
import {COLORS,getColor,setColor,isFav,toggleFav} from './prefs.js';
export const dayKey = (date = new Date()) => [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-');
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
  nav.addEventListener('click', e => { if (mobile.matches && drawerOpen && e.target.closest('button') && !e.target.closest('.fold-toggle,.more-toggle')) setDrawer(false); });
  aside.addEventListener('keydown', e => {
    if (e.key === 'Escape' && mobile.matches && drawerOpen) { setDrawer(false); summary.focus(); }
  });
  aside.querySelector('.settings-btn').onclick = () => { const settings = document.getElementById('settings'); if (settings && !settings.open) settings.showModal(); };
  const picker = document.createElement('dialog');
  picker.className = 'icon-picker'; picker.setAttribute('aria-label', 'Vyber ikonu projektu');
  picker.innerHTML = `<div class='icon-grid'></div><div class='color-row'></div><button type='button' data-close>Zavřít</button>`;
  document.body.append(picker);
  const style = document.createElement('style');
  style.textContent = '.proj-row{display:flex;align-items:center}.proj-row>button:not(.fold-toggle){flex:1;min-width:0}.fold-toggle,.fold-spacer{flex:none;width:1.3rem;text-align:center}.fold-toggle{border:0!important;background:transparent!important;padding:0!important;color:var(--muted);transition:transform .15s}.fold-toggle[aria-expanded=false]{transform:rotate(-90deg)}';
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
  let view = {kind:'inbox',label:'Inbox'}, showAllLabels = false, showAllFilters = false;
  return {
    current: () => view,
    select(kind, label) { view = {kind, label}; },
    refresh(tasks, saved = [], filters = []) {
      const focused = nav.contains(document.activeElement);
      const today = dayKey(), open = tasks.filter(t => !t.done), icons = loadIcons();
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
      if (view.kind === 'label' || view.kind === 'filter') {
        const fk = view.kind === 'label' ? 't' : 'f', on = isFav(fk, view.label), txt = on ? 'Odebrat z oblíbených' : 'Přidat do oblíbených';
        const st = document.createElement('button'); st.type = 'button'; st.className = 'title-icon'; st.append(iconNode('star'));
        st.setAttribute('aria-pressed', String(on)); st.setAttribute('aria-label', txt); st.title = txt;
        st.onclick = () => { toggleFav(fk, view.label); onChange(); };
        heading.append(st);
      }
      nav.replaceChildren();
      const addTask = document.createElement('button');
      addTask.type = 'button'; addTask.className = 'add-task';
      addTask.innerHTML = `<span class='ico' aria-hidden='true'>${icon('plus')}</span><span class='name'>Přidat úkol</span>`;
      addTask.onclick = () => { if (mobile.matches) { setDrawer(false); summary.focus(); } onAddTask(); };
      nav.append(addTask);
      const starBtn = (fk, label) => {
        const on = isFav(fk, label), txt = (on ? 'Odebrat z oblíbených: ' : 'Přidat do oblíbených: ') + label;
        const st = document.createElement('button'); st.type = 'button'; st.className = 'fold-toggle star'; st.append(iconNode('star'));
        st.setAttribute('aria-pressed', String(on)); st.setAttribute('aria-label', txt); st.title = txt;
        st.onclick = () => { toggleFav(fk, label); onChange(); };
        return st;
      };
      const moreBtn = (text, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'more-toggle'; b.textContent = text; b.onclick = fn; return b; };
      const add = (kind, label, icon, count, node) => {
        const button = document.createElement('button'); button.type = 'button';
        const ico = document.createElement('span'), name = document.createElement('span');
        ico.className = 'ico'; ico.setAttribute('aria-hidden', 'true'); ico.append(iconNode(icon));
        const colKey = kind === 'project' ? 'p' : kind === 'label' ? 't' : '', colVal = colKey ? getColor(colKey, label) : ''; if (colVal) ico.style.color = colVal;
        name.className = 'name'; name.textContent = label; button.append(ico, name);
        if (count) { const c = document.createElement('span'); c.className = 'count'; c.textContent = count; button.append(c); }
        if (kind === view.kind && label === view.label) button.setAttribute('aria-current', 'page');
        if (kind === 'inbox') button.dataset.drop = 'inbox';
        else if (kind === 'today') button.dataset.drop = 'today';
        else if (kind === 'label') { button.dataset.drop = 'label'; button.dataset.name = label; }
        button.onclick = () => { view = {kind,label}; if (mobile.matches) { setDrawer(false); summary.focus(); } onChange(); };
        if (kind === 'filter') {
          const frow = document.createElement('div'); frow.className = 'proj-row'; if (node?.id) { frow.draggable = true; frow.dataset.drag = 'filter'; frow.dataset.id = node.id; frow.dataset.drop = 'filter'; }
          const edit = document.createElement('button'); edit.type = 'button'; edit.className = 'fold-toggle'; edit.append(iconNode('pencil'));
          edit.setAttribute('aria-label', 'Upravit filtr ' + label); edit.onclick = () => { if (mobile.matches) { setDrawer(false); summary.focus(); } filterActions.edit?.(label); };
          frow.append(button, starBtn('f', label), edit); nav.append(frow); return;
        }
        if (kind === 'label') { const lrow = document.createElement('div'); lrow.className = 'proj-row'; lrow.append(button, starBtn('t', label)); nav.append(lrow); return; }
        if (!node) { nav.append(button); return; }
        const row = document.createElement('div'); row.className = 'proj-row'; row.style.paddingInlineStart = node.depth * 1 + 'rem';
        row.draggable = true; row.dataset.drag = 'project'; row.dataset.id = label; row.dataset.drop = 'project'; row.dataset.name = label;
        row.append(button);
        if (node.hasChildren) {
          const fold = document.createElement('button'); fold.type = 'button'; fold.className = 'fold-toggle'; fold.append(iconNode('chevron'));
          fold.setAttribute('aria-expanded', String(!node.folded)); fold.setAttribute('aria-label', (node.folded ? 'Rozbalit: ' : 'Sbalit: ') + label);
          fold.onclick = () => { const set = loadFolded(); if (node.folded) set.delete(label); else set.add(label); try { localStorage.setItem(FOLD_KEY, JSON.stringify([...set])); } catch {} onChange(); };
          row.append(fold);
        }
        nav.append(row);
      };
      add('search','Hledat','search',0);
      add('inbox','Inbox','inbox',open.filter(t=>!t.project).length);
      add('today','Dnes','today',open.filter(t=>t.day && t.day<=today).length);
      add('upcoming','Nadcházející','upcoming',0);
      add('done','Hotové','done',0);
      const head = document.createElement('div'), title = document.createElement('h2'), plus = document.createElement('button');
      head.className = 'project-head'; title.textContent = 'Projekty';
      plus.type = 'button'; plus.append(iconNode('plus')); plus.setAttribute('aria-label', 'Přidat projekt');
      plus.onclick = () => { if (mobile.matches) { setDrawer(false); summary.focus(); } onAddProject(); };
      head.append(title, plus); nav.append(head);
      tree.forEach(node => add('project', node.name, iconName(icons[node.name]), open.filter(t=>t.project===node.name).length, node));
      const lhead = document.createElement('div'), ltitle = document.createElement('h2');
      lhead.className = 'project-head'; ltitle.textContent = 'Štítky'; lhead.append(ltitle); nav.append(lhead);
      const isCurL = l => view.kind === 'label' && l.name.toLocaleLowerCase('cs') === view.label.toLocaleLowerCase('cs');
      const favL = labels.filter(l => isFav('t', l.name) || isCurL(l)), hasFavL = labels.some(l => isFav('t', l.name));
      (hasFavL && !showAllLabels ? favL : labels).forEach(l => add('label', l.name, 'tag', l.count));
      if (hasFavL && labels.length > favL.length) nav.append(moreBtn(showAllLabels ? 'Skrýt ostatní štítky' : `Všechny štítky (${labels.length})`, () => { showAllLabels = !showAllLabels; onChange(); }));
      const fhead = document.createElement('div'), ftitle = document.createElement('h2'), fplus = document.createElement('button');
      fhead.className = 'project-head'; ftitle.textContent = 'Filtry';
      fplus.type = 'button'; fplus.append(iconNode('plus')); fplus.setAttribute('aria-label', 'Přidat filtr');
      fplus.onclick = () => { if (mobile.matches) { setDrawer(false); summary.focus(); } filterActions.add?.(); };
      fhead.append(ftitle, fplus); nav.append(fhead);
      const favF = filters.filter(f => isFav('f', f.name) || (view.kind === 'filter' && view.label === f.name)), hasFavF = filters.some(f => isFav('f', f.name));
      (hasFavF && !showAllFilters ? favF : filters).forEach(f => add('filter', f.name, 'filter', 0, {id: f.id}));
      if (hasFavF && filters.length > favF.length) nav.append(moreBtn(showAllFilters ? 'Skrýt ostatní filtry' : `Všechny filtry (${filters.length})`, () => { showAllFilters = !showAllFilters; onChange(); }));
      if (focused && (!mobile.matches || drawerOpen)) nav.querySelector('[aria-current]')?.focus();
    }
  };
}
export function taskGroups(tasks, view, today=dayKey(), sections=[], projectRows=[]) {
  const open=tasks.filter(t=>!t.done);
  const group=(label,rows,keepEmpty=false,drop=null,sortable=false)=>({label,rows,keepEmpty,drop,sortable});
  if(view.kind==='today') return [group('Po termínu',open.filter(t=>t.day&&t.day<today).sort((a,b)=>a.day.localeCompare(b.day))),group('Dnes',open.filter(t=>t.day===today))];
  if(view.kind==='upcoming') return [...new Set(open.filter(t=>t.day>today).map(t=>t.day))].sort().map(day=>group(new Intl.DateTimeFormat('cs-CZ',{dateStyle:'long'}).format(new Date(day+'T12:00:00')),open.filter(t=>t.day===day)));
  if(view.kind==='done') return [group('',tasks.filter(t=>t.done))];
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
