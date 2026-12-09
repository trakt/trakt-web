import { toUserSlug } from '$lib/utils/profile/toUserSlug.ts';
import { fnv1a32 } from '$lib/utils/string/fnv1a32.ts';

/*
  The order matches static/placeholders/avatars/avatars.json and the native
  clients. Reordering it changes every user's avatar.
*/
const DEFAULT_AVATAR_FILES = [
  '01-afro-3d-glasses',
  '02-bun-headphones',
  '03-cap',
  '04-long-hair-shades',
  '05-headscarf-specs',
  '06-beret-beard',
  '07-popcorn-hat',
  '08-sleep-mask',
  '09-mohawk-earring',
  '10-big-beard-specs',
  '11-braids-shades',
  '12-beanie-scarf',
] as const;

type DefaultAvatarUser = Parameters<typeof toUserSlug>[0];
type DefaultAvatarFormat = 'svg' | 'png';

function toDefaultAvatarFile(user: DefaultAvatarUser) {
  const index = fnv1a32(toUserSlug(user)) % DEFAULT_AVATAR_FILES.length;

  return DEFAULT_AVATAR_FILES.at(index) ?? DEFAULT_AVATAR_FILES[0];
}

export function defaultAvatar(
  user: DefaultAvatarUser,
  format: DefaultAvatarFormat = 'svg',
): string {
  const file = toDefaultAvatarFile(user);

  return format === 'png'
    ? `/placeholders/avatars/png/${file}@256.png`
    : `/placeholders/avatars/svg/${file}.svg`;
}
