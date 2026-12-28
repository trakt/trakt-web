import { useActionToast } from '$lib/features/action-toast/useActionToast.ts';
import { invalidateActions } from '$lib/features/query/invalidateActions.ts';
import { isDroppedConnection } from '$lib/utils/requests/isDroppedConnection.ts';
import { MutationCache } from '@tanstack/query-core';
import { handledFailures } from './handledFailures.ts';
import type { MutationMeta } from './models/MutationMeta.ts';
import { RefusedWriteError } from './RefusedWriteError.ts';

type FailureProps = {
  meta: MutationMeta | undefined;
  data?: unknown;
  variables: unknown;
};

function notifyFailure({ meta, data, variables }: FailureProps) {
  if (meta?.onFailure !== 'toast') return;

  const message = meta.resolveFailureMessage?.({ data, variables });
  if (!message) return;

  useActionToast().notify({ message, variant: 'error' });
}

function isExpectedFailure(error: Error) {
  return isDroppedConnection(error) || error instanceof RefusedWriteError;
}

export function createMutationCache(): MutationCache {
  return new MutationCache({
    onSuccess: (data, variables, _onMutateResult, mutation, context) => {
      const { meta } = mutation.options;

      if (meta?.hasFailed?.(data)) {
        notifyFailure({ meta, data, variables });
      }

      return invalidateActions({
        client: context.client,
        actions: meta?.resolveInvalidations?.({ data, variables }) ?? [],
      });
    },
    onError: (error, variables, _onMutateResult, mutation) => {
      const { meta } = mutation.options;

      notifyFailure({ meta, variables });

      if (meta?.onFailure !== 'inline' && isExpectedFailure(error)) {
        handledFailures.add(error);
      }
    },
  });
}
