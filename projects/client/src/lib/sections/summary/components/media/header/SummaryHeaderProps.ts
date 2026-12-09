import type { MediaCrew } from '$lib/requests/models/MediaCrew.ts';
import type { MediaIntl } from '$lib/requests/models/MediaIntl.ts';
import type { Season } from '$lib/requests/models/Season.ts';
import type { RealityCheckVariant } from '$lib/requests/models/RealityCheckVariant.ts';
import type { SentimentAnalysis } from '$lib/requests/models/SentimentAnalysis.ts';
import type { StreamOn } from '$lib/requests/models/StreamOn.ts';
import type { MediaSummaryEntry } from '../models/MediaSummaryEntry.ts';
import type { InsightsMatchDisplay } from './_internal/InsightsMatchDisplay.ts';

/**
 * Shared by both revamped header directions, so a page can swap one for the
 * other without touching its own wiring.
 */
export type SummaryHeaderProps = {
  intl: MediaIntl;
  crew: MediaCrew;
  streamOn?: StreamOn;
  sentiment?: SentimentAnalysis | Nil;
  realityCheck?: RealityCheckVariant | Nil;
  /** How the Insights tiles show numbers; the four-state ring by default. */
  insightsDisplay?: InsightsMatchDisplay;
  /** Show pages pass these so the recap can name a finished season. */
  seasons?: Season[];
} & MediaSummaryEntry;
