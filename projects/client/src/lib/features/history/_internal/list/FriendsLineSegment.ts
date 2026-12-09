import type { HistoryFriend } from './HistoryFriend.ts';

export type FriendsLineSegment =
  | { type: 'text'; text: string }
  | { type: 'friend'; friend: HistoryFriend };
