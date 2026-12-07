import * as m from '$lib/features/i18n/messages.ts';
import type { UserProfile } from '$lib/requests/models/UserProfile.ts';
import { toFriendNames } from './toFriendNames.ts';

export function toSendButtonLabel(
  friends: ReadonlyArray<Pick<UserProfile, 'username' | 'name'>>,
): string {
  if (friends.length === 0) return m.button_text_send_pick_friends();

  const names = toFriendNames(friends);

  return names == null
    ? m.button_text_send_to_count({ count: friends.length })
    : m.button_text_send_to_names({ names });
}
