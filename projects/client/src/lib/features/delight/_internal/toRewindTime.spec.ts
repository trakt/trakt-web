import { describe, expect, it } from 'vitest';
import { toRewindTime } from './toRewindTime.ts';

describe('util: toRewindTime', () => {
  it('should start at the full runtime', () => {
    expect(toRewindTime(111, 0)).toBe('1:51:00');
  });

  it('should count back', () => {
    expect(toRewindTime(111, 0.5)).toBe('0:55:30');
  });

  it('should end on zero', () => {
    expect(toRewindTime(111, 1)).toBe('0:00:00');
  });
});
