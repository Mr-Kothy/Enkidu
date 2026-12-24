export function projectDialog(saveProject) {
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-labelledby', 'project-dialog-title');
  dialog.style.cssText = 'background:var(--card,Canvas);color:var(--ink,CanvasText);border:1px solid var(--line);border-radius:.8rem;padding:1.25rem;width:min(26rem,calc(100% - 2rem))';
  dialog.innerHTML = '<h2 id="project-dialog-title">Nový projekt</h2><form><label>Název projektu<input name="projectName" required maxlength="120" autofocus></label><p role="alert"></p><div><button type="submit">Vytvořit</button> <button type="button" data-cancel>Zrušit</button></div></form>';
  const notice = document.createElement('div');
  notice.setAttribute('role', 'status');
  notice.style.cssText = 'position:fixed;inset:auto 1rem 1rem auto;z-index:10;max-width:calc(100% - 2rem);background:var(--card,Canvas);color:var(--ink,CanvasText);border:1px solid var(--line);border-radius:.7rem';
  document.body.append(dialog, notice);
  const form = dialog.querySelector('form');
  const input = form.elements.projectName;
  const error = form.querySelector('[role=alert]');
  const submit = form.querySelector('[type=submit]');
  const cancel = form.querySelector('[data-cancel]');
  let busy = false, timer;
  const animate = element => {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) element.animate([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:150,easing:'ease-out'});
  };
  cancel.onclick = () => dialog.close();
  dialog.addEventListener('cancel', event => { if (busy) event.preventDefault(); });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    const name = input.value.trim();
    if (!name) { error.textContent = 'Zadej název projektu.'; input.focus(); return; }
    busy = submit.disabled = cancel.disabled = true;
    input.readOnly = true;
    error.textContent = '';
    try {
      await saveProject(name);
      dialog.close();
      clearTimeout(timer);
      notice.style.padding = '.7rem 1rem';
      notice.textContent = `Projekt „${name}“ vytvořen.`;
      animate(notice);
      timer = setTimeout(() => { notice.textContent = ''; notice.style.padding = ''; }, 4500);
    } catch {
      error.textContent = 'Projekt se nepodařilo uložit. Zkus to znovu.';
    } finally {
      input.readOnly = false;
      busy = submit.disabled = cancel.disabled = false;
      if (dialog.open) input.focus();
    }
  });
  return () => {
    if (dialog.open) return;
    form.reset();
    error.textContent = '';
    dialog.showModal();
    animate(dialog);
  };
}
