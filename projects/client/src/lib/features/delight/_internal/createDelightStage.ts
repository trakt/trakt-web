import type { UserRatings } from '$lib/features/auth/queries/currentUserRatingsQuery.ts';
import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import type { Season } from '$lib/requests/models/Season.ts';
import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';
import { MotionDuration } from '../MotionDuration.ts';
import { time } from '$lib/utils/timing/time.ts';
import type { DelightMoment } from '../models/DelightMoment.ts';
import type { DelightStage } from '../models/DelightStage.ts';
import type { SavedWatch } from '../models/SavedWatch.ts';
import type { SeasonFinish } from '../models/SeasonFinish.ts';
import type { WatchEffect } from '../models/WatchEffect.ts';
import { canFinishSeason } from './canFinishSeason.ts';
import { countWatched } from './countWatched.ts';
import { findMilestone } from './findMilestone.ts';
import { findSeasonFinish } from './findSeasonFinish.ts';
import { findWatched } from './findWatched.ts';
import { toLimitKey } from './toLimitKey.ts';
import { toSavedWatch } from './toSavedWatch.ts';
import { withSavedWatches } from './withSavedWatches.ts';

type DelightStageProps = {
  getHistory: () => UserHistory | Nil;
  getRatings: () => UserRatings | Nil;
  hasRatingPrompts: () => boolean;
  fetchSeasons: (slug: string) => Promise<ReadonlyArray<Season>>;
  claim: (key: string) => boolean;
  emit: (moment: DelightMoment) => void;
  isMotionReduced: () => boolean;
  wait: (duration: number) => Promise<void>;
};

const HISTORY_LAG = time.seconds(15);

const HOLD: Record<WatchEffect, number> = {
  checked: 480,
  rewatched: 640,
  none: 0,
};

export function createDelightStage({
  getHistory,
  getRatings,
  hasRatingPrompts,
  fetchSeasons,
  claim,
  emit,
  isMotionReduced,
  wait,
}: DelightStageProps): DelightStage {
  const recent: { watch: SavedWatch; savedAt: number }[] = [];

  const withRecent = (history: UserHistory) =>
    withSavedWatches(
      history,
      recent
        .filter(({ savedAt }) => Date.now() - savedAt < HISTORY_LAG)
        .map(({ watch }) => watch),
    );

  const toHold = (effect: WatchEffect) =>
    isMotionReduced()
      ? Math.min(HOLD[effect], MotionDuration.short)
      : HOLD[effect];

  const toRating = (watch: SavedWatch): number | null => {
    const ratings = getRatings();
    const rated =
      watch.type === 'movie'
        ? ratings?.movies.get(watch.media.id)
        : ratings?.episodes.get(watch.media.id);

    return rated?.rating ?? null;
  };

  const toFinish = async (
    watch: SavedWatch,
    history: UserHistory,
  ): Promise<SeasonFinish | null> => {
    if (watch.type !== 'episode') return null;

    const watchedShow = history.shows.get(watch.show.id);
    if (!canFinishSeason({ watch, watchedShow })) return null;

    const seasons = await fetchSeasons(watch.show.slug).catch(() => []);
    return findSeasonFinish({ watch, watchedShow, seasons });
  };

  const emitNewWatch = async (watch: SavedWatch, history: UserHistory) => {
    const before = countWatched(history, watch.type);
    const reached = findMilestone({
      type: watch.type,
      before,
      after: before + 1,
    });
    const milestone =
      reached && claim(toLimitKey.milestone(reached)) ? reached : null;

    const [finish] = await Promise.all([
      toFinish(watch, history),
      wait(toHold(watch.type === 'episode' ? 'checked' : 'none')),
    ]);
    const isNewFinish = finish !== null && claim(toLimitKey.season(finish));

    emit({
      type: 'saved',
      watch,
      isOutranked: milestone !== null || isNewFinish,
    });

    if (milestone) emit({ type: 'milestone', milestone, watch });
    if (!finish || !isNewFinish) return;

    emit({
      type: 'season',
      ...finish,
      isQuiet: milestone !== null,
      canRate:
        hasRatingPrompts() && !getRatings()?.seasons.has(finish.season.id),
    });
  };

  return {
    onWatched: async ({ target, onSaved }) => {
      const watch = toSavedWatch(target);
      if (!watch) return;

      const history = getHistory();
      const watched = history ? findWatched(history, watch) : undefined;
      const isRewatch =
        watched !== undefined && claim(toLimitKey.rewatch(watch));

      const firstEffect = watch.type === 'episode' ? 'checked' : 'none';
      const counted = history && !watched ? withRecent(history) : null;
      if (counted) recent.push({ watch, savedAt: Date.now() });

      const effect: WatchEffect = isRewatch ? 'rewatched' : firstEffect;
      await onSaved?.(effect);

      if (effect !== 'none') emit({ type: 'checked', watch });

      if (isRewatch) {
        emit({
          type: 'rewatch',
          watch,
          plays: watched.plays + 1,
          firstWatchedAt: watched.firstWatchedAt,
          rating: toRating(watch),
        });
      }

      if (!counted) {
        await wait(toHold(effect));
        emit({ type: 'saved', watch, isOutranked: isRewatch });
        return;
      }

      await emitNewWatch(watch, counted);
    },
    onWatchlisted: ({ type, media }) => {
      if (type === 'episode' || Array.isArray(media)) return;

      emit({
        type: 'watchlisted',
        media: 'poster' in media ? (media as unknown as MediaEntry) : null,
      });
    },
  };
}
