import type { InvalidateActionOptions } from '$lib/requests/models/InvalidateAction.ts';
import type { MutationFailureMode } from './MutationFailureMode.ts';

type MutationOutcome = {
  data: unknown;
  variables: unknown;
};

export type MutationMeta = {
  resolveInvalidations?: (
    outcome: MutationOutcome,
  ) => InvalidateActionOptions[];
  onFailure?: MutationFailureMode;
  hasFailed?: (data: unknown) => boolean;
  resolveFailureMessage?: (outcome: MutationOutcome) => string;
};

declare module '@tanstack/query-core' {
  interface Register {
    mutationMeta: MutationMeta;
  }
}
