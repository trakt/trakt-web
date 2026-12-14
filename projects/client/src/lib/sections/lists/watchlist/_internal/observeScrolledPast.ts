import type { ActionReturn } from 'svelte/action';

type OnScrolledPast = (isScrolledPast: boolean) => void;

const NAVBAR_BOTTOM = '--navbar-actions-bottom';

function toNavbarBottom(): number {
  const value = getComputedStyle(document.documentElement).getPropertyValue(
    NAVBAR_BOTTOM,
  );

  return Number.parseFloat(value) || 0;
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
    { rootMargin: `-${toNavbarBottom()}px 0px 0px 0px` },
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
