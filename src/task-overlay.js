import {parseQuickAdd} from './quick-add.js';
import {dayKey, projectTree} from './sidebar.js';
import {validateRecurrence} from './recurrence.js';
import {icon,iconNode} from './icons.js';

const PRIORITIES = [
  {value: 1, label: 'Priorita 1', color: '#d1453b'}, {value: 2, label: 'Priorita 2', color: '#eb8909'},
  {value: 3, label: 'Priorita 3', color: '#246fe0'}, {value: 4, label: 'Priorita 4', color: '#8a8f98'}
];
const CSS = `.add-row{display:flex;gap:.5rem;align-items:center;width:100%;border:0!important;background:transparent!important;color:var(--accent);font-weight:650;padding:.5rem 0;text-align:start}.add-row kbd{margin-inline-start:auto}
.task-overlay{width:min(40rem,calc(100% - 2rem));margin:12vh auto auto;padding:1rem;border:1px solid var(--line);border-radius:var(--r-lg);background:var(--card);color:var(--ink);overflow:visible;box-shadow:0 12px 40px rgb(0 0 0/.25)}.task-overlay::backdrop{background:rgb(0 0 0/.35)}
.task-overlay form{margin:0}.ov-title{width:100%;border:0!important;background:transparent!important;font-size:1.15rem;padding:.4rem .2rem;outline:none}
.ov-row{display:flex;flex-wrap:wrap;align-items:flex-start;gap:.6rem;margin-top:.7rem}.ov-chips{display:flex;flex-wrap:wrap;gap:.4rem;position:relative;flex:1;min-width:12rem}
.ov-chip{display:inline-flex;align-items:center;gap:.35rem;border:1px solid var(--line);border-radius:var(--r);background:var(--card);padding:.3rem .6rem;font-size:.9rem;max-width:14rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ov-chip:disabled{opacity:.5;cursor:default}
.ov-chip[data-state=today]{color:var(--ok);border-color:var(--ok)}.ov-chip[data-state=overdue]{color:var(--danger);border-color:var(--danger)}.ov-x{border:0;background:transparent;padding:.3rem;margin-inline-start:-.4rem;color:var(--muted)}
.ov-menu{position:absolute;z-index:5;min-width:13rem;max-width:min(22rem,90vw);max-height:16rem;overflow:auto;background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:.3rem;box-shadow:0 8px 24px rgb(0 0 0/.2)}
.ov-menu button,.ov-menu label{display:flex;width:100%;gap:.5rem;align-items:center;text-align:start;border:0;background:transparent;padding:.35rem .5rem;border-radius:var(--r)}.ov-menu button:hover,.ov-menu button:focus-visible,.ov-menu label:hover{background:var(--side)}
.ov-menu .sub{padding-inline-start:1.6rem}.ov-menu .hint{color:var(--muted);font-size:.8rem;margin-inline-start:auto}.ov-menu input:not([type=checkbox]){margin:.2rem 0}
.ov-actions{display:flex;gap:.4rem;align-items:center}.ov-cancel{border:0;background:transparent;font-size:1.1rem;color:var(--muted);padding:.4rem .6rem}.ov-submit{background:var(--danger)!important;color:#fff!important;border:0!important;border-radius:var(--r);padding:.45rem .9rem}.ov-error:empty{display:none}.ov-error{color:var(--danger);margin:.5rem 0 0;font-size:.9rem}
.ov-chip .ic{width:1rem;height:1rem}.ov-x .ic{width:.9rem;height:.9rem}.ov-cancel{display:grid;place-items:center}.ov-actions{margin-inline-start:auto}.ov-menu button .ic{width:1rem;height:1rem}.ov-menu .hint .ic{width:.95rem;height:.95rem}`;

