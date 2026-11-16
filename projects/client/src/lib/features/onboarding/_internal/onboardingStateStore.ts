import { BehaviorSubject } from 'rxjs';
import type { OnboardingState } from '$lib/features/onboarding/models/OnboardingState.ts';

export const onboardingStateStore = new BehaviorSubject<OnboardingState | null>(
  null,
);
