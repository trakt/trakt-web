import { describe, expect, it } from 'vitest';
import { toYirCommunityRank } from './toYirCommunityRank.ts';

describe('util: toYirCommunityRank', () => {
  it.each([
    [99, { kind: 'top', percent: 1 }],
    [98, { kind: 'top', percent: 5 }],
    [95, { kind: 'top', percent: 5 }],
    [94, { kind: 'top', percent: 10 }],
    [90, { kind: 'top', percent: 10 }],
    [89, { kind: 'top', percent: 25 }],
    [75, { kind: 'top', percent: 25 }],
    [74, { kind: 'more', percent: 74 }],
    [50, { kind: 'more', percent: 50 }],
  ])('should rank %i as %o', (beatsPercent, rank) => {
    expect(toYirCommunityRank(beatsPercent)).toEqual(rank);
  });

  it('should hide ranks below half of VIP members', () => {
    expect(toYirCommunityRank(49)).toBeNull();
    expect(toYirCommunityRank(0)).toBeNull();
  });
});
