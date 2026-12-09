import type {
  YirDetail,
  YirStats,
  YirStatsCategory,
} from '$lib/requests/models/YirDetail.ts';
import { MovieMatrixMappedMock } from '$mocks/data/summary/movies/matrix/MovieMatrixMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';

const stats = (total: number): YirStats => ({
  total,
  yearly: total,
  monthly: 0,
  weekly: 0,
  daily: 0,
});

type CategoryProps = {
  minutes: number;
  plays: number;
  ratings?: number;
  items?: number;
};

const category = ({
  minutes,
  plays,
  ratings = 0,
  items,
}: CategoryProps): YirStatsCategory => ({
  minutes: stats(minutes),
  playCounts: stats(plays),
  collectedCounts: stats(0),
  ratingsCounts: stats(ratings),
  commentsCounts: stats(0),
  itemsCount: items,
  distributions: {
    // Sun..Sat plays, a weekend-leaning viewer.
    days: [30, 10, 10, 10, 10, 10, 20],
    // Four active weeks in a row, a gap, then two more.
    weekly: [5, 5, 5, 5, 0, 5, 5, ...Array.from({ length: 45 }, () => 0)],
    monthly: [600, 1200, 300, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  },
});

/**
 * A small, readable YIR detail: 100 plays (80 episodes of Silo, 20 movie
 * plays of The Matrix), rated Silo 10 and The Matrix 4. Override any part.
 */
export function createYirDetail(overrides: Partial<YirDetail> = {}): YirDetail {
  return {
    stats: {
      all: {
        ...category({ minutes: 2100, plays: 100, ratings: 2 }),
        listsCounts: stats(1),
      },
      shows: category({ minutes: 1200, plays: 80, ratings: 1, items: 1 }),
      movies: category({ minutes: 900, plays: 20, ratings: 1, items: 1 }),
    },
    images: { cover: '', story: '' },
    firstWatched: {
      type: 'movie',
      watchedAt: new Date('2026-01-03T20:00:00.000Z'),
      entry: MovieMatrixMappedMock,
    },
    lastWatched: null,
    mostWatched: {
      shows: [{ plays: 80, minutes: 1200, entry: ShowSiloMappedMock }],
      movies: [{ plays: 20, minutes: 900, entry: MovieMatrixMappedMock }],
    },
    genres: {
      shows: {
        itemCount: 1,
        genres: [{ slug: 'drama', name: 'Drama', count: 1 }],
      },
      movies: {
        itemCount: 1,
        genres: [{ slug: 'action', name: 'Action', count: 1 }],
      },
    },
    networks: [{ id: 1, name: 'Apple TV', count: 1 }],
    studios: [],
    topRated: {
      shows: [{ rating: 10, entry: ShowSiloMappedMock }],
      movies: [{ rating: 4, entry: MovieMatrixMappedMock }],
    },
    countries: {
      shows: { countryCount: 1, countries: [{ code: 'us', count: 1 }] },
      movies: { countryCount: 1, countries: [{ code: 'us', count: 1 }] },
    },
    trends: {
      shows: [
        { month: 1, watchers: 10, watched: true, entry: ShowSiloMappedMock },
        { month: 2, watchers: 9, watched: false, entry: ShowSiloMappedMock },
      ],
      movies: [],
    },
    ...overrides,
  };
}
