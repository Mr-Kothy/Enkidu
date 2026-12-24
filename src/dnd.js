const CSS = '[data-dragging]{opacity:.45}[data-drop-over]{outline:2px dashed var(--accent);outline-offset:-2px;border-radius:.5rem}[data-drag]{cursor:grab}';
const key = v => String(v);
const norm = v => String(v).replace(/^@/, '').trim().toLocaleLowerCase('cs');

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
export function planMove(drag, target, {tasks, projectRows, today}) {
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
        project = other.project || ''; section = other.section || ''; break;
      }
      case 'today': return task.day === today ? null : {type: 'self', task, patch: {day: today}};
      case 'label': return (task.tags || []).some(x => norm(x) === norm(target.name)) ? null : {type: 'self', task, patch: {tags: [...(task.tags || []), target.name]}};
      default: return null;
    }
    if ((task.project || '') === project && (task.section || '') === section) return null;
    return {type: 'tree', task, project, section};
  }
  if (drag.kind === 'project') {
    const name = drag.id; let parent;
    if (target.drop === 'inbox') parent = null; else if (target.drop === 'project') parent = target.name; else return null;
    if (parent === name || (parent && projectDescendants(projectRows, name).has(parent))) return null;
    const row = projectRows.find(r => r.name === name);
    if ((row?.parent || null) === parent) return null;
    return {type: 'project', name, parent};
  }
  return null;
}

export function enableDnd({canDrop, onDrop}) {
  const style = document.createElement('style'); style.textContent = CSS; document.head.append(style);
  let drag = null, over = null;
  const clear = () => { over?.removeAttribute('data-drop-over'); over = null; };
  const closest = (e, selector) => e.target instanceof Element ? e.target.closest(selector) : null;
  document.addEventListener('dragstart', e => {
    const el = closest(e, '[data-drag]'); if (!el) return;
    drag = {kind: el.dataset.drag, id: el.dataset.id, el};
    el.setAttribute('data-dragging', ''); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', drag.kind + ':' + drag.id);
  });
  document.addEventListener('dragover', e => {
    if (!drag) return;
    const el = closest(e, '[data-drop]');
    if (!el || !canDrop(drag, {...el.dataset})) { clear(); return; }
    e.preventDefault(); e.dataTransfer.dropEffect = 'move';
    if (over !== el) { clear(); over = el; el.setAttribute('data-drop-over', ''); }
  });
  document.addEventListener('dragleave', e => { if (over && !over.contains(e.relatedTarget)) clear(); });
  document.addEventListener('drop', e => {
    if (!drag) return;
    const el = closest(e, '[data-drop]'); if (!el) return;
    const target = {...el.dataset}; if (!canDrop(drag, target)) return;
    e.preventDefault(); const dragged = drag; clear(); onDrop(dragged, target);
  });
  document.addEventListener('dragend', () => { drag?.el.removeAttribute('data-dragging'); drag = null; clear(); });
}
