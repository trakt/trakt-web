import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import { useIsMe } from '$lib/features/auth/stores/useIsMe.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { combineLatest, map, type Observable } from 'rxjs';

/**
 * The viewer's watch history, but only on their own review: on anyone else's
 * page a "you've seen" count would describe the viewer, not the profile owner.
 */
export function useYirSeenHistory(slug: string): {
  history: Observable<UserHistory | null>;
} {
  const { isMe } = useIsMe(slug);
  const { history } = useUser();

  return {
    history: combineLatest([isMe, history]).pipe(
      map(([$isMe, $history]) => ($isMe ? $history : null)),
    ),
  };
}
