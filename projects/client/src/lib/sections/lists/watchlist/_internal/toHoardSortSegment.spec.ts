import { describe, expect, it } from 'vitest';
import { toHoardSortSegment } from './toHoardSortSegment.ts';

describe('toHoardSortSegment', () => {
  it('picks the segment that matches the sort', () => {
    expect(toHoardSortSegment({ sortBy: 'for_you', sortHow: 'desc' })).toBe(
      'for-you',
    );
    expect(toHoardSortSegment({ sortBy: 'cleanup', sortHow: 'desc' })).toBe(
      'clean-up',
    );
    expect(toHoardSortSegment({ sortBy: 'runtime', sortHow: 'asc' })).toBe(
      'shortest',
    );
  });

  it('falls back to all for any other sort', () => {
    expect(toHoardSortSegment({})).toBe('all');
    expect(toHoardSortSegment({ sortBy: 'runtime', sortHow: 'desc' })).toBe(
      'all',
    );
    expect(toHoardSortSegment({ sortBy: 'added', sortHow: 'asc' })).toBe('all');
  });
});
