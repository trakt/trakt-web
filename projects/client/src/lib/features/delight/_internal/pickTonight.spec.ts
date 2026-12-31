import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { pickTonight } from './pickTonight.ts';

const entry = (id: number) => ({
  ...MovieHereticMappedMock,
  id,
  key: `movie-${id}` as const,
});
const withoutPoster = (id: number) =>
  ({
    ...entry(id),
    poster: { url: { medium: '', thumb: '' } },
  }) as unknown as ReturnType<typeof entry>;

const toIds = (entries: ReturnType<typeof pickTonight>) =>
  entries.map(({ id }) => id);

const pick = (
  waiting: ReturnType<typeof entry>[],
  shown: ReturnType<typeof entry>[] = [],
) => toIds(pickTonight({ waiting, shown }));

describe('util: pickTonight', () => {
  it('should pick the first three titles in the given order', () => {
    expect(pick([1, 2, 3, 4].map(entry))).toEqual([1, 2, 3]);
  });

  it('should leave out titles that Start Watching already shows', () => {
    expect(pick([1, 2, 3, 4, 5].map(entry), [2, 3].map(entry))).toEqual([
      1, 4, 5,
    ]);
  });

  it('should pick nothing when Start Watching shows the whole watchlist', () => {
    expect(pick([1, 2].map(entry), [2, 1].map(entry))).toEqual([]);
  });

  it('should skip titles without a poster', () => {
    expect(pick([withoutPoster(1), entry(2), entry(3), entry(4)])).toEqual([
      2, 3, 4,
    ]);
  });

  it('should return what is there when few titles are left', () => {
    expect(pick([entry(1)])).toEqual([1]);
    expect(pick([])).toEqual([]);
  });
});
