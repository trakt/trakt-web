import type { UserSettings } from '$lib/features/auth/queries/currentUserSettingsQuery.ts';
import type { OnboardingSet } from '$lib/features/onboarding/models/OnboardingSet.ts';
import type { OnboardingSetRecord } from '$lib/features/onboarding/models/OnboardingSetRecord.ts';

type IsAnySetEligibleParams = {
  catalog: ReadonlyArray<OnboardingSet>;
  records: Readonly<Record<string, OnboardingSetRecord | undefined>>;
  user: UserSettings;
  now: number;
};

export function isAnySetEligible({
  catalog,
  records,
  user,
  now,
}: IsAnySetEligibleParams): boolean {
  return catalog.some((set) =>
    set.eligibleWhen({ user, startedAt: records[set.id]?.startedAt, now }),
  );
}
