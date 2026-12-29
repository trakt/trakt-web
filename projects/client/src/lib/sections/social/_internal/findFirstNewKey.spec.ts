import type { ShareThreadItem } from '$lib/requests/models/ShareThreadItem.ts';
import { describe, expect, it } from 'vitest';
import { findFirstNewKey } from './findFirstNewKey.ts';

const item = (
  key: string,
  direction: ShareThreadItem['direction'],
  openedAt: Date | null,
) => ({ key, direction, openedAt }) as ShareThreadItem;

describe('findFirstNewKey', () => {
  it('should find the oldest received title that is not opened', () => {
    expect(
      findFirstNewKey([
        item('opened', 'received', new Date()),
        item('sent', 'sent', null),
        item('first', 'received', null),
        item('second', 'received', null),
      ]),
    ).toBe('first');
  });

  it('should find nothing when every title was opened', () => {
    expect(findFirstNewKey([item('a', 'received', new Date())])).toBeNull();
  });
});
