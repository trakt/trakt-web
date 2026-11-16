import { time } from '$lib/utils/timing/time.ts';
import type { OnboardingRetireContext } from '$lib/features/onboarding/models/OnboardingRetireContext.ts';

export function inactiveFor({ days }: { days: number }) {
  const maxIdle = time.days(days);

  return ({
    lastActivityAt,
    now,
  }: Pick<OnboardingRetireContext, 'lastActivityAt' | 'now'>): boolean => {
    if (lastActivityAt == null) return false;

    return now - lastActivityAt >= maxIdle;
  };
}
