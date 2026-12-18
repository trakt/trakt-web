import { NOOP_FN } from '$lib/utils/constants.ts';
import type { ActionReturn } from 'svelte/action';

const REVEAL_MARGIN = '0px 0px -15% 0px';

type Watch = { callback: () => void; isFirst: boolean };

const watches = new WeakMap<Element, Watch>();

const isAboveFold = (entry: IntersectionObserverEntry) =>
  entry.boundingClientRect.top < globalThis.innerHeight;

const shouldReveal = (entry: IntersectionObserverEntry, watch: Watch) =>
  entry.isIntersecting || (watch.isFirst && isAboveFold(entry));

const shared: { observer?: IntersectionObserver } = {};

function getObserver() {
  shared.observer ??= new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        const watch = watches.get(entry.target);
        if (!watch) return;

        const isRevealed = shouldReveal(entry, watch);
        watch.isFirst = false;
        if (!isRevealed) return;

        watch.callback();
        watches.delete(entry.target);
        shared.observer?.unobserve(entry.target);
      }),
    { rootMargin: REVEAL_MARGIN },
  );

  return shared.observer;
}

export function whenRevealed(
  element: HTMLElement,
  callback: () => void,
): ActionReturn<undefined> {
  if (typeof IntersectionObserver === 'undefined') {
    callback();
    return { destroy: NOOP_FN };
  }

  watches.set(element, { callback, isFirst: true });
  getObserver().observe(element);

  return {
    destroy() {
      watches.delete(element);
      shared.observer?.unobserve(element);
    },
  };
}
