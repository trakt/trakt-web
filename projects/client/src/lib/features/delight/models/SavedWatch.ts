import type { EpisodeEntry } from '$lib/requests/models/EpisodeEntry.ts';
import type { MovieEntry } from '$lib/requests/models/MovieEntry.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';

export type SavedWatch =
  | { type: 'movie'; media: MovieEntry }
  | { type: 'episode'; media: EpisodeEntry; show: ShowEntry };
