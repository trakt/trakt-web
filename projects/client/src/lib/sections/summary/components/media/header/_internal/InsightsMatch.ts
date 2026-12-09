import type { MatchKind } from '$lib/requests/models/MatchKind.ts';

export type InsightsMatch = {
  score: number | null;
  kind: MatchKind;
  /* Ready-made sentences, best first. */
  reasons: ReadonlyArray<string>;
};
