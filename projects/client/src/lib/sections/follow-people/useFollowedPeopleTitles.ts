import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { FeatureFlag } from '$lib/features/feature-flag/models/FeatureFlag.ts';
import { useFeatureFlag } from '$lib/features/feature-flag/useFeatureFlag.ts';
import type { DiscoverMode } from '$lib/features/filters/models/DiscoverMode.ts';
import {
  combineLatest,
  distinctUntilChanged,
  map,
  of,
  shareReplay,
  switchMap,
} from 'rxjs';
import {
  type FollowedTitlesState,
  useLocalizedFollowedTitles,
} from './_internal/useLocalizedFollowedTitles.ts';

const NOTHING: FollowedTitlesState = { titles: [], isLoading: false };

export function useFollowedPeopleTitles({ type }: { type: DiscoverMode }) {
  const { user } = useUser();
  const { isEnabled } = useFeatureFlag();
  const followedTitles = useLocalizedFollowedTitles();

  const canFollow = combineLatest([
    user,
    isEnabled(FeatureFlag.FollowCastCrew),
  ]).pipe(
    map(([$user, $isEnabled]) => $isEnabled && Boolean($user?.isVip)),
    distinctUntilChanged(),
  );

  return canFollow.pipe(
    switchMap(($canFollow) => {
      if (!$canFollow) return of(NOTHING);

      return followedTitles.pipe(
        map(({ titles, isLoading }) => ({
          titles: titles.filter(
            ({ media }) => type === 'media' || media.type === type,
          ),
          isLoading,
        })),
      );
    }),
    shareReplay({ bufferSize: 1, refCount: true }),
  );
}
