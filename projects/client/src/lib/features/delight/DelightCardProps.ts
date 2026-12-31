import type { Snippet } from 'svelte';
import type { MotionSpring } from './MotionSpring.ts';

export type DelightCardProps = {
  children: Snippet;
  leading?: Snippet;
  actions?: Snippet<[() => void]>;
  onclose: () => void;
  spring?: keyof typeof MotionSpring;
  durationMs?: number;
  isStill?: boolean;
};
