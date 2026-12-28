import { describe, expect, it } from 'vitest';
import { toRecentFirst } from './toRecentFirst.ts';

describe('toRecentFirst', () => {
  it('should follow the hub order and keep the rest behind it', () => {
    const friends = [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }];

    expect(toRecentFirst(friends, [3, 1]).map(({ id }) => id)).toEqual([
      3, 1, 2, 4,
    ]);
  });

  it('should leave the order alone without recent friends', () => {
    expect(toRecentFirst([{ id: 2 }, { id: 1 }], [])).toEqual([
      { id: 2 },
      { id: 1 },
    ]);
  });
});
