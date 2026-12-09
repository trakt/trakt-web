import { GlobalEventBus } from '../events/GlobalEventBus.ts';

export function trackElementBottom(node: HTMLElement, cssVarName: string) {
  let frame = 0;
  let written: number | null = null;

  function update() {
    frame = 0;
    const bottom = Math.round(node.getBoundingClientRect().bottom);
    if (bottom === written) return;

    written = bottom;
    document.documentElement.style.setProperty(cssVarName, `${bottom}px`);
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  update();

  const unregisterScroll = GlobalEventBus.getInstance().register(
    'scroll',
    schedule,
  );
  const resizeObserver = new ResizeObserver(() => {
    cancelAnimationFrame(frame);
    update();
  });
  resizeObserver.observe(node);

  /*
    A transform moves the rect without resizing it, so the observer never
    hears about it. The navbar's actions row slides off the top edge exactly
    that way, and its published bottom would keep describing where it was.
  */
  node.addEventListener('transitionend', update);

  return {
    destroy() {
      cancelAnimationFrame(frame);
      unregisterScroll();
      resizeObserver.disconnect();
      node.removeEventListener('transitionend', update);
      document.documentElement.style.removeProperty(cssVarName);
    },
  };
}
