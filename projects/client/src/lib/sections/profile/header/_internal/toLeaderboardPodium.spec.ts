import type { LeaderboardEntry } from '$lib/requests/models/LeaderboardEntry.ts';
import { toUserTier } from '$lib/features/vip-veteran/toUserTier.ts';
import { UserProfileHarryMappedMock } from '$mocks/data/users/mapped/UserProfileHarryMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toLeaderboardPodium } from './toLeaderboardPodium.ts';

const entry = (
  slug: string,
  full: string,
  rank: number | null,
  locked = false,
  tier: { isVip: boolean; isDirector: boolean } = {
    isVip: true,
    isDirector: false,
  },
): LeaderboardEntry => ({
  key: `leaderboard-${slug}`,
  rank,
  user: {
    ...UserProfileHarryMappedMock,
    ...tier,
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

describe('util: toLeaderboardPodium', () => {
  it('should hold the top three ranked people', () => {
    expect(
      toLeaderboardPodium(ENTRIES).map(
        (place) => `${place.rank} ${place.name}`,
      ),
    ).to.deep.equal(['1 Sefer', '2 Sonply', '3 Kevin']);
  });

  it("should ring each face in the person's own tier, not their place", () => {
    const podium = toLeaderboardPodium([
      entry('director', 'Director', 1, false, {
        isVip: true,
        isDirector: true,
      }),
      entry('vip', 'Vip', 2),
      entry('free', 'Free', 3, false, { isVip: false, isDirector: false }),
    ]);

    expect(podium.map((place) => place.tier?.tone ?? null)).to.deep.equal([
      'director',
      'vip',
      null,
    ]);
    expect(podium.map((place) => toUserTier(place.member))).to.deep.equal([
      'vip',
      'vip',
      'free',
    ]);
  });

  it('should carry each face', () => {
    expect(toLeaderboardPodium(ENTRIES).at(0)?.avatar).to.deep.equal(
      UserProfileHarryMappedMock.avatar,
    );
  });
});
