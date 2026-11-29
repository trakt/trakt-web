import { MovieLorePublicMappedMock } from '$mocks/data/summary/movie-lore/mapped/MovieLorePublicMappedMock.ts';
import { MovieLoreVipMappedMock } from '$mocks/data/summary/movie-lore/mapped/MovieLoreVipMappedMock.ts';
import { MovieLorePublicResponseMock } from '$mocks/data/summary/movie-lore/response/MovieLorePublicResponseMock.ts';
import { MovieLoreVipResponseMock } from '$mocks/data/summary/movie-lore/response/MovieLoreVipResponseMock.ts';
import { describe, expect, it } from 'vitest';
import { mapToMovieLore } from './mapToMovieLore.ts';

describe('mapper: mapToMovieLore', () => {
  it('should map the full lore with relative person links', () => {
    expect(mapToMovieLore(MovieLoreVipResponseMock)).to.deep.equal(
      MovieLoreVipMappedMock,
    );
  });

  it('should map the free shape to empty lore and the locked counts', () => {
    expect(mapToMovieLore(MovieLorePublicResponseMock)).to.deep.equal(
      MovieLorePublicMappedMock,
    );
  });

  it('should leave a film without a poster or year blank', () => {
    const movie = { id: 1, slug: 'x', title: 'X' };
    const mapped = mapToMovieLore({
      ...MovieLorePublicResponseMock,
      watchFirst: null,
      earlier: [movie],
    });

    expect(mapped?.earlier).to.deep.equal([
      { id: 1, slug: 'x', title: 'X', year: null, poster: null },
    ]);
  });

  it('should map the must-watch shows and the shows of the recap with show posters', () => {
    const show = {
      id: 7,
      slug: 'seven',
      title: 'Seven',
      year: 2012,
      poster: 'x',
    };
    const mapped = mapToMovieLore({
      ...MovieLoreVipResponseMock,
      watchFirst: {
        verdict: 'helpful',
        note: 'Watch it first.',
        movies: [],
        shows: [show],
      },
      previouslyShows: [
        { show, summary: 'Seven [Ann](https://app.trakt.tv/people/ann)' },
      ],
    });
    const expected = {
      id: 7,
      slug: 'seven',
      title: 'Seven',
      year: 2012,
      poster: 'https://media.trakt.tv/shows/7/thumb/poster.webp',
    };

    expect(mapped?.watchFirst?.shows).to.deep.equal([expected]);
    expect(mapped?.previouslyShows).to.deep.equal([
      { show: expected, summary: 'Seven [Ann](/people/ann)' },
    ]);
  });

  it('should default the shows to empty lists when the response has none', () => {
    const mapped = mapToMovieLore(MovieLoreVipResponseMock);

    expect(mapped?.watchFirst?.shows).to.deep.equal([]);
    expect(mapped?.previouslyShows).to.deep.equal([]);
  });

  it('should map to nothing without a response', () => {
    expect(mapToMovieLore(undefined)).toBeNull();
  });
});
