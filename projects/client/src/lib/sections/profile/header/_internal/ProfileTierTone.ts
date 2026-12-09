import type { UserTier } from '$lib/features/vip-veteran/UserTier.ts';

/** A tier a profile header can wear; directors sit above the VIP ladder. */
export type ProfileTierTone = Exclude<UserTier, 'free'> | 'director';
