import type { PosterPoint } from './LivingPosterEffect.ts';
import type { MotionEffect } from './MotionEffect.ts';

export type LivingPosterMotion = {
  kind: MotionEffect['kind'];
  amount: number;
  map: string | null;
  color: string | null;
  at: PosterPoint | null;
};
