import { prefersReducedMotion } from '$lib/utils/devices/prefersReducedMotion.ts';
import { MotionCurve } from './MotionCurve.ts';
import { MotionSpring } from './MotionSpring.ts';
import { playMotion } from './playMotion.ts';

const SQUASH_DURATION = 90;

type SquashProps = {
  element: Element | Nil;
  depth?: number;
  spring?: keyof typeof MotionSpring;
};

export function squash({
  element,
  depth = 0.9,
  spring = 'snappy',
}: SquashProps) {
  if (!element || prefersReducedMotion()) return;

  const { easing, duration } = MotionSpring[spring];
  const total = SQUASH_DURATION + duration;

  playMotion({
    element,
    channel: 'squash',
    keyframes: [
      { scale: '1', easing: MotionCurve.in },
      { scale: String(depth), offset: SQUASH_DURATION / total, easing },
      { scale: '1' },
    ],
    options: { duration: total },
  });
}
