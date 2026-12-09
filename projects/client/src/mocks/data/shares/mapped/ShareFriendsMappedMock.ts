import type { ShareFriend } from '$lib/requests/models/ShareFriend.ts';
import { toAvatar } from '$lib/utils/avatar/toAvatar.ts';
import { UserProfileHarryMappedMock } from '$mocks/data/users/mapped/UserProfileHarryMappedMock.ts';
import { SHARE_FRIEND_WITHOUT_SHARES_ID } from '../response/ShareFriendsResponseMock.ts';

export const ShareFriendsMappedMock: ShareFriend[] = [
  {
    user: { ...UserProfileHarryMappedMock, about: null, location: null },
    lastSharedAt: new Date('2024-12-06T18:42:00.000Z'),
    unreadCount: 2,
  },
  {
    user: {
      id: SHARE_FRIEND_WITHOUT_SHARES_ID,
      key: `user-${SHARE_FRIEND_WITHOUT_SHARES_ID}`,
      username: 'kim_kitsuragi',
      name: { full: 'Kim Kitsuragi', first: 'Kim', last: 'Kitsuragi' },
      private: false,
      isVip: true,
      isDirector: false,
      isDeleted: false,
      slug: 'kim_kitsuragi',
      avatar: toAvatar({
        url: null,
        slug: 'kim_kitsuragi',
        username: 'kim_kitsuragi',
      }),
      about: null,
      location: null,
      cover: undefined,
      joinedAt: null,
      veteran: null,
    },
    lastSharedAt: null,
    unreadCount: 0,
  },
];
