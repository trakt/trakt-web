import { createBulkIntlOverlay } from '$lib/features/intl-overlay/createBulkIntlOverlay.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import type { FollowedPersonTitle } from '$lib/requests/models/FollowedPersonTitle.ts';
import { followedPeopleTitlesQuery } from '$lib/requests/queries/people/followedPeopleTitlesQuery.ts';
import { DEFAULT_DRILL_SIZE } from '$lib/utils/constants.ts';
import {
  distinctUntilChanged,
  filter,
  map,
  merge,
  type Observable,
  shareReplay,
  skip,
  startWith,
} from 'rxjs';

export type FollowedTitlesState = {
  titles: FollowedPersonTitle[];
  isLoading: boolean;
};

const LOADING: FollowedTitlesState = { titles: [], isLoading: true };
const FAILED: FollowedTitlesState = { titles: [], isLoading: false };

export function useLocalizedFollowedTitles(): Observable<FollowedTitlesState> {
  const query = useQuery(
    followedPeopleTitlesQuery({ limit: DEFAULT_DRILL_SIZE }),
  );
  const overlay = createBulkIntlOverlay<FollowedPersonTitle>({
    getTargets: ({ media }) => [
      {
        id: media.id,
        type: media.type,
        apply: (entry, title) => ({
          ...entry,
          media: { ...entry.media, title },
        }),
      },
    ],
  });

  const failed = query.pipe(
    filter(($query) => !$query.data && $query.failureCount > 0),
    map(() => FAILED),
  );
  const withoutInitialEmptyList = skip<FollowedPersonTitle[]>(1);
  const loaded = query.pipe(
    map(($query) => $query.data),
    filter((data) => data !== undefined),
    distinctUntilChanged(),
    overlay.operator,
    withoutInitialEmptyList,
    map((titles) => ({ titles, isLoading: false })),
  );

  return merge(failed, loaded).pipe(
    startWith(LOADING),
    distinctUntilChanged(),
    shareReplay({ bufferSize: 1, refCount: true }),
  );
}
