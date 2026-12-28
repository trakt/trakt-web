import type { InvalidateActionOptions } from '$lib/requests/models/InvalidateAction.ts';
import type { MutationFailureMode } from './MutationFailureMode.ts';
import type { MutationKey } from './MutationKey.ts';

type InvalidationProps<TData, TVariables> = {
  data: TData;
  variables: TVariables;
};

type FailureProps<TData, TVariables> = {
  data: TData | undefined;
  variables: TVariables;
};

export type DefineMutationProps<TData, TVariables = void> = {
  key: MutationKey;
  request: (variables: TVariables) => Promise<TData>;
  invalidations:
    | InvalidateActionOptions[]
    | ((
        props: InvalidationProps<TData, TVariables>,
      ) => InvalidateActionOptions[]);
  onFailure?: MutationFailureMode;
  hasFailed?: (data: TData) => boolean;
  failureMessage?: (props: FailureProps<TData, TVariables>) => string;
};
