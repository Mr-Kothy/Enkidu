import {openTasks, tasksOperation, addProject, addSection, listProjectRows, listSections} from './storage.js';
import {parseTodoist} from './todoist-parse.js';

const pad = n => String(n).padStart(2, '0');
const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const settings = document.getElementById('settings');
const closeRow = document.getElementById('settings-close')?.parentElement;

if (settings && closeRow) {
  const box = document.createElement('details');
  box.innerHTML = '<summary>Import z Todoistu (CSV)</summary><p>Vyber CSV z jednoho projektu v Todoistu (Spravovat data → Exportovat jako CSV). Před zápisem uvidíš náhled.</p><label>Soubor CSV<input type="file" accept=".csv,text/csv"></label><div data-preview hidden></div><p role="status"></p>';
  settings.insertBefore(box, closeRow);
  const fileInput = box.querySelector('input'), preview = box.querySelector('[data-preview]'), status = box.querySelector('[role=status]');
  const el = (tag, text, props = {}) => { const node = document.createElement(tag); if (text !== undefined) node.textContent = text; Object.assign(node, props); return node; };
  const reset = () => { preview.replaceChildren(); preview.hidden = true; };

  fileInput.onchange = async () => {
    const file = fileInput.files[0]; reset(); status.textContent = '';
    if (!file) return;
    let db;
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error('Soubor je větší než 5 MiB.');
      const parsed = parseTodoist(await file.text(), todayKey());
      if (!parsed.tasks.length) throw new Error('V souboru nejsou žádné úkoly.');
      db = await openTasks();
      const rows = await listProjectRows(db), allTasks = await tasksOperation(db, 'readonly', s => s.getAll());
      showPreview(file, parsed, rows, allTasks);
    } catch (e) { status.textContent = e.message || 'Soubor se nepodařilo načíst.'; }
    finally { db?.close?.(); }
  };

  function showPreview(file, parsed, rows, allTasks) {
    const known = new Set([...rows.map(r => r.name), ...allTasks.map(t => t.project).filter(Boolean)]);
    const nameInput = el('input', undefined, {value: file.name.replace(/\.csv$/i, '').trim().slice(0, 120), maxLength: 120});
    nameInput.setAttribute('aria-label', 'Název projektu');
    const parentSelect = el('select'); parentSelect.setAttribute('aria-label', 'Nadřazený projekt');
    parentSelect.append(el('option', '— žádný (hlavní projekt) —', {value: ''}));
    for (const r of rows.map(r => r.name).sort((a, b) => a.localeCompare(b, 'cs'))) parentSelect.append(el('option', r, {value: r}));
    const skipBox = el('input', undefined, {type: 'checkbox', checked: true});
    const skipLabel = el('label'); skipLabel.append(skipBox, document.createTextNode(' Přeskočit úkoly, které v projektu už jsou (stejný název a sekce)'));
    const info = el('p'), dupInfo = el('p');
    const update = () => {
      const name = nameInput.value.trim(), exists = known.has(name);
      parentSelect.disabled = exists;
      info.textContent = !name ? 'Zadej název projektu.' : exists ? `Projekt „${name}“ už existuje – úkoly se do něj přidají.` : `Vznikne nový projekt „${name}“.`;
      const existingKeys = new Set(allTasks.filter(t => t.project === name && !t.done).map(t => (t.section || '') + '\u0000' + t.title));
      const dups = exists ? parsed.tasks.filter(t => existingKeys.has(t.section + '\u0000' + t.title)).length : 0;
      skipLabel.hidden = dupInfo.hidden = !dups;
      dupInfo.textContent = dups ? `Úkolů se stejným názvem a sekcí už v projektu je: ${dups}.` : '';
    };
    nameInput.oninput = update;
    const t = parsed.tasks;
    const stats = [
      `Sekce: ${parsed.sections.length}${parsed.sections.length ? ' (' + parsed.sections.join(', ') + ')' : ''}`,
      `Úkoly: ${t.length}, z toho podúkolů: ${t.filter(x => x.parent != null).length}`,
      `Komentáře (přidají se do popisu pod nadpis „Komentáře“): ${t.reduce((n, x) => n + x.comments.length, 0)}`,
      `Opakující se: ${t.filter(x => x.recurrence).length}`,
      `Štítky: ${new Set(t.flatMap(x => x.tags.map(g => g.toLowerCase()))).size}`
    ];
    const unparsed = t.filter(x => x.unparsed).length;
    if (unparsed) stats.push(`Termíny, které nejde převést (uloží se do popisu): ${unparsed}`);
    const statList = el('ul'); stats.forEach(s => statList.append(el('li', s)));
    const sample = el('ul'); sample.setAttribute('aria-label', 'Náhled úkolů');
    for (const x of t.slice(0, 15)) {
      const bits = [x.section ? `[${x.section}]` : '', x.title, x.day ? 'termín ' + x.day : '', x.recurrence ? 'opakování ' + x.recurrence : '', x.priority < 4 ? 'P' + x.priority : '', ...x.tags.map(g => '@' + g)].filter(Boolean);
      sample.append(el('li', bits.join(' · '), {style: `margin-inline-start:${(x.indent - 1) * 1.2}rem`}));
    }
    if (t.length > 15) sample.append(el('li', `… a dalších ${t.length - 15}`));
    const go = el('button', 'Importovat', {type: 'button'}), cancel = el('button', 'Zrušit', {type: 'button'});
    cancel.onclick = () => { reset(); fileInput.value = ''; status.textContent = ''; };
    go.onclick = () => run(parsed, nameInput, parentSelect, skipBox, go, cancel);
    preview.replaceChildren(el('label', 'Název projektu'), nameInput, el('label', 'Nadřazený projekt (jen pro nový projekt)'), parentSelect, info, statList, skipLabel, dupInfo, el('h3', 'Náhled'), sample, ...parsed.warnings.map(w => el('p', w)), el('p'), go, document.createTextNode(' '), cancel);
    preview.hidden = false; update();
  }

  async function run(parsed, nameInput, parentSelect, skipBox, go, cancel) {
    const name = nameInput.value.trim();
    if (!name) { status.textContent = 'Zadej název projektu.'; nameInput.focus(); return; }
    go.disabled = cancel.disabled = fileInput.disabled = true;
    let db, created = 0, skipped = 0;
    try {
      db = await openTasks();
      const rows = await listProjectRows(db), sections = await listSections(db), tasksNow = await tasksOperation(db, 'readonly', s => s.getAll());
      const exists = rows.some(r => r.name === name) || tasksNow.some(t => t.project === name);
      if (!exists) {
        const parent = parentSelect.value || null;
        const max = Math.max(0, ...rows.filter(r => (r.parent || null) === parent).map(r => r.position ?? 0));
        await addProject(db, name, parent, max > 0 ? max + 1024 : 0);
      }
      const haveSections = new Set(sections.filter(s => s.project === name).map(s => s.name));
      let sectionPos = Math.max(0, ...sections.filter(s => s.project === name).map(s => s.position ?? 0));
      for (const s of parsed.sections) if (!haveSections.has(s)) await addSection(db, {project: name, name: s, position: sectionPos += 1024});
      const existing = new Map();
      for (const t of tasksNow) if (t.project === name && !t.done) existing.set((t.section || '') + '\u0000' + t.title, t.id);
      let position = Math.max(0, ...tasksNow.filter(t => t.project === name).map(t => t.position ?? 0));
      const ids = new Map();
      for (const t of parsed.tasks) {
        status.textContent = `Importuji… ${created + skipped}/${parsed.tasks.length}`;
        const dup = skipBox.checked ? existing.get(t.section + '\u0000' + t.title) : undefined;
        if (dup !== undefined) { ids.set(t.index, dup); skipped++; continue; }
        const parentId = t.parent == null ? null : ids.get(t.parent) ?? null;
        const id = await tasksOperation(db, 'readwrite', s => s.put({title: t.title, day: t.day, project: name, section: t.section, recurrence: t.recurrence, tags: t.tags, priority: t.priority, bodyMarkdown: t.bodyMarkdown, done: false, parentId, position: position += 1024}));
        ids.set(t.index, id); created++;
      }
      status.textContent = `Hotovo: přidáno ${created} úkolů${skipped ? ', přeskočeno ' + skipped : ''}. Načítám znovu…`;
      setTimeout(() => location.reload(), 900);
    } catch (e) {
      status.textContent = `Import se zastavil: ${e.message || 'chyba zápisu'}. Už přidáno: ${created}. Po opakování importu se existující úkoly přeskočí.`;
      go.disabled = cancel.disabled = fileInput.disabled = false;
    } finally { db?.close?.(); }
  }
}
