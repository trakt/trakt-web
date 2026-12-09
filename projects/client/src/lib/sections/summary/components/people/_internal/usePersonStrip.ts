import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import type { CrewPosition } from '$lib/requests/models/CrewPosition.ts';
import { personMovieCreditsQuery } from '$lib/requests/queries/people/personMovieCreditsQuery.ts';
import { personShowCreditsQuery } from '$lib/requests/queries/people/personShowCreditsQuery.ts';
import {
  combineLatest,
  map,
  type Observable,
  startWith,
  switchMap,
} from 'rxjs';
import { useAwards } from '../../awards/useAwards.ts';
import type { PersonAwardRow } from './models/PersonAwardRow.ts';
import type { PersonHistoryRow } from './models/PersonHistoryRow.ts';
import type { PersonKnownForRow } from './models/PersonKnownForRow.ts';
import type { PersonWatchedCount } from './models/PersonWatchedCount.ts';
import { toDepartmentCredits } from './toDepartmentCredits.ts';
import { toPersonAverageRating } from './toPersonAverageRating.ts';
import { toPersonAwardRows } from './toPersonAwardRows.ts';
import { toPersonHistoryRows } from './toPersonHistoryRows.ts';
import { toPersonKnownForRows } from './toPersonKnownForRows.ts';
import { toPersonWatchedCount } from './toPersonWatchedCount.ts';

const ROW_LIMIT = 3;

export type PersonStrip = {
  watched: PersonWatchedCount;
  /** The viewer's mean score across this person's titles, out of ten. */
  averageRating: number | null;
  history: ReadonlyArray<PersonHistoryRow>;
  /** Every credit in the department, top titles first. */
  roles: number;
  knownFor: ReadonlyArray<PersonKnownForRow>;
  wins: number;
  nominations: number;
  awards: ReadonlyArray<PersonAwardRow>;
};

type UsePersonStripProps = {
  slug$: Observable<string>;
  department$: Observable<CrewPosition>;
  /** Every movie and show the person is credited on. */
  total$: Observable<number>;
};

/**
 * Everything the person header's three columns say - the viewer's history
 * with this person, what they are known for, and their awards. Reads the same
 * credit queries the filmography below runs, so it costs no extra requests.
 */
export function usePersonStrip({
  slug$,
  department$,
  total$,
}: UsePersonStripProps): Observable<PersonStrip> {
  const { history, watchlist, ratings } = useUser();

  const movies$ = slug$.pipe(
    switchMap((slug) =>
      useQuery(personMovieCreditsQuery({ slug, filter: {} })),
    ),
  );
  const shows$ = slug$.pipe(
    switchMap((slug) => useQuery(personShowCreditsQuery({ slug, filter: {} }))),
  );

  const credits$ = combineLatest([movies$, shows$, department$]).pipe(
    map(([movies, shows, department]) =>
      toDepartmentCredits({
        movies: movies.data,
        shows: shows.data,
        department,
      }),
    ),
  );

  const { awards } = useAwards(
    slug$.pipe(map((slug) => ({ type: 'person' as const, slug }))),
  );

  return combineLatest([
    credits$,
    total$,
    history.pipe(startWith(null)),
    watchlist.pipe(startWith(null)),
    ratings.pipe(startWith(null)),
    awards.pipe(startWith(undefined)),
  ]).pipe(
    map(([credits, total, $history, $watchlist, $ratings, $awards]) => {
      const awardRows = toPersonAwardRows($awards ?? []);
      const wins = awardRows.filter((award) => award.isWin).length;

      return {
        watched: toPersonWatchedCount({ credits, history: $history, total }),
        averageRating: toPersonAverageRating({ credits, ratings: $ratings }),
        history: toPersonHistoryRows({
          credits,
          history: $history,
          watchlist: $watchlist,
          ratings: $ratings,
          limit: ROW_LIMIT,
        }),
        roles: credits.length,
        knownFor: toPersonKnownForRows(credits).slice(0, ROW_LIMIT),
        wins,
        nominations: awardRows.length - wins,
        awards: awardRows.slice(0, ROW_LIMIT),
      };
    }),
  );
}
