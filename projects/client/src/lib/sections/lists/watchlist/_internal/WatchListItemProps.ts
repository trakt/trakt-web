import type { DiscoverMode } from '$lib/features/filters/models/DiscoverMode.ts';
import type { ListItem } from '$lib/requests/models/ListItem.ts';
import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';
import type { MediaType } from '$lib/requests/models/MediaType.ts';
import type { Snippet } from 'svelte';

export type WatchListItemProps = {
  intent?: 'default' | 'start';
  style?: 'cover' | 'summary';
  type: MediaType;
  media: MediaEntry;
  mode?: DiscoverMode;
  sortTag?: Snippet;
  listedItem?: Pick<ListItem, 'id' | 'notes'>;
};
