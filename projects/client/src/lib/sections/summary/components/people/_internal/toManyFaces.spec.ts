import { describe, expect, it } from 'vitest';
import type { ManyFacesEntry } from './ManyFacesEntry.ts';
import { toManyFaces } from './toManyFaces.ts';

const ENTRIES: ReadonlyArray<ManyFacesEntry> = [
  {
    movieId: 120,
    character: 'Alfred',
    title: 'The Dark Knight',
    year: 2008,
    source: 'render',
  },
  {
    movieId: 980,
    character: 'Jack Carter',
    title: 'Get Carter',
    year: 1971,
    source: 'still',
  },
];

const BASE = {
  entries: ENTRIES,
  slug: 'michael-caine',
  personId: 8580,
  headshot: 'headshot.webp',
};

describe('toManyFaces', () => {
  it('should list roles oldest first with the photo last', () => {
    const faces = toManyFaces({ ...BASE, token: 'abc' });
    expect(faces.map((face) => face.key)).toEqual([
      'movie-980',
      'movie-120',
      'headshot',
    ]);
  });

  it('should load renders from the portrait CDN with the token', () => {
    const faces = toManyFaces({ ...BASE, token: 'abc' });
    expect(faces.at(1)?.src).toMatch(
      /\/portraits\/movie-120-8580\/medium\/portrait\.webp\?verify=abc$/,
    );
  });

  it('should serve stills from the prototype folder', () => {
    const faces = toManyFaces({ ...BASE, token: 'abc' });
    expect(faces.at(0)?.src).toBe(
      '/prototype/many-faces/michael-caine/980.webp',
    );
  });

  it('should drop renders without a token', () => {
    const faces = toManyFaces({ ...BASE, token: null });
    expect(faces.map((face) => face.key)).toEqual(['movie-980', 'headshot']);
  });
});
