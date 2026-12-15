import type { YirRailProgress } from './YirRailProgress.ts';
import { railProgress } from './railProgress.ts';

function cardStep(node: HTMLElement) {
  const [first, second] = Array.from(node.children);
  if (!(first instanceof HTMLElement) || !(second instanceof HTMLElement)) {
    return node.clientWidth;
  }

  return Math.abs(second.offsetLeft - first.offsetLeft);
}

export function trackRailProgress(
  node: HTMLElement,
  onChange: (progress: YirRailProgress | null) => void,
) {
  const state = { frame: 0 };

  const measure = () => {
    state.frame = 0;
    onChange(
      railProgress({
        scrolled: node.scrollLeft,
        scrollWidth: node.scrollWidth,
        clientWidth: node.clientWidth,
        step: cardStep(node),
      }),
    );
  };

  const schedule = () => {
    if (state.frame) return;
    state.frame = requestAnimationFrame(measure);
  };

  const observer = new ResizeObserver(schedule);
  observer.observe(node);
  node.addEventListener('scroll', schedule, { passive: true });
  schedule();

  return {
    destroy() {
      cancelAnimationFrame(state.frame);
      observer.disconnect();
      node.removeEventListener('scroll', schedule);
    },
  };
}
