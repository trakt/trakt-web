import type { AnalyticsEngine } from '$lib/features/analytics/_internal/AnalyticsEngine.ts';
import { NOOP_FN } from '$lib/utils/constants.ts';
import { analyticsContextAccessors } from './analyticsContextAccessors.ts';

export function useAnalytics(): AnalyticsEngine {
  return (
    analyticsContextAccessors.find() ?? {
      record: NOOP_FN,
    }
  );
}
