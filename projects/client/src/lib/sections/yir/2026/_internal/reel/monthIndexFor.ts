import { clamp } from '$lib/utils/number/clamp.ts';
import { MONTH_TIMING } from './MONTH_TIMING.ts';

export function monthIndexFor(progress: number, count: number): number {
  if (count <= 0) return 0;

  const held = clamp({
    value: (progress - MONTH_TIMING.hold) / MONTH_TIMING.span,
    min: 0,
    max: 1,
  });
  return Math.min(count - 1, Math.floor(held * count));
}
