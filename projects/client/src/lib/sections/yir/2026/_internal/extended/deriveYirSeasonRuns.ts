import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import type { YirSeasonRun } from './YirSeasonRun.ts';

type DeriveYirSeasonRunsParams = {
  history: UserHistory;
  year: number;
};

const MIN_EPISODES = 3;

const isMarkedAtOnce = (episodes: ReadonlyArray<{ watchedAt: Date }>) =>
  new Set(episodes.map(({ watchedAt }) => watchedAt.getTime())).size <
  episodes.length;

/**
 * Every season the viewer watched at least three episodes of during the
 * year, with the window those plays span. A history keeps only the latest
 * watch of each episode, so a rewatch can shrink or shift a window. A season
 * whose episodes share a watch time was marked in one go, not watched, so it
 * is left out.
 */
export function deriveYirSeasonRuns({
  history,
  year,
}: DeriveYirSeasonRunsParams): ReadonlyArray<YirSeasonRun> {
  return [...history.shows.entries()].flatMap(([showId, show]) => {
    const bySeason = Map.groupBy(
      show.episodes.filter(
        (episode) =>
          episode.season > 0 && episode.watchedAt.getFullYear() === year,
      ),
      (episode) => episode.season,
    );

    return [...bySeason.entries()]
      .filter(([, episodes]) => episodes.length >= MIN_EPISODES)
      .filter(([, episodes]) => !isMarkedAtOnce(episodes))
      .map(([season, episodes]) => {
        const times = episodes.map((episode) => episode.watchedAt.getTime());
        const first = Math.min(...times);
        const last = Math.max(...times);

        return {
          showId,
          season,
          episodes: episodes.length,
          firstAt: new Date(first),
          lastAt: new Date(last),
          spanMs: last - first,
        };
      });
  });
}
