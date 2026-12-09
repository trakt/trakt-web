import { ProfileDrawers } from './profileDrawerNavigation.ts';
import type { ProfileSection } from './ProfileSection.ts';

// Sections that page into each other from one drawer; faves stands alone.
const SECTION_GROUPS: ReadonlyArray<ReadonlyArray<ProfileSection>> = [
  [ProfileDrawers.MonthStats, ProfileDrawers.AllTimeStats],
  [ProfileDrawers.NewFaves],
  [ProfileDrawers.Leaderboard, ProfileDrawers.Social],
];

type ProfileSectionGroupParams = {
  section: ProfileSection;
  sections: ReadonlyArray<ProfileSection>;
};

/**
 * The open section's group, limited to the sections this profile shows. A
 * group of one means the drawer needs no tabs.
 */
export function toProfileSectionGroup({
  section,
  sections,
}: ProfileSectionGroupParams): ReadonlyArray<ProfileSection> {
  const group = SECTION_GROUPS.find((candidate) => candidate.includes(section));

  return (group ?? [section]).filter(
    (member) => member === section || sections.includes(member),
  );
}
