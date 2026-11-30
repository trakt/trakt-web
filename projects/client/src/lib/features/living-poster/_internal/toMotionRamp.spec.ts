import { describe, expect, it } from 'vitest';
import { toMotionRamp } from './toMotionRamp.ts';

describe('util: toMotionRamp', () => {
  it('should start at the still poster and settle at full strength', () => {
    expect(toMotionRamp(0)).toBe(0);
    expect(toMotionRamp(10)).toBe(1);
  });

  it('should rise smoothly in between', () => {
    expect(toMotionRamp(0.75)).toBeCloseTo(0.5);
    expect(toMotionRamp(0.3)).toBeLessThan(toMotionRamp(0.9));
  });

  it('should treat a negative time as the start', () => {
    expect(toMotionRamp(-1)).toBe(0);
  });
});
