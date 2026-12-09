import { describe, expect, it } from 'vitest';
import {
  type ContinueWatchingChipIntl,
  toContinueWatchingChip,
} from './toContinueWatchingChip.ts';

const i18n: ContinueWatchingChipIntl = {
  remaining: (count) => `${count} left`,
  duration: (minutes) => `${minutes}m`,
  finale: () => 'Finale',
  lastOne: () => 'Last one',
  caughtUp: () => 'Caught up',
  seasonDone: (season) => `S${season} done`,
};

describe('util: toContinueWatchingChip', () => {
  it('should pair the episodes left with the time left', () => {
    expect(
      toContinueWatchingChip({
        remaining: 4,
        minutesLeft: 160,
        isFinale: false,
        season: 1,
        i18n,
      }),
    ).toEqual({ lead: '4 left', rest: '160m', isCaughtUp: false });
  });

  it('should drop the time left when there is none to show', () => {
    expect(
      toContinueWatchingChip({
        remaining: 3,
        minutesLeft: 0,
        isFinale: false,
        season: 1,
        i18n,
      }),
    ).toEqual({ lead: '3 left', rest: null, isCaughtUp: false });
  });

  it('should name the finale when it is the last episode left', () => {
    expect(
      toContinueWatchingChip({
        remaining: 1,
        minutesLeft: 51,
        isFinale: true,
        season: 2,
        i18n,
      }),
    ).toEqual({ lead: 'Finale', rest: null, isCaughtUp: false });
  });

  it('should say last one without repeating the runtime', () => {
    expect(
      toContinueWatchingChip({
        remaining: 1,
        minutesLeft: 51,
        isFinale: false,
        season: 2,
        i18n,
      }),
    ).toEqual({ lead: 'Last one', rest: null, isCaughtUp: false });
  });

  it('should mark the season done once nothing is left', () => {
    expect(
      toContinueWatchingChip({
        remaining: 0,
        minutesLeft: 0,
        isFinale: false,
        season: 3,
        i18n,
      }),
    ).toEqual({ lead: 'Caught up', rest: 'S3 done', isCaughtUp: true });
  });
});
