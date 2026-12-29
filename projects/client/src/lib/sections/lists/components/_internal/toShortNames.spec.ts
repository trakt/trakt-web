import { describe, expect, it } from 'vitest';
import { toShortNames } from './toShortNames.ts';

describe('util: toShortNames', () => {
  it('should show a single name as it is', () => {
    expect(toShortNames([{ name: 'Danny Boyle' }])).toBe('Danny Boyle');
  });

  it('should count the people after the first', () => {
    expect(
      toShortNames([
        { name: 'Danny Boyle' },
        { name: 'Florence Pugh' },
        { name: 'Ryan Gosling' },
      ]),
    ).toBe('Danny Boyle +2');
  });

  it('should have nothing to show without people', () => {
    expect(toShortNames([])).toBeUndefined();
  });
});
