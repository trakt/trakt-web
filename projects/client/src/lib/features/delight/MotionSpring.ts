import { toSpring } from './_internal/toSpring.ts';

export const MotionSpring = {
  snappy: toSpring({ stiffness: 520, damping: 34 }),
  bouncy: toSpring({ stiffness: 320, damping: 15 }),
  gentle: toSpring({ stiffness: 170, damping: 24 }),
} as const;
