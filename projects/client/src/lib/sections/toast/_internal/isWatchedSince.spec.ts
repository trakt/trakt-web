import { describe, expect, it } from 'vitest';
import { isWatchedSince } from './isWatchedSince.ts';

const since = new Date('2026-01-10T20:00:00Z');

describe('util: isWatchedSince', () => {
  it('should accept a watch after the given time', () => {
    expect(isWatchedSince(new Date('2026-01-10T20:05:00Z'), since)).toBe(true);
  });

  it('should tolerate a server clock that runs slightly behind', () => {
    expect(isWatchedSince(new Date('2026-01-10T19:59:30Z'), since)).toBe(true);
  });

  it('should reject a watch from before the given time', () => {
    expect(isWatchedSince(new Date('2026-01-10T19:30:00Z'), since)).toBe(false);
  });

  it('should reject every watch without a start time', () => {
    expect(isWatchedSince(new Date('2026-01-10T20:05:00Z'), null)).toBe(false);
  });
});
