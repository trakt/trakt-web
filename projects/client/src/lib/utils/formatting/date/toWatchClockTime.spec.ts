import { describe, expect, it } from 'vitest';
import { toWatchClockTime } from './toWatchClockTime.ts';

describe('util: toWatchClockTime', () => {
  const evening = new Date(2026, 10, 24, 21, 14);

  it('should format a 24-hour clock', () => {
    expect(
      toWatchClockTime({ date: evening, locale: 'en', is24Hour: true }),
    ).toBe('21:14');
  });

  it('should format a 12-hour clock', () => {
    const result = toWatchClockTime({
      date: evening,
      locale: 'en',
      is24Hour: false,
    });

    expect(result.replace(/\s/g, ' ')).toBe('9:14 PM');
  });

  it('should show midnight as 00:xx on a 24-hour clock', () => {
    const midnight = new Date(2026, 10, 24, 0, 5);

    expect(
      toWatchClockTime({ date: midnight, locale: 'en', is24Hour: true }),
    ).toBe('00:05');
  });

  it('should respect the locale on a 24-hour clock', () => {
    expect(
      toWatchClockTime({ date: evening, locale: 'de', is24Hour: true }),
    ).toBe('21:14');
  });
});
