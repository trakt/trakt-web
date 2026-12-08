import type { ShareThreadItem } from '$lib/requests/models/ShareThreadItem.ts';
import { describe, expect, it } from 'vitest';
import { groupThreadItems } from './groupThreadItems.ts';

const NOW = new Date('2024-12-07T15:00:00');

const itemSentAt = (key: string, sentAt: Date | null): ShareThreadItem => ({
  key,
  direction: 'received',
  sentAt,
  openedAt: null,
  shareCode: null,
  response: null,
  target: { type: 'person', id: 1, slug: 'p', name: 'P' },
});

describe('groupThreadItems', () => {
  it('splits items into today, this week and earlier, keeping order', () => {
    const groups = groupThreadItems(
      [
        itemSentAt('a', new Date('2024-12-07T09:00:00')),
        itemSentAt('b', new Date('2024-12-07T01:00:00')),
        itemSentAt('c', new Date('2024-12-03T20:00:00')),
        itemSentAt('d', new Date('2024-11-20T20:00:00')),
      ],
      NOW,
    );

    expect(
      groups.map(({ id, items }) => [id, items.map(({ key }) => key)]),
    ).toEqual([
      ['today', ['a', 'b']],
      ['this-week', ['c']],
      ['earlier', ['d']],
    ]);
  });

  it('treats the seventh day back as earlier', () => {
    const groups = groupThreadItems(
      [itemSentAt('a', new Date('2024-11-30T20:00:00'))],
      NOW,
    );

    expect(groups.map(({ id }) => id)).toEqual(['earlier']);
  });

  it('puts an item without a date in earlier', () => {
    expect(
      groupThreadItems([itemSentAt('a', null)], NOW).map(({ id }) => id),
    ).toEqual(['earlier']);
  });

  it('groups a link share by when it was opened', () => {
    const linkShare = {
      ...itemSentAt('a', null),
      openedAt: new Date('2024-12-07T10:00:00'),
    };

    expect(groupThreadItems([linkShare], NOW).map(({ id }) => id)).toEqual([
      'today',
    ]);
  });

  it('omits empty groups', () => {
    expect(groupThreadItems([], NOW)).toEqual([]);
  });
});
