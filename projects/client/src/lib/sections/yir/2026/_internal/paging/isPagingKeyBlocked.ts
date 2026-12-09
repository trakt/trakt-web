const TEXT_ENTRY =
  'input, textarea, select, [contenteditable]:not([contenteditable="false"])';
const ACTIVATES_ON_SPACE =
  'button, a[href], summary, [role="button"], [role="link"]';
const OPEN_OVERLAY =
  'dialog[open], [role="dialog"], [aria-modal="true"], .trakt-drawer';

export function isPagingKeyBlocked(event: KeyboardEvent): boolean {
  if (event.defaultPrevented) return true;
  if (event.altKey || event.ctrlKey || event.metaKey) return true;

  const target = event.target instanceof Element ? event.target : null;
  if (target?.closest(TEXT_ENTRY)) return true;
  if (event.key === ' ' && target?.closest(ACTIVATES_ON_SPACE)) return true;

  return document.querySelector(OPEN_OVERLAY) !== null;
}
