import { describe, expect, it } from 'vitest';
import { toSeasonalListParams } from './toSeasonalListParams.ts';

describe('toSeasonalListParams', () => {
  it('should pass server themes through as the theme param', () => {
    expect(
      toSeasonalListParams({ theme: 'christmas', feed: 'popular' }),
    ).toEqual({ theme: 'christmas' });
  });

  describe('new-year', () => {
    const now = new Date(2026, 11, 31, 20);
    const bestOf = { filter: { years: '2026', ratings: '75-100' } };

    it('should show the best rated titles of the ending year', () => {
      expect(
        toSeasonalListParams({ theme: 'new-year', feed: 'trending', now }),
      ).toEqual(bestOf);
      expect(
        toSeasonalListParams({ theme: 'new-year', feed: 'popular', now }),
      ).toEqual(bestOf);
    });

    it('should show what is coming in the new year', () => {
      expect(
        toSeasonalListParams({ theme: 'new-year', feed: 'anticipated', now }),
      ).toEqual({ filter: { years: '2027' } });
    });

    it('should keep the same years after midnight', () => {
      const afterMidnight = new Date(2027, 0, 1, 10);

      expect(
        toSeasonalListParams({
          theme: 'new-year',
          feed: 'popular',
          now: afterMidnight,
        }),
      ).toEqual(bestOf);
    });
  });
});
