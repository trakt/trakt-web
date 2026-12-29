import { GlobalEventBus } from '$lib/utils/events/GlobalEventBus.ts';
import { coalescePerFrame } from '$lib/utils/timing/coalescePerFrame.ts';
import { onMount } from 'svelte';

const SUB_PIXEL_OFFSET = 0.6666666666666666;

export function setScrollInfo(node: HTMLElement) {
  const scrollHandler = () => {
    const { scrollTop, scrollHeight, clientHeight } = node;
    const hasOverflow = scrollHeight > clientHeight;
    if (!hasOverflow) {
      return;
    }

    const isAtTop = scrollTop === 0;
    const scrollDifference = scrollHeight - scrollTop - clientHeight;
    const isAtBottom = scrollDifference <= SUB_PIXEL_OFFSET;

    node.classList.toggle('scrolled-down', !isAtTop);
    node.classList.toggle('scrolled-up', !isAtBottom);
  };

  const { schedule, cancel } = coalescePerFrame(scrollHandler);

  node.addEventListener('scroll', schedule, { passive: true });
  const unregisterResize = GlobalEventBus.getInstance().register(
    'resize',
    schedule,
  );

  onMount(scrollHandler);

  return {
    destroy() {
      cancel();
      unregisterResize();
      node.removeEventListener('scroll', schedule);
    },
  };
}
