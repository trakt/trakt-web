export type TrackActionKind = 'manage' | 'watch' | 'watch-again' | 'remove';

type TrackActionKindParams = {
  hasWatchState: boolean;
  isWatched: boolean;
  isWatchAgainEnabled: boolean;
};

export function toTrackActionKind({
  hasWatchState,
  isWatched,
  isWatchAgainEnabled,
}: TrackActionKindParams): TrackActionKind {
  if (hasWatchState) return 'manage';
  if (!isWatched) return 'watch';

  return isWatchAgainEnabled ? 'watch-again' : 'remove';
}
