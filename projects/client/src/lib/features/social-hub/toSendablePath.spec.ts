import { describe, expect, it } from 'vitest';
import { toSendablePath } from './toSendablePath.ts';

describe('toSendablePath', () => {
  it.each([
    ['/movies/the-matrix-1999', '/movies/the-matrix-1999'],
    ['/shows/severance', '/shows/severance'],
    ['/shows/severance/seasons/2', '/shows/severance/seasons/2'],
    [
      '/shows/the-bear/seasons/3/episodes/1',
      '/shows/the-bear/seasons/3/episodes/1',
    ],
    ['/people/keanu-reeves', '/people/keanu-reeves'],
    ['/users/alex/lists/favorites', '/users/alex/lists/favorites'],
    ['/lists/official/best-of', '/lists/official/best-of'],
  ])('keeps the path of %s', (url, expected) => {
    expect(toSendablePath(url)).toBe(expected);
  });

  it('drops the origin and the query of a full url', () => {
    expect(
      toSendablePath('https://app.trakt.tv/movies/dune-2021?share=abc'),
    ).toBe('/movies/dune-2021');
  });

  it.each([
    '/discover',
    '/movies',
    '/shows/severance/seasons/two',
    '/shows/severance/episodes/1',
    '/users/alex/lists/view',
    '/users/alex',
    '',
  ])('rejects %s', (url) => {
    expect(toSendablePath(url)).toBeNull();
  });
});
