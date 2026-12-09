import { useUser } from '$lib/features/auth/stores/useUser.ts';
import type { DiscoverMode } from '$lib/features/filters/models/DiscoverMode.ts';
import { filterWatchedDates } from '$lib/sections/stats/_internal/filterWatchedDates.ts';
import { toCurrentStreakDays } from '$lib/sections/stats/_internal/utils/toCurrentStreakDays.ts';
import { multicast } from '$lib/utils/store/multicast.ts';
import { map } from 'rxjs';

const NO_DAYS: ReadonlySet<string> = new Set();

export function useCurrentStreakDays({ mode }: { mode: DiscoverMode }) {
  const { history } = useUser();
  const now = new Date();

  return history.pipe(
    map(($history) =>
      $history
        ? toCurrentStreakDays(filterWatchedDates($history, mode), now)
        : NO_DAYS,
    ),
    multicast(),
  );
}
