export function projectDialog(saveProject, getProjects = () => []) {
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-labelledby', 'project-dialog-title');
  dialog.style.cssText = 'background:var(--card,Canvas);color:var(--ink,CanvasText);border:1px solid var(--line);border-radius:.8rem;padding:1.25rem;width:min(26rem,calc(100% - 2rem))';
  dialog.innerHTML = '<h2 id="project-dialog-title">Nový projekt</h2><form><label>Název projektu<input name="projectName" required maxlength="120" autofocus></label><label>Nadřazený projekt<select name="parent"></select></label><p role="alert"></p><div><button type="submit">Vytvořit</button> <button type="button" data-cancel>Zrušit</button></div></form>';
  const notice = document.createElement('div');
  notice.setAttribute('role', 'status');
  notice.style.cssText = 'position:fixed;inset:auto 1rem 1rem auto;z-index:10;max-width:calc(100% - 2rem);background:var(--card,Canvas);color:var(--ink,CanvasText);border:1px solid var(--line);border-radius:.7rem';
  document.body.append(dialog, notice);
  const form = dialog.querySelector('form');
  const input = form.elements.projectName;
  const parentSelect = form.elements.parent;
  const error = form.querySelector('[role=alert]');
  const submit = form.querySelector('[type=submit]');
  const cancel = form.querySelector('[data-cancel]');
  let busy = false, timer;
  const animate = element => {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) element.animate([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:150,easing:'ease-out'});
  };
  const fillParents = selected => {
    parentSelect.replaceChildren();
    const none = document.createElement('option'); none.value = ''; none.textContent = '\u2014 \u017e\u00e1dn\u00fd (hlavn\u00ed projekt) \u2014'; parentSelect.append(none);
    for (const name of [...new Set(getProjects().filter(Boolean))].sort((a, b) => a.localeCompare(b, 'cs'))) {
      const option = document.createElement('option'); option.value = name; option.textContent = name; parentSelect.append(option);
    }
    parentSelect.value = selected || '';
  };
  cancel.onclick = () => dialog.close();
  dialog.addEventListener('cancel', event => { if (busy) event.preventDefault(); });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    const name = input.value.trim();
    if (!name) { error.textContent = 'Zadej n\u00e1zev projektu.'; input.focus(); return; }
    if (getProjects().some(p => p.toLocaleLowerCase('cs') === name.toLocaleLowerCase('cs'))) { error.textContent = 'Projekt s t\u00edmto n\u00e1zvem u\u017e existuje. N\u00e1zvy mus\u00ed b\u00fdt unik\u00e1tn\u00ed.'; input.focus(); return; }
    busy = submit.disabled = cancel.disabled = true;
    input.readOnly = true;
    error.textContent = '';
    try {
      await saveProject(name, parentSelect.value || null);
      dialog.close();
      clearTimeout(timer);
      notice.style.padding = '.7rem 1rem';
      notice.textContent = `Projekt \u201e${name}\u201c vytvo\u0159en.`;
      animate(notice);
      timer = setTimeout(() => { notice.textContent = ''; notice.style.padding = ''; }, 4500);
    } catch {
      error.textContent = 'Projekt se nepoda\u0159ilo ulo\u017eit. Zkus to znovu.';
    } finally {
      input.readOnly = false;
      busy = submit.disabled = cancel.disabled = false;
      if (dialog.open) input.focus();
    }
  });
  return (parent = '') => {
    if (dialog.open) return;
    form.reset();
    fillParents(parent);
    error.textContent = '';
    dialog.showModal();
    animate(dialog);
  };
}
