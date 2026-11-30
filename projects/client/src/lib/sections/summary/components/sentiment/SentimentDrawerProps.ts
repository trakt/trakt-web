import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';
import type { RealityCheckVariant } from '$lib/requests/models/RealityCheckVariant.ts';
import type { SentimentAnalysis } from '$lib/requests/models/SentimentAnalysis';
import type { InsightsOpenSource } from './models/InsightsOpenSource.ts';

export type SentimentDrawerProps = {
  sentiment: SentimentAnalysis | Nil;
  realityCheck: RealityCheckVariant | null | undefined;
  media: MediaEntry;
  source: InsightsOpenSource;
  onClose: () => void;
};
