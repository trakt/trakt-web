import { browser } from '$app/environment';
import { useQueryClient } from '$lib/features/query/_internal/queryClientContext.ts';
import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';
import type { YirDetail } from '$lib/requests/models/YirDetail.ts';
import { movieSummaryQuery } from '$lib/requests/queries/movies/movieSummaryQuery.ts';
import { showSummaryQuery } from '$lib/requests/queries/shows/showSummaryQuery.ts';
import { time } from '$lib/utils/timing/time.ts';
import type { QueryClient } from '@tanstack/query-core';
import {
  catchError,
  combineLatest,
  from,
  map,
  type Observable,
  of,
  startWith,
  switchMap,
} from 'rxjs';
import { collectYirKnownTitles } from './collectYirKnownTitles.ts';
import type { YirTitleRef } from './YirTitleRef.ts';
import { yirTitleKey } from './yirTitleKey.ts';

type UseYirTitlesParams = {
  detail: YirDetail;
  refs: Observable<ReadonlyArray<YirTitleRef>>;
};

type YirTitles = ReadonlyMap<string, MediaEntry>;

// Trakt's id-extractor accepts a numeric trakt id as the `slug` param.
function fetchTitle(
  client: QueryClient,
  { type, id }: YirTitleRef,
): Observable<MediaEntry | null> {
  const slug = id.toString();
  const options =
    type === 'movie' ? movieSummaryQuery({ slug }) : showSummaryQuery({ slug });

  return from(
    client.fetchQuery({
      queryKey: options.queryKey,
      queryFn: async () => (await options.execute()) ?? null,
      staleTime: time.hours(3),
    }),
  ).pipe(catchError(() => of(null)));
}

/**
 * Resolves trakt ids to titles: from the payload when it already carries
 * them, otherwise from the summary queries. Emits what is known right away,
 * then again once the rest has loaded. Call during component init.
 */
export function useYirTitles({ detail, refs }: UseYirTitlesParams): {
  titles: Observable<YirTitles>;
} {
  const client = useQueryClient();
  const known = collectYirKnownTitles(detail);

  const titles = refs.pipe(
    switchMap((wanted) => {
      const missing = wanted.filter((ref) => !known.has(yirTitleKey(ref)));
      if (!browser || missing.length === 0) return of<YirTitles>(known);

      return combineLatest(
        missing.map((ref) =>
          fetchTitle(client, ref).pipe(map((entry) => [ref, entry] as const)),
        ),
      ).pipe(
        map(
          (loaded) =>
            new Map([
              ...known,
              ...loaded.flatMap(([ref, entry]) =>
                entry ? [[yirTitleKey(ref), entry] as const] : [],
              ),
            ]),
        ),
        startWith<YirTitles>(known),
      );
    }),
  );

  return { titles };
}
