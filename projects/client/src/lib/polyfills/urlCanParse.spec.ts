import { describe, expect, it } from 'vitest';
import { urlCanParse } from './urlCanParse.ts';

describe('URL.canParse polyfill', () => {
  it('accepts an absolute url', () => {
    expect(urlCanParse('https://app.trakt.tv/movies/dune-2021')).toBe(true);
  });

  it('accepts a relative path with a base', () => {
    expect(urlCanParse('/shows/severance', 'https://app.trakt.tv')).toBe(true);
  });

  it('rejects a relative path without a base', () => {
    expect(urlCanParse('/shows/severance')).toBe(false);
  });

  it('rejects a malformed url', () => {
    expect(urlCanParse('http://[::1', 'https://app.trakt.tv')).toBe(false);
  });

  it('matches the native implementation', () => {
    const cases: ReadonlyArray<[string, string | undefined]> = [
      ['https://app.trakt.tv', undefined],
      ['/movies', 'https://app.trakt.tv'],
      ['movies', undefined],
      ['http://[::1', undefined],
    ];

    cases.forEach(([url, base]) => {
      expect(urlCanParse(url, base)).toBe(URL.canParse(url, base));
    });
  });
});
