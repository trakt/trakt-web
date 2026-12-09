import { ProfileDrawers } from './profileDrawerNavigation.ts';
import type { ProfileSection } from './ProfileSection.ts';

const SECTION_ORDER: ReadonlyArray<ProfileSection> = [
  ProfileDrawers.MonthStats,
  ProfileDrawers.AllTimeStats,
  ProfileDrawers.NewFaves,
  ProfileDrawers.Leaderboard,
  ProfileDrawers.Social,
];

type ProfileSectionsParams = {
  hasStats: boolean;
  hasLeaderboard: boolean;
};

/**
 * The sections the stats drawer pages through, in the stat strip's order and
 * with the strip's own rules: month and lifetime need visible stats, the
 * leaderboard needs a signed-in viewer.
 */
export function toProfileSections({
  hasStats,
  hasLeaderboard,
}: ProfileSectionsParams): ReadonlyArray<ProfileSection> {
  return SECTION_ORDER.filter((section) => {
    switch (section) {
      case ProfileDrawers.MonthStats:
      case ProfileDrawers.AllTimeStats:
        return hasStats;
      case ProfileDrawers.Leaderboard:
        return hasLeaderboard;
      default:
        return true;
    }
  });
}
