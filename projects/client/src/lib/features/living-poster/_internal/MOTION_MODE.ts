import type { MotionEffect } from '../models/MotionEffect.ts';

export const MOTION_MODE: Record<MotionEffect['kind'], number> = {
  wind: 1,
  water: 2,
  neon: 4,
  steam: 5,
  energy: 6,
  light: 7,
};
