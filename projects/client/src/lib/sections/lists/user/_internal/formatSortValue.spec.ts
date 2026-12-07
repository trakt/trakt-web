import { mergeOverlay } from '$lib/features/intl-overlay/_internal/mergeOverlay.ts';
import { listItemTargets } from '$lib/features/intl-overlay/listItemTargets.ts';
import type { BulkIntl } from '$lib/requests/models/BulkIntl.ts';
import type { ListItem } from '$lib/requests/models/ListItem.ts';
import { describe, expect, it } from 'vitest';
import { MAX_DATE } from '$lib/utils/constants.ts';
import {
  formatSortValue,
  groupByReleased,
  type SortInput,
} from './formatSortValue.ts';

function localize(item: ListItem, intl: Partial<BulkIntl>) {
  const [localized] = mergeOverlay(
    [item],
    { movie: new Map(), show: new Map(), episode: new Map(), ...intl },
    { getTargets: listItemTargets },
  );

  return localized;
}

describe('formatSortValue', () => {
  describe('sortBy: for_you', () => {
    it('should not return a value', () => {
      const movieItem = {
        type: 'movie',
        entry: { runtime: 120 },
      } as unknown as ListItem;

      expect(formatSortValue(movieItem, 'for_you')).toBeUndefined();
    });
  });

  describe('sortBy: cleanup', () => {
    it('should not return a value', () => {
      const movieItem = {
        type: 'movie',
        entry: { runtime: 120 },
      } as unknown as ListItem;

      expect(formatSortValue(movieItem, 'cleanup')).toBeUndefined();
    });
  });

  describe('sortBy: added', () => {
    it('should return formatted listedAt date', () => {
      const listItem = {
        listedAt: new Date('2023-01-01T00:00:00.000Z'),
      } as unknown as ListItem;

      expect(formatSortValue(listItem, 'added')).toBe('Jan 1, 2023');
    });
  });

  describe('sortBy: runtime', () => {
    it('should calculate runtime for show', () => {
      const showItem = {
        type: 'show',
        entry: {
          totalRuntime: 300,
        },
      } as unknown as ListItem;

      expect(formatSortValue(showItem, 'runtime')).toBe('5h');
    });

    it('should calculate runtime for movie', () => {
      const movieItem = {
        type: 'movie',
        entry: { runtime: 120 },
      } as unknown as ListItem;
      expect(formatSortValue(movieItem, 'runtime')).toBe('2h');
    });

    it('should calculate runtime for episode', () => {
      const episodeItem = {
        type: 'episode',
        entry: {
          episode: { runtime: 45 },
        },
      } as unknown as ListItem;
      expect(formatSortValue(episodeItem, 'runtime')).toBe('45m');
    });
  });

  describe('sortBy: released', () => {
    it('should return formatted airDate if valid date', () => {
      const validDateItem = {
        type: 'movie',
        entry: { airDate: new Date('2023-02-01') },
      } as unknown as ListItem;
      expect(formatSortValue(validDateItem, 'released')).toBe('Feb 1, 2023');
    });

    it('should return TBA if max date', () => {
      const maxDateItem = {
        type: 'movie',
        entry: { airDate: MAX_DATE },
      } as unknown as ListItem;
      expect(formatSortValue(maxDateItem, 'released')).toBe('TBA');
    });
  });

  describe('sortBy: percentage', () => {
    it('should return formatted rating if rating exists', () => {
      const ratedItem = {
        type: 'movie',
        entry: { rating: 0.7 },
      } as unknown as ListItem;
      expect(formatSortValue(ratedItem, 'percentage')).toBe('70%');
    });

    it('should return undefined if rating is missing', () => {
      const unratedItem = {
        type: 'movie',
        entry: { rating: null },
      } as unknown as ListItem;
      expect(formatSortValue(unratedItem, 'percentage')).toBeUndefined();
    });
  });

  describe('sortBy: my_rating', () => {
    const item = {
      type: 'movie',
      entry: { id: 1 },
    } as unknown as ListItem;

    it('should return formatted user rating when provided', () => {
      expect(formatSortValue(item, 'my_rating', 8)).toBe('4');
    });

    it('should return undefined when user rating is missing', () => {
      expect(formatSortValue(item, 'my_rating')).toBeUndefined();
    });
  });

  describe('sortBy: title', () => {
    it('should return first letter of movie title', () => {
      const movieItem = {
        type: 'movie',
        entry: { title: 'Inception' },
      } as unknown as ListItem;
      expect(formatSortValue(movieItem, 'title')).toBe('I');
    });

    it('should return first letter of show title', () => {
      const showItem = {
        type: 'show',
        entry: { title: 'Breaking Bad' },
      } as unknown as ListItem;
      expect(formatSortValue(showItem, 'title')).toBe('B');
    });

    it('should return first letter of episode title', () => {
      const episodeItem = {
        type: 'episode',
        entry: {
          episode: { title: 'Ozymandias' },
          show: { title: 'Breaking Bad' },
        },
      } as unknown as ListItem;
      expect(formatSortValue(episodeItem, 'title')).toBe('O');
    });

    it('should ignore a leading article for season show titles', () => {
      const seasonItem = {
        type: 'season',
        entry: {
          season: { number: 1 },
          show: { title: 'The Wire' },
        },
      } as unknown as ListItem;
      expect(formatSortValue(seasonItem, 'title')).toBe('W');
    });

    it('should ignore a leading article for show titles', () => {
      const showItem = {
        type: 'show',
        entry: { title: 'The Boys' },
      } as unknown as ListItem;
      expect(formatSortValue(showItem, 'title')).toBe('B');
    });

    it('should group a localized item by its canonical title', () => {
      const showItem = {
        type: 'show',
        id: 1,
        entry: { id: 1, title: 'The Boys' },
      } as unknown as ListItem;

      const localized = localize(showItem, {
        show: new Map([[1, 'Los Muchachos']]),
      });

      expect(formatSortValue(localized, 'title')).toBe('B');
    });

    it('should not strip a leading article from a localized title', () => {
      const movieItem = {
        type: 'movie',
        id: 2,
        entry: { id: 2, title: 'Blindsided' },
      } as unknown as ListItem;

      const localized = localize(movieItem, {
        movie: new Map([[2, 'A ciegas']]),
      });

      expect(formatSortValue(localized, 'title')).toBe('B');
    });

    it('should ignore a leading article for episode titles', () => {
      const episodeItem = {
        type: 'episode',
        entry: {
          episode: { title: 'The Blackout' },
          show: { title: 'Friends' },
        },
      } as unknown as ListItem;

      expect(formatSortValue(episodeItem, 'title')).toBe('B');
    });

    it('should ignore a leading article for favorited items', () => {
      const favoritedItem = {
        favoritedAt: new Date('2023-01-01T00:00:00.000Z'),
        item: { title: 'The Wire' },
      } as unknown as SortInput;

      expect(formatSortValue(favoritedItem, 'title')).toBe('W');
    });

    it('should ignore a leading article for progress entries', () => {
      const progressItem = {
        type: 'watched',
        show: { title: 'The Boys' },
      } as unknown as SortInput;

      expect(formatSortValue(progressItem, 'title')).toBe('B');
    });
  });

  describe('groupByReleased', () => {
    it('should return release year if valid date', () => {
      const validDateItem = {
        type: 'movie',
        entry: { airDate: new Date('2023-02-01') },
      } as unknown as ListItem;
      expect(groupByReleased(validDateItem)).toBe('2023');
    });

    it('should return TBA if max date', () => {
      const maxDateItem = {
        type: 'movie',
        entry: { airDate: MAX_DATE },
      } as unknown as ListItem;
      expect(groupByReleased(maxDateItem)).toBe('TBA');
    });
  });

  describe('sortBy: rank', () => {
    it('should return formatted rank', () => {
      const listItem = {
        rank: 3,
      } as unknown as ListItem;

      expect(formatSortValue(listItem, 'rank')).toBe('#3');
    });
  });
});
