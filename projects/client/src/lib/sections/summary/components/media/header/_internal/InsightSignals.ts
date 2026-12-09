import type { SummarySentiment } from '../../../header-kit/toSummarySentiment.ts';
import type { InsightSignal } from './InsightSignal.ts';

export type InsightSignals = {
  signals: ReadonlyArray<InsightSignal>;
  /* Every signal present, even the lone sentiment the column shows as a pill. */
  ringSignals: ReadonlyArray<InsightSignal>;
  /* The verdict pill, only when sentiment is the column's one signal. */
  verdict: SummarySentiment | null;
  meta: { lead: string; rest: string | null } | null;
  facts: ReadonlyArray<string>;
  factColor: string;
};
