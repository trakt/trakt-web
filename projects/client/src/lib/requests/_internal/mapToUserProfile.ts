import type { UserProfile } from '$lib/requests/models/UserProfile.ts';
import { toAvatar } from '$lib/utils/avatar/toAvatar.ts';
import { toUserName } from '$lib/utils/formatting/string/toUserName.ts';
import { prependHttps } from '$lib/utils/url/prependHttps.ts';
import type { ProfileResponse } from '@trakt/api';
import { mapToVipVeteran } from './mapToVipVeteran.ts';

export function mapToUserProfile(user: ProfileResponse): UserProfile {
  const cover = user.vip_cover_image
    ? { url: prependHttps(user.vip_cover_image) }
    : undefined;

  return {
    id: user.ids.trakt,
    key: `user-${user.ids.trakt}`,
    username: user.username,
    name: toUserName(user.name),
    private: user.private,
    isVip: Boolean(user.vip ?? user.vip_ep),
    isDirector: Boolean(user.director),
    isDeleted: user.deleted,
    slug: user.ids.slug,
    avatar: toAvatar({
      url: user.images?.avatar.full,
      slug: user.ids.slug,
      username: user.username,
    }),
    location: user.location,
    about: user.about,
    cover,
    joinedAt: user.joined_at ? new Date(user.joined_at) : null,
    veteran: mapToVipVeteran(user),
  };
}
