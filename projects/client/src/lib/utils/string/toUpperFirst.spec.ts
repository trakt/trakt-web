import { describe, expect, it } from 'vitest';
import { toUpperFirst } from './toUpperFirst.ts';

describe('util: toUpperFirst', () => {
  it('should upper-case only the first letter', () => {
    expect(toUpperFirst('well reviewed', 'en')).toBe('Well reviewed');
  });

  it('should follow the locale casing rules', () => {
    expect(toUpperFirst('ilginç', 'tr')).toBe('İlginç');
  });

  it('should return an empty string for empty input', () => {
    expect(toUpperFirst('', 'en')).toBe('');
  });
});
