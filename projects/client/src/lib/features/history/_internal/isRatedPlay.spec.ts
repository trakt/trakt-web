import type { UserRatings } from '$lib/features/auth/queries/currentUserRatingsQuery.ts';
import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';
import { EpisodeActivityHistoryMappedMock } from '$mocks/data/users/mapped/EpisodeActivityHistoryMappedMock.ts';
import { MovieActivityHistoryMappedMock } from '$mocks/data/users/mapped/MovieActivityHistoryMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { filterUnratedPlays } from './filterUnratedPlays.ts';
import { isRatedPlay } from './isRatedPlay.ts';

const [episodePlay] = EpisodeActivityHistoryMappedMock as [HistoryEntry];
const [moviePlay] = MovieActivityHistoryMappedMock as [HistoryEntry];

const rating = (id: number) => ({ id, rating: 8, ratedAt: new Date() });

function toRatings({
  movies = [],
  shows = [],
  episodes = [],
}: {
  movies?: number[];
  shows?: number[];
  episodes?: number[];
}): UserRatings {
  const toMap = (ids: number[]) => new Map(ids.map((id) => [id, rating(id)]));

  return {
    movies: toMap(movies),
    shows: toMap(shows),
    seasons: new Map(),
    episodes: toMap(episodes),
  };
}

const episodeId = episodePlay.type === 'episode' ? episodePlay.episode.id : 0;
const showId = episodePlay.type === 'episode' ? episodePlay.show.id : 0;
const movieId = moviePlay.type === 'movie' ? moviePlay.movie.id : 0;

describe('util: isRatedPlay', () => {
  it('should treat a rated episode as rated', () => {
    const ratings = toRatings({ episodes: [episodeId] });

    expect(isRatedPlay({ entry: episodePlay, ratings })).toBe(true);
  });

  it('should treat an unrated episode as unrated', () => {
    expect(isRatedPlay({ entry: episodePlay, ratings: toRatings({}) })).toBe(
      false,
    );
  });

  it('should not count a show rating as an episode rating', () => {
    const ratings = toRatings({ shows: [showId] });

    expect(isRatedPlay({ entry: episodePlay, ratings })).toBe(false);
  });

  it('should check movies against movie ratings', () => {
    expect(
      isRatedPlay({
        entry: moviePlay,
        ratings: toRatings({ movies: [movieId] }),
      }),
    ).toBe(true);
    expect(isRatedPlay({ entry: moviePlay, ratings: toRatings({}) })).toBe(
      false,
    );
  });

  it('should flag nothing while ratings are loading', () => {
    expect(isRatedPlay({ entry: moviePlay, ratings: undefined })).toBe(true);
  });
});

describe('util: filterUnratedPlays', () => {
  const ratings = toRatings({ movies: [movieId] });
  const isRated = (entry: HistoryEntry) => isRatedPlay({ entry, ratings });

  it('should keep only plays the user has not rated', () => {
    expect(filterUnratedPlays([episodePlay, moviePlay], isRated)).toEqual([
      episodePlay,
    ]);
  });

  it('should return an empty list when everything is rated', () => {
    expect(filterUnratedPlays([moviePlay], isRated)).toEqual([]);
  });

  it('should keep repeat plays of the same unrated title', () => {
    expect(
      filterUnratedPlays([episodePlay, episodePlay], isRated),
    ).toHaveLength(2);
  });
});
