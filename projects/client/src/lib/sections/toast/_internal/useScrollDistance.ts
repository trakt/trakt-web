import { GlobalEventBus } from '$lib/utils/events/GlobalEventBus.ts';
import { coalescePerFrame } from '$lib/utils/timing/coalescePerFrame.ts';
import { BehaviorSubject, distinctUntilChanged } from 'rxjs';
import { onMount } from 'svelte';

export function useScrollDistance() {
  const distanceFromBottom = new BehaviorSubject(0);

  const measure = () => {
    const { scrollTop, scrollHeight, clientHeight } =
      globalThis.document.documentElement;

    distanceFromBottom.next(scrollHeight - clientHeight - scrollTop);
  };

  const { schedule, cancel } = coalescePerFrame(measure);

  onMount(() => {
    schedule();

    const unregisterScroll = GlobalEventBus.getInstance().register(
      'scroll',
      schedule,
    );
    const unregisterResize = GlobalEventBus.getInstance().register(
      'resize',
      schedule,
    );

    return () => {
      cancel();
      unregisterScroll();
      unregisterResize();
    };
  });

  return {
    distanceFromBottom: distanceFromBottom.pipe(distinctUntilChanged()),
  };
}
