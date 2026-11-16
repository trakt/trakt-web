import type { Observable } from 'rxjs';
import type { OnboardingState } from './models/OnboardingState.ts';
import { onboardingStateStore } from './_internal/onboardingStateStore.ts';

export function useOnboardingState(): Observable<OnboardingState | null> {
  return onboardingStateStore.asObservable();
}
