import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { useUserWatching } from '$lib/sections/watching-now/useUserWatching.ts';
import { useInvalidator } from '$lib/stores/useInvalidator.ts';
import { multicast } from '$lib/utils/store/multicast.ts';
import {
  distinctUntilChanged,
  map,
  type Observable,
  pairwise,
  startWith,
  tap,
} from 'rxjs';
import { hasLivePlayEnded } from './hasLivePlayEnded.ts';
import type { HistoryLivePlay } from './models/HistoryLivePlay.ts';
import { toHistoryLivePlay } from './toHistoryLivePlay.ts';

export function useHistoryLive(): Observable<HistoryLivePlay | Nil> {
  const { user } = useUser();
  const { invalidateAll } = useInvalidator();
  const { nowPlaying } = useUserWatching(
    user.pipe(
      map(({ slug }) => slug),
      distinctUntilChanged(),
    ),
  );

  return nowPlaying.pipe(
    map((item) => (item ? toHistoryLivePlay(item) : null)),
    startWith(null),
    pairwise(),
    tap(([previous, current]) => {
      if (!hasLivePlayEnded(previous, current)) return;

      invalidateAll([
        InvalidateAction.MarkAsWatched('movie'),
        InvalidateAction.MarkAsWatched('episode'),
        InvalidateAction.MarkAsWatched('show'),
      ]);
    }),
    map(([, current]) => current),
    multicast(),
  );
}
