import { describe, expect, it } from 'vitest';
import { isProfileSection } from './isProfileSection.ts';
import { ProfileDrawers } from './profileDrawerNavigation.ts';
import { toProfileSections } from './toProfileSections.ts';

describe('util: toProfileSections', () => {
  it('should follow the stat strip from this month to social', () => {
    expect(
      toProfileSections({ hasStats: true, hasLeaderboard: true }),
    ).to.deep.equal([
      ProfileDrawers.MonthStats,
      ProfileDrawers.AllTimeStats,
      ProfileDrawers.NewFaves,
      ProfileDrawers.Leaderboard,
      ProfileDrawers.Social,
    ]);
  });

  it('should skip what the strip hides', () => {
    expect(
      toProfileSections({ hasStats: false, hasLeaderboard: false }),
    ).to.deep.equal([ProfileDrawers.NewFaves, ProfileDrawers.Social]);
  });
});

describe('util: isProfileSection', () => {
  it('should tell the paged sections from the other profile drawers', () => {
    expect(isProfileSection(ProfileDrawers.Leaderboard)).to.equal(true);
    expect(isProfileSection(ProfileDrawers.Match)).to.equal(false);
    expect(isProfileSection(null)).to.equal(false);
  });
});
