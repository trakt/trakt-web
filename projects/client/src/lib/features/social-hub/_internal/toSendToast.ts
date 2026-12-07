import type { ActionToast } from '$lib/features/action-toast/models/ActionToast.ts';
import * as m from '$lib/features/i18n/messages.ts';
import type { ShareSendOutcome } from '$lib/requests/models/ShareSendOutcome.ts';
import type { UserProfile } from '$lib/requests/models/UserProfile.ts';
import { toFriendNames } from './toFriendNames.ts';

type ToSendToastParams = {
  outcome: ShareSendOutcome;
  friends: ReadonlyArray<Pick<UserProfile, 'id' | 'username' | 'name'>>;
};

function toSentMessage(
  friends: ToSendToastParams['friends'],
  sent: ReadonlyArray<number>,
) {
  const received = friends.filter(({ id }) => sent.includes(id));
  const names = toFriendNames(received);

  return names == null
    ? m.text_share_sent_to_count({ count: received.length })
    : m.text_share_sent_to_names({ names });
}

export function toSendToast({
  outcome,
  friends,
}: ToSendToastParams): Omit<ActionToast, 'id'> {
  switch (outcome.status) {
    case 'sent':
      return outcome.rejected === 0
        ? { message: toSentMessage(friends, outcome.sent) }
        : {
            message: m.text_share_sent_partially({
              sent: outcome.sent.length,
              total: friends.length,
            }),
          };
    case 'limit-reached':
      return {
        message:
          outcome.limit > 0
            ? m.text_share_send_limit_reached({ limit: outcome.limit })
            : m.text_share_send_failed(),
        variant: 'error',
      };
    case 'not-friends':
    case 'failed':
      return { message: m.text_share_send_failed(), variant: 'error' };
  }
}
