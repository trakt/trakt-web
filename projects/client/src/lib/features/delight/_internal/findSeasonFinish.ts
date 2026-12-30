import type { WatchedShow } from '$lib/features/auth/queries/currentUserWatchedShowsQuery.ts';
import type { Season } from '$lib/requests/models/Season.ts';
import type { SavedWatch } from '../models/SavedWatch.ts';
import type { SeasonFinish } from '../models/SeasonFinish.ts';

const ENDED_STATUSES: ReadonlyArray<string> = ['ended', 'canceled'];

type FindSeasonFinishProps = {
  watch: SavedWatch;
  watchedShow: WatchedShow | undefined;
  seasons: ReadonlyArray<Season>;
};

export function findSeasonFinish({
  watch,
  watchedShow,
  seasons,
}: FindSeasonFinishProps): SeasonFinish | null {
  if (watch.type !== 'episode' || watch.media.season === 0) return null;

  const { show, media } = watch;
  const season = seasons.find(({ number }) => number === media.season);
  if (!season) return null;

  const watchedBefore = watchedShow?.episodes ?? [];
  if (watchedBefore.some(({ episodeId }) => episodeId === media.id)) {
    return null;
  }

  const countAfter = (seasonNumber: number) =>
    watchedBefore.filter((episode) => episode.season === seasonNumber).length +
    (seasonNumber === media.season ? 1 : 0);

  const isFinished = ({ number, episodes }: Season) =>
    episodes.count > 0 &&
    episodes.aired >= episodes.count &&
    countAfter(number) >= episodes.count;

  if (!isFinished(season)) return null;

  const isShowFinished =
    ENDED_STATUSES.includes(show.status) &&
    seasons.filter(({ number }) => number > 0).every(isFinished);
  if (isShowFinished) return null;

  const nextSeason = seasons.find(
    ({ number, episodes }) =>
      number === season.number + 1 && episodes.aired > 0,
  );

  return { show, season, nextSeason: nextSeason ?? null };
}
