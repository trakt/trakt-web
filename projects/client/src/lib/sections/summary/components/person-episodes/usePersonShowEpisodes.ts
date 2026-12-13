import { flattenQueryPages } from '$lib/features/query/flattenQueryPages.ts';
import {
  useAllPagesInfiniteQuery,
  useQuery,
} from '$lib/features/query/useQuery.ts';
import { personShowEpisodesQuery } from '$lib/requests/queries/people/personShowEpisodesQuery.ts';
import { showSummaryQuery } from '$lib/requests/queries/shows/showSummaryQuery.ts';
import { toLoadingState } from '$lib/utils/requests/toLoadingState.ts';
import { combineLatest, type Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import type { PersonEpisodesTarget } from './PersonEpisodesTarget.ts';

const PAGE_LIMIT = 100;

export function usePersonShowEpisodes(
  target$: Observable<PersonEpisodesTarget>,
) {
  const show = useQuery(
    target$.pipe(map(({ showSlug }) => showSummaryQuery({ slug: showSlug }))),
  );
  const episodes = useAllPagesInfiniteQuery(
    target$.pipe(
      map((target) =>
        personShowEpisodesQuery({ ...target, limit: PAGE_LIMIT }),
      ),
    ),
  );

  return {
    show: show.pipe(map(($show) => $show.data)),
    episodes: episodes.pipe(map(flattenQueryPages)),
    isLoading: combineLatest([show, episodes]).pipe(
      map(
        ([$show, $episodes]) =>
          toLoadingState($show) || toLoadingState($episodes),
      ),
    ),
  };
}
