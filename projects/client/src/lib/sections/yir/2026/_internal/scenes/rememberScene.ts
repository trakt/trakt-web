import type { ActionReturn } from 'svelte/action';
import { sceneMemory } from './sceneMemory.ts';

const HEIGHT_PROPERTY = '--yir-scene-height';
const NEARBY_MARGIN = '100% 0px 100% 0px';

const sceneKeys = new WeakMap<Element, string>();

const observers: {
  resize?: ResizeObserver;
  nearby?: IntersectionObserver;
} = {};

function rememberHeights(entries: ReadonlyArray<ResizeObserverEntry>) {
  entries.forEach((entry) => {
    const key = sceneKeys.get(entry.target);
    const height = entry.contentBoxSize.at(0)?.blockSize;
    if (!key || !height) return;

    sceneMemory.heights.set(key, height);
  });
}

function rememberNearby(entries: ReadonlyArray<IntersectionObserverEntry>) {
  entries.forEach((entry) => {
    const key = sceneKeys.get(entry.target);
    if (!key) return;

    if (entry.isIntersecting) sceneMemory.nearby.add(key);
    else sceneMemory.nearby.delete(key);
  });
}

function getObservers() {
  observers.resize ??= new ResizeObserver(rememberHeights);
  observers.nearby ??= new IntersectionObserver(rememberNearby, {
    rootMargin: NEARBY_MARGIN,
  });

  return { resize: observers.resize, nearby: observers.nearby };
}

function applyRemembered(node: HTMLElement, key: string) {
  const height = sceneMemory.heights.get(key);
  if (height == null) {
    node.style.removeProperty(HEIGHT_PROPERTY);
    return;
  }

  node.style.setProperty(HEIGHT_PROPERTY, `${height}px`);
}

export function rememberScene(
  node: HTMLElement,
  key: string,
): ActionReturn<string> {
  const { resize, nearby } = getObservers();

  sceneKeys.set(node, key);
  applyRemembered(node, key);
  resize.observe(node);
  nearby.observe(node);

  return {
    update: (next) => {
      sceneKeys.set(node, next);
      applyRemembered(node, next);
    },
    destroy: () => {
      resize.unobserve(node);
      nearby.unobserve(node);
      sceneKeys.delete(node);
    },
  };
}
