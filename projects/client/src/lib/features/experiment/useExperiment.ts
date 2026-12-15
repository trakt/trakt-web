import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { distinctUntilChanged, map } from 'rxjs';
import { toExperimentVariant } from './_internal/toExperimentVariant.ts';
import type { Experiment } from './models/Experiment.ts';
import type { ExperimentAnalyticsData } from './models/ExperimentAnalyticsData.ts';

export function useExperiment(experiment: Experiment) {
  const { user } = useUser();

  const variant = user.pipe(
    map(($user) => {
      if (!$user?.id) return null;
      return toExperimentVariant({ experiment, userId: $user.id });
    }),
    distinctUntilChanged(),
  );

  const analytics = variant.pipe(
    map(
      (value): ExperimentAnalyticsData =>
        value ? { experiment: `${experiment}:${value}` } : {},
    ),
  );

  return { variant, analytics };
}
