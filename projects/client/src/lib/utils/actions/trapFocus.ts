const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function trapFocus(node: HTMLElement) {
  const opener =
    document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;

  const onkeydown = (event: KeyboardEvent) => {
    if (event.key !== 'Tab') return;

    const items = [...node.querySelectorAll<HTMLElement>(FOCUSABLE)];
    const first = items.at(0);
    const last = items.at(-1);
    const active = document.activeElement;
    const isInside = active instanceof Node && node.contains(active);

    if (!first || !last) {
      event.preventDefault();
      node.focus();
      return;
    }

    if (event.shiftKey && (!isInside || active === first || active === node)) {
      event.preventDefault();
      last.focus();
      return;
    }

    if (!event.shiftKey && (!isInside || active === last)) {
      event.preventDefault();
      first.focus();
    }
  };

  node.tabIndex = -1;
  node.focus();
  document.addEventListener('keydown', onkeydown, true);

  return {
    destroy: () => {
      document.removeEventListener('keydown', onkeydown, true);
      opener?.focus();
    },
  };
}
