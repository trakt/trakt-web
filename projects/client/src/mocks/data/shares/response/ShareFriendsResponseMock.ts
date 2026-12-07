import type { ShareFriendsResponseInput } from '$lib/requests/queries/shares/shareFriendsQuery.ts';
import { UserProfileHarryResponseMock } from '$mocks/data/users/response/UserProfileHarryResponseMock.ts';

export const SHARE_FRIEND_WITH_SHARES_ID =
  UserProfileHarryResponseMock.ids.trakt;
export const SHARE_FRIEND_WITHOUT_SHARES_ID = 41153;

export const ShareFriendsResponseMock: ShareFriendsResponseInput = [
  {
    user: {
      username: UserProfileHarryResponseMock.username,
      private: UserProfileHarryResponseMock.private,
      deleted: UserProfileHarryResponseMock.deleted,
      name: UserProfileHarryResponseMock.name,
      vip: true,
      vip_ep: false,
      director: false,
      ids: UserProfileHarryResponseMock.ids,
      images: {
        avatar: { full: UserProfileHarryResponseMock.images?.avatar.full },
      },
    },
    last_shared_at: '2024-12-06T18:42:00.000Z',
    unread_count: 2,
  },
  {
    user: {
      username: 'kim_kitsuragi',
      private: false,
      deleted: false,
      name: 'Kim Kitsuragi',
      vip: true,
      vip_ep: false,
      director: false,
      ids: { slug: 'kim_kitsuragi', trakt: SHARE_FRIEND_WITHOUT_SHARES_ID },
      images: { avatar: { full: null } },
    },
    last_shared_at: null,
    unread_count: 0,
  },
];
