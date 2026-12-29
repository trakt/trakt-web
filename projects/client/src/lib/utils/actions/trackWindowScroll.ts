import { GlobalEventBus } from '../events/GlobalEventBus.ts';
import { coalescePerFrame } from '../timing/coalescePerFrame.ts';

export function trackWindowScroll(node: HTMLElement, className: string) {
  let isScrolled: boolean | null = null;

  function update() {
    const next = globalThis.window.scrollY > 0;
    if (next === isScrolled) return;

    isScrolled = next;
    node.classList.toggle(className, next);
  }

  const { schedule, cancel } = coalescePerFrame(update);

  update();

  const unregister = GlobalEventBus.getInstance().register('scroll', schedule);

  return {
    destroy() {
      cancel();
      unregister();
    },
  };
}
