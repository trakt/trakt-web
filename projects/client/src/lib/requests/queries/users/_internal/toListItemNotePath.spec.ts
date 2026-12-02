import { describe, expect, it } from 'vitest';
import { toListItemNotePath } from './toListItemNotePath.ts';

describe('util: toListItemNotePath', () => {
  it('should point a watchlist item at the sync watchlist route', () => {
    expect(
      toListItemNotePath({ list: { type: 'watchlist' }, itemId: 42 }),
    ).toBe('/sync/watchlist/42');
  });

  it('should point a favorites item at the sync favorites route', () => {
    expect(toListItemNotePath({ list: { type: 'favorites' }, itemId: 9 })).toBe(
      '/sync/favorites/9',
    );
  });

  it('should point a personal list item at the user list items route', () => {
    expect(
      toListItemNotePath({
        list: { type: 'personal', userId: 'justin', listId: 'heist-night' },
        itemId: 7,
      }),
    ).toBe('/users/justin/lists/heist-night/items/7');
  });

  it('should encode the user and list ids', () => {
    expect(
      toListItemNotePath({
        list: { type: 'personal', userId: 'a b', listId: 123 },
        itemId: 1,
      }),
    ).toBe('/users/a%20b/lists/123/items/1');
  });
});
