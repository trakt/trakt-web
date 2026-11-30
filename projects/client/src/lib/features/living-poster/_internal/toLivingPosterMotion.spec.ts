import { describe, expect, it } from 'vitest';
import type { MotionEffect } from '../models/MotionEffect.ts';
import { toLivingPosterMotion } from './toLivingPosterMotion.ts';

const base = { color: null, intensity: 0.5, box: [0, 0, 100, 100] } as const;

describe('util: toLivingPosterMotion', () => {
  it('should carry the map for a mapped kind and scale the intensity', () => {
    const effect = { ...base, kind: 'neon', intensity: 1 } as MotionEffect;

    expect(toLivingPosterMotion({ effect, map: 'f.webp' })).toEqual({
      kind: 'neon',
      amount: 1.5,
      map: 'f.webp',
      color: null,
      at: null,
    });
  });

  it('should refuse a mapped kind without a map', () => {
    const effect = { ...base, kind: 'steam' } as MotionEffect;

    expect(toLivingPosterMotion({ effect, map: null })).toBeNull();
  });

  it('should carry the colour and point of light and no map', () => {
    const effect = {
      ...base,
      kind: 'light',
      color: '#c8ff9e',
      at: [90, 12],
    } as MotionEffect;

    expect(toLivingPosterMotion({ effect, map: 'f.webp' })).toEqual({
      kind: 'light',
      amount: 1,
      map: null,
      color: '#c8ff9e',
      at: [90, 12],
    });
  });
});
