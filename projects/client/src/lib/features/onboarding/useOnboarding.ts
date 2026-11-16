import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { useQueryClient } from '$lib/features/query/_internal/queryClientContext.ts';
import { IS_DEV } from '$lib/utils/env/index.ts';
import {
  asapScheduler,
  BehaviorSubject,
  combineLatest,
  distinctUntilChanged,
  filter,
  ignoreElements,
  map,
  merge,
  type Observable,
  observeOn,
  of,
  shareReplay,
  startWith,
  switchMap,
  tap,
  withLatestFrom,
} from 'rxjs';
import { isAnySetEligible } from './_internal/isAnySetEligible.ts';
import { onboardingBaselineStore } from './_internal/onboardingBaselineStore.ts';
import { onboardingReplayRequests } from './_internal/onboardingReplayRequests.ts';
import { onboardingUiStore } from './_internal/onboardingUiStore.ts';
import { selectActiveSet } from './_internal/selectActiveSet.ts';
import { toAccountWrites } from './_internal/toAccountWrites.ts';
import { toActiveOnboarding } from './_internal/toActiveOnboarding.ts';
import { useOnboardingCounts } from './_internal/useOnboardingCounts.ts';
import { useOnboardingProgress } from './_internal/useOnboardingProgress.ts';
import { watchOnboardingActivity } from './_internal/watchOnboardingActivity.ts';
import type { ActiveOnboarding } from './models/ActiveOnboarding.ts';
import type { OnboardingActions } from './models/OnboardingActions.ts';
import type { OnboardingRecordChange } from './models/OnboardingRecordChange.ts';
import type { OnboardingSelection } from './models/OnboardingSelection.ts';
import type { OnboardingSetProgress } from './models/OnboardingSetProgress.ts';
import type { OnboardingSetRecord } from './models/OnboardingSetRecord.ts';
import { onboardingCatalog } from './onboardingCatalog.ts';

type SelectionMode = 'none' | 'eager' | 'full';

const NO_SELECTION: OnboardingSelection = { active: null, retiring: [] };

function countSkipped(record: OnboardingSetRecord): number {
  return Object.values(record.steps).filter(
    ({ status }) => status === 'skipped',
  ).length;
}

