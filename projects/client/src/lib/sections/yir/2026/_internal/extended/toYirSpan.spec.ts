import { describe, expect, it } from 'vitest';
import { toYirSpan } from './toYirSpan.ts';

const HOUR = 60 * 60 * 1000;

describe('util: toYirSpan', () => {
  it('should count whole days from a day up', () => {
    expect(toYirSpan(3 * 24 * HOUR)).toEqual({ unit: 'days', value: 3 });
  });

  it('should count hours under a day', () => {
    expect(toYirSpan(5 * HOUR)).toEqual({ unit: 'hours', value: 5 });
  });

  it('should never show zero hours', () => {
    expect(toYirSpan(0)).toEqual({ unit: 'hours', value: 1 });
  });
});
