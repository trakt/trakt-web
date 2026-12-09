import { MovieMatrixMappedMock } from '$mocks/data/summary/movies/matrix/MovieMatrixMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { pickYirGuessOptions } from './pickYirGuessOptions.ts';

const item = (title: string, minutes: number, plays = 1) => ({
  plays,
  minutes,
  entry: { ...ShowSiloMappedMock, key: `show-${title}`, title },
});

describe('util: pickYirGuessOptions', () => {
  const mostWatched = {
    shows: [item('Zed', 500), item('Alpha', 200), item('Mid', 300)],
    movies: [
      {
        plays: 5,
        minutes: 50,
        entry: { ...MovieMatrixMappedMock, key: 'movie-matrix' },
      },
    ],
  };
  const revealedKey = 'show-Zed';

  it('should ask for the runner-up after the revealed title', () => {
    expect(pickYirGuessOptions({ mostWatched, revealedKey })?.answerKey).toBe(
      'show-Mid',
    );
  });

  it('should never offer the revealed title', () => {
    const keys = pickYirGuessOptions({ mostWatched, revealedKey })?.options.map(
      ({ entry }) => entry.key,
    );

    expect(keys).toHaveLength(3);
    expect(keys).not.toContain(revealedKey);
  });

  it('should order options by title, not by rank', () => {
    const titles = pickYirGuessOptions({
      mostWatched,
      revealedKey,
    })?.options.map(({ entry }) => entry.title);

    expect(titles).toEqual(titles?.toSorted((a, b) => a.localeCompare(b)));
  });

  it('should rank by time watched, not by plays', () => {
    const answer = pickYirGuessOptions({
      mostWatched: {
        shows: [item('Zed', 500), item('Long', 300, 5), item('Many', 200, 40)],
        movies: mostWatched.movies,
      },
      revealedKey,
    })?.answerKey;

    expect(answer).toBe('show-Long');
  });

  it('should return null when the runner-up is tied', () => {
    const tied = {
      shows: [item('Zed', 500), item('Alpha', 300), item('Mid', 300)],
      movies: mostWatched.movies,
    };

    expect(pickYirGuessOptions({ mostWatched: tied, revealedKey })).toBeNull();
  });

  it('should return null with fewer than three titles left', () => {
    expect(
      pickYirGuessOptions({
        mostWatched: { shows: mostWatched.shows, movies: [] },
        revealedKey,
      }),
    ).toBeNull();
  });
});
