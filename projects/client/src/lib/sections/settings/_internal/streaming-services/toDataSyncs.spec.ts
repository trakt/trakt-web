import type { DataSync } from '$lib/requests/models/DataSync.ts';
import { describe, expect, it } from 'vitest';
import { toDataSyncs } from './toDataSyncs.ts';

const sync = (id: number): DataSync => ({
  id,
  key: `data-sync-${id}`,
  createdAt: new Date('2026-12-01T00:00:00Z'),
  kind: 'younify',
  isUndone: false,
  items: {},
  pausedCount: 0,
  skippedCount: 0,
});

describe('util: toDataSyncs', () => {
  it('should flatten the pages in order', () => {
    const pages = [{ entries: [sync(3), sync(2)] }, { entries: [sync(1)] }];

    expect(toDataSyncs(pages).map(({ id }) => id)).toEqual([3, 2, 1]);
  });

  it('should keep a sync once when a new sync shifts it onto the next page', () => {
    const pages = [
      { entries: [sync(3), sync(2)] },
      { entries: [sync(2), sync(1)] },
    ];

    expect(toDataSyncs(pages).map(({ id }) => id)).toEqual([3, 2, 1]);
  });

  it('should return no syncs before the first page lands', () => {
    expect(toDataSyncs(undefined)).toEqual([]);
  });
});
