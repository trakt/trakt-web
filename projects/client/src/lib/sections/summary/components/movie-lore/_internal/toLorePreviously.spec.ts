import type { LoreMovie } from '$lib/requests/models/LoreMovie.ts';
import type { LoreShow } from '$lib/requests/models/LoreShow.ts';
import { describe, expect, it } from 'vitest';
import { toLorePreviously } from './toLorePreviously.ts';

function item(id: number, year: number | null): LoreMovie & LoreShow {
  return { id, slug: `item-${id}`, title: `Item ${id}`, year, poster: null };
}

const film = (id: number, year: number | null) => ({
  movie: item(id, year),
  summary: `film ${id}`,
});

const show = (id: number, year: number | null) => ({
  show: item(id, year),
  summary: `show ${id}`,
});

function keysOf(params: Parameters<typeof toLorePreviously>[0]) {
  return toLorePreviously(params).map(({ key }) => key);
}

describe('util: toLorePreviously', () => {
  it('should leave the films as they are when there are no shows', () => {
    expect(
      keysOf({
        previously: [film(1, 2001), film(2, 1999), film(3, null)],
        previouslyShows: [],
      }),
    ).to.deep.equal([
      'previously-movie-1',
      'previously-movie-2',
      'previously-movie-3',
    ]);
  });

  it('should list only the shows when there are no films', () => {
    expect(
      keysOf({
        previously: [],
        previouslyShows: [show(1, 2010), show(2, 2012)],
      }),
    ).to.deep.equal(['previously-show-1', 'previously-show-2']);
  });

  it('should merge films and shows by year', () => {
    expect(
      keysOf({
        previously: [film(1, 2001), film(2, 2015)],
        previouslyShows: [show(3, 2008), show(4, 2020)],
      }),
    ).to.deep.equal([
      'previously-movie-1',
      'previously-show-3',
      'previously-movie-2',
      'previously-show-4',
    ]);
  });

  it('should put the film first when a film and a show share a year', () => {
    expect(
      keysOf({
        previously: [film(1, 2010)],
        previouslyShows: [show(2, 2010)],
      }),
    ).to.deep.equal(['previously-movie-1', 'previously-show-2']);
  });

  it('should keep a show and a film with the same id apart', () => {
    const keys = keysOf({
      previously: [film(7, 2000)],
      previouslyShows: [show(7, 2001)],
    });

    expect(new Set(keys).size).toBe(2);
  });

  it('should tag each entry with its type and carry its summary', () => {
    expect(
      toLorePreviously({
        previously: [film(1, 2000)],
        previouslyShows: [show(2, 2001)],
      }).map(({ type, summary }) => [type, summary]),
    ).to.deep.equal([
      ['movie', 'film 1'],
      ['show', 'show 2'],
    ]);
  });

  it('should place a show without a year after the films', () => {
    expect(
      keysOf({
        previously: [film(1, 2001), film(2, 2005)],
        previouslyShows: [show(3, null)],
      }),
    ).to.deep.equal([
      'previously-movie-1',
      'previously-movie-2',
      'previously-show-3',
    ]);
  });
});
