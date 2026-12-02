import type { DiscoverMode } from '$lib/features/filters/models/DiscoverMode.ts';
import type { FavoritedEntry } from '$lib/requests/models/FavoritedEntry.ts';
import type { Snippet } from 'svelte';

export type FavoriteMediaItemProps = {
  media: FavoritedEntry;
  mode: DiscoverMode;
  isActionable: boolean;
  style?: 'summary' | 'cover';
  sortTag?: Snippet;
};
