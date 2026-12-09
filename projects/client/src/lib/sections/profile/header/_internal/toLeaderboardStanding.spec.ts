import type { LeaderboardEntry } from '$lib/requests/models/LeaderboardEntry.ts';
import { UserProfileHarryMappedMock } from '$mocks/data/users/mapped/UserProfileHarryMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toLeaderboardStanding } from './toLeaderboardStanding.ts';

const entry = (
  slug: string,
  full: string,
  rank: number | null,
  locked = false,
): LeaderboardEntry => ({
  key: `leaderboard-${slug}`,
  rank,
  user: {
    ...UserProfileHarryMappedMock,
    slug,
    name: { ...UserProfileHarryMappedMock.name, full },
  },
  totalMinutes: null,
  totalPlays: null,
  locked,
  isViewer: false,
});

const ENTRIES = [
  entry('kevin', 'Kevin', 3),
  entry('sefer', 'Sefer', 1),
  entry('free-friend', 'Free Friend', null, true),
  entry('sonply', 'Sonply', 2),
  entry('tyson', 'Tyson', 4),
];

describe('util: toLeaderboardStanding', () => {
  it("should place a visited member among the viewer's friends", () => {
    expect(
      toLeaderboardStanding({ entries: ENTRIES, slug: 'tyson' }),
    ).to.deep.equal([
      {
        key: 'leaderboard-tyson',
        value: '#4',
        label: 'among friends',
        tone: 'tier',
      },
    ]);
  });

  it('should have nothing to say about someone outside your circle', () => {
    expect(
      toLeaderboardStanding({ entries: ENTRIES, slug: 'stranger' }),
    ).to.deep.equal([]);
    expect(
      toLeaderboardStanding({ entries: ENTRIES, slug: 'free-friend' }),
    ).to.deep.equal([]);
  });
});
