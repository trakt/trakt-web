import { useIsMe } from '$lib/features/auth/stores/useIsMe.ts';
import { useQueryClient } from '$lib/features/query/_internal/queryClientContext.ts';
import type { UpNextEntry } from '$lib/requests/models/UpNextEntry.ts';
import { upNextNitroQuery } from '$lib/requests/queries/sync/upNextNitroQuery.ts';
import { multicast } from '$lib/utils/store/multicast.ts';
import type {
  FetchInfiniteQueryOptions,
  QueryClient,
} from '@tanstack/query-core';
import {
  combineLatest,
  distinctUntilChanged,
  from,
  map,
  type Observable,
  of,
  switchMap,
} from 'rxjs';
import { useYirSeenHistory } from '../editorial/useYirSeenHistory.ts';
import { pickYirUnfinished } from './pickYirUnfinished.ts';
import type { YirUnfinishedShow } from './YirUnfinishedShow.ts';

type UseYirUnfinishedProps = {
  slug: string;
  year: number;
};

const UP_NEXT_LIMIT = 100;

// One page is enough: it holds everything the viewer is still following.
const fetchUpNext = (
  client: QueryClient,
): Promise<ReadonlyArray<UpNextEntry>> =>
  client
    .fetchInfiniteQuery({
      ...upNextNitroQuery({ limit: UP_NEXT_LIMIT }),
      pages: 1,
    } as unknown as FetchInfiniteQueryOptions<{ entries: UpNextEntry[] }>)
    .then((data) => data.pages.at(0)?.entries ?? [])
    .catch(() => []);

/**
 * Shows the viewer left part-way this year; empty on anyone else's review.
 * Reads the first page of Up Next, with the history as the date fallback.
 */
export function useYirUnfinished({ slug, year }: UseYirUnfinishedProps): {
  shows: Observable<ReadonlyArray<YirUnfinishedShow>>;
} {
  const client = useQueryClient();
  const { isMe } = useIsMe(slug);
  const { history } = useYirSeenHistory(slug);

  const entries = isMe.pipe(
    distinctUntilChanged(),
    switchMap(($isMe) => ($isMe ? from(fetchUpNext(client)) : of([]))),
  );

  return {
    shows: combineLatest([entries, history]).pipe(
      map(([$entries, $history]) =>
        pickYirUnfinished({
          entries: $entries,
          year,
          now: new Date(),
          history: $history,
        }),
      ),
      multicast(),
    ),
  };
}
