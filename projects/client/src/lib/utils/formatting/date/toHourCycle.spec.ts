import { describe, expect, it } from 'vitest';
import { toHourCycle } from './toHourCycle.ts';

describe('util: toHourCycle', () => {
  it('should map a 24-hour preference to h23', () => {
    expect(toHourCycle(true)).toBe('h23');
  });

  it('should map a 12-hour preference to h12', () => {
    expect(toHourCycle(false)).toBe('h12');
  });

  it('should leave the locale in charge without a preference', () => {
    expect(toHourCycle()).toBeUndefined();
  });
});
