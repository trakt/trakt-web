import { UpcomingEpisodesMappedMock } from '$mocks/data/calendars/mapped/UpcomingEpisodesMappedMock.ts';
import { UpcomingMoviesMappedMock } from '$mocks/data/calendars/mapped/UpcomingMoviesMappedMock.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { describe, expect, it } from 'vitest';
import { toPeekStack } from './toPeekStack.ts';

const episode = assertDefined(UpcomingEpisodesMappedMock.at(0), 'episode');
const movie = assertDefined(UpcomingMoviesMappedMock.at(0), 'movie');

describe('util: toPeekStack', () => {
  it('should use the show fanart for episodes and the movie fanart for movies', () => {
    const { cards } = toPeekStack([episode, movie]);

    expect(cards).toEqual([
      { key: episode.key, src: episode.show.cover.url.thumb },
      { key: movie.key, src: movie.cover.url.thumb },
    ]);
  });

  it('should deal three cards and count the rest', () => {
    const entries = Array.from({ length: 5 }, (_, index) => ({
      ...movie,
      key: `movie-${index}`,
    }));

    const { cards, remaining } = toPeekStack(entries);

    expect(cards.map((card) => card.key)).toEqual([
      'movie-0',
      'movie-1',
      'movie-2',
    ]);
    expect(remaining).toBe(2);
  });

  it('should count nothing extra when the row fits the deck', () => {
    expect(toPeekStack([movie]).remaining).toBe(0);
  });
});
