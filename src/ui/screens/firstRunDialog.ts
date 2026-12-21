// Open and close a <dialog> as a modal, with a fallback for engines without showModal (older WebViews, jsdom).

export function openDialog(d: HTMLDialogElement | null): void {
  if (!d || d.open) return;
  if (typeof d.showModal === 'function') d.showModal();
  else d.setAttribute('open', '');
}

export function closeDialog(d: HTMLDialogElement | null): void {
  if (!d) return;
  if (typeof d.close === 'function' && d.open) d.close();
  else d.removeAttribute('open');
}

/** The text of a chosen file; FileReader where Blob.text() is missing (older WebViews, jsdom). */
export function readFileText(f: Blob): Promise<string> {
  if (typeof f.text === 'function') return f.text();
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result ?? ''));
    r.onerror = () => reject(r.error ?? new Error('read failed'));
    r.readAsText(f);
  });
}
