import { refetchQuery } from '$lib/features/query/refetchQuery.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import { resolveSlurm } from '$lib/features/webview/resolveSlurm.ts';
import {
  type YirPersonaParams,
  yirPersonaQuery,
} from '$lib/requests/queries/users/yirPersonaQuery.ts';
import { toLoadingState } from '$lib/utils/requests/toLoadingState.ts';
import { time } from '$lib/utils/timing/time.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { useInvalidator } from '$lib/stores/useInvalidator.ts';
import {
  concat,
  distinctUntilChanged,
  filter,
  ignoreElements,
  interval,
  map,
  type Observable,
  of,
  pairwise,
  startWith,
  switchMap,
  takeUntil,
  tap,
  timer,
} from 'rxjs';

type YirPersonaPreparing = 'preparing' | 'delayed';

const PREPARING_POLL_INTERVAL = time.seconds(15);
const PREPARING_TIMEOUT = time.minutes(10);

export function useYirPersona(params: Observable<YirPersonaParams>) {
  const query = useQuery(
    params.pipe(
      map(($params) => yirPersonaQuery({ ...$params, slurm: resolveSlurm() })),
    ),
  );

  const { invalidate } = useInvalidator();

  const preparing = query.pipe(
    filter(($query) => !$query.data?.isRetryable),
    map(($query) => $query.data?.isPreparing ?? false),
    distinctUntilChanged(),
    startWith(false),
    pairwise(),
    tap(([wasPreparing, isPreparing]) => {
      if (wasPreparing && !isPreparing) {
        invalidate(InvalidateAction.Yir.PersonaReady);
      }
    }),
    switchMap(([, isPreparing]) =>
      isPreparing
        ? concat(
            of<YirPersonaPreparing>('preparing'),
            interval(PREPARING_POLL_INTERVAL).pipe(
              takeUntil(timer(PREPARING_TIMEOUT)),
              tap(() => refetchQuery(query)),
              ignoreElements(),
            ),
            of<YirPersonaPreparing>('delayed'),
          )
        : of(null),
    ),
  );

  return {
    persona: query.pipe(map(($query) => $query.data?.persona ?? null)),
    isYearOpen: query.pipe(map(($query) => $query.data?.isYearOpen !== false)),
    isLoading: query.pipe(map(toLoadingState)),
    preparing,
  };
}
