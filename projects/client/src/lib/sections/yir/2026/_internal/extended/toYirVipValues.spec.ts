import { YirDetailMappedMock } from '$mocks/data/users/mapped/YirDetailMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toYirVipValues } from './toYirVipValues.ts';

describe('util: toYirVipValues', () => {
  it('should read the metrics from the stats', () => {
    const { all, shows, movies } = YirDetailMappedMock.stats;
    const values = toYirVipValues({ detail: YirDetailMappedMock, streak: 12 });

    expect(values).toEqual({
      hours: all.minutes.total / 60,
      plays: all.playCounts.total,
      ...(shows.itemsCount === undefined ? {} : { shows: shows.itemsCount }),
      ...(movies.itemsCount === undefined ? {} : { movies: movies.itemsCount }),
      ratings: all.ratingsCounts.total,
      streak: 12,
    });
  });

  it('should skip the streak without a persona result', () => {
    const values = toYirVipValues({
      detail: YirDetailMappedMock,
      streak: null,
    });

    expect(values).not.toHaveProperty('streak');
  });
});
