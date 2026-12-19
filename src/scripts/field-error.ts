// One error style for every tool (design review D-48): red border on the field,
// a red message right under it, and focus moves to the first field with an error.
// Styles: .field-err and [aria-invalid="true"] in global.css, "tools" block.

/** Mark one field (input, select, textarea or a fieldset) and show the message under it. */
export function setFieldError(field: HTMLElement, message: string) {
  const id = `${field.id || field.dataset.errId}-err`;
  let msg = document.getElementById(id);
  if (!msg) {
    msg = document.createElement('p');
    msg.id = id;
    msg.className = 'field-err';
    if (field.tagName === 'FIELDSET') field.append(msg);
    else field.after(msg);
  }
  msg.textContent = message;
  if (field.tagName === 'FIELDSET') field.classList.add('has-err');
  else field.setAttribute('aria-invalid', 'true');
  const ids = (field.getAttribute('aria-describedby') || '').split(' ').filter(Boolean);
  if (!ids.includes(id)) field.setAttribute('aria-describedby', [...ids, id].join(' '));
}

/** Remove every error inside root. */
export function clearFieldErrors(root: HTMLElement) {
  for (const msg of root.querySelectorAll<HTMLElement>('.field-err')) {
    for (const f of root.querySelectorAll<HTMLElement>(`[aria-describedby~="${msg.id}"]`)) {
      const rest = f.getAttribute('aria-describedby')!.split(' ').filter((x) => x && x !== msg.id);
      if (rest.length) f.setAttribute('aria-describedby', rest.join(' '));
      else f.removeAttribute('aria-describedby');
    }
    msg.remove();
  }
  for (const f of root.querySelectorAll('[aria-invalid]')) f.removeAttribute('aria-invalid');
  for (const f of root.querySelectorAll('.has-err')) f.classList.remove('has-err');
}

/** Scroll to the first field with an error and put the cursor in it. */
export function focusFirstError(root: HTMLElement) {
  const bad = root.querySelector<HTMLElement>('[aria-invalid="true"], .has-err');
  if (!bad) return;
  const target = bad.tagName === 'FIELDSET' ? bad.querySelector<HTMLElement>('input, select') ?? bad : bad;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  bad.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
  target.focus({ preventScroll: true });
}
