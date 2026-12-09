import type { TieredUser } from '$lib/features/vip-veteran/TieredUser.ts';

export type ProfileStatAvatar = {
  key: string;
  name: string;
  src: string;
  // The member whose tier ring the face wears.
  member: TieredUser;
};
