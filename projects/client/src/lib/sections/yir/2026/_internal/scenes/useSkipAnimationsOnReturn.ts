import { navigating } from '$app/state';
import { NOOP_FN } from '$lib/utils/constants.ts';
import type { ActionReturn } from 'svelte/action';

const USER_INPUT = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
const ANIMATION_STARTS = ['transitionrun', 'animationstart'] as const;

const isFinite = (animation: Animation) =>
  animation.effect?.getComputedTiming().endTime !== Infinity;

const finishAnimations = (event: Event) => {
  if (!(event.target instanceof Element)) return;

  event.target
    .getAnimations({ subtree: true })
    .filter(isFinite)
    .forEach((animation) => animation.finish());
};

const scenes = new Set<AbortController>();
const input: { controller: AbortController | null } = { controller: null };

function endReturn() {
  input.controller?.abort();
  input.controller = null;
  scenes.forEach((scene) => scene.abort());
  scenes.clear();
}

function startReturn() {
  if (input.controller) return;

  const controller = new AbortController();
  input.controller = controller;
  USER_INPUT.forEach((type) =>
    globalThis.addEventListener(type, endReturn, {
      once: true,
      passive: true,
      signal: controller.signal,
    }),
  );
}

export function useSkipAnimationsOnReturn() {
  if (navigating.type === 'popstate') startReturn();

  return (node: HTMLElement): ActionReturn => {
    if (!input.controller) return { destroy: NOOP_FN };

    const scene = new AbortController();
    scenes.add(scene);
    ANIMATION_STARTS.forEach((type) =>
      node.addEventListener(type, finishAnimations, { signal: scene.signal }),
    );

    return {
      destroy: () => {
        scene.abort();
        scenes.delete(scene);
      },
    };
  };
}
