import { toMediaKey } from '$lib/features/offline/toMediaKey.ts';
import type { SavedWatch } from '../models/SavedWatch.ts';

export function toContinueKey(watch: SavedWatch): string {
  return watch.type === 'movie'
    ? toMediaKey('movie', watch.media.id)
    : toMediaKey('show', watch.show.id);
}
