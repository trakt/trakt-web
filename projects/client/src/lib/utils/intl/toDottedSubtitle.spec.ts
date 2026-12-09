import { describe, expect, it } from 'vitest';
import { toDottedSubtitle } from './toDottedSubtitle.ts';

describe('util: toDottedSubtitle', () => {
  it('should swap bullets for middle dots', () => {
    expect(toDottedSubtitle('S1 • E7')).toBe('S1 · E7');
  });

  it('should leave text without bullets untouched', () => {
    expect(toDottedSubtitle('Season 2')).toBe('Season 2');
  });
});
