import type { MotionEffect } from '../models/MotionEffect.ts';

const TITLE_SHIFT = 0.99;

type ToMotionLayerIndexesParams = {
  kind: MotionEffect['kind'];
  shifts: ReadonlyArray<number>;
};

export function toMotionLayerIndexes({
  kind,
  shifts,
}: ToMotionLayerIndexesParams): ReadonlyArray<number> {
  const indexes = shifts.map((_, index) => index);

  switch (kind) {
    case 'steam':
      return [];
    case 'light':
      return indexes.slice(0, 1);
    case 'neon':
      return indexes;
    case 'wind':
    case 'water':
    case 'energy':
      return indexes.filter((index) => (shifts[index] ?? 0) < TITLE_SHIFT);
    default: {
      const _exhaustive: never = kind;
      return _exhaustive;
    }
  }
}
