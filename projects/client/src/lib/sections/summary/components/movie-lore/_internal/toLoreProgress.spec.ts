import type { LoreMovie } from '$lib/requests/models/LoreMovie.ts';
import type { LoreShow } from '$lib/requests/models/LoreShow.ts';
import { describe, expect, it } from 'vitest';
import { toLoreProgress } from './toLoreProgress.ts';
import { toLoreTitleState } from './toLoreTitleState.ts';
import { toLoreTitles } from './toLoreTitles.ts';

function movie(id: number): LoreMovie {
  return {
    id,
    slug: `movie-${id}`,
    title: `Movie ${id}`,
    year: 2000 + id,
    poster: null,
  };
}

function show(id: number): LoreShow {
  return {
    id,
    slug: `show-${id}`,
    title: `Show ${id}`,
    year: 2000 + id,
    poster: null,
  };
}

const EARLIER = [movie(1), movie(2), movie(3), movie(4)];

function progressOf({
  earlier,
  mustWatchIds,
  watchedIds,
  mustWatchShows = [],
  watchedShowIds = new Set<number>(),
}: {
  earlier: ReadonlyArray<LoreMovie>;
  mustWatchIds: ReadonlySet<number>;
  watchedIds: ReadonlySet<number>;
  mustWatchShows?: ReadonlyArray<LoreShow>;
  watchedShowIds?: ReadonlySet<number>;
}) {
  const watchFirst = {
    verdict: 'required' as const,
    note: '',
    movies: [...mustWatchIds].map(movie),
    shows: [...mustWatchShows],
  };

  return toLoreProgress(
    toLoreTitles({
      watchFirst,
      earlier: [...earlier],
      previouslyShows: [],
      state: toLoreTitleState({ watchFirst, watchedIds, watchedShowIds }),
    }),
  );
}

describe('util: toLoreProgress', () => {
  it('should split the earlier films into must-watch and optional', () => {
    const progress = progressOf({
      earlier: EARLIER,
      mustWatchIds: new Set([2, 4]),
      watchedIds: new Set(),
    });

    expect(progress.mustWatch.steps.map(({ id }) => id)).to.deep.equal([2, 4]);
    expect(progress.optional.steps.map(({ id }) => id)).to.deep.equal([1, 3]);
  });

  it('should count what the viewer has seen in each group', () => {
    const progress = progressOf({
      earlier: EARLIER,
      mustWatchIds: new Set([2, 4]),
      watchedIds: new Set([1, 2, 99]),
    });

    expect(progress.mustWatch).to.deep.equal({
      steps: [
        { id: 2, type: 'movie', isSeen: true },
        { id: 4, type: 'movie', isSeen: false },
      ],
      seenCount: 1,
      totalCount: 2,
    });
    expect(progress.optional.seenCount).toBe(1);
    expect(progress.optional.totalCount).toBe(2);
  });

  it('should list the must-watch films that are not seen yet in release order', () => {
    const progress = progressOf({
      earlier: EARLIER,
      mustWatchIds: new Set([1, 3, 4]),
      watchedIds: new Set([3]),
    });

    expect(progress.unseenMustWatch).to.deep.equal([EARLIER[0], EARLIER[3]]);
  });

  it('should have nothing left once every must-watch film is seen', () => {
    const progress = progressOf({
      earlier: EARLIER,
      mustWatchIds: new Set([1]),
      watchedIds: new Set([1]),
    });

    expect(progress.unseenMustWatch).to.deep.equal([]);
  });

  it('should treat every film as optional without must-watch films', () => {
    const progress = progressOf({
      earlier: EARLIER,
      mustWatchIds: new Set(),
      watchedIds: new Set([1]),
    });

    expect(progress.mustWatch.totalCount).toBe(0);
    expect(progress.optional.totalCount).toBe(4);
  });

  it('should ignore must-watch ids that are not earlier films', () => {
    const progress = progressOf({
      earlier: EARLIER,
      mustWatchIds: new Set([99]),
      watchedIds: new Set(),
    });

    expect(progress.mustWatch.totalCount).toBe(0);
  });

  it('should handle a movie without earlier films', () => {
    expect(
      progressOf({
        earlier: [],
        mustWatchIds: new Set(),
        watchedIds: new Set([1]),
      }),
    ).to.deep.equal({
      mustWatch: { steps: [], seenCount: 0, totalCount: 0 },
      optional: { steps: [], seenCount: 0, totalCount: 0 },
      unseenMustWatch: [],
    });
  });

  it('should count the must-watch shows after the must-watch films', () => {
    const progress = progressOf({
      earlier: EARLIER,
      mustWatchIds: new Set([2]),
      watchedIds: new Set([2]),
      mustWatchShows: [show(10), show(11)],
      watchedShowIds: new Set([11]),
    });

    expect(progress.mustWatch).to.deep.equal({
      steps: [
        { id: 2, type: 'movie', isSeen: true },
        { id: 10, type: 'show', isSeen: false },
        { id: 11, type: 'show', isSeen: true },
      ],
      seenCount: 2,
      totalCount: 3,
    });
    expect(progress.optional.totalCount).toBe(3);
  });

  it('should not read a watched film as a watched show with the same id', () => {
    const progress = progressOf({
      earlier: [],
      mustWatchIds: new Set(),
      watchedIds: new Set([5]),
      mustWatchShows: [show(5)],
      watchedShowIds: new Set(),
    });

    expect(progress.mustWatch.seenCount).toBe(0);
    expect(progress.mustWatch.totalCount).toBe(1);
  });

  it('should keep the shows out of the films left for the watchlist', () => {
    const progress = progressOf({
      earlier: EARLIER,
      mustWatchIds: new Set([1]),
      watchedIds: new Set(),
      mustWatchShows: [show(10)],
    });

    expect(progress.unseenMustWatch).to.deep.equal([EARLIER[0]]);
  });

  it('should leave the progress as it is when no show is must-watch', () => {
    const input = {
      earlier: EARLIER,
      mustWatchIds: new Set([2, 4]),
      watchedIds: new Set([2]),
    };

    expect(
      progressOf({
        ...input,
        mustWatchShows: [],
        watchedShowIds: new Set(),
      }),
    ).to.deep.equal(progressOf(input));
  });
});
