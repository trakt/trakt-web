import { describe, expect, it } from 'vitest';
import { toOwnSlugUrl } from './toOwnSlugUrl.ts';

const slug = 'sean';

describe('util: toOwnSlugUrl', () => {
  it('should swap the me alias for the own slug', () => {
    const url = new URL('https://app.trakt.tv/users/me/year/2026?reel=1');

    expect(toOwnSlugUrl({ url, slug })?.toString()).toBe(
      'https://app.trakt.tv/users/sean/year/2026?reel=1',
    );
  });

  it('should skip a url that already has a slug', () => {
    const url = new URL('https://app.trakt.tv/users/sean/year/2026');

    expect(toOwnSlugUrl({ url, slug })).toBeNull();
  });

  it('should skip when the own slug is unknown', () => {
    const url = new URL('https://app.trakt.tv/users/me/year/2026');

    expect(toOwnSlugUrl({ url, slug: '' })).toBeNull();
    expect(toOwnSlugUrl({ url, slug: undefined })).toBeNull();
  });
});
