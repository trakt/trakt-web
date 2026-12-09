import { goto } from '$app/navigation';
import { page } from '$app/state';
import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';
import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
import { distinctUntilChanged, map } from 'rxjs';
import { isRatedPlay } from './isRatedPlay.ts';
import { isToRateActive } from './isToRateActive.ts';
import { toToRateUrl } from './toToRateUrl.ts';

export function useHistoryToRate() {
  const { ratings } = useUser();
  const { track } = useTrack(AnalyticsEvent.HistoryToRateToggle);

  const isActive = fromRune(() => isToRateActive(page.url.searchParams)).pipe(
    distinctUntilChanged(),
  );

  const isRated = ratings.pipe(
    map(
      (userRatings) => (entry: HistoryEntry) =>
        isRatedPlay({ entry, ratings: userRatings }),
    ),
  );

  function setActive(active: boolean) {
    track({ state: active ? 'on' : 'off' });
    // eslint-disable-next-line svelte/no-navigation-without-resolve -- resolve() only maps route ids; this replaces the query of the current page
    goto(toToRateUrl(new URL(page.url), active), {
      replaceState: true,
      noScroll: true,
      keepFocus: true,
    });
  }

  return { isActive, setActive, isRated };
}
