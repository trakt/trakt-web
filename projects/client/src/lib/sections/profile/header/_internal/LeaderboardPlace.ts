import type { UserProfile } from '$lib/requests/models/UserProfile.ts';
import type { TieredUser } from '$lib/features/vip-veteran/TieredUser.ts';
import type { ProfileTier } from './toProfileTier.ts';

export type LeaderboardPlace = {
  key: string;
  rank: number;
  name: string;
  avatar: UserProfile['avatar'];
  // The person's own VIP tier, for the ring; the podium shows the rank.
  tier: ProfileTier | null;
  // The member whose tier ring the face wears.
  member: TieredUser;
};
