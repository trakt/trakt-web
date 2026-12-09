import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import type { MediaCredit } from '$lib/requests/models/MediaCredits.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toPersonWatchedCount } from './toPersonWatchedCount.ts';

const movieCredit: MediaCredit = {
  type: 'cast',
  key: MovieHereticMappedMock.key,
  character: 'Sister Barnes',
  media: MovieHereticMappedMock,
};

const showCredit: MediaCredit = {
  type: 'cast',
  key: ShowSiloMappedMock.key,
  character: 'Juliette',
  media: ShowSiloMappedMock,
};

const watchedAt = new Date('2026-01-01T00:00:00.000Z');

const toHistory = ({
  hasMovie,
  episodes,
}: {
  hasMovie: boolean;
  episodes: number;
}): UserHistory => ({
  movies: new Map(
    hasMovie
      ? [
          [
            MovieHereticMappedMock.id,
            {
              id: MovieHereticMappedMock.id,
              plays: 2,
              watchedAt,
              watchedDates: [watchedAt, watchedAt],
            },
          ],
        ]
      : [],
  ),
  shows: new Map([
    [
      ShowSiloMappedMock.id,
      {
        id: ShowSiloMappedMock.id,
        watchedAt,
        watchedDates: [],
        playsPerSeason: new Map(),
        episodes: Array.from({ length: episodes }, (_, index) => ({
          season: 1,
          episodeId: index + 1,
          watchedAt,
          plays: 1,
        })),
      },
    ],
  ]),
});

describe('util: toPersonWatchedCount', () => {
  const credits = [movieCredit, showCredit];

  it('should count movies and shows with at least one play', () => {
    expect(
      toPersonWatchedCount({
        credits,
        history: toHistory({ hasMovie: true, episodes: 3 }),
        total: 37,
      }),
    ).to.deep.equal({ watched: 2, total: 37 });
  });

  it('should count a rewatched movie once', () => {
    expect(
      toPersonWatchedCount({
        credits: [movieCredit, movieCredit],
        history: toHistory({ hasMovie: true, episodes: 0 }),
        total: 37,
      }).watched,
    ).to.equal(1);
  });

  it('should not count a show without a watched episode', () => {
    expect(
      toPersonWatchedCount({
        credits,
        history: toHistory({ hasMovie: false, episodes: 0 }),
        total: 37,
      }).watched,
    ).to.equal(0);
  });

  it('should count nothing for a signed-out viewer', () => {
    expect(
      toPersonWatchedCount({ credits, history: null, total: 37 }),
    ).to.deep.equal({ watched: 0, total: 37 });
  });
});
