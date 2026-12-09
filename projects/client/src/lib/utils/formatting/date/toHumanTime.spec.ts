import { describe, expect, it } from 'vitest';
import { toHumanTime } from './toHumanTime.ts';

describe('toHumanTime', () => {
  const date = new Date('2025-01-06T09:00:00Z');

  it('formats time in 24h for nl-NL', () => {
    const result = toHumanTime({ date, locale: 'nl-NL' });

    expect(result).toBe('09:00');
  });

  it('formats time with AM/PM for en', () => {
    const result = toHumanTime({ date, locale: 'en' });

    expect(result).toBe('9:00 AM');
  });

  it('formats time with AM/PM for en-AU', () => {
    const result = toHumanTime({ date, locale: 'en-AU' });

    expect(result).toBe('9:00 AM');
  });

  it('zero-pads hours for 24h locales', () => {
    const midnight = new Date('2025-01-06T00:00:00Z');
    const result = toHumanTime({ date: midnight, locale: 'de-DE' });

    expect(result).toBe('00:00');
  });

  it('forces 24h on a 12h locale', () => {
    const result = toHumanTime({ date, locale: 'en', is24Hour: true });

    expect(result).toBe(
      new Date(date).getHours().toString().padStart(2, '0') + ':00',
    );
  });

  it('forces 12h on a 24h locale', () => {
    const result = toHumanTime({ date, locale: 'nl-NL', is24Hour: false });

    expect(result).toMatch(/^\d{1,2}:00 (AM|PM)$/i);
  });
});
