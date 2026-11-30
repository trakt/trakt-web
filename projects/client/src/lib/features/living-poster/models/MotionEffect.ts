import type { LivingPosterEffect } from './LivingPosterEffect.ts';

export type MotionEffect = LivingPosterEffect & {
  kind: 'wind' | 'water' | 'steam' | 'neon' | 'energy' | 'light';
};
