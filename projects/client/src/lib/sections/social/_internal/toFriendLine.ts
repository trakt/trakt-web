import type { AvailableLocale } from '$lib/features/i18n/index.ts';
import * as m from '$lib/features/i18n/messages.ts';
import type { ShareFriend } from '$lib/requests/models/ShareFriend.ts';
import type { ShareTarget } from '$lib/requests/models/ShareTarget.ts';
import type { ShareTitle } from '$lib/requests/models/ShareTitle.ts';
import { toHumanTimeAgo } from '$lib/utils/formatting/date/toHumanTimeAgo.ts';
import { toHumanTimeSince } from '$lib/utils/formatting/date/toHumanTimeSince.ts';
import { episodeNumberLabel } from '$lib/utils/intl/episodeNumberLabel.ts';
import { toShareTargetView } from './toShareTargetView.ts';

type ToFriendLineParams = {
  friend: ShareFriend;
  titles: ReadonlyArray<ShareTitle>;
  now: Date;
  locale: AvailableLocale;
};

type FriendLine = { text: string; time: string | null };

function toSentTitle(target: ShareTarget): string {
  const { title } = toShareTargetView(target);
  if (target.type !== 'episode') return title;

  return `${title} ${episodeNumberLabel({
    seasonNumber: target.season,
    episodeNumber: target.number,
  })}`;
}

function findLastReceived(
  { user, lastSharedAt }: ShareFriend,
  titles: ReadonlyArray<ShareTitle>,
) {
  return titles.find(
    (title) =>
      title.lastSharedAt.getTime() === lastSharedAt?.getTime() &&
      title.receivedFrom.some(({ id }) => id === user.id),
  );
}

export function toFriendLine({
  friend,
  titles,
  now,
  locale,
}: ToFriendLineParams): FriendLine {
  if (friend.lastSharedAt == null) {
    return { text: m.text_share_friend_nothing_shared(), time: null };
  }

  const received = findLastReceived(friend, titles);

  if (received == null) {
    return {
      text: m.text_share_friend_last_shared({
        time: toHumanTimeAgo(now, friend.lastSharedAt, locale),
      }),
      time: null,
    };
  }

  return {
    text: m.text_share_friend_sent_you({
      title: toSentTitle(received.target),
    }),
    time: toHumanTimeSince(now, friend.lastSharedAt, locale),
  };
}
