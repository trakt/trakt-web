import { describe, expect, it } from 'vitest';
import { toEditSectionItems } from './toEditSectionItems.ts';

const sections = [
  { id: 'up-next-list', title: 'Up Next', orderId: 'up-next' },
  { id: 'daily-streak', title: 'Streak', orderId: 'streak' },
  { id: 'upcoming-list', title: 'Upcoming', orderId: 'upcoming' },
];

function keysOf(items: ReturnType<typeof toEditSectionItems>) {
  return items.map((item) => item.key);
}

describe('util: toEditSectionItems', () => {
  it('should keep page order when the page has no saved order', () => {
    expect(keysOf(toEditSectionItems({ sections }))).toEqual([
      'up-next-list',
      'daily-streak',
      'upcoming-list',
    ]);
  });

  it('should sort by the page order', () => {
    expect(
      keysOf(
        toEditSectionItems({
          sections,
          order: ['upcoming', 'up-next', 'streak'],
        }),
      ),
    ).toEqual(['upcoming-list', 'up-next-list', 'daily-streak']);
  });

  it('should place sections outside the order last', () => {
    expect(
      keysOf(
        toEditSectionItems({
          sections: [{ id: 'loose', title: 'Loose' }, ...sections],
          order: ['streak', 'up-next', 'upcoming'],
        }),
      ),
    ).toEqual(['daily-streak', 'up-next-list', 'upcoming-list', 'loose']);
  });

  it('should collapse sections that share an id into one row', () => {
    const items = toEditSectionItems({
      sections: [
        { id: 'user-list', title: 'Favorites' },
        { id: 'user-list', title: 'Halloween' },
      ],
    });

    expect(items).toEqual([
      { key: 'user-list', title: 'Favorites', orderId: undefined },
    ]);
  });
});
