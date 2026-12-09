import { useQueryClient } from '$lib/features/query/_internal/queryClientContext.ts';
import type { YirMostWatchedItem } from '$lib/requests/models/YirDetail.ts';
import { showSeasonsQuery } from '$lib/requests/queries/shows/showSeasonsQuery.ts';
import { showSummaryQuery } from '$lib/requests/queries/shows/showSummaryQuery.ts';
import { multicast } from '$lib/utils/store/multicast.ts';
import type { QueryClient } from '@tanstack/query-core';
import { from, map, type Observable, of, switchMap } from 'rxjs';
import { useYirSeenHistory } from '../editorial/useYirSeenHistory.ts';
import { deriveYirSeasonRuns } from './deriveYirSeasonRuns.ts';
import { fetchYirQuery } from './fetchYirQuery.ts';
import { pickYirFinishedRuns } from './pickYirFinishedRuns.ts';
import { pickYirRunShowIds } from './pickYirRunShowIds.ts';
import type { YirAiredBySeason } from './YirAiredBySeason.ts';
import type { YirFastestFinishRun } from './YirFastestFinishRun.ts';
import type { YirSeasonRun } from './YirSeasonRun.ts';

type UseYirFastestFinishProps = {
  slug: string;
  year: number;
  mostWatched: ReadonlyArray<YirMostWatchedItem>;
};

type ResolveParams = {
  client: QueryClient;
  runs: ReadonlyArray<YirSeasonRun>;
  mostWatched: ReadonlyArray<YirMostWatchedItem>;
};

const CANDIDATE_SHOWS = 6;
const RESULTS = 3;

// The API takes a trakt id wherever it takes a slug.
const slugOf = (
  showId: number,
  mostWatched: ReadonlyArray<YirMostWatchedItem>,
) =>
  mostWatched.find(({ entry }) => entry.id === showId)?.entry.slug ??
  String(showId);

async function fetchAiredBySeason({
  client,
  showIds,
  mostWatched,
}: {
  client: QueryClient;
  showIds: ReadonlyArray<number>;
  mostWatched: ReadonlyArray<YirMostWatchedItem>;
}): Promise<YirAiredBySeason> {
  const entries = await Promise.all(
    showIds.map(async (showId) => {
      const seasons = await fetchYirQuery({
        client,
        options: showSeasonsQuery({ slug: slugOf(showId, mostWatched) }),
      });

      return [
        showId,
        new Map(
          (seasons ?? []).map((season) => [
            season.number,
            season.episodes.aired,
          ]),
        ),
      ] as const;
    }),
  );

  return new Map(entries);
}

async function toFastestFinishRun({
  client,
  run,
  mostWatched,
}: {
  client: QueryClient;
  run: YirSeasonRun;
  mostWatched: ReadonlyArray<YirMostWatchedItem>;
}): Promise<YirFastestFinishRun | null> {
  const known = mostWatched.find(({ entry }) => entry.id === run.showId)?.entry;
  const show =
    known ??
    (await fetchYirQuery({
      client,
      options: showSummaryQuery({ slug: String(run.showId) }),
    }));

  if (!show) return null;

  return {
    key: `${run.showId}-${run.season}`,
    slug: show.slug,
    title: show.title,
    poster: show.poster.url.medium,
    season: run.season,
    episodes: run.episodes,
    spanMs: run.spanMs,
  };
}

async function resolveFastestFinishRuns({
  client,
  runs,
  mostWatched,
}: ResolveParams): Promise<ReadonlyArray<YirFastestFinishRun>> {
  const showIds = pickYirRunShowIds({ runs, limit: CANDIDATE_SHOWS });
  const airedBySeason = await fetchAiredBySeason({
    client,
    showIds,
    mostWatched,
  });
  const finished = pickYirFinishedRuns({
    runs: runs.filter((run) => showIds.includes(run.showId)),
    airedBySeason,
    limit: RESULTS,
  });

  const resolved = await Promise.all(
    finished.map((run) => toFastestFinishRun({ client, run, mostWatched })),
  );

  return resolved.filter((run) => run != null);
}

/**
 * The viewer's fastest completed seasons of the year; empty on anyone else's
 * review. Season sizes are read for the few fastest shows only.
 */
export function useYirFastestFinish({
  slug,
  year,
  mostWatched,
}: UseYirFastestFinishProps): {
  runs: Observable<ReadonlyArray<YirFastestFinishRun>>;
} {
  const client = useQueryClient();
  const { history } = useYirSeenHistory(slug);

  return {
    runs: history.pipe(
      map(($history) =>
        $history ? deriveYirSeasonRuns({ history: $history, year }) : [],
      ),
      switchMap((runs) =>
        runs.length === 0
          ? of([])
          : from(resolveFastestFinishRuns({ client, runs, mostWatched })),
      ),
      multicast(),
    ),
  };
}
