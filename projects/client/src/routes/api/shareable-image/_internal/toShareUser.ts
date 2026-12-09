import { toVipBadgeLabel } from '$lib/components/badge/toVipBadgeLabel.ts';
import type { ShareUser } from '$lib/features/share/models/ShareUser.ts';
import type { UserProfile } from '$lib/requests/models/UserProfile.ts';
import { toDisplayableName } from '$lib/utils/profile/toDisplayableName.ts';
import { resolvePosterSource } from './resolvePosterSource.ts';

function toBadgeLabel({ isVip, isDirector }: UserProfile) {
  if (!isVip && !isDirector) return null;

  return toVipBadgeLabel({ isDirector });
}

function toPhotoUrl({ avatar }: UserProfile) {
  if (avatar.url === avatar.fallback) return null;

  return resolvePosterSource(avatar.url);
}

export function toShareUser(profile: UserProfile): ShareUser {
  return {
    name: toDisplayableName(profile),
    username: profile.name.full ? profile.username : null,
    avatarUrl: toPhotoUrl(profile),
    avatarFallback: profile.avatar.fallback,
    isVip: profile.isVip,
    badgeLabel: toBadgeLabel(profile),
  };
}
