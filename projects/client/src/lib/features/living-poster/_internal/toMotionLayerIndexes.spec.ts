import { describe, expect, it } from 'vitest';
import { toMotionLayerIndexes } from './toMotionLayerIndexes.ts';

const SHIFTS = [-1, -0.35, 0.55, 1];

describe('util: toMotionLayerIndexes', () => {
  it('should skip the title layer for wind, water and energy', () => {
    for (const kind of ['wind', 'water', 'energy'] as const) {
      expect(toMotionLayerIndexes({ kind, shifts: SHIFTS })).toEqual([0, 1, 2]);
    }
  });

  it('should take every layer for neon', () => {
    expect(toMotionLayerIndexes({ kind: 'neon', shifts: SHIFTS })).toEqual([
      0, 1, 2, 3,
    ]);
  });

  it('should take only the background for light', () => {
    expect(toMotionLayerIndexes({ kind: 'light', shifts: SHIFTS })).toEqual([
      0,
    ]);
  });

  it('should take no layer for steam, which draws its own plane', () => {
    expect(toMotionLayerIndexes({ kind: 'steam', shifts: SHIFTS })).toEqual([]);
  });

  it('should keep a single mid layer for wind', () => {
    expect(toMotionLayerIndexes({ kind: 'wind', shifts: [-0.35] })).toEqual([
      0,
    ]);
  });
});
