import { describe, expect, it } from 'vitest';
import { toHistoryPlayMenuGroups } from './toHistoryPlayMenuGroups.ts';

describe('util: toHistoryPlayMenuGroups', () => {
  it('should offer every item for a single play', () => {
    expect(toHistoryPlayMenuGroups({ playCount: 1, isLive: false })).toEqual([
      ['note'],
      ['comment', 'list', 'watchlist'],
      ['change-date'],
      ['remove'],
    ]);
  });

  it('should hide the per-play items for a stack', () => {
    expect(toHistoryPlayMenuGroups({ playCount: 3, isLive: false })).toEqual([
      ['watchlist'],
      ['remove'],
    ]);
  });

  it('should hide remove for the live play', () => {
    expect(toHistoryPlayMenuGroups({ playCount: 1, isLive: true })).toEqual([
      ['note'],
      ['comment', 'list', 'watchlist'],
      ['change-date'],
    ]);
  });
});
