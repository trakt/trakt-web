import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { getLocale, languageTag } from '$lib/features/i18n/index.ts';
import { flattenQueryPages } from '$lib/features/query/flattenQueryPages.ts';
import {
  useAllPagesInfiniteQuery,
  useQuery,
} from '$lib/features/query/useQuery.ts';
import type { HistoryShareData } from '$lib/features/share/models/HistoryShareData.ts';
import { userCommentsQuery } from '$lib/requests/queries/users/userCommentsQuery.ts';
import { userProfileQuery } from '$lib/requests/queries/users/userProfileQuery.ts';
import { useRatings } from '$lib/sections/summary/components/rating/useRatings.ts';
import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';
import {
  combineLatest,
  map,
  startWith,
  switchMap,
  type Observable,
} from 'rxjs';
import { toHistoryOrdinalLabel } from './toHistoryOrdinalLabel.ts';
import { toHistoryShareData } from './toHistoryShareData.ts';
import { pickShareReview } from './pickShareReview.ts';
import { toPlayNumber } from './toPlayNumber.ts';
import { useHistorySharePlays } from './useHistorySharePlays.ts';

type UseHistoryShareDataProps = {
  entry: HistoryEntry;
  note: string | Nil;
};

const OWN_COMMENTS_PAGE_SIZE = 100;

function useOwnReview(entry: HistoryEntry) {
  const target =
    entry.type === 'movie'
      ? ({ type: 'movie', id: entry.movie.id } as const)
      : ({ type: 'episode', id: entry.episode.id } as const);

  return useAllPagesInfiniteQuery(
    userCommentsQuery({
      slug: 'me',
      limit: OWN_COMMENTS_PAGE_SIZE,
      mediaType: entry.type === 'movie' ? 'movies' : 'episodes',
    }),
  ).pipe(
    map((query) =>
      pickShareReview({ entries: flattenQueryPages(query), target }),
    ),
  );
}

export function useHistoryShareData({
  entry,
  note,
}: UseHistoryShareDataProps): Observable<HistoryShareData> {
  const { user } = useUser();
  const { current } = useRatings(
    entry.type === 'movie'
      ? { type: 'movie', id: entry.movie.id }
      : { type: 'episode', id: entry.episode.id },
  );
  const profile = user.pipe(
    switchMap(($user) => useQuery(userProfileQuery({ slug: $user.slug }))),
  );

  return combineLatest([
    user,
    profile.pipe(startWith(null)),
    current,
    useOwnReview(entry).pipe(startWith(null)),
    useHistorySharePlays(entry).pipe(startWith([])),
  ]).pipe(
    map(([$user, $profile, $rating, review, plays]) => {
      const locale = getLocale();
      const play = toPlayNumber({ plays, id: entry.id });

      return toHistoryShareData({
        entry,
        user: {
          name: $user.username,
          avatarUrl: $user.avatar.url,
          isVip: $user.isVip,
          veteran: $profile?.data?.veteran,
        },
        rating: $rating?.rating,
        review,
        note,
        ordinalLabel: play
          ? toHistoryOrdinalLabel({ play, locale: languageTag() })
          : null,
        locale,
      });
    }),
  );
}
