import type { ActionReturn } from 'svelte/action';
import { sceneMemory } from './sceneMemory.ts';

const HEIGHT_PROPERTY = '--yir-scene-height';

export function rememberScene(
  node: HTMLElement,
  key: string,
): ActionReturn<string> {
  const state = { key };

  const applyRemembered = () => {
    const height = sceneMemory.heights.get(state.key);
    if (height == null) {
      node.style.removeProperty(HEIGHT_PROPERTY);
      return;
    }

    node.style.setProperty(HEIGHT_PROPERTY, `${height}px`);
  };

  const resizeObserver = new ResizeObserver(([entry]) => {
    const height = entry?.contentBoxSize.at(0)?.blockSize;
    if (!height) return;

    sceneMemory.heights.set(state.key, height);
  });

  applyRemembered();
  resizeObserver.observe(node);

  return {
    update: (key) => {
      state.key = key;
      applyRemembered();
    },
    destroy: () => resizeObserver.disconnect(),
  };
}
