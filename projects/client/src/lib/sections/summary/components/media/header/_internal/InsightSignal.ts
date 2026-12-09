import type { InsightsTab } from '../../../sentiment/models/InsightsTab.ts';
import type { InsightRingSignal } from './InsightRingSignal.ts';

type InsightSignalBase = {
  tab: InsightsTab;
  title: string;
  subline: string;
  /* The signal's essence in a lowercase phrase, for the column's line. */
  gist: string;
  label: string;
};

export type InsightSignal = InsightSignalBase & InsightRingSignal;
