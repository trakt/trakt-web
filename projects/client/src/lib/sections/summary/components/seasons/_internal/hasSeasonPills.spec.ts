import type { Season } from '$lib/requests/models/Season.ts';
import { describe, expect, it } from 'vitest';
import { hasSeasonPills } from './hasSeasonPills.ts';

const toSeason = (number: number): Season => ({
  id: number,
  key: `season-${number}`,
  number,
  episodes: { count: 8, aired: 8 },
  airDate: new Date('2024-01-01T00:00:00Z'),
  totalRuntime: 400,
});

describe('util: hasSeasonPills', () => {
  it('should offer pills for up to three numbered seasons', () => {
    expect(hasSeasonPills([1, 2, 3].map(toSeason))).to.equal(true);
  });

  it('should not count specials towards the limit', () => {
    expect(hasSeasonPills([0, 1, 2, 3].map(toSeason))).to.equal(true);
  });

  it('should fall back to a menu from four seasons on', () => {
    expect(hasSeasonPills([1, 2, 3, 4].map(toSeason))).to.equal(false);
  });

  it('should offer nothing without a numbered season', () => {
    expect(hasSeasonPills([toSeason(0)])).to.equal(false);
  });
});
