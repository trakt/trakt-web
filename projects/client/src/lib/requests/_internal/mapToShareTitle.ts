import type { ShareTitle } from '$lib/requests/models/ShareTitle.ts';
import type { ProfileResponse } from '@trakt/api';
import { mapToShareTarget } from './mapToShareTarget.ts';
import { mapToUserProfile } from './mapToUserProfile.ts';
import type { ShareTitleResponse } from './ShareTitleResponseSchema.ts';
import { toShareTargetKey } from './toShareTargetKey.ts';

export function mapToShareTitle(item: ShareTitleResponse): ShareTitle {
  const target = mapToShareTarget(item);

  return {
    key: toShareTargetKey(target),
    target,
    lastSharedAt: new Date(item.last_shared_at),
    unreadCount: item.unread_count,
    shareCode: item.share_code,
    receivedFrom: item.received_from.map((user) =>
      mapToUserProfile(user as ProfileResponse),
    ),
    sentTo: item.sent_to.map((user) =>
      mapToUserProfile(user as ProfileResponse),
    ),
  };
}
