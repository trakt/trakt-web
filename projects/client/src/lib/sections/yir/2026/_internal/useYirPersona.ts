import { useQuery } from '$lib/features/query/useQuery.ts';
import { resolveSlurm } from '$lib/features/webview/resolveSlurm.ts';
import {
  type YirPersonaParams,
  yirPersonaQuery,
} from '$lib/requests/queries/users/yirPersonaQuery.ts';
import { pollWhilePreparing } from '$lib/sections/review/pollWhilePreparing.ts';
import { toLoadingState } from '$lib/utils/requests/toLoadingState.ts';
import { REVIEW_PREPARING_POLL } from '$lib/sections/review/REVIEW_PREPARING_POLL.ts';
import { time } from '$lib/utils/timing/time.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { useInvalidator } from '$lib/stores/useInvalidator.ts';
import { filter, map, type Observable } from 'rxjs';

const PREPARING_POLL_INTERVAL = time.seconds(15);

export function useYirPersona(params: Observable<YirPersonaParams>) {
  const query = useQuery(
    params.pipe(
      map(($params) => yirPersonaQuery({ ...$params, slurm: resolveSlurm() })),
    ),
  );

  const { invalidate } = useInvalidator();

  const preparing = pollWhilePreparing({
    ...REVIEW_PREPARING_POLL,
    query,
    isPreparing: query.pipe(
      filter(($query) => !$query.data?.isRetryable),
      map(($query) => $query.data?.isPreparing ?? false),
    ),
    pollInterval: PREPARING_POLL_INTERVAL,
    onReady: () => invalidate(InvalidateAction.Yir.PersonaReady),
  });

  return {
    persona: query.pipe(map(($query) => $query.data?.persona ?? null)),
    isYearOpen: query.pipe(map(($query) => $query.data?.isYearOpen !== false)),
    hasNoPlays: query.pipe(
      map(
        ($query) =>
          $query.isFetchedAfterMount && $query.data?.hasNoPlays === true,
      ),
    ),
    isLoading: query.pipe(map(toLoadingState)),
    preparing,
  };
}
