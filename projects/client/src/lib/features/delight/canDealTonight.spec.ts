import { describe, expect, it } from 'vitest';
import { canDealTonight } from './canDealTonight.ts';

describe('util: canDealTonight', () => {
  it('should deal right after a save', () => {
    expect(canDealTonight({ savedAt: 1000, now: 2000 })).toBe(true);
  });

  it('should not deal when the list was empty to begin with', () => {
    expect(canDealTonight({ savedAt: null, now: 2000 })).toBe(false);
  });

  it('should not deal long after the last save', () => {
    expect(canDealTonight({ savedAt: 1000, now: 60_000 })).toBe(false);
  });
});
