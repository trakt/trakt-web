import { YirDetailMappedMock } from '$mocks/data/users/mapped/YirDetailMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { deriveYirActivity } from './deriveYirActivity.ts';

const counts = (total: number) => ({
  total,
  yearly: total,
  monthly: 0,
  weekly: 0,
  daily: 0,
});

describe('util: deriveYirActivity', () => {
  it('should list ratings, comments and lists in order', () => {
    const activity = deriveYirActivity({
      ...YirDetailMappedMock.stats.all,
      ratingsCounts: counts(98),
      commentsCounts: counts(7),
      listsCounts: counts(2),
    });

    expect(activity).toEqual([
      { kind: 'ratings', count: 98 },
      { kind: 'comments', count: 7 },
      { kind: 'lists', count: 2 },
    ]);
  });

  it('should drop activity the user never did', () => {
    const activity = deriveYirActivity({
      ...YirDetailMappedMock.stats.all,
      ratingsCounts: counts(98),
      commentsCounts: counts(0),
      listsCounts: counts(0),
    });

    expect(activity).toEqual([{ kind: 'ratings', count: 98 }]);
  });
});
