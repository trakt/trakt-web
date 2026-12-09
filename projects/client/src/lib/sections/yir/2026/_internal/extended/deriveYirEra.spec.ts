import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';
import type { ActivityHistory } from '$lib/requests/queries/users/activityHistoryQuery.ts';
import { MAX_DATE } from '$lib/utils/constants.ts';
import { EpisodeSiloMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloMappedMock.ts';
import { MovieMatrixMappedMock } from '$mocks/data/summary/movies/matrix/MovieMatrixMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { deriveYirEra } from './deriveYirEra.ts';

const movie = (
  year: number,
  { id = 1, title = 'Movie' }: { id?: number; title?: string } = {},
): ActivityHistory => ({
  id: 1,
  key: `movie-${id}`,
  type: 'movie',
  watchedAt: new Date('2026-03-01T12:00:00.000Z'),
  movie: { ...MovieMatrixMappedMock, id, title, year },
});

const episode = ({
  airDate,
  showYear,
  show = ShowSiloMappedMock,
}: {
  airDate: Date;
  showYear: number;
  show?: MediaEntry;
}): ActivityHistory => ({
  id: 1,
  key: 'episode-1',
  type: 'episode',
  watchedAt: new Date('2026-03-01T12:00:00.000Z'),
  episode: { ...EpisodeSiloMappedMock, airDate },
  show: { ...ShowSiloMappedMock, ...show, year: showYear },
});

const repeat = <T>(item: T, times: number): ReadonlyArray<T> =>
  Array.from({ length: times }, () => item);

describe('util: deriveYirEra', () => {
  it('should return null without plays', () => {
    expect(deriveYirEra({ history: [] })).toBeNull();
  });

  it('should use the movie year', () => {
    const result = deriveYirEra({ history: [movie(1999)] });

    expect(result?.medianYear).toBe(1999);
    expect(result?.oldest.year).toBe(1999);
  });

  it('should use the year an episode aired, not the show year', () => {
    const result = deriveYirEra({
      history: [
        episode({ airDate: new Date('2024-05-10T12:00:00Z'), showYear: 2019 }),
      ],
    });

    expect(result?.years.map(({ year }) => year)).toEqual([2024]);
  });

  it('should fall back to the show year without a usable air date', () => {
    const result = deriveYirEra({
      history: [
        episode({ airDate: MAX_DATE, showYear: 2019 }),
        episode({ airDate: new Date(0), showYear: 2019 }),
        episode({ airDate: new Date('invalid'), showYear: 2019 }),
      ],
    });

    expect(result?.years).toHaveLength(1);
    expect(result?.years.at(0)?.year).toBe(2019);
    expect(result?.years.at(0)?.count).toBe(3);
  });

  it('should ignore plays without a valid year', () => {
    const result = deriveYirEra({ history: [movie(0), movie(2010)] });

    expect(result?.years.map(({ year }) => year)).toEqual([2010]);
  });

  it('should weight the median year by plays', () => {
    const result = deriveYirEra({
      history: [
        ...repeat(movie(1999, { id: 1 }), 1),
        ...repeat(movie(2020, { id: 2 }), 2),
        ...repeat(movie(2023, { id: 3 }), 6),
      ],
    });

    expect(result?.medianYear).toBe(2023);
    expect(result?.oldest.year).toBe(1999);
    expect(result?.shareAtOrBefore).toBe(1);
  });

  it('should span every year between the oldest and the newest', () => {
    const result = deriveYirEra({
      history: [movie(2000, { id: 1 }), ...repeat(movie(2002, { id: 2 }), 3)],
    });

    expect(result?.years.map(({ year, count }) => ({ year, count }))).toEqual([
      { year: 2000, count: 1 },
      { year: 2001, count: 0 },
      { year: 2002, count: 3 },
    ]);
  });

  it('should group titles per year with play counts, most played first', () => {
    const result = deriveYirEra({
      history: [
        movie(2002, { id: 1, title: 'Beta' }),
        movie(2002, { id: 2, title: 'Alpha' }),
        ...repeat(movie(2002, { id: 3, title: 'Zulu' }), 3),
        movie(2000, { id: 4, title: 'Old' }),
      ],
    });

    expect(result?.years.at(1)?.titles).toEqual([]);
    expect(
      result?.years
        .at(2)
        ?.titles.map(({ entry, plays }) => [entry.title, plays]),
    ).toEqual([
      ['Zulu', 3],
      ['Alpha', 1],
      ['Beta', 1],
    ]);
  });

  it('should let the show stand for its episodes in a year', () => {
    const result = deriveYirEra({
      history: repeat(
        episode({ airDate: new Date('2026-02-01T12:00:00Z'), showYear: 2019 }),
        4,
      ),
    });

    expect(result?.years.at(0)?.titles).toHaveLength(1);
    expect(result?.years.at(0)?.titles.at(0)?.plays).toBe(4);
    expect(result?.years.at(0)?.titles.at(0)?.entry.id).toBe(
      ShowSiloMappedMock.id,
    );
  });

  it('should stop at the year that reaches half of the plays', () => {
    const result = deriveYirEra({
      history: [
        ...repeat(movie(2010, { id: 1 }), 5),
        ...repeat(movie(2020, { id: 2 }), 5),
      ],
    });

    expect(result?.medianYear).toBe(2010);
    expect(result?.shareAtOrBefore).toBe(0.5);
  });
});
