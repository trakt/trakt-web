import { describe, expect, it } from 'vitest';
import { isNewWheelGesture } from './isNewWheelGesture.ts';

const during = { gap: 16, sincePage: 800 };

describe('util: isNewWheelGesture', () => {
  it('should start a gesture after the wheel went quiet', () => {
    expect(
      isNewWheelGesture({
        gap: 400,
        sincePage: 800,
        delta: 40,
        previousDelta: 40,
      }),
    ).toBe(true);
  });

  it('should treat momentum events as the same gesture', () => {
    expect(isNewWheelGesture({ ...during, delta: 12, previousDelta: 30 })).toBe(
      false,
    );
  });

  it('should start a gesture when the direction flips', () => {
    expect(
      isNewWheelGesture({ ...during, delta: -20, previousDelta: 30 }),
    ).toBe(true);
  });

  it('should start a gesture when a swipe lands on a momentum tail', () => {
    expect(isNewWheelGesture({ ...during, delta: 24, previousDelta: 4 })).toBe(
      true,
    );
  });

  it('should not page twice while a swipe is still speeding up', () => {
    expect(
      isNewWheelGesture({
        gap: 16,
        sincePage: 100,
        delta: 24,
        previousDelta: 4,
      }),
    ).toBe(false);
  });

  it('should ignore small jitter in a momentum tail', () => {
    expect(isNewWheelGesture({ ...during, delta: 3, previousDelta: 1 })).toBe(
      false,
    );
  });
});
