import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { multicast } from '$lib/utils/store/multicast.ts';
import {
  BehaviorSubject,
  combineLatest,
  distinctUntilChanged,
  map,
  type Observable,
} from 'rxjs';
import { toAllTimeCounts } from './_internal/toAllTimeCounts.ts';
import { useFreeAllTimeStats } from './_internal/useFreeAllTimeStats.ts';
import { useVipAllTimeStats } from './_internal/useVipAllTimeStats.ts';

const OWN_SLUG = 'me';

export function useAllTimeStatsDetails(
  slug$: Observable<string> = new BehaviorSubject(OWN_SLUG),
) {
  const { user } = useUser();
  const isVip = user.pipe(
    map(($user) => Boolean($user?.isVip)),
    distinctUntilChanged(),
  );
  const isOwn = slug$.pipe(
    map((slug) => slug === OWN_SLUG),
    distinctUntilChanged(),
  );

  const vip = useVipAllTimeStats({
    isEnabled: combineLatest([isVip, isOwn]).pipe(
      map(([vipUser, own]) => vipUser || !own),
    ),
    slug$,
  });
  const free = useFreeAllTimeStats(
    combineLatest([isVip, isOwn]).pipe(
      map(([vipUser, own]) => !vipUser && own),
    ),
  );

  const state = combineLatest([
    vip.details,
    free.details,
    vip.isLoading,
    free.isLoading,
  ]).pipe(
    map(([vipDetails, freeDetails, isVipLoading, isFreeLoading]) => ({
      details: vipDetails ?? freeDetails ?? toAllTimeCounts(null),
      isLoading: isVipLoading || isFreeLoading,
    })),
    multicast(),
  );

  return {
    details: state.pipe(map((s) => s.details)),
    isLoading: state.pipe(map((s) => s.isLoading)),
  };
}
