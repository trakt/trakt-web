import { useQuery } from '$lib/features/query/useQuery.ts';
import { resolveSlurm } from '$lib/features/webview/resolveSlurm.ts';
import { yirDetailQuery } from '$lib/requests/queries/users/yirDetailQuery.ts';
import type { YirYear } from '$lib/requests/models/YirYear.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { pollWhilePreparing } from '$lib/sections/review/pollWhilePreparing.ts';
import { REVIEW_PREPARING_POLL } from '$lib/sections/review/REVIEW_PREPARING_POLL.ts';
import { useInvalidator } from '$lib/stores/useInvalidator.ts';
import { toLoadingState } from '$lib/utils/requests/toLoadingState.ts';
import { map } from 'rxjs';
import { withYirIntlOverlay } from './withYirIntlOverlay.ts';

type UseYirDetailProps = {
  slug: string;
  year: YirYear;
};

export function useYirDetail(props: UseYirDetailProps) {
  const query = useQuery(yirDetailQuery({ ...props, slurm: resolveSlurm() }));

  const { invalidate } = useInvalidator();

  const preparing = pollWhilePreparing({
    ...REVIEW_PREPARING_POLL,
    query,
    isPreparing: query.pipe(map(($query) => $query.data?.isPreparing ?? false)),
    onReady: () => invalidate(InvalidateAction.Yir.ReviewReady),
  });

  return {
    ...withYirIntlOverlay(
      query.pipe(map(($query) => $query.data?.detail)),
      query.pipe(map(toLoadingState)),
    ),
    preparing,
  };
}
