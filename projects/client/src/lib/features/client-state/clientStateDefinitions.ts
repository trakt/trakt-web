import { mergeOnboardingSet } from '$lib/features/onboarding/mergeOnboardingSet.ts';
import { OnboardingSetRecordSchema } from '$lib/features/onboarding/models/OnboardingSetRecord.ts';
import { mergeReelRecord } from '$lib/features/reels/mergeReelRecord.ts';
import { ReelRecordSchema } from '$lib/features/reels/models/ReelRecord.ts';
import { defineClientRecord } from './defineClientRecord.ts';
import { ClientStateKey } from './models/ClientStateKey.ts';

export const clientStateDefinitions = {
  [ClientStateKey.Onboarding]: defineClientRecord({
    entry: OnboardingSetRecordSchema,
    mergeEntry: mergeOnboardingSet,
  }),
  [ClientStateKey.Reels]: defineClientRecord({
    entry: ReelRecordSchema,
    mergeEntry: mergeReelRecord,
  }),
} satisfies Record<ClientStateKey, { kind: 'record' | 'value' }>;
