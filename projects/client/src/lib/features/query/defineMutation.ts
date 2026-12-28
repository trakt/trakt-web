import type { CreateMutationOptions } from '$lib/features/query/types.ts';
import * as m from '$lib/features/i18n/messages.ts';
import type { DefineMutationProps } from './models/DefineMutationProps.ts';
import type { MutationMeta } from './models/MutationMeta.ts';

export function defineMutation<TData, TVariables = void>({
  key,
  request,
  invalidations,
  onFailure = 'toast',
  hasFailed = (data) => data === false,
  failureMessage = () => m.action_toast_action_failed(),
}: DefineMutationProps<TData, TVariables>): CreateMutationOptions<
  TData,
  Error,
  TVariables
> {
  const meta: MutationMeta = {
    onFailure,
    hasFailed: (data) => hasFailed(data as TData),
    resolveFailureMessage: ({ data, variables }) =>
      failureMessage({
        data: data as TData | undefined,
        variables: variables as TVariables,
      }),
    resolveInvalidations: ({ data, variables }) =>
      typeof invalidations === 'function'
        ? invalidations({
            data: data as TData,
            variables: variables as TVariables,
          })
        : invalidations,
  };

  return {
    mutationKey: [key],
    mutationFn: (variables: TVariables) => request(variables),
    meta,
  };
}
