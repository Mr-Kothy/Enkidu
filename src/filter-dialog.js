export function filterDialog({names, check, save, remove}) {
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-labelledby', 'filter-dialog-title');
  dialog.style.cssText = 'background:var(--card,Canvas);color:var(--ink,CanvasText);border:1px solid var(--line);border-radius:.8rem;padding:1.25rem;width:min(28rem,calc(100% - 2rem))';
  dialog.innerHTML = '<h2 id="filter-dialog-title">Nový filtr</h2><form><label>Název filtru<input name="name" required maxlength="120" autofocus></label><label>Dotaz<input name="query" required maxlength="1000" placeholder="p1 &amp; @auto" autocomplete="off"></label><p class="hint">Stejná syntaxe jako ve vyhledávání.</p><p role="alert"></p><div><button type="submit">Uložit</button> <button type="button" data-cancel>Zrušit</button> <button type="button" data-delete hidden>Smazat</button></div></form>';
  document.body.append(dialog);
  const form = dialog.querySelector('form'), title = dialog.querySelector('h2');
  const error = form.querySelector('[role=alert]'), submit = form.querySelector('[type=submit]');
  const cancel = form.querySelector('[data-cancel]'), del = form.querySelector('[data-delete]');
  let editing = null, busy = false;
  const lock = value => { busy = submit.disabled = cancel.disabled = del.disabled = value; };
  cancel.onclick = () => dialog.close();
  dialog.addEventListener('cancel', e => { if (busy) e.preventDefault(); });
  del.onclick = async () => {
    if (busy || !editing || !window.confirm('Smazat filtr \u201e' + editing.name + '\u201c?')) return;
    lock(true); error.textContent = '';
    try { await remove(editing); dialog.close(); } catch { error.textContent = 'Filtr se nepoda\u0159ilo smazat.'; } finally { lock(false); }
  };
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (busy) return;
    const name = form.elements.name.value.trim(), query = form.elements.query.value.trim();
    if (!name || !query) { error.textContent = 'Vypl\u0148 n\u00e1zev i dotaz.'; return; }
    const taken = names().some(n => n.toLocaleLowerCase('cs') === name.toLocaleLowerCase('cs') && n !== editing?.name);
    if (taken) { error.textContent = 'Filtr s t\u00edmto n\u00e1zvem u\u017e existuje.'; form.elements.name.focus(); return; }
    try { check(query); } catch (err) { error.textContent = err?.message || 'Dotaz nen\u00ed platn\u00fd.'; form.elements.query.focus(); return; }
    lock(true); error.textContent = '';
    try { await save({id: editing?.id, name, query}, editing); dialog.close(); } catch { error.textContent = 'Filtr se nepoda\u0159ilo ulo\u017eit. Zkus to znovu.'; } finally { lock(false); }
  });
  return filter => {
    if (dialog.open) return;
    editing = filter || null; form.reset();
    title.textContent = editing ? 'Upravit filtr' : 'Nov\u00fd filtr';
    form.elements.name.value = editing?.name || ''; form.elements.query.value = editing?.query || '';
    del.hidden = !editing; error.textContent = '';
    dialog.showModal();
  };
}
