const CSS = '[data-dragging]{opacity:.45}[data-drop-over]:not([data-drop-pos=before]):not([data-drop-pos=after]){outline:2px dashed var(--accent);outline-offset:-2px;border-radius:.5rem}[data-drop-pos=before]{box-shadow:0 -2px 0 var(--accent)}[data-drop-pos=after]{box-shadow:0 2px 0 var(--accent)}[data-drag]{cursor:grab}@media(pointer:coarse){[data-drag]{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}}';
const key = v => String(v);
const norm = v => String(v).replace(/^@/, '').trim().toLocaleLowerCase('cs');
const sameParent = (a, b) => key(a ?? '') === key(b ?? '');
const fracOf = t => { const f = Number(t.frac); return Number.isFinite(f) ? f : 0.5; };
const renumber = (items, id, pos) => { const out = new Map(); items.forEach((it, i) => { const p = (i + 1) * 1024; if ((pos(it) ?? 0) !== p) out.set(id(it), p); }); return out; };
export const orderRows = (a, b) => (a.position ?? 0) - (b.position ?? 0) || a.name.localeCompare(b.name, 'cs');

export function subtreeIds(tasks, id) {
  const out = new Set([key(id)]); let grew = true;
  while (grew) { grew = false; for (const t of tasks) if (t.parentId != null && out.has(key(t.parentId)) && !out.has(key(t.id))) { out.add(key(t.id)); grew = true; } }
  return out;
}
export function projectDescendants(rows, name) {
  const out = new Set([name]); let grew = true;
  while (grew) { grew = false; for (const r of rows) if (r.parent && out.has(r.parent) && !out.has(r.name)) { out.add(r.name); grew = true; } }
  out.delete(name); return out;
}
function planPlace(task, other, after, tasks) {
  const project = other.project || '', section = other.section || '', parentId = other.parentId ?? null;
  const inBox = t => !t.done && (t.project || '') === project && (t.section || '') === section && sameParent(t.parentId, parentId);
  const sibs = tasks.filter(t => inBox(t) && key(t.id) !== key(task.id));
  const idx = sibs.findIndex(t => key(t.id) === key(other.id)); if (idx < 0) return null;
  const at = idx + (after ? 1 : 0), order = [...sibs.slice(0, at), task, ...sibs.slice(at)];
  const same = (task.project || '') === project && (task.section || '') === section && sameParent(task.parentId, parentId);
  if (same && tasks.filter(inBox).map(t => key(t.id)).join() === order.map(t => key(t.id)).join()) return null;
  return {type: 'place', task, project, section, parentId, positions: renumber(order, t => key(t.id), t => t.position), pos: after ? 'after' : 'before'};
}
export function planMove(drag, target, {tasks, projectRows, sections = [], filters = [], today}) {
  const f = fracOf(target);
  if (drag.kind === 'task') {
    const task = tasks.find(t => key(t.id) === key(drag.id)); if (!task) return null;
    let project, section;
    switch (target.drop) {
      case 'inbox': project = ''; section = ''; break;
      case 'project': project = target.name; section = ''; break;
      case 'section': project = target.project ?? ''; section = target.section ?? ''; break;
      case 'task': {
        if (subtreeIds(tasks, task.id).has(key(target.id))) return null;
        const other = tasks.find(t => key(t.id) === key(target.id)); if (!other) return null;
        if (!task.done && !other.done) return planPlace(task, other, f >= 0.5, tasks);
        project = other.project || ''; section = other.section || ''; break;
      }
      case 'today': return task.day === today ? null : {type: 'self', task, patch: {day: today}};
      case 'label': {
        const has = (task.tags || []).some(x => norm(x) === norm(target.name));
        return {type: 'self', task, patch: {tags: has ? (task.tags || []).filter(x => norm(x) !== norm(target.name)) : [...(task.tags || []), target.name]}};
      }
      default: return null;
    }
    if ((task.project || '') === project && (task.section || '') === section) return null;
    return {type: 'tree', task, project, section};
  }
  if (drag.kind === 'project') {
    const name = drag.id, rowOf = n => projectRows.find(r => r.name === n);
    const setParent = parent => (rowOf(name)?.parent || null) === parent ? null : {type: 'project', name, parent, pos: ''};
    if (target.drop === 'inbox') return setParent(null);
    if (target.drop !== 'project') return null;
    const tn = target.name;
    if (tn === name || projectDescendants(projectRows, name).has(tn)) return null;
    if (f >= 0.25 && f <= 0.75) return setParent(tn);
    const parent = rowOf(tn)?.parent || null;
    const sibs = projectRows.filter(r => r.name !== name && (r.parent || null) === parent).sort(orderRows);
    let idx = sibs.findIndex(r => r.name === tn); if (idx < 0) return null;
    idx += f > 0.75 ? 1 : 0;
    const me = rowOf(name) || {name, parent: null, position: 0};
    const order = [...sibs.slice(0, idx), me, ...sibs.slice(idx)];
    const current = projectRows.filter(r => (r.parent || null) === parent).sort(orderRows).map(r => r.name);
    if ((me.parent || null) === parent && current.join('\n') === order.map(r => r.name).join('\n')) return null;
    const pos = renumber(order, r => r.name, r => r.position);
    const updates = order.filter(r => pos.has(r.name) || r.name === name).map(r => ({name: r.name, parent: r.name === name ? parent : (r.parent || null), position: pos.get(r.name) ?? (r.position ?? 0)}));
    return {type: 'projectOrder', name, parent, updates, pos: f > 0.75 ? 'after' : 'before'};
  }
  if (drag.kind === 'filter') {
    if (target.drop !== 'filter' || key(target.id) === key(drag.id)) return null;
    const me = filters.find(x => key(x.id) === key(drag.id)); if (!me) return null;
    const byPos = (a, b) => (a.position ?? 0) - (b.position ?? 0);
    const sibs = filters.filter(x => key(x.id) !== key(drag.id)).sort(byPos);
    let idx = sibs.findIndex(x => key(x.id) === key(target.id)); if (idx < 0) return null;
    idx += f >= 0.5 ? 1 : 0;
    const order = [...sibs.slice(0, idx), me, ...sibs.slice(idx)];
    if (filters.slice().sort(byPos).map(x => key(x.id)).join() === order.map(x => key(x.id)).join()) return null;
    const pos = renumber(order, x => key(x.id), x => x.position);
    return {type: 'filterOrder', updates: order.filter(x => pos.has(key(x.id))).map(x => ({...x, position: pos.get(key(x.id))})), pos: f >= 0.5 ? 'after' : 'before'};
  }
  if (drag.kind === 'section') {
    let project, name; try { [project, name] = JSON.parse(drag.id); } catch { return null; }
    if (target.drop !== 'section' || target.project !== project || !target.section || target.section === name) return null;
    const me = sections.find(s => s.project === project && s.name === name); if (!me) return null;
    const byPos = (a, b) => (a.position ?? 0) - (b.position ?? 0);
    const sibs = sections.filter(s => s.project === project && s.name !== name).sort(byPos);
    let idx = sibs.findIndex(s => s.name === target.section); if (idx < 0) return null;
    idx += f >= 0.5 ? 1 : 0;
    const order = [...sibs.slice(0, idx), me, ...sibs.slice(idx)];
    if (sections.filter(s => s.project === project).sort(byPos).map(s => s.name).join('\n') === order.map(s => s.name).join('\n')) return null;
    const pos = renumber(order, s => s.name, s => s.position);
    return {type: 'sectionOrder', project, updates: order.filter(s => pos.has(s.name)).map(s => ({project, name: s.name, position: pos.get(s.name)})), pos: f >= 0.5 ? 'after' : 'before'};
  }
  return null;
}

