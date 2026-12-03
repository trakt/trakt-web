import { describe, expect, it } from 'vitest';
import { sortByKeyOrder } from './sortByKeyOrder.ts';

const items = [
  { key: 'c', title: 'C' },
  { key: 'a', title: 'A' },
  { key: 'x', title: 'X' },
  { key: 'b', title: 'B' },
];

describe('util: sortByKeyOrder', () => {
  it('should sort items by the given key order', () => {
    expect(
      sortByKeyOrder({ items, order: ['a', 'b', 'c', 'x'] }).map(
        (item) => item.key,
      ),
    ).toEqual(['a', 'b', 'c', 'x']);
  });

  it('should keep unknown keys at the end in their current order', () => {
    expect(
      sortByKeyOrder({ items, order: ['b', 'a'] }).map((item) => item.key),
    ).toEqual(['b', 'a', 'c', 'x']);
  });

  it('should not mutate the input', () => {
    sortByKeyOrder({ items, order: ['a', 'b', 'c', 'x'] });

    expect(items.map((item) => item.key)).toEqual(['c', 'a', 'x', 'b']);
  });
});
