import { getMonthKey } from '$lib/utils/date/getMonthKey.ts';
import { getNextMonth } from '$lib/utils/date/getNextMonth.ts';
import { getPreviousMonth } from '$lib/utils/date/getPreviousMonth.ts';
import { isFirstWeekOfMonth } from '$lib/utils/date/isFirstWeekOfMonth.ts';
import { combineLatest, map } from 'rxjs';
import { MIR_BANNER_ID } from '../month-in-review/constants/index.ts';
import { toYirMoment } from './toYirMoment.ts';
import { useBannerDismissal } from '../useBannerDismissal.ts';
import { useYirBannerRecord } from './useYirBannerRecord.ts';
import { useIsYirOpen } from '$lib/sections/yir/useIsYirOpen.ts';

export function useReviewBanners(date: Date) {
  const previousMonth = getPreviousMonth(date);
  const year = previousMonth.getFullYear();

  const { isDismissed: isMirDismissed, dismiss: dismissMir } =
    useBannerDismissal(MIR_BANNER_ID, getMonthKey(date));
  const yirBanner = useYirBannerRecord(`yir-${year}`);

  const isBeforeWindowEnd = date < new Date(year + 1, 1, 1);
  const yirMoment = combineLatest([yirBanner.record, useIsYirOpen(year)]).pipe(
    map(([record, isOpen]) =>
      toYirMoment({
        record,
        now: Date.now(),
        isInWindow: isOpen && isBeforeWindowEnd,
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
