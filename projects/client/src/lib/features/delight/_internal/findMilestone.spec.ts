import { describe, expect, it } from 'vitest';
import { findMilestone } from './findMilestone.ts';

describe('util: findMilestone', () => {
  it.each([100, 500, 1000, 2000, 7000])('should find %i', (count) => {
    expect(
      findMilestone({ type: 'episode', before: count - 1, after: count }),
    ).toEqual({ type: 'episode', count });
  });

  it.each([1, 50, 200, 999, 1500])('should ignore %i', (count) => {
    expect(
      findMilestone({ type: 'movie', before: count - 1, after: count }),
    ).toBeNull();
  });

  it('should not repeat a number that was already reached', () => {
    expect(
      findMilestone({ type: 'movie', before: 100, after: 101 }),
    ).toBeNull();
  });

  it('should not celebrate a rewatch that leaves the total alone', () => {
    expect(
      findMilestone({ type: 'movie', before: 1000, after: 1000 }),
    ).toBeNull();
  });
});
