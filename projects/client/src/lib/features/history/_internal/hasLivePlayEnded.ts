import type { HistoryLivePlay } from './models/HistoryLivePlay.ts';

export function hasLivePlayEnded(
  previous: HistoryLivePlay | Nil,
  current: HistoryLivePlay | Nil,
): boolean {
  return Boolean(previous) && !current;
}
