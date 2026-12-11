import { describe, expect, it } from 'vitest';
import { toHistoryPlayMenuGroups } from './toHistoryPlayMenuGroups.ts';

describe('util: toHistoryPlayMenuGroups', () => {
  it('should offer every item for a single play', () => {
    expect(toHistoryPlayMenuGroups({ playCount: 1, isLive: false })).toEqual([
      ['share', 'note'],
      ['comment', 'list', 'watchlist'],
      ['change-date'],
      ['remove'],
    ]);
  });

  it('should hide the per-play items for a stack', () => {
    expect(toHistoryPlayMenuGroups({ playCount: 3, isLive: false })).toEqual([
      ['share'],
      ['watchlist'],
      ['remove'],
    ]);
  });

  it('should hide remove for the live play', () => {
    expect(toHistoryPlayMenuGroups({ playCount: 1, isLive: true })).toEqual([
      ['share', 'note'],
      ['comment', 'list', 'watchlist'],
      ['change-date'],
    ]);
  });

  it('should skip the items the row already shows as icons', () => {
    expect(
      toHistoryPlayMenuGroups({
        playCount: 1,
        isLive: false,
        inlineItems: ['share', 'note', 'comment'],
      }),
    ).toEqual([['list', 'watchlist'], ['change-date'], ['remove']]);
  });
});
