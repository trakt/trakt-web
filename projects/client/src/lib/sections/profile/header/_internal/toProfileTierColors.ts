import type { ProfileTierTone } from './ProfileTierTone.ts';

/**
 * Palette tokens behind one VIP tier on the profile header, cut from the same
 * ring colours the member's avatar wears, so the kicker, tag and rule match the
 * ring. `ring` holds the four stops of the metal conic (dark, mid, glint,
 * light). Directors keep the diamond facets their ring wears.
 */
export type ProfileTierColors = {
  kickerOnDark: string;
  kickerOnLight: string;
  metal: string;
  ring: ReadonlyArray<string> | null;
  tagStroke: ReadonlyArray<string>;
  // A full gradient that replaces the four-stop conic, for faceted tiers.
  facets?: string;
};

const DIAMOND: ProfileTierColors = {
  kickerOnDark: 'var(--shade-10)',
  kickerOnLight: 'var(--shade-700)',
  metal: 'var(--shade-200)',
  tagStroke: [
    'var(--shade-600)',
    'var(--shade-200)',
    'var(--shade-10)',
    'var(--shade-200)',
  ],
  ring: [],
  facets: 'var(--profile-tier-director-facets)',
};

// The ring palette's stops for one tier, deepest first.
function toTierStops(
  tone: Exclude<ProfileTierTone, 'director'>,
): ReadonlyArray<string> {
  const base = `var(--user-tier-${tone})`;
  const sheen = `var(--user-tier-${tone}-sheen)`;
  return [
    `color-mix(in srgb, ${base} 55%, var(--shade-1000))`,
    base,
    sheen,
    `color-mix(in srgb, ${sheen} 55%, var(--shade-10))`,
  ];
}

export function toProfileTierColors(tone: ProfileTierTone): ProfileTierColors {
  if (tone === 'director') return DIAMOND;

  const [deep = '', mid = '', hi = '', light = ''] = toTierStops(tone);

  return {
    kickerOnDark: light,
    kickerOnLight: deep,
    metal: mid,
    ring: [deep, mid, hi, light],
    tagStroke: [deep, mid, hi, mid],
  };
}
