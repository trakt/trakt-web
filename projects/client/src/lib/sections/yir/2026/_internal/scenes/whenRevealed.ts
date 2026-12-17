import { NOOP_FN } from '$lib/utils/constants.ts';
import { whenInViewport } from '$lib/utils/actions/whenInViewport.ts';
import type { ActionReturn } from 'svelte/action';

const REVEAL_MARGIN = '0px 0px -15% 0px';

export function whenRevealed(
  element: HTMLElement,
  callback: () => void,
): ActionReturn<undefined> {
  if (element.getBoundingClientRect().top < globalThis.innerHeight) {
    callback();
    return { destroy: NOOP_FN };
  }

  return whenInViewport(element, { callback, rootMargin: REVEAL_MARGIN });
}
