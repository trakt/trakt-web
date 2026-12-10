import type { MatchKind } from '$lib/requests/models/MatchKind.ts';

const LEVEL_CUTOFFS: Record<MatchKind, readonly number[]> = {
  match: [10, 30, 70, 90],
  hype: [40, 70, 85],
};

const LOWEST_LEVEL: Record<MatchKind, MatchLevel> = {
  match: 1,
  hype: 2,
};

export type MatchLevel = 0 | 1 | 2 | 3 | 4 | 5;

export function matchLevel(score: number | null, kind: MatchKind): MatchLevel {
  if (score === null) return 0;
  return (LOWEST_LEVEL[kind] +
    LEVEL_CUTOFFS[kind].filter((cutoff) => score >= cutoff)
      .length) as MatchLevel;
}
