import { describe, expect, it } from 'vitest';
import { toWindowWidthRange } from './toWindowWidthRange.ts';

describe('util: toWindowWidthRange', () => {
  it.each([
    { width: 769, range: '769-1023' },
    { width: 1023, range: '769-1023' },
    { width: 1024, range: '1024-1279' },
    { width: 1280, range: '1280-1439' },
    { width: 1440, range: '1440-1919' },
    { width: 1919, range: '1440-1919' },
    { width: 1920, range: '1920-2559' },
    { width: 2560, range: '2560-3839' },
    { width: 3839, range: '2560-3839' },
    { width: 3840, range: '3840+' },
    { width: 5120, range: '3840+' },
  ])('should return $range for $width', ({ width, range }) => {
    expect(toWindowWidthRange(width)).toBe(range);
  });
});
