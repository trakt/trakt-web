import type { ShareFriend } from '$lib/requests/models/ShareFriend.ts';
import type { ShareTitle } from '$lib/requests/models/ShareTitle.ts';

export type FriendRowProps = {
  friend: ShareFriend;
  titles: ReadonlyArray<ShareTitle>;
  isSelected: boolean;
};
