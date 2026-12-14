import { MINUTES_PER_NIGHT } from './_internal/MINUTES_PER_NIGHT.ts';
import { toHoardFinishDate } from './_internal/toHoardFinishDate.ts';
import { toHoardLevelDown } from './_internal/toHoardLevelDown.ts';
import { toHoardNights } from './_internal/toHoardNights.ts';
import { toHoardTier } from './_internal/toHoardTier.ts';
import { toHoardTimeToGo } from './_internal/toHoardTimeToGo.ts';

export function toHoardProgress({
  minutes,
  itemCount,
  pace,
  now,
}: {
  minutes: number;
  itemCount: number;
  pace: number | null;
  now: Date;
}) {
  const minutesPerNight = pace ?? MINUTES_PER_NIGHT;
  const tier = toHoardTier({ minutes, itemCount, minutesPerNight });
  const nights = toHoardNights(minutes, minutesPerNight);

  return {
    tier,
    minutesPerNight,
    nights,
    levelDown: toHoardLevelDown({ tier, nights, itemCount }),
    timeToGo: toHoardTimeToGo(nights),
    finishDate: toHoardFinishDate({ minutes, minutesPerNight, now }),
  };
}
