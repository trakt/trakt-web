import { BehaviorSubject } from 'rxjs';
import type { NowPlayingItem } from '$lib/requests/models/NowPlayingItem.ts';
import type { LastWatchedItem } from '../models/LastWatchedItem.ts';
import { toastContextAccessors } from './toastContextAccessors.ts';

export function createToastContext() {
  const ctx = toastContextAccessors.provide(() => ({
    nowPlaying: new BehaviorSubject<NowPlayingItem | null>(null),
    remainingMinutes: new BehaviorSubject(0),
    progress: new BehaviorSubject(0),
    lastWatched: new BehaviorSubject<LastWatchedItem | null>(null),
  }));

  return ctx;
}
