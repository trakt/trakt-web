import type { EpisodeEntry } from '$lib/requests/models/EpisodeEntry.ts';
import type { MovieEntry } from '$lib/requests/models/MovieEntry.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import type { MarkAsWatchedStoreProps } from '$lib/sections/media-actions/mark-as-watched/useMarkAsWatched.ts';
import type { SavedWatch } from '../models/SavedWatch.ts';

const isFullEntry = (value: object) => 'title' in value && 'key' in value;

export function toSavedWatch(
  target: MarkAsWatchedStoreProps,
): SavedWatch | null {
  if (Array.isArray(target.media) || !isFullEntry(target.media)) return null;

  if (target.type === 'movie') {
    return { type: 'movie', media: target.media as unknown as MovieEntry };
  }

  if (target.type !== 'episode' || !isFullEntry(target.show)) return null;

  return {
    type: 'episode',
    media: target.media as unknown as EpisodeEntry,
    show: target.show as ShowEntry,
  };
}
