import type { LoreMovie } from '$lib/requests/models/LoreMovie.ts';
import type { MovieLore } from '$lib/requests/models/MovieLore.ts';
import { describe, expect, it } from 'vitest';
import { toLoreTitleState } from './_internal/toLoreTitleState.ts';
import { toLoreTitles } from './_internal/toLoreTitles.ts';
import { toWatchFirstTitles } from './toWatchFirstTitles.ts';

function title(id: number, year: number | null): LoreMovie {
  return { id, slug: `title-${id}`, title: `Title ${id}`, year, poster: null };
}

const NONE = new Set<number>();

function toKeys(titles: ReadonlyArray<{ key: string }>) {
  return titles.map(({ key }) => key);
}

type WatchFirstTitlesInput = {
  watchFirst: NonNullable<MovieLore['watchFirst']>;
  earlier: MovieLore['earlier'];
  previouslyShows: MovieLore['previouslyShows'];
  watchedIds: ReadonlySet<number>;
  watchedShowIds: ReadonlySet<number>;
};

function toWatchFirst({
  watchFirst,
  earlier,
  previouslyShows,
  watchedIds,
  watchedShowIds,
}: WatchFirstTitlesInput) {
  return toWatchFirstTitles(
    toLoreTitles({
      watchFirst,
      earlier,
      previouslyShows,
      state: toLoreTitleState({ watchFirst, watchedIds, watchedShowIds }),
    }),
  );
}

describe('toWatchFirstTitles', () => {
  const films = [title(1, 2018), title(2, 2019), title(3, 2021)];

  it('should keep must-watch films and shows in release order', () => {
    const { mustWatch } = toWatchFirst({
      watchFirst: {
        verdict: 'required',
        note: '',
        movies: [films[0], films[2]],
        shows: [title(10, 2020)],
      },
      earlier: films,
      previouslyShows: [],
      watchedIds: NONE,
      watchedShowIds: NONE,
    });

    expect(toKeys(mustWatch)).toEqual(['movie-1', 'show-10', 'movie-3']);
  });

  it('should put the film first when a show shares its year', () => {
    const { mustWatch } = toWatchFirst({
      watchFirst: {
        verdict: 'required',
        note: '',
        movies: [films[1]],
        shows: [title(10, 2019)],
      },
      earlier: films,
      previouslyShows: [],
      watchedIds: NONE,
      watchedShowIds: NONE,
    });

    expect(toKeys(mustWatch)).toEqual(['movie-2', 'show-10']);
  });

  it('should pick the first unseen must-watch title as up next', () => {
    const { nextUp, seenCount } = toWatchFirst({
      watchFirst: {
        verdict: 'required',
        note: '',
        movies: [films[0], films[2]],
        shows: [title(10, 2020)],
      },
      earlier: films,
      previouslyShows: [],
      watchedIds: new Set([1]),
      watchedShowIds: NONE,
    });

    expect(nextUp?.key).toBe('show-10');
    expect(seenCount).toBe(1);
  });

  it('should not read a watched film as a watched show with the same id', () => {
    const { mustWatch } = toWatchFirst({
      watchFirst: {
        verdict: 'required',
        note: '',
        movies: [films[0]],
        shows: [title(1, 2020)],
      },
      earlier: films,
      previouslyShows: [],
      watchedIds: new Set([1]),
      watchedShowIds: NONE,
    });

    expect(mustWatch.map(({ isSeen }) => isSeen)).toEqual([true, false]);
  });

  it('should have no up next once every must-watch title is seen', () => {
    const { nextUp, seenCount } = toWatchFirst({
      watchFirst: {
        verdict: 'required',
        note: '',
        movies: [films[0]],
        shows: [title(10, 2020)],
      },
      earlier: films,
      previouslyShows: [],
      watchedIds: new Set([1]),
      watchedShowIds: new Set([10]),
    });

    expect(nextUp).toBeUndefined();
    expect(seenCount).toBe(2);
  });

  it('should take optional titles from the earlier films and the shows outside the must-watch list', () => {
    const { optional } = toWatchFirst({
      watchFirst: {
        verdict: 'helpful',
        note: '',
        movies: [films[0]],
        shows: [title(10, 2020)],
      },
      earlier: films,
      previouslyShows: [
        { show: title(10, 2020), summary: '' },
        { show: title(11, 2018), summary: '' },
      ],
      watchedIds: NONE,
      watchedShowIds: NONE,
    });

    expect(toKeys(optional)).toEqual(['show-11', 'movie-2', 'movie-3']);
  });

  it('should have no optional titles when every earlier film is must-watch', () => {
    const { optional } = toWatchFirst({
      watchFirst: {
        verdict: 'required',
        note: '',
        movies: films,
        shows: [],
      },
      earlier: films,
      previouslyShows: [],
      watchedIds: NONE,
      watchedShowIds: NONE,
    });

    expect(optional).toEqual([]);
  });
});
