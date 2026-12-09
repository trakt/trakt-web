import { describe, expect, it } from 'vitest';
import { toCastFlipDelays } from './toCastFlipDelays.ts';

describe('util: toCastFlipDelays', () => {
  it('should ripple a single row from its first card', () => {
    const delays = toCastFlipDelays([
      { key: 'a', top: 100 },
      { key: 'b', top: 100 },
      { key: 'c', top: 100.4 },
    ]);

    expect([...delays]).toEqual([
      ['a', 0],
      ['b', 40],
      ['c', 80],
    ]);
  });

  it('should ripple a grid down its diagonals', () => {
    const delays = toCastFlipDelays([
      { key: 'a', top: 0 },
      { key: 'b', top: 0 },
      { key: 'c', top: 200 },
      { key: 'd', top: 200 },
    ]);

    expect([...delays]).toEqual([
      ['a', 0],
      ['b', 40],
      ['c', 40],
      ['d', 80],
    ]);
  });

  it('should cap the wait for cards far from the first', () => {
    const cards = Array.from({ length: 14 }, (_, index) => ({
      key: `card-${index}`,
      top: 0,
    }));

    expect(toCastFlipDelays(cards).get('card-13')).toBe(400);
  });

  it('should return no delays when no card is on screen', () => {
    expect(toCastFlipDelays([]).size).toBe(0);
  });
});
