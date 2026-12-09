import { describe, expect, it } from 'vitest';
import { ProfileDrawers } from './profileDrawerNavigation.ts';
import { toProfileSectionGroup } from './toProfileSectionGroup.ts';
import { toProfileSections } from './toProfileSections.ts';

const ALL = toProfileSections({ hasStats: true, hasLeaderboard: true });

describe('util: toProfileSectionGroup', () => {
  it('should pair this month with lifetime', () => {
    expect(
      toProfileSectionGroup({
        section: ProfileDrawers.AllTimeStats,
        sections: ALL,
      }),
    ).to.deep.equal([ProfileDrawers.MonthStats, ProfileDrawers.AllTimeStats]);
  });

  it('should pair the leaderboard with social', () => {
    expect(
      toProfileSectionGroup({ section: ProfileDrawers.Social, sections: ALL }),
    ).to.deep.equal([ProfileDrawers.Leaderboard, ProfileDrawers.Social]);
  });

  it('should leave new faves on its own', () => {
    expect(
      toProfileSectionGroup({
        section: ProfileDrawers.NewFaves,
        sections: ALL,
      }),
    ).to.deep.equal([ProfileDrawers.NewFaves]);
  });

  it('should drop partners the profile does not show', () => {
    expect(
      toProfileSectionGroup({
        section: ProfileDrawers.Social,
        sections: toProfileSections({ hasStats: true, hasLeaderboard: false }),
      }),
    ).to.deep.equal([ProfileDrawers.Social]);
  });
});
