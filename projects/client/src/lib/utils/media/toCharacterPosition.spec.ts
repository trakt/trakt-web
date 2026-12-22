import { describe, expect, it } from 'vitest';
import { toCharacterPosition } from './toCharacterPosition.ts';

describe('util: toCharacterPosition', () => {
  it.each([
    ['Jim Halpert', 'acting'],
    ['Selfie Girl', 'acting'],
    ['Self', 'self'],
    ['Self - Host', 'self'],
    ['Self (archive footage)', 'self'],
    ['Narrator', 'narrator'],
    ['Narrator (voice)', 'narrator'],
    ['', 'unknown'],
  ])('should map "%s" to %s', (character, position) => {
    expect(toCharacterPosition(character)).toBe(position);
  });
});
