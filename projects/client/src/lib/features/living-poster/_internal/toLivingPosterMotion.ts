import type { LivingPosterMotion } from '../models/LivingPosterMotion.ts';
import type { MotionEffect } from '../models/MotionEffect.ts';
import { intensityScale } from './intensityScale.ts';
import { isMappedMotion } from './isMappedMotion.ts';

type ToLivingPosterMotionParams = {
  effect: MotionEffect;
  map: string | null;
};

export function toLivingPosterMotion({
  effect,
  map,
}: ToLivingPosterMotionParams): LivingPosterMotion | null {
  if (isMappedMotion(effect) && map === null) return null;

  return {
    kind: effect.kind,
    amount: intensityScale(effect.intensity),
    map: isMappedMotion(effect) ? map : null,
    color: effect.color,
    at: effect.kind === 'light' ? effect.at : null,
  };
}
