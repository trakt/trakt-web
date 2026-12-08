import type { HoardTier } from './toHoardTier.ts';

export type HoardLevelDown =
  | {
      unit: 'nights';
      target: HoardTier | 'empty';
      count: number;
      progress: number | null;
    }
  | { unit: 'titles'; count: number };
