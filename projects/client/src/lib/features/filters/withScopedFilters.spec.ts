import { describe, expect, it } from 'vitest';
import { withScopedFilters } from './withScopedFilters.ts';

describe('util: withScopedFilters', () => {
  it('should replace the url filters with the scoped filters', () => {
    const url = withScopedFilters({
      url: new URL('http://localhost/lists/smart/view/list?imdb_ratings=7-10'),
      filters: { genres: 'action' },
    });

    expect(url.searchParams.get('genres')).toBe('action');
    expect(url.searchParams.has('imdb_ratings')).toBe(false);
  });

  it('should keep params that are not filters', () => {
    const url = withScopedFilters({
      url: new URL('http://localhost/lists?page=2'),
      filters: {},
    });

    expect(url.searchParams.get('page')).toBe('2');
  });
});
