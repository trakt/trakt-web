import { FeatureFlag } from '$lib/features/feature-flag/models/FeatureFlag.ts';
import { useFeatureFlag } from '$lib/features/feature-flag/useFeatureFlag.ts';
import { useMedia, WellKnownMediaQuery } from '$lib/stores/css/useMedia.ts';
import { combineLatest, map } from 'rxjs';

export function useIsStageSheet() {
  const { isEnabled } = useFeatureFlag();
  const isMobile = useMedia(WellKnownMediaQuery.mobile);

  return combineLatest([isEnabled(FeatureFlag.StageSheet), isMobile]).pipe(
    map(
      ([isStageSheet, isMobileViewport]) => isStageSheet && !isMobileViewport,
    ),
  );
}