const shift = (key, n) => { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d + n)); };
const weekday = key => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d).getDay(); };
const short = key => { const [y, m, d] = key.split('-').map(Number); return new Intl.DateTimeFormat('cs-CZ', {weekday: 'short'}).format(new Date(y, m - 1, d)); };
export function dayLabel(key, today) {
  if (key === today) return 'Dnes';
  if (key === shift(today, 1)) return 'Zítra';
  const [y, m, d] = key.split('-').map(Number);
  const options = {day: 'numeric', month: 'short'}; if (String(y) !== today.slice(0, 4)) options.year = 'numeric';
  return new Intl.DateTimeFormat('cs-CZ', options).format(new Date(y, m - 1, d));
}
export function quickDates(today) {
  const dow = weekday(today);
  return [
    ['Dnes', today], ['Zítra', shift(today, 1)],
    ['Tento víkend', dow === 6 || dow === 0 ? today : shift(today, 6 - dow)],
    ['Příští týden', shift(today, ((8 - dow) % 7) || 7)]
  ];
}
export function extractTokens(text) {
  const tags = []; let priority = 0;
  const title = String(text).replace(/(^|\s)@(\S+)/g, (m, s, t) => { tags.push(t); return s; })
    .replace(/(^|\s)p([1-4])(?=\s|$)/gi, (m, s, p) => { priority = Number(p); return s; }).replace(/\s+/g, ' ').trim();
  return {title, tags, priority};
}

