import type { ProfileDrawers } from './profileDrawerNavigation.ts';
import type { ProfileSection } from './ProfileSection.ts';
import { toProfileSections } from './toProfileSections.ts';

const ALL_SECTIONS = toProfileSections({
  hasStats: true,
  hasLeaderboard: true,
});

export function isProfileSection(
  drawer: ProfileDrawers | null,
): drawer is ProfileSection {
  return ALL_SECTIONS.some((section) => section === drawer);
}
