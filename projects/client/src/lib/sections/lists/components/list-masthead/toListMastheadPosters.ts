import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';

type ListPoster = MediaListSummary['posters'][number];

export type ListMastheadPosters = {
  middle?: ListPoster;
  start?: ListPoster;
  end?: ListPoster;
};

export function toListMastheadPosters(
  posters: ReadonlyArray<ListPoster>,
): ListMastheadPosters {
  const [middle, start, end] = posters;

  return { middle, start, end };
}
