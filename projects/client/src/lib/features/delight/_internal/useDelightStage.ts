import { useUser } from '$lib/features/auth/stores/useUser.ts';
import type { UserRatings } from '$lib/features/auth/queries/currentUserRatingsQuery.ts';
import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import { useQueryClient } from '$lib/features/query/_internal/queryClientContext.ts';
import { showSeasonsQuery } from '$lib/requests/queries/shows/showSeasonsQuery.ts';
import { prefersReducedMotion } from '$lib/utils/devices/prefersReducedMotion.ts';
import { safeLocalStorage } from '$lib/utils/storage/safeStorage.ts';
import { delay } from '$lib/utils/timing/delay.ts';
import { time } from '$lib/utils/timing/time.ts';
import { combineLatest } from 'rxjs';
import { delightMoments } from '../delightMoments.ts';
import type { DelightStage } from '../models/DelightStage.ts';
import { createDelightLimits } from './createDelightLimits.ts';
import { createDelightStage } from './createDelightStage.ts';

const SEASONS_TIMEOUT = time.seconds(1.5);

type Account = {
  id: number | string;
  hasRatingPrompts: boolean;
  history: UserHistory | Nil;
  ratings: UserRatings | Nil;
};

export function useDelightStage() {
  const { user, history, ratings } = useUser();
  const client = useQueryClient();
  const limits = createDelightLimits({ storage: safeLocalStorage });

  const mount = (publish: (stage: DelightStage | null) => void) => {
    const latest: { account: Account | null } = { account: null };

    const subscription = combineLatest([user, history, ratings]).subscribe(
      ([$user, $history, $ratings]) => {
        latest.account = {
          id: $user.id,
          hasRatingPrompts: $user.preferences.showRatingPrompt,
          history: $history,
          ratings: $ratings,
        };
      },
    );

    publish(
      createDelightStage({
        getHistory: () => latest.account?.history,
        getRatings: () => latest.account?.ratings,
        hasRatingPrompts: () => latest.account?.hasRatingPrompts ?? false,
        fetchSeasons: (slug) =>
          Promise.race([
            client.fetchQuery(showSeasonsQuery({ slug })),
            delay(SEASONS_TIMEOUT).then(() => []),
          ]),
        claim: (key) =>
          latest.account !== null &&
          limits.claim({ userId: latest.account.id, key }),
        emit: (moment) => delightMoments.next(moment),
        isMotionReduced: prefersReducedMotion,
        wait: delay,
      }),
    );

    return () => {
      subscription.unsubscribe();
      publish(null);
    };
  };

  return { mount };
}
