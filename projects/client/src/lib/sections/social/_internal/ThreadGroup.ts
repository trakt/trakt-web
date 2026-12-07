import type { ShareThreadItem } from '$lib/requests/models/ShareThreadItem.ts';

export type ThreadGroupId = 'today' | 'this-week' | 'earlier';

export type ThreadGroup = {
  id: ThreadGroupId;
  items: ReadonlyArray<ShareThreadItem>;
};
