import { GlobalEventBus } from '../events/GlobalEventBus.ts';
import { coalescePerFrame } from '../timing/coalescePerFrame.ts';

export function trackElementBottom(node: HTMLElement, cssVarName: string) {
  let written: number | null = null;

  function update() {
    const bottom = Math.round(node.getBoundingClientRect().bottom);
    if (bottom === written) return;

    written = bottom;
    document.documentElement.style.setProperty(cssVarName, `${bottom}px`);
  }

  const { schedule, cancel } = coalescePerFrame(update);

  update();

  const unregisterScroll = GlobalEventBus.getInstance().register(
    'scroll',
    schedule,
  );
  const resizeObserver = new ResizeObserver(() => {
    cancel();
    update();
  });
  resizeObserver.observe(node);

  return {
    destroy() {
      cancel();
      unregisterScroll();
      resizeObserver.disconnect();
      document.documentElement.style.removeProperty(cssVarName);
    },
  };
}
