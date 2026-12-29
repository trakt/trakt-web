import { describe, expect, it } from 'vitest';
import { toConjunctionList } from './toConjunctionList.ts';

describe('util: toConjunctionList', () => {
  it('should join the items in the given locale', () => {
    const items = ['Alien', 'Heat', 'Ran'];

    expect(toConjunctionList(items, 'en-US')).toBe('Alien, Heat, and Ran');
    expect(toConjunctionList(items, 'de-DE')).toBe('Alien, Heat und Ran');
  });

  it('should return an empty string without items', () => {
    expect(toConjunctionList([], 'en-US')).toBe('');
  });
});
