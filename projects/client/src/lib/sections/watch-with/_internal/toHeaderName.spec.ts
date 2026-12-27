import { describe, expect, it } from 'vitest';
import { toHeaderName } from './toHeaderName.ts';

describe('toHeaderName', () => {
  it.each([
    [['Sam'], 'You + Sam'],
    [['Sam', 'Priya'], 'You + Sam and Priya'],
    [['Sam', 'Priya', 'Leo'], 'You + 3 friends'],
  ])('should name %j', (names, expected) => {
    expect(toHeaderName(names)).toBe(expected);
  });
});
