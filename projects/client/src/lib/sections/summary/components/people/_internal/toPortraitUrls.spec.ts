import { describe, expect, it } from 'vitest';
import { toPortraitUrls } from './toPortraitUrls.ts';

const BASE = 'https://media.trakt.tv/portraits';
const TAIL = 'medium/portrait.webp?verify=tok';

describe('util: toPortraitUrls', () => {
  it('should build the show portrait', () => {
    expect(
      toPortraitUrls({
        context: { media: 'show', id: 180770 },
        personId: 9,
        token: 'tok',
      }),
    ).toEqual([`${BASE}/show-180770-9/${TAIL}`]);
  });

  it('should build the movie portrait', () => {
    expect(
      toPortraitUrls({
        context: { media: 'movie', id: 120 },
        personId: 9,
        token: 'tok',
      }),
    ).toEqual([`${BASE}/movie-120-9/${TAIL}`]);
  });

  it('should try the season first, then the show', () => {
    expect(
      toPortraitUrls({
        context: { media: 'show', id: 1390, season: 2 },
        personId: 9,
        token: 'tok',
      }),
    ).toEqual([
      `${BASE}/show-1390-s2-9/${TAIL}`,
      `${BASE}/show-1390-9/${TAIL}`,
    ]);
  });
});
