import type { InsightRingSignal } from '../../media/header/_internal/InsightRingSignal.ts';

export type InsightsTabHeaderData = {
  signal: InsightRingSignal & { title: string };
  subline: string | null;
  /* Step labels from the lowest state to the highest. */
  steps: ReadonlyArray<string>;
  /* 1-based position of the current state in `steps`. */
  current: number;
  /* Accessible name of the whole scale, e.g. "Top pick, 4 of 4". */
  scaleLabel: string;
  sectionLabel: string;
};
