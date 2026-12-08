import type { ListItem } from '$lib/requests/models/ListItem.ts';
import { MovieMatrixMappedMock } from '$mocks/data/summary/movies/matrix/MovieMatrixMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toCleanupDeckItems } from './toCleanupDeckItems.ts';

const MOVIE = {
  id: 1,
  key: 'movie-1',
  type: 'movie',
  entry: MovieMatrixMappedMock,
  cleanupReasons: [{ type: 'taste' }],
} as unknown as ListItem;

const SHOW = {
  id: 2,
  key: 'show-2',
  type: 'show',
  entry: ShowSiloMappedMock,
  notes: 'Watch with Sam',
  cleanupReasons: [{ type: 'rating', rating: 52 }, { type: 'taste' }],
} as unknown as ListItem;

const WITHOUT_REASONS = {
  ...MOVIE,
  id: 3,
  key: 'movie-3',
  cleanupReasons: undefined,
} as unknown as ListItem;

const EMPTY_REASONS = {
  ...MOVIE,
  id: 4,
  key: 'movie-4',
  cleanupReasons: [],
} as unknown as ListItem;

const EPISODE = {
  id: 5,
  key: 'episode-5',
  type: 'episode',
  entry: { episode: {}, show: ShowSiloMappedMock },
  cleanupReasons: [{ type: 'taste' }],
} as unknown as ListItem;

describe('util: toCleanupDeckItems', () => {
  it('should keep the order the server returned', () => {
    const items = toCleanupDeckItems([SHOW, MOVIE]);

    expect(items.map(({ key }) => key)).toEqual(['show-2', 'movie-1']);
  });

  it('should leave out titles without a reason', () => {
    const items = toCleanupDeckItems([MOVIE, WITHOUT_REASONS, EMPTY_REASONS]);

    expect(items.map(({ key }) => key)).toEqual(['movie-1']);
  });

  it('should leave out anything that is not a movie or a show', () => {
    expect(toCleanupDeckItems([EPISODE])).toEqual([]);
  });

  it('should carry the media, the reasons and the removal target', () => {
    const [item] = toCleanupDeckItems([SHOW]);

    expect(item).toEqual({
      key: 'show-2',
      media: ShowSiloMappedMock,
      reasons: [{ type: 'rating', rating: 52 }, { type: 'taste' }],
      target: {
        type: 'show',
        id: ShowSiloMappedMock.id,
        title: ShowSiloMappedMock.title,
        notes: 'Watch with Sam',
      },
    });
  });

  it('should return an empty deck for an empty list', () => {
    expect(toCleanupDeckItems([])).toEqual([]);
  });
});
