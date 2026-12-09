const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function focusableWithin(node: HTMLElement) {
  return Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (element) => element.offsetParent !== null,
  );
}

export function trapFocus(node: HTMLElement) {
  const onKeydown = (event: KeyboardEvent) => {
    if (event.key !== 'Tab') {
      return;
    }

    const targets = focusableWithin(node);
    const first = targets.at(0);
    const last = targets.at(-1);
    if (!first || !last) {
      event.preventDefault();
      return;
    }

    const active = document.activeElement;
    const isLeavingStart =
      event.shiftKey && (active === first || active === node);
    const isLeavingEnd = !event.shiftKey && active === last;
    if (!isLeavingStart && !isLeavingEnd) {
      return;
    }

    event.preventDefault();
    (isLeavingStart ? last : first).focus();
  };

  node.addEventListener('keydown', onKeydown);

  return { destroy: () => node.removeEventListener('keydown', onKeydown) };
}
