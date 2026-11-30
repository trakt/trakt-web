import type { LivingPosterEffect } from '../models/LivingPosterEffect.ts';

export function isMappedMotion({ kind }: LivingPosterEffect) {
  return (
    kind === 'wind' ||
    kind === 'water' ||
    kind === 'steam' ||
    kind === 'neon' ||
    kind === 'energy'
  );
}
