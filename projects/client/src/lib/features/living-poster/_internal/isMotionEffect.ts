import type { LivingPosterEffect } from '../models/LivingPosterEffect.ts';
import type { MotionEffect } from '../models/MotionEffect.ts';

const MOTION_KINDS: ReadonlyArray<LivingPosterEffect['kind']> = [
  'wind',
  'water',
  'steam',
  'neon',
  'energy',
  'light',
];

export function isMotionEffect(
  effect: LivingPosterEffect,
): effect is MotionEffect {
  return MOTION_KINDS.includes(effect.kind);
}
