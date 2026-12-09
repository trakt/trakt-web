import type { RealityTier } from '$lib/requests/models/RealityTier.ts';

const COLORS: Record<Exclude<RealityTier, 'unclear'>, string> = {
  faithful: 'var(--green-400)',
  mostly_true: 'var(--green-200)',
  loose: 'var(--yellow-400)',
  in_name_only: 'var(--red-400)',
};

export function toRealityTierColor(tier: RealityTier): string | undefined {
  if (tier === 'unclear') return undefined;
  return COLORS[tier];
}
