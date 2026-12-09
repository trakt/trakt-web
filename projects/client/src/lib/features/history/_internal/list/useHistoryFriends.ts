import { useInfiniteQuery } from '$lib/features/query/useQuery.ts';
import {
  mediaSocialQuery,
  type MediaSocialQueryTarget,
} from '$lib/requests/queries/media/mediaSocialQuery.ts';
import { combineLatest, map } from 'rxjs';
import { toWatchedFriends } from './toWatchedFriends.ts';

const FRIENDS_LIMIT = 20;

export function useHistoryFriends(
  targets: ReadonlyArray<MediaSocialQueryTarget>,
) {
  return combineLatest(
    targets.map((target) =>
      useInfiniteQuery(mediaSocialQuery({ ...target, limit: FRIENDS_LIMIT })),
    ),
  ).pipe(
    map((results) =>
      toWatchedFriends(
        results.flatMap(
          ($query) => $query.data?.pages.flatMap((page) => page.entries) ?? [],
        ),
      ),
    ),
  );
}
