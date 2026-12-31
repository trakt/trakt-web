import type { WatchedShow } from '$lib/features/auth/queries/currentUserWatchedShowsQuery.ts';
import type { SavedWatch } from '../models/SavedWatch.ts';

type CanFinishSeasonProps = {
  watch: SavedWatch;
  watchedShow: WatchedShow | undefined;
};

export function canFinishSeason({
  watch,
  watchedShow,
}: CanFinishSeasonProps): boolean {
  if (watch.type !== 'episode' || watch.media.season === 0) return false;

  const { type, season, number } = watch.media;
  const isFinale = type === 'season_finale' || type === 'series_finale';
  const watchedInSeason = watchedShow?.playsPerSeason.get(season) ?? 0;

  return isFinale || watchedInSeason + 1 > number;
}
