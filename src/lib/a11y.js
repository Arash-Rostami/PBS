const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

let titles = 0;

export const dialogRef = (node) => {
  if (!node) return;
  const opener = node.contains(document.activeElement) ? null : document.activeElement;
  const title = node.querySelector('h2');
  if (title) node.setAttribute('aria-labelledby', (title.id ||= `dialog-title-${++titles}`));
  node.tabIndex = -1;
  (node.querySelector('[data-autofocus]') || node.querySelector(FOCUSABLE) || node).focus();
  const trap = (e) => {
    if (e.key !== 'Tab' || [...document.querySelectorAll('[role="dialog"]')].at(-1) !== node) return;
    const items = [...node.querySelectorAll(FOCUSABLE)];
    const edge = e.shiftKey ? items[0] : items.at(-1);
    if (node.contains(document.activeElement) && document.activeElement !== edge && document.activeElement !== node) return;
    e.preventDefault();
    ((e.shiftKey ? items.at(-1) : items[0]) || node).focus();
  };
  window.addEventListener('keydown', trap);
  return () => {
    window.removeEventListener('keydown', trap);
    (opener?.isConnected && opener !== document.body ? opener : document.getElementById('main'))?.focus({ preventScroll: true });
  };
};

export const focusInvalid = () => {
  const form = document.activeElement?.closest('form');
  requestAnimationFrame(() => form?.querySelector('[aria-invalid="true"]')?.focus());
};
