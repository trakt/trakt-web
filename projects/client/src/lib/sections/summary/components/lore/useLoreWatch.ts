import { useUser } from '$lib/features/auth/stores/useUser.ts';
import type { MediaType } from '$lib/requests/models/MediaType.ts';
import type { Season } from '$lib/requests/models/Season.ts';
import { combineLatest, map, type Observable } from 'rxjs';
import { toLoreWatch } from './_internal/toLoreWatch.ts';

type LoreWatchTarget = {
  media: { id: number; type: MediaType };
  seasons: ReadonlyArray<Pick<Season, 'number' | 'episodes'>>;
};

export function useLoreWatch(target$: Observable<LoreWatchTarget>) {
  const { history } = useUser();

  return combineLatest([target$, history]).pipe(
    map(([{ media, seasons }, $history]) =>
      $history ? toLoreWatch({ media, seasons, history: $history }) : null,
    ),
  );
}
