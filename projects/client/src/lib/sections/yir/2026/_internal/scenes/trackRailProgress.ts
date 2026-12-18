import type { YirRailProgress } from './YirRailProgress.ts';
import { railProgress } from './railProgress.ts';

type OnChange = (progress: YirRailProgress | null) => void;

const queue = new Map<HTMLElement, OnChange>();
const state = { frame: 0 };

function cardStep(node: HTMLElement) {
  const [first, second] = Array.from(node.children);
  if (!(first instanceof HTMLElement) || !(second instanceof HTMLElement)) {
    return node.clientWidth;
  }

  return Math.abs(second.offsetLeft - first.offsetLeft);
}

const measure = (node: HTMLElement) =>
  railProgress({
    scrolled: node.scrollLeft,
    scrollWidth: node.scrollWidth,
    clientWidth: node.clientWidth,
    step: cardStep(node),
  });

function flush() {
  state.frame = 0;
  const measured = Array.from(queue, ([node, onChange]) => ({
    onChange,
    progress: measure(node),
  }));
  queue.clear();

  measured.forEach(({ onChange, progress }) => onChange(progress));
}

function schedule(node: HTMLElement, onChange: OnChange) {
  queue.set(node, onChange);
  state.frame ||= requestAnimationFrame(flush);
}

export function trackRailProgress(node: HTMLElement, onChange: OnChange) {
  const update = () => schedule(node, onChange);

  const observer = new ResizeObserver(update);
  observer.observe(node);
  node.addEventListener('scroll', update, { passive: true });
  update();

  return {
    destroy() {
      queue.delete(node);
      observer.disconnect();
      node.removeEventListener('scroll', update);
    },
  };
}
