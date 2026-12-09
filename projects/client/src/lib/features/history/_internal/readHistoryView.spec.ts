import { describe, expect, it } from 'vitest';
import { HISTORY_GROUPING_STORAGE_KEY } from './historyGroupingStorageKey.ts';
import { HISTORY_VIEW_STORAGE_KEY } from './historyViewStorageKey.ts';
import { readHistoryView } from './readHistoryView.ts';
import { writeRememberedFlag } from './writeRememberedFlag.ts';

describe('util: readHistoryView', () => {
  it('should default to the list', () => {
    expect(readHistoryView({ raw: null, slug: 'a' })).toBe(true);
  });

  it('should remember the cards choice per user', () => {
    const raw = JSON.stringify({ a: false, b: true });

    expect(readHistoryView({ raw, slug: 'a' })).toBe(false);
    expect(readHistoryView({ raw, slug: 'b' })).toBe(true);
  });

  it('should read back what was written', () => {
    const raw = writeRememberedFlag({ raw: null, slug: 'a', value: false });

    expect(readHistoryView({ raw, slug: 'a' })).toBe(false);
    expect(readHistoryView({ raw, slug: 'c' })).toBe(true);
  });

  it('should default to the list for corrupt storage', () => {
    for (const raw of ['{nope', '[1,2]', '{"a":"no"}', '42']) {
      expect(readHistoryView({ raw, slug: 'a' })).toBe(true);
    }
  });

  it('should keep its own storage key apart from the grouping switch', () => {
    expect(HISTORY_VIEW_STORAGE_KEY).toBe('trakt-history-view');
    expect(HISTORY_VIEW_STORAGE_KEY).not.toBe(HISTORY_GROUPING_STORAGE_KEY);
  });
});
