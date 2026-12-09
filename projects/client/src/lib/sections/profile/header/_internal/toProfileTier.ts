import { toUserTier } from '$lib/features/vip-veteran/toUserTier.ts';
import { toUserTierTitle } from '$lib/features/vip-veteran/toUserTierTitle.ts';
import type { VipVeteran } from '$lib/requests/models/VipVeteran.ts';
import type { ProfileTierTone } from './ProfileTierTone.ts';

type ProfileTierParams = {
  isVip: boolean;
  isDirector: boolean;
  veteran: VipVeteran | Nil;
};

export type ProfileTier = {
  tone: ProfileTierTone;
  label: string;
  sinceYear: string | null;
};

function toTone({
  isVip,
  isDirector,
  veteran,
}: ProfileTierParams): ProfileTierTone | null {
  if (isDirector) return 'director';

  const tier = toUserTier({ isVip, veteran });

  return tier === 'free' ? null : tier;
}

function toLabel(tone: ProfileTierTone): string {
  return tone === 'director' ? 'DIRECTOR' : toUserTierTitle(tone);
}

/**
 * The tier a profile header shows: tone for the colours, the tag label and
 * the year the member's current VIP streak began, on the same ladder as the
 * avatar's ring. Free members have no tier; directors wear the white diamond
 * whatever their streak. "Since" is VIP
 * tenure, never the account's join date, so it stays empty until veteran
 * data is known.
 */
export function toProfileTier({
  isVip,
  isDirector,
  veteran,
}: ProfileTierParams): ProfileTier | null {
  const sinceYear = veteran ? String(veteran.since.getUTCFullYear()) : null;
  const tone = toTone({ isVip, isDirector, veteran });

  if (!tone) return null;
  if (!veteran && tone !== 'director') {
    return { tone, label: toLabel(tone), sinceYear: null };
  }

  return { tone, label: toLabel(tone), sinceYear };
}
