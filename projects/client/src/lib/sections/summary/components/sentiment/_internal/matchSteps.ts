import type { MatchKind } from '$lib/requests/models/MatchKind.ts';
import { matchLevel } from './matchLevel.ts';

const SCORED_LEVELS = [1, 2, 3, 4, 5] as const;

export function matchSteps(kind: MatchKind) {
  const lowest = matchLevel(0, kind);

  return SCORED_LEVELS.filter((step) => step >= lowest);
}
