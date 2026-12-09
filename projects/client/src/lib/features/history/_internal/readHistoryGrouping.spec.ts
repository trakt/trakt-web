import { describe, expect, it } from 'vitest';
import { HISTORY_DRAWER_STORAGE_KEY } from './historyDrawerStorageKey.ts';
import { HISTORY_GROUPING_STORAGE_KEY } from './historyGroupingStorageKey.ts';
import { readHistoryDrawerOpen } from './readHistoryDrawerOpen.ts';
import { readHistoryGrouping } from './readHistoryGrouping.ts';

describe('util: readHistoryGrouping', () => {
  it('should default to on', () => {
    expect(readHistoryGrouping({ raw: null, slug: 'a' })).toBe(true);
  });

  it('should remember the choice per user', () => {
    const raw = JSON.stringify({ a: false, b: true });

    expect(readHistoryGrouping({ raw, slug: 'a' })).toBe(false);
    expect(readHistoryGrouping({ raw, slug: 'b' })).toBe(true);
  });

  it('should default to on for a user without an entry', () => {
    const raw = JSON.stringify({ a: false });

    expect(readHistoryGrouping({ raw, slug: 'c' })).toBe(true);
  });

  it('should default to on for corrupt storage', () => {
    for (const raw of ['{nope', '[1,2]', '{"a":"no"}', '42']) {
      expect(readHistoryGrouping({ raw, slug: 'a' })).toBe(true);
    }
  });

  it('should keep its own storage key apart from the drawer', () => {
    expect(HISTORY_GROUPING_STORAGE_KEY).toBe('trakt-history-grouping');
    expect(HISTORY_DRAWER_STORAGE_KEY).toBe('trakt-history-drawer');
  });

  it('should still read drawer states stored before the helpers were shared', () => {
    const raw = JSON.stringify({ a: false });

    expect(readHistoryDrawerOpen({ raw, slug: 'a', viewportWidth: 1600 })).toBe(
      false,
    );
  });
});
