import { createBulkEpisodeIntl } from '$lib/features/intl-overlay/createBulkEpisodeIntl.ts';
import { createBulkMediaIntl } from '$lib/features/intl-overlay/createBulkMediaIntl.ts';
import { withOverlayLoading } from '$lib/features/intl-overlay/withOverlayLoading.ts';
import { flattenQueryPages } from '$lib/features/query/flattenQueryPages.ts';
import {
  useAllPagesInfiniteQuery,
  useQuery,
} from '$lib/features/query/useQuery.ts';
import type { EpisodeEntry } from '$lib/requests/models/EpisodeEntry.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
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

  const showOverlay = createBulkMediaIntl<ShowEntry>();
  const episodesOverlay = createBulkEpisodeIntl<EpisodeEntry>();

  const baseLoading = combineLatest([show, episodes]).pipe(
    map(
      ([$show, $episodes]) =>
        toLoadingState($show) || toLoadingState($episodes),
    ),
  );
  const intlLoading = combineLatest([
    showOverlay.intlLoading$,
    episodesOverlay.intlLoading$,
  ]).pipe(map(([$show, $episodes]) => $show || $episodes));

  return {
    show: show.pipe(
      map(($show) => ($show.data ? [$show.data] : [])),
      showOverlay.operator,
      map(($shows) => $shows.at(0)),
    ),
    episodes: episodes.pipe(map(flattenQueryPages), episodesOverlay.operator),
    isLoading: withOverlayLoading(baseLoading, intlLoading),
  };
}
