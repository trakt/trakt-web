import type { ProfileTier } from './toProfileTier.ts';
import {
  type ProfileTierColors,
  toProfileTierColors,
} from './toProfileTierColors.ts';

const NEUTRAL_RING =
  'color-mix(in srgb, var(--color-foreground) 16%, transparent)';

function toConic(stops: ReadonlyArray<string>): string {
  const [dark, mid, glint, light] = stops;

  return `conic-gradient(from 0deg, ${dark} 0deg, ${mid} 55deg, ${glint} 90deg, ${mid} 125deg, ${dark} 180deg, ${mid} 235deg, ${light} 270deg, ${mid} 305deg, ${dark} 360deg)`;
}

function toRing(colors: ProfileTierColors): string {
  if (colors.facets) return colors.facets;
  return colors.ring ? toConic(colors.ring) : NEUTRAL_RING;
}

/**
 * CSS custom properties for a tier, stamped on the header and on the docked
 * bar so both read the same ring, tag stroke and kicker colours.
 */
export function toProfileTierStyle(tier: ProfileTier | null): string {
  if (!tier) {
    return `--tier-ring: ${NEUTRAL_RING}`;
  }

  const colors = toProfileTierColors(tier.tone);
  const conic = colors.facets ?? toConic(colors.tagStroke);

  return [
    `--tier-metal: ${colors.metal}`,
    `--tier-kicker-on-dark: ${colors.kickerOnDark}`,
    `--tier-kicker-on-light: ${colors.kickerOnLight}`,
    `--tier-kicker: color-mix(in oklch, var(--tier-kicker-on-dark) var(--profile-tier-kicker-dark-share), var(--tier-kicker-on-light))`,
    `--tier-conic: ${conic}`,
    `--tier-ring: ${toRing(colors)}`,
  ].join('; ');
}