export function taskOverlay({context, save}) {
  const style = document.createElement('style'); style.textContent = CSS; document.head.append(style);
  const dialog = document.createElement('dialog'); dialog.className = 'task-overlay'; dialog.setAttribute('aria-label', 'Přidat úkol');
  dialog.innerHTML = `<form><div class='ov-field'><div class='ov-mirror' aria-hidden='true'></div><input class='ov-title' placeholder='Název úkolu, např. Zavolat zítra #Práce @tag p1' autocomplete='off' aria-label='Název úkolu'></div><div class='ov-row'><div class='ov-chips'></div><div class='ov-actions'><button type='button' class='ov-cancel' aria-label='Zavřít'>${icon('x')}</button><button type='submit' class='ov-submit'>Přidat úkol</button></div></div><p class='ov-error' role='alert'></p></form>`;
  document.body.append(dialog);
  const form = dialog.querySelector('form'), input = dialog.querySelector('.ov-title'), chips = dialog.querySelector('.ov-chips');
  const error = dialog.querySelector('.ov-error'), submit = dialog.querySelector('.ov-submit'), mirror = dialog.querySelector('.ov-mirror');
  let ctx, state, menu = null, busy = false;

  const closeMenu = () => { if (menu) { menu.remove(); menu = null; } chips.querySelectorAll('[aria-expanded=true]').forEach(b => b.setAttribute('aria-expanded', 'false')); };
  const addTag = tag => { const clean = String(tag).replace(/^@/, '').trim(); if (clean && !state.tags.some(t => t.toLocaleLowerCase('cs') === clean.toLocaleLowerCase('cs'))) state.tags.push(clean); };
  const projectNames = () => [...new Set([...(ctx.projects || []), ...ctx.tasks.map(t => t.project)].filter(Boolean))].sort((a, b) => a.localeCompare(b, 'cs'));
  const sectionsOf = project => (ctx.sections || []).filter(s => s.project === project).sort((a, b) => (a.position ?? 0) - (b.position ?? 0)).map(s => s.name);
  const allTags = () => {
    const seen = new Map();
    for (const t of [...ctx.tasks.flatMap(x => x.tags || []), ...state.tags]) { const name = String(t).replace(/^@/, '').trim(); if (name && !seen.has(name.toLocaleLowerCase('cs'))) seen.set(name.toLocaleLowerCase('cs'), name); }
    return [...seen.values()].sort((a, b) => a.localeCompare(b, 'cs'));
  };
  const hasTag = name => state.tags.some(t => t.toLocaleLowerCase('cs') === name.toLocaleLowerCase('cs'));
  const setChip = (b, ic, text) => { b.replaceChildren(); if (ic) b.append(iconNode(ic)); if (text) b.append(document.createTextNode(text)); };
  const tagText = () => state.tags.join(', ');

  function item(parent, text, onClick, className = '', hint = '') {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'menuitem'); if (className) b.className = className;
    b.textContent = text; if (hint) { const h = document.createElement('span'); h.className = 'hint'; if (hint === '\u2713') h.append(iconNode('check')); else h.textContent = hint; b.append(h); }
    b.onclick = onClick; parent.append(b); return b;
  }
  function openMenu(anchor, fill) {
    const same = menu && menu.dataset.for === anchor.dataset.id;
    closeMenu(); if (same) return;
    menu = document.createElement('div'); menu.className = 'ov-menu'; menu.setAttribute('role', 'menu'); menu.dataset.for = anchor.dataset.id;
    fill(menu, anchor); chips.append(menu); anchor.setAttribute('aria-expanded', 'true');
    menu.style.left = Math.min(anchor.offsetLeft, Math.max(0, chips.clientWidth - menu.offsetWidth)) + 'px';
    menu.style.top = anchor.offsetTop + anchor.offsetHeight + 4 + 'px';
    menu.querySelector('input:not([type=checkbox]),button')?.focus();
  }
  const choose = (change, focusId) => { change(); renderChips(focusId); };

  function chip(id, text, onClick, extra = {}) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ov-chip'; b.dataset.id = id; setChip(b, extra.icon, text);
    b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'false'); b.onclick = onClick;
    for (const [k, v] of Object.entries(extra)) { if (k === 'icon') continue; if (k === 'label') b.setAttribute('aria-label', v); else if (k === 'disabled') b.disabled = v; else if (k === 'color') b.style.color = v; else b.dataset[k] = v; }
    chips.append(b); return b;
  }
  function renderChips(focusId) {
    closeMenu(); chips.replaceChildren();
    const today = dayKey();
    chip('parent', state.parent ? state.parent.title : '', b => openMenu(b.currentTarget, fillParent), {label: 'Nadřazený úkol (podúkol)', title: 'Nadřazený úkol', icon: state.parent ? 'subtask' : 'plus'});
    chip('project', (state.project || 'Inbox') + (state.section ? ' / ' + state.section : ''), b => openMenu(b.currentTarget, fillProject), {disabled: !!state.parent, label: 'Projekt a sekce', icon: 'hash'});
    const dateInfo = state.day ? (state.day < today ? 'overdue' : state.day === today ? 'today' : '') : '';
    const dateChip = chip('date', state.day ? dayLabel(state.day, today) : 'Datum', b => openMenu(b.currentTarget, fillDate), dateInfo ? {state: dateInfo, label: 'Datum', icon: 'calendar'} : {label: 'Datum', icon: 'calendar'});
    if (state.recurrence) dateChip.append(iconNode('repeat'));
    if (state.day) { const x = document.createElement('button'); x.type = 'button'; x.className = 'ov-x'; x.append(iconNode('x')); x.setAttribute('aria-label', 'Zrušit datum'); x.onclick = () => choose(() => { state.day = ''; }, 'date'); chips.append(x); }
    chip('tags', tagText(), b => openMenu(b.currentTarget, fillTags), {label: 'Štítky', icon: 'tag'});
    const pr = PRIORITIES.find(p => p.value === state.priority);
    chip('priority', state.priority < 4 ? 'P' + state.priority : '', b => openMenu(b.currentTarget, fillPriority), {label: 'Priorita', color: pr.color, icon: 'flag'});
    if (focusId) chips.querySelector(`[data-id='${focusId}']`)?.focus();
  }
  function fillProject(m) {
    item(m, 'Inbox', () => choose(() => { state.project = ''; state.section = ''; }, 'project'), '', !state.project ? '✓' : '');
    const rows = [...(ctx.projectRows || [])], known = new Set(rows.map(r => r.name));
    for (const name of projectNames()) if (!known.has(name)) rows.push({name, parent: null, position: 0});
    for (const node of projectTree(rows)) {
      const name = node.name;
      item(m, '# ' + name, () => choose(() => { state.project = name; state.section = ''; }, 'project'), '', state.project === name && !state.section ? '✓' : '').style.paddingInlineStart = (0.5 + node.depth) + 'rem';
      for (const section of sectionsOf(name)) item(m, '§ ' + section, () => choose(() => { state.project = name; state.section = section; }, 'project'), 'sub', state.project === name && state.section === section ? '✓' : '').style.paddingInlineStart = (1.6 + node.depth) + 'rem';
    }
  }
  function fillDate(m) {
    const today = dayKey();
    for (const [label, key] of quickDates(today)) item(m, label, () => choose(() => { state.day = key; }, 'date'), '', short(key));
    const custom = document.createElement('input'); custom.type = 'date'; custom.setAttribute('aria-label', 'Vlastní datum'); custom.value = state.day || '';
    custom.onchange = () => { if (custom.value) choose(() => { state.day = custom.value; }, 'date'); };
    m.append(custom);
    item(m, 'Bez data', () => choose(() => { state.day = ''; }, 'date'));
    const rec = document.createElement('input'); rec.placeholder = 'Opakování, např. every week + Enter'; rec.setAttribute('aria-label', 'Opakování'); rec.value = state.recurrence || '';
    const msg = document.createElement('p'); msg.className = 'hint'; msg.setAttribute('role', 'status');
    const apply = value => { const text = value.trim(), problem = validateRecurrence(text); if (problem) { msg.textContent = problem; return; } choose(() => { state.recurrence = text; if (text && !state.day) state.day = dayKey(); }, 'date'); };
    rec.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); apply(rec.value); } };
    m.append(rec, msg);
    for (const [label, value] of [['Každý den', 'every day'], ['Každý týden', 'every week'], ['Každý měsíc', 'every month'], ['Každý pracovní den', 'every workday']]) item(m, label, () => apply(value), 'sub', state.recurrence === value ? '✓' : '');
    if (state.recurrence) item(m, 'Bez opakování', () => choose(() => { state.recurrence = ''; }, 'date'));
  }
  function fillTags(m, anchor) {
    const rebuild = () => {
      m.replaceChildren();
      for (const name of allTags()) {
        const label = document.createElement('label'), box = document.createElement('input');
        box.type = 'checkbox'; box.checked = hasTag(name);
        box.onchange = () => { if (box.checked) addTag(name); else state.tags = state.tags.filter(t => t.toLocaleLowerCase('cs') !== name.toLocaleLowerCase('cs')); setChip(anchor, 'tag', tagText()); };
        label.append(box, document.createTextNode(name)); m.append(label);
      }
      const add = document.createElement('input'); add.placeholder = 'Nový štítek + Enter'; add.setAttribute('aria-label', 'Nový štítek');
      add.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); addTag(add.value); setChip(anchor, 'tag', tagText()); rebuild(); m.querySelector('input:not([type=checkbox])')?.focus(); } };
      m.append(add);
    };
    rebuild();
  }
  function fillPriority(m) {
    for (const p of PRIORITIES) { const b = item(m, p.label, () => choose(() => { state.priority = p.value; }, 'priority'), '', state.priority === p.value ? '✓' : ''); b.style.color = p.color; b.prepend(iconNode('flag')); }
  }
  function fillParent(m) {
    const search = document.createElement('input'); search.placeholder = 'Hledat nadřazený úkol…'; search.setAttribute('aria-label', 'Hledat nadřazený úkol');
    const list = document.createElement('div'); m.append(search, list);
    const render = () => {
      list.replaceChildren();
      if (state.parent) item(list, 'Bez nadřazeného úkolu', () => choose(() => { state.parent = null; }, 'parent'));
      const q = search.value.trim().toLocaleLowerCase('cs');
      const rows = ctx.tasks.filter(t => !t.done && (!q || String(t.title).toLocaleLowerCase('cs').includes(q))).slice(0, 30);
      for (const t of rows) item(list, t.title, () => choose(() => { state.parent = t; }, 'parent'), '', t.project || 'Inbox');
      if (!rows.length) { const p = document.createElement('p'); p.className = 'hint'; p.textContent = 'Nic nenalezeno.'; list.append(p); }
    };
    search.oninput = render; render();
  }

  function parseText() {
    const pre = extractTokens(input.value);
    const draft = parseQuickAdd(pre.title) || {};
    return {title: draft.title ?? pre.title, tags: pre.tags, priority: pre.priority, day: draft.day || '', project: draft.project || ''};
  }
  function refreshMirror() {
    const text = input.value, words = parseText().title.split(' ').filter(Boolean);
    let j = 0, last = 0; mirror.replaceChildren();
    for (const m of text.matchAll(/\S+/g)) {
      const w = m[0];
      if (m.index > last) mirror.append(text.slice(last, m.index));
      if (words[j] === w) { j++; mirror.append(w); }
      else {
        const mk = document.createElement('mark');
        mk.className = /^@/.test(w) ? 'tag' : /^p[1-4]$/i.test(w) ? 'prio' : /^#/.test(w) ? 'project' : 'date';
        mk.textContent = w; mirror.append(mk);
      }
      last = m.index + w.length;
    }
    mirror.append(text.slice(last)); mirror.scrollLeft = input.scrollLeft;
  }
  input.addEventListener('scroll', () => { mirror.scrollLeft = input.scrollLeft; });
  input.addEventListener('input', () => {
    const t = parseText();
    if (t.day) state.day = t.day;
    if (t.project && !state.parent) { state.project = t.project; state.section = ''; }
    if (t.priority) state.priority = t.priority;
    t.tags.forEach(addTag); renderChips(); refreshMirror();
  });
  let downOutside = false;
  const outside = e => { const r = dialog.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
  dialog.addEventListener('pointerdown', e => { downOutside = e.target === dialog && outside(e); });
  dialog.addEventListener('click', e => { if (e.target === dialog && downOutside && outside(e) && !busy) dialog.close(); downOutside = false; });
  dialog.addEventListener('pointerdown', e => { if (menu && !menu.contains(e.target) && !e.target.closest('.ov-chip')) closeMenu(); });
  dialog.addEventListener('keydown', e => {
    if (!menu || !['ArrowDown', 'ArrowUp'].includes(e.key) || !menu.contains(e.target)) return;
    const items = [...menu.querySelectorAll('button')], i = items.indexOf(document.activeElement);
    if (!items.length) return; e.preventDefault(); items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
  });
  dialog.addEventListener('cancel', e => { if (menu) { e.preventDefault(); closeMenu(); } else if (busy) e.preventDefault(); });
  dialog.querySelector('.ov-cancel').onclick = () => { if (!busy) dialog.close(); };
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (busy) return;
    const t = parseText();
    if (!t.title) { error.textContent = 'Zadej název úkolu.'; input.focus(); return; }
    const parent = state.parent;
    const task = {title: t.title, day: state.day || (state.recurrence ? dayKey() : ''), project: parent ? parent.project || '' : state.project, section: parent ? parent.section || '' : state.section,
      tags: [...state.tags], priority: state.priority, recurrence: state.recurrence || '', parentId: parent ? parent.id : null, done: false, bodyMarkdown: ''};
    busy = submit.disabled = true; error.textContent = '';
    try { await save(task); dialog.close(); } catch { error.textContent = 'Úkol se nepodařilo uložit. Zkus to znovu.'; } finally { busy = submit.disabled = false; }
  });
  return {
    open() {
      if (dialog.open) return;
      ctx = context(); const d = ctx.defaults || {};
      state = {day: d.day || '', project: d.project || '', section: '', tags: [...(d.tags || [])], priority: 4, parent: null, recurrence: ''};
      input.value = ''; error.textContent = ''; renderChips(); refreshMirror(); dialog.showModal(); input.focus();
    }
  };
}
