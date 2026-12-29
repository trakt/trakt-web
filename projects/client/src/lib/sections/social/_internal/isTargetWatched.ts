import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import type { ShareTarget } from '$lib/requests/models/ShareTarget.ts';

export function isTargetWatched(
  target: ShareTarget,
  history: Pick<UserHistory, 'movies'> | Nil,
): boolean {
  return target.type === 'movie' && (history?.movies.has(target.id) ?? false);
}
