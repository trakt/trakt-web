import { GlobalEventBus } from '../events/GlobalEventBus.ts';

function readTopSafeArea(node: HTMLElement): number {
  const probe = document.createElement('div');
  probe.style.cssText =
    'position: fixed; visibility: hidden; padding-top: env(safe-area-inset-top, 0px);';
  node.append(probe);
  const inset = parseFloat(getComputedStyle(probe).paddingTop) || 0;
  probe.remove();

  return inset;
}

export function trackTopSafeArea(node: HTMLElement, className: string) {
  function update() {
    node.classList.toggle(className, readTopSafeArea(node) > 0);
  }

  update();

  const unregister = GlobalEventBus.getInstance().register('resize', update);

  return {
    destroy() {
      unregister();
      node.classList.remove(className);
    },
  };
}