export function useOnboarding() {
  const { user } = useUser();
  const progress = useOnboardingProgress();
  const trackStart = useTrack(AnalyticsEvent.GettingStartedStart).track;
  const trackOpen = useTrack(AnalyticsEvent.GettingStartedOpen).track;
  const trackSkip = useTrack(AnalyticsEvent.GettingStartedSkip).track;
  const trackStep = useTrack(AnalyticsEvent.GettingStartedStep).track;
  const trackEnd = useTrack(AnalyticsEvent.GettingStartedEnd).track;
  const shown = new BehaviorSubject<OnboardingSetProgress | null>(null);

  const report = (
    setId: string,
    change: OnboardingRecordChange,
    record: OnboardingSetRecord,
  ) => {
    if (change.type === 'start') {
      trackStart({ set: setId, done: change.stepIds.length });
    }
    if (change.type === 'done') {
      trackStep({ set: setId, step: change.stepId, source: change.source });
    }
    if (change.type === 'complete' || change.type === 'retire') {
      trackEnd({
        set: setId,
        outcome: change.type,
        skipped: countSkipped(record),
      });
    }
  };

  const apply = (setId: string, change: OnboardingRecordChange): boolean => {
    const record = progress.apply(setId, change);
    if (!record) return false;

    report(setId, change, record);
    return true;
  };

  const actions: OnboardingActions = {
    skip: ({ setId, stepId }) => {
      if (!apply(setId, { type: 'skip', stepId })) return;
      trackSkip({ set: setId, step: stepId, action: 'skip' });
    },
    unskip: ({ setId, stepId }) => {
      if (!apply(setId, { type: 'unskip', stepId })) return;
      trackSkip({ set: setId, step: stepId, action: 'undo' });
    },
    track: ({ setId, stepId }) => {
      apply(setId, { type: 'track', stepId });
    },
    untrack: ({ setId }) => {
      apply(setId, { type: 'track', stepId: null });
    },
    clearTracked: ({ setId }) => {
      apply(setId, { type: 'track', stepId: null });
    },
    dismiss: ({ setId }) => {
      onboardingUiStore.dismiss(setId);
    },
  };

  watchOnboardingActivity({
    client: useQueryClient(),
    sets: onboardingCatalog,
    onAction: ({ setId, stepId }) =>
      apply(setId, { type: 'done', stepId, source: 'action' }),
  });

  const userId = user.pipe(
    map(($user) => $user.id),
    distinctUntilChanged(),
  );

  const { raw: rawCounts, counts } = useOnboardingCounts({
    catalog: onboardingCatalog,
    userId,
  });

  const fullSelection = combineLatest([
    progress.records,
    counts,
    user,
    onboardingUiStore.dismissedSetId,
    onboardingUiStore.openedSetIds,
  ]).pipe(
    map(([records, $counts, $user, $dismissedSetId, $openedSetIds]) =>
      selectActiveSet({
        catalog: onboardingCatalog,
        records,
        counts: $counts,
        user: $user,
        now: Date.now(),
        openedSetIds: $openedSetIds,
        dismissedSetId: $dismissedSetId,
        bypassesEligibility: $user.isDirector || IS_DEV,
      }),
    ),
  );

  const selectionMode = combineLatest([progress.records, user]).pipe(
    map(([records, $user]): SelectionMode => {
      if ($user.isDirector || IS_DEV) return 'eager';

      return isAnySetEligible({
        catalog: onboardingCatalog,
        records,
        user: $user,
        now: Date.now(),
      })
        ? 'full'
        : 'none';
    }),
    distinctUntilChanged(),
  );

  const selection = selectionMode.pipe(
    switchMap((mode) => {
      if (mode === 'none') return of(NO_SELECTION);
      if (mode === 'eager') return fullSelection.pipe(startWith(NO_SELECTION));
      return fullSelection;
    }),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  const accountWrites = selection.pipe(
    map(toAccountWrites),
    filter((writes) => writes.length > 0),
    observeOn(asapScheduler),
    tap((writes) =>
      writes.forEach(({ setId, change }) => apply(setId, change)),
    ),
    ignoreElements(),
  );

  const replays = onboardingReplayRequests.pipe(
    withLatestFrom(userId, rawCounts),
    tap(([, $userId, $counts]) => {
      onboardingBaselineStore.set($userId, $counts);
      progress.reset(onboardingCatalog.map(({ id }) => id));
      onboardingUiStore.reset();
    }),
    ignoreElements(),
  );

  const active: Observable<ActiveOnboarding | null> = merge(
    selection.pipe(
      map(({ active: current }) =>
        current ? toActiveOnboarding({ progress: current, actions }) : null,
      ),
      tap((current) => {
        shown.next(current?.progress ?? null);
        if (current && !current.progress.isClosed) {
          onboardingUiStore.markOpened(current.progress.set.id);
        }
      }),
    ),
    accountWrites,
    replays,
  ).pipe(shareReplay({ bufferSize: 1, refCount: true }));

  const closeDrawer = () => {
    const current = shown.value;
    if (current?.isClosed && !current.isEarned) {
      onboardingUiStore.dismiss(current.set.id);
      return;
    }
    onboardingUiStore.close();
  };

  const openDrawer = () => {
    const current = shown.value;
    if (current) {
      trackOpen({
        set: current.set.id,
        done: current.done,
        total: current.total,
      });
    }
    onboardingUiStore.open();
  };

  return {
    active,
    isDrawerOpen: onboardingUiStore.isOpen,
    openDrawer,
    closeDrawer,
    trackerGlyph: onboardingUiStore.trackerGlyph,
    setTrackerGlyph: onboardingUiStore.setTrackerGlyph,
  };
}
