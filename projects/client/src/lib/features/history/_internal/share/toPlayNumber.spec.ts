import { describe, expect, it } from 'vitest';
import { toPlayNumber } from './toPlayNumber.ts';

const plays = [
  { id: 30, watchedAt: new Date('2026-03-01') },
  { id: 10, watchedAt: new Date('2024-01-01') },
  { id: 20, watchedAt: new Date('2025-01-01') },
];

describe('util: toPlayNumber', () => {
  it('should number plays from the oldest', () => {
    expect(toPlayNumber({ plays, id: 10 })).toBe(1);
    expect(toPlayNumber({ plays, id: 30 })).toBe(3);
  });

  it('should return null for a play that is not in the list', () => {
    expect(toPlayNumber({ plays, id: 99 })).toBeNull();
  });
});
