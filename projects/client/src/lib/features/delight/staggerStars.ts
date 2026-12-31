import { prefersReducedMotion } from '$lib/utils/devices/prefersReducedMotion.ts';
import type { Attachment } from 'svelte/attachments';
import { MotionSpring } from './MotionSpring.ts';
import { playMotion } from './playMotion.ts';

type StaggerStarsProps = {
  from: number;
  delay: number;
  gap: number;
  spring: keyof typeof MotionSpring;
};

export function staggerStars({
  from,
  delay,
  gap,
  spring,
}: StaggerStarsProps): Attachment<HTMLElement> {
  return (element) => {
    if (prefersReducedMotion()) return;

    element
      .querySelectorAll('[data-rating-group-item] > svg')
      .forEach((star, index) =>
        playMotion({
          element: star,
          channel: 'enter',
          keyframes: [
            { scale: String(from), opacity: 0 },
            { scale: '1', opacity: 1 },
          ],
          options: {
            ...MotionSpring[spring],
            delay: delay + index * gap,
            fill: 'backwards',
          },
        }),
      );
  };
}
