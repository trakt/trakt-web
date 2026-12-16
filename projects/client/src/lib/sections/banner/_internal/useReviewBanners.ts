import { getLocale } from '$lib/features/i18n/index.ts';
import { getMonthKey } from '$lib/utils/date/getMonthKey.ts';
import { getNextMonth } from '$lib/utils/date/getNextMonth.ts';
import { getPreviousMonth } from '$lib/utils/date/getPreviousMonth.ts';
import { getStartOfWeek } from '$lib/utils/date/getStartOfWeek.ts';
import { isFirstWeekOfMonth } from '$lib/utils/date/isFirstWeekOfMonth.ts';
import { combineLatest, map } from 'rxjs';
import { getEndOfYear } from '$lib/utils/date/getEndOfYear.ts';
import { isInDateRange } from '$lib/utils/date/isInDateRange.ts';
import { MIR_BANNER_ID } from '../month-in-review/constants/index.ts';
import { toYirMoment } from './toYirMoment.ts';
import { useBannerDismissal } from '../useBannerDismissal.ts';
import { useYirBannerRecord } from './useYirBannerRecord.ts';

function isInYirRange(date: Date) {
  const isFirstMonth = date.getMonth() === 0;

  const dec24 = new Date(date.getFullYear(), 11, 24);
  const startOfWeek = getStartOfWeek(dec24, getLocale());
  const endOfYear = getEndOfYear(date);
  const isPastChristmasWeek = isInDateRange(date, startOfWeek, endOfYear);

  return isFirstMonth || isPastChristmasWeek;
}

// FIXME: switch to proper timing like seasonal themes and promotions
export function useReviewBanners(date: Date) {
  const previousMonth = getPreviousMonth(date);
  const year = previousMonth.getFullYear();

  const { isDismissed: isMirDismissed, dismiss: dismissMir } =
    useBannerDismissal(MIR_BANNER_ID, getMonthKey(date));
  const yirBanner = useYirBannerRecord(`yir-${year}`);

  const yirMoment = yirBanner.record.pipe(
    map((record) =>
      toYirMoment({
        record,
        now: date.getTime(),
        isInWindow: isInYirRange(date),
      }),
    ),
  );

  const hasMir = combineLatest([isMirDismissed, yirMoment]).pipe(
    map(
      ([isDismissed, moment]) =>
        isFirstWeekOfMonth(date) && !isDismissed && moment !== 'entry',
    ),
  );

  return {
    mir: hasMir.pipe(
      map((isVisible) => ({
        isVisible,
        dismiss: dismissMir,
        month: previousMonth,
        hiddenUntil: getNextMonth(date),
      })),
    ),
    yir: yirMoment.pipe(
      map((moment) => ({
        moment,
        year,
        markSplashSeen: () => yirBanner.mark('splashSeenAt'),
        dismiss: () => yirBanner.mark('bannerDismissedAt'),
      })),
    ),
  };
}
