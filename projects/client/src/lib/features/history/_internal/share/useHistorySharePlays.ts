import { flattenQueryPages } from '$lib/features/query/flattenQueryPages.ts';
import { useAllPagesInfiniteQuery } from '$lib/features/query/useQuery.ts';
import { episodeActivityHistoryQuery } from '$lib/requests/queries/users/episodeActivityHistoryQuery.ts';
import { movieActivityHistoryQuery } from '$lib/requests/queries/users/movieActivityHistoryQuery.ts';
import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';
import { map, type Observable } from 'rxjs';

type Play = { id: number; watchedAt: Date };

const PLAYS_PAGE_SIZE = 100;

export function useHistorySharePlays(
  entry: HistoryEntry,
): Observable<ReadonlyArray<Play>> {
  if (entry.type === 'movie') {
    return useAllPagesInfiniteQuery(
      movieActivityHistoryQuery({
        slug: 'me',
        id: entry.movie.id,
        limit: PLAYS_PAGE_SIZE,
      }),
    ).pipe(map((query) => flattenQueryPages(query)));
  }

  return useAllPagesInfiniteQuery(
    episodeActivityHistoryQuery({
      slug: 'me',
      id: entry.episode.id,
      limit: PLAYS_PAGE_SIZE,
    }),
  ).pipe(map((query) => flattenQueryPages(query)));
}
