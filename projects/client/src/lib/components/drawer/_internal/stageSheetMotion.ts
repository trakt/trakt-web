import { cubicIn, cubicOut } from 'svelte/easing';
import type { EasingFunction, TransitionConfig } from 'svelte/transition';

type StageSheetMotionProps = {
  duration: number;
  isExit?: boolean;
};

const LIFT = 16;
const SETTLED_SCALE = 0.98;

export function stageSheetMotion(
  _node: Element,
  { duration, isExit = false }: StageSheetMotionProps,
): TransitionConfig {
  const easing: EasingFunction = isExit ? cubicIn : cubicOut;

  return {
    duration,
    easing,
    css: (progress) =>
      `opacity: ${progress}; transform: translateY(${(1 - progress) * LIFT}px) scale(${
        SETTLED_SCALE + (1 - SETTLED_SCALE) * progress
      });`,
  };
}
