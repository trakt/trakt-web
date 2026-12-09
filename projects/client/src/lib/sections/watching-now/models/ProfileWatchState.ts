import type { NowPlayingItem } from '$lib/requests/models/NowPlayingItem.ts';
import type { WatchedItem } from './WatchedItem.ts';

export type ProfileWatchState =
  | { kind: 'live'; nowPlaying: NowPlayingItem; item: WatchedItem }
  | { kind: 'recent'; item: WatchedItem; at: Date }
  | { kind: 'none' };
