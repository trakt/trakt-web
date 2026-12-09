import { getLocale, languageTag } from '$lib/features/i18n/index.ts';
import * as m from '$lib/features/i18n/messages.ts';
import { toHumanDuration } from '$lib/utils/formatting/date/toHumanDuration.ts';
import { toRelativeHumanDay } from '$lib/utils/formatting/date/toRelativeHumanDay.ts';
import type { SeasonProgress } from './toSeasonProgress.ts';

const toDuration = (minutes: number) =>
  toHumanDuration({ minutes }, languageTag());

export function toSeasonProgressLeftLabel(left: number) {
  return left === 1
    ? m.text_season_progress_left_one()
    : m.text_season_progress_left_other({ count: left });
}

// Behind: what is left, how long it takes, and when the next one lands.
// Caught up: only when the next one lands, or the season's whole measure.
type DetailOptions = {
  hasLeftCount?: boolean;
};

export function toSeasonProgressDetail(
  progress: SeasonProgress,
  { hasLeftCount = true }: DetailOptions = {},
): string {
  const nextWhen = progress.nextAirDate
    ? toRelativeHumanDay(new Date(), progress.nextAirDate, getLocale())
    : undefined;

  if (!progress.isCaughtUp) {
    return [
      hasLeftCount ? toSeasonProgressLeftLabel(progress.left) : undefined,
      progress.leftMinutes > 0 ? toDuration(progress.leftMinutes) : undefined,
      nextWhen
        ? m.text_season_progress_next_one({ when: nextWhen })
        : undefined,
    ]
      .filter(Boolean)
      .join(' · ');
  }

  if (nextWhen) {
    return m.text_season_progress_next_episode({ when: nextWhen });
  }

  return progress.aired === 1
    ? m.text_season_progress_all_watched_one({
        duration: toDuration(progress.airedMinutes),
      })
    : m.text_season_progress_all_watched_other({
        count: progress.aired,
        duration: toDuration(progress.airedMinutes),
      });
}
