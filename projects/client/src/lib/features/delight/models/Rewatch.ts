import type { SavedWatch } from './SavedWatch.ts';

export type Rewatch = {
  watch: SavedWatch;
  plays: number;
  firstWatchedAt: Date | null;
  rating: number | null;
};
