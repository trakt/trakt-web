import type { SentimentVerdict } from '../../../header-kit/toSummarySentiment.ts';
import type { InsightSignalGlyph } from './InsightSignalGlyph.ts';

/* What the signal ring draws: which signal (and its tone), its colour and segments. */
export type InsightRingSignal = {
  color: string;
  glyph: InsightSignalGlyph;
} & (
  | { key: 'sentiment'; tone: SentimentVerdict }
  | { key: 'match' | 'reality' }
);