export function enableDnd({plan, onDrop}) {
  const style = document.createElement('style'); style.textContent = CSS; document.head.append(style);
  let drag = null, over = null;
  const clear = () => { over?.removeAttribute('data-drop-over'); over?.removeAttribute('data-drop-pos'); over = null; };
  const closest = (e, selector) => e.target instanceof Element ? e.target.closest(selector) : null;
  const targetOf = (e, el) => { const r = el.getBoundingClientRect(); return {...el.dataset, frac: r.height ? (e.clientY - r.top) / r.height : 0.5}; };
  document.addEventListener('dragstart', e => {
    const el = closest(e, '[data-drag]'); if (!el) return;
    drag = {kind: el.dataset.drag, id: el.dataset.id, el};
    el.setAttribute('data-dragging', ''); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', drag.kind + ':' + drag.id);
  });
  document.addEventListener('dragover', e => {
    if (!drag) return;
    const el = closest(e, '[data-drop]'); const p = el && plan(drag, targetOf(e, el));
    if (!p) { clear(); return; }
    e.preventDefault(); e.dataTransfer.dropEffect = 'move';
    if (over !== el) { clear(); over = el; el.setAttribute('data-drop-over', ''); }
    if (p.pos) el.setAttribute('data-drop-pos', p.pos); else el.removeAttribute('data-drop-pos');
  });
  document.addEventListener('dragleave', e => { if (over && !over.contains(e.relatedTarget)) clear(); });
  document.addEventListener('drop', e => {
    if (!drag) return;
    const el = closest(e, '[data-drop]'); if (!el) return;
    const p = plan(drag, targetOf(e, el)); if (!p) return;
    e.preventDefault(); clear(); onDrop(p);
  });
  document.addEventListener('dragend', () => { drag?.el.removeAttribute('data-dragging'); drag = null; clear(); });
  let timer = 0, active = false, sx = 0, sy = 0, last = null, holder = null, menuTimer = 0, opened = null;
  const finish = () => { clearTimeout(timer); timer = 0; clearTimeout(menuTimer); menuTimer = 0; if (opened) { opened.open = false; opened = null; } if (holder) { holder.draggable = true; holder = null; } if (drag && active) drag.el.removeAttribute('data-dragging'); if (active) drag = null; active = false; last = null; clear(); };
  document.addEventListener('touchstart', e => {
    finish();
    if (e.touches.length !== 1 || drag) return;
    const el = closest(e, '[data-drag]'); if (!el || e.target.closest('input,select,textarea')) return;
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    timer = setTimeout(() => {
      active = true; holder = el; el.draggable = false;
      drag = {kind: el.dataset.drag, id: el.dataset.id, el};
      el.setAttribute('data-dragging', ''); navigator.vibrate?.(15);
    }, 380);
  }, {passive: true});
  document.addEventListener('touchmove', e => {
    const t = e.touches[0]; if (!t) return;
    if (!active) { if (Math.hypot(t.clientX - sx, t.clientY - sy) > 8) { clearTimeout(timer); timer = 0; } return; }
    e.preventDefault(); last = {x: t.clientX, y: t.clientY};
    if (t.clientY < 70) scrollBy(0, -14); else if (t.clientY > innerHeight - 70) scrollBy(0, 14);
    const under = document.elementFromPoint(t.clientX, t.clientY), sum = under?.closest('aside summary');
    if (sum && !opened && !menuTimer && matchMedia('(max-width:700px)').matches) menuTimer = setTimeout(() => { menuTimer = 0; const d = sum.closest('details'); if (d && !d.open) { d.open = true; opened = d; } }, 450);
    else if (!sum && menuTimer) { clearTimeout(menuTimer); menuTimer = 0; }
    const el = under?.closest('[data-drop]');
    const p = el && plan(drag, targetOf({clientY: t.clientY}, el));
    if (!p) { clear(); return; }
    if (over !== el) { clear(); over = el; el.setAttribute('data-drop-over', ''); }
    if (p.pos) el.setAttribute('data-drop-pos', p.pos); else el.removeAttribute('data-drop-pos');
  }, {passive: false});
  document.addEventListener('touchend', e => {
    if (!active) { clearTimeout(timer); timer = 0; return; }
    e.preventDefault();
    const el = over, y = last?.y, current = drag;
    const p = el && current ? plan(current, targetOf({clientY: y}, el)) : null;
    finish(); if (p) onDrop(p);
  }, {passive: false});
  document.addEventListener('touchcancel', finish);
}
