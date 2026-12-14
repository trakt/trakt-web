import type { ActionReturn } from 'svelte/action';

type OnScrolledPast = (isScrolledPast: boolean) => void;

const NAVBAR_BOTTOM = '--navbar-actions-bottom';

function toNavbarHeight(): number {
  const probe = document.createElement('div');
  probe.style.cssText =
    'position: absolute; visibility: hidden; height: calc(var(--navbar-height) + env(safe-area-inset-top, 0px));';
  document.body.append(probe);
  const height = probe.offsetHeight;
  probe.remove();

  return height;
}

function toTopChrome(): number {
  const actionsBottom = Number.parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue(NAVBAR_BOTTOM),
  );

  return Math.max(actionsBottom || 0, toNavbarHeight());
}

export function observeScrolledPast(
  element: HTMLElement,
  onChange: OnScrolledPast,
): ActionReturn<OnScrolledPast> {
  if (typeof IntersectionObserver === 'undefined') return {};

  let callback = onChange;

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry) return;

      const top = entry.rootBounds?.top ?? 0;
      callback(!entry.isIntersecting && entry.boundingClientRect.bottom <= top);
    },
    { rootMargin: `-${toTopChrome()}px 0px 0px 0px` },
  );

  observer.observe(element);

  return {
    update(next) {
      callback = next;
    },
    destroy() {
      observer.disconnect();
      callback(false);
    },
  };
}
