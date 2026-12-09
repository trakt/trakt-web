import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import type { CollectionTitle } from './CollectionTitle.ts';

export type CollectionSource = {
  title: CollectionTitle;
  lists: ReadonlyArray<MediaListSummary>;
};
