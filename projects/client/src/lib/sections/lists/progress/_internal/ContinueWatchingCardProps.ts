import type { EpisodeProgressEntry } from '$lib/requests/models/EpisodeProgressEntry.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import type { CardUrlOverride } from '$lib/sections/lists/components/models/CardUrlOverride.ts';
import type { Snippet } from 'svelte';

export type ContinueWatchingCardProps = {
  episode: EpisodeProgressEntry;
  show: ShowEntry;
  status: 'hidden' | 'watching';
  popupActions?: Snippet;
  urlOverride?: CardUrlOverride;
};
