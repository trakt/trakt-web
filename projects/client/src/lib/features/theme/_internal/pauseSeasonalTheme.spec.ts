import { afterEach, describe, expect, it } from 'vitest';
import { SEASONAL_PAUSED_ATTRIBUTE } from '../constants.ts';
import { pauseSeasonalTheme } from './pauseSeasonalTheme.ts';

const isPaused = () =>
  document.documentElement.hasAttribute(SEASONAL_PAUSED_ATTRIBUTE);

describe('util: pauseSeasonalTheme', () => {
  afterEach(() => {
    document.documentElement.removeAttribute(SEASONAL_PAUSED_ATTRIBUTE);
  });

  it('should pause until resumed', () => {
    const resume = pauseSeasonalTheme();
    expect(isPaused()).toBe(true);

    resume();
    expect(isPaused()).toBe(false);
  });

  it('should stay paused while another pause is active', () => {
    const resumeFirst = pauseSeasonalTheme();
    const resumeSecond = pauseSeasonalTheme();

    resumeFirst();
    expect(isPaused()).toBe(true);

    resumeSecond();
    expect(isPaused()).toBe(false);
  });
});
