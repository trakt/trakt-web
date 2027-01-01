import { MAX_DATE } from '$lib/utils/constants.ts';
import { describe, expect, it } from 'vitest';
import { toRecapEnding } from './toRecapEnding.ts';

const now = new Date('2027-01-01');
const toNext = (aired: number, airDate: Date) => ({
  number: 2,
  airDate,
  episodes: { count: 10, aired },
});

describe('util: toRecapEnding', () => {
  it('should offer the next season once it airs', () => {
    expect(
      toRecapEnding({
        status: 'returning series',
        seasons: [toNext(1, new Date('2026-12-01'))],
        season: 1,
        now,
      }),
    ).toEqual({ kind: 'ready', season: 2 });
  });

  it('should name the date of a season that is on its way', () => {
    const date = new Date('2027-07-09');

    expect(
      toRecapEnding({
        status: 'returning series',
        seasons: [toNext(0, date)],
        season: 1,
        now,
      }),
    ).toEqual({ kind: 'dated', season: 2, date });
  });

  it('should not name a date nobody knows', () => {
    expect(
      toRecapEnding({
        status: 'returning series',
        seasons: [toNext(0, new Date(MAX_DATE))],
        season: 1,
        now,
      }),
    ).toEqual({ kind: 'undated' });
  });

  it.each(['ended', 'canceled'] as const)(
    'should close a show that %s',
    (status) => {
      expect(toRecapEnding({ status, seasons: [], season: 1, now })).toEqual({
        kind: 'finished',
      });
    },
  );
});
