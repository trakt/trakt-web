import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';

export type CollectionMatch = {
  list: MediaListSummary;
  titles: ReadonlyArray<string>;
};
