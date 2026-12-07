import { describe, expect, it } from 'vitest';
import { toReleasedOnlyUrl } from './toReleasedOnlyUrl.ts';

describe('toReleasedOnlyUrl', () => {
  it('should leave out every unreleased status and keep the sort', () => {
    const url = new URL(
      toReleasedOnlyUrl('/users/me/watchlist?sort_by=runtime&sort_how=asc'),
      'https://trakt.tv',
    );

    expect(url.pathname).toBe('/users/me/watchlist');
    expect(url.searchParams.get('sort_by')).toBe('runtime');
    expect(url.searchParams.get('sort_how')).toBe('asc');
    expect(url.searchParams.get('statuses')).toBe(
      '-upcoming,-in production,-post production,-planned,-rumored',
    );
  });
});
