import { describe, expect, it } from 'vitest';
import { getFirstWatchedAt } from './getFirstWatchedAt.ts';

const UNKNOWN = '1970-01-01T00:00:00.000Z';
const FIRST = '2024-03-01T20:00:00.000Z';
const SECOND = '2025-03-01T20:00:00.000Z';

describe('util: getFirstWatchedAt', () => {
  it('should return the earliest date', () => {
    expect(getFirstWatchedAt([SECOND, FIRST])).toEqual(new Date(FIRST));
  });

  it('should prefer a known date over an unknown one', () => {
    expect(getFirstWatchedAt([UNKNOWN, FIRST])).toEqual(new Date(FIRST));
  });

  it('should keep the unknown date when there is nothing else', () => {
    expect(getFirstWatchedAt([UNKNOWN])).toEqual(new Date(UNKNOWN));
  });
});
