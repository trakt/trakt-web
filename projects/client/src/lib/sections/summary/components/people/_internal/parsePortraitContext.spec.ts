import { describe, expect, it } from 'vitest';
import { parsePortraitContext } from './parsePortraitContext.ts';

describe('util: parsePortraitContext', () => {
  it('should read a show', () => {
    expect(parsePortraitContext('show-180770')).toEqual({
      media: 'show',
      id: 180770,
    });
  });

  it('should read a movie', () => {
    expect(parsePortraitContext('movie-120')).toEqual({
      media: 'movie',
      id: 120,
    });
  });

  it('should read a season, including specials', () => {
    expect(parsePortraitContext('show-1390-s2')).toEqual({
      media: 'show',
      id: 1390,
      season: 2,
    });
    expect(parsePortraitContext('show-1390-s0')).toEqual({
      media: 'show',
      id: 1390,
      season: 0,
    });
  });

  it.each([
    null,
    undefined,
    '',
    'show',
    'show-',
    'episode-12',
    'movie-12-s1',
    'show-12-s',
    'show-12-447271',
    'show-12-s1-9',
    ' show-12',
    'show-12\n',
    '../show-12',
  ])('should reject %j', (value) => {
    expect(parsePortraitContext(value)).toBeNull();
  });
});
