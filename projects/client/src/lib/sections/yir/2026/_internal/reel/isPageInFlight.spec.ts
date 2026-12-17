import { describe, expect, it } from 'vitest';
import { isPageInFlight } from './isPageInFlight.ts';

const pending = { top: 2000, at: 0, isForward: true };

describe('util: isPageInFlight', () => {
  it('should be in flight while gliding towards the stop', () => {
    expect(
      isPageInFlight({
        pending,
        isForward: true,
        scrollTop: 1500,
        now: 300,
        isAnimating: true,
      }),
    ).toBe(true);
  });

  it('should be in flight while the landed beat still animates', () => {
    expect(
      isPageInFlight({
        pending,
        isForward: true,
        scrollTop: 2000,
        now: 2000,
        isAnimating: true,
      }),
    ).toBe(true);
  });

  it('should settle once the landed beat stops animating', () => {
    expect(
      isPageInFlight({
        pending,
        isForward: true,
        scrollTop: 2000,
        now: 2000,
        isAnimating: false,
      }),
    ).toBe(false);
  });

  it('should not fast forward against the paging direction', () => {
    expect(
      isPageInFlight({
        pending,
        isForward: false,
        scrollTop: 1500,
        now: 300,
        isAnimating: true,
      }),
    ).toBe(false);
  });

  it('should ignore a stale page after scrolling elsewhere', () => {
    expect(
      isPageInFlight({
        pending,
        isForward: true,
        scrollTop: 600,
        now: 5000,
        isAnimating: true,
      }),
    ).toBe(false);
  });
});
