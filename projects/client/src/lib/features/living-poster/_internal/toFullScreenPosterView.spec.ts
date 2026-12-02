import { describe, expect, it } from 'vitest';
import { toFullScreenPosterView } from './toFullScreenPosterView.ts';

describe('util: toFullScreenPosterView', () => {
  it('should go live when the poster exists and motion is allowed', () => {
    expect(
      toFullScreenPosterView({ isAvailable: true, isReducedMotion: false }),
    ).toBe('live');
  });

  it('should hold the static poster when motion is reduced', () => {
    expect(
      toFullScreenPosterView({ isAvailable: true, isReducedMotion: true }),
    ).toBe('reduced-motion');
  });

  it('should report a missing poster whatever the motion setting', () => {
    expect(
      toFullScreenPosterView({ isAvailable: false, isReducedMotion: false }),
    ).toBe('unavailable');
    expect(
      toFullScreenPosterView({ isAvailable: false, isReducedMotion: true }),
    ).toBe('unavailable');
  });
});
