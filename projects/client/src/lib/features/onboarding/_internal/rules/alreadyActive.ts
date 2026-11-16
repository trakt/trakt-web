import type { OnboardingRetireContext } from '$lib/features/onboarding/models/OnboardingRetireContext.ts';

type AlreadyActiveParams<StepId extends string> = {
  threshold: number;
  steps: ReadonlyArray<StepId>;
};

export function alreadyActive<StepId extends string>({
  threshold,
  steps,
}: AlreadyActiveParams<StepId>) {
  return ({ count, isDoneByAction }: OnboardingRetireContext<StepId>) =>
    steps.some(
      (stepId) => count(stepId) >= threshold && !isDoneByAction(stepId),
    );
}
