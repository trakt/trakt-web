import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';
import type { Milestone } from './Milestone.ts';
import type { Rewatch } from './Rewatch.ts';
import type { SavedWatch } from './SavedWatch.ts';
import type { SeasonFinish } from './SeasonFinish.ts';

export type DelightMoment =
  | { type: 'checked'; watch: SavedWatch }
  | ({ type: 'rewatch' } & Rewatch)
  | ({ type: 'season'; isQuiet: boolean; canRate: boolean } & SeasonFinish)
  | { type: 'milestone'; milestone: Milestone; watch: SavedWatch }
  | { type: 'saved'; watch: SavedWatch; isOutranked: boolean }
  | { type: 'watchlisted'; media: MediaEntry | null };
