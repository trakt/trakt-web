import { format } from 'date-fns/format';
import { describe, expect, it } from 'vitest';
import { toClockDateFnsLocale } from './toClockDateFnsLocale.ts';
import { toDateFnsLocale } from './toDateFnsLocale.ts';

describe('util: toClockDateFnsLocale', () => {
  const locale = toDateFnsLocale('en');
  const afternoon = new Date(2026, 3, 20, 15, 5);

  it('should return the locale untouched without a preference', () => {
    expect(toClockDateFnsLocale(locale)).toBe(locale);
  });

  it('should format the p token in 24 hours', () => {
    const clock = toClockDateFnsLocale(locale, true);

    expect(format(afternoon, 'p', { locale: clock })).toBe('15:05');
  });

  it('should format the p token in 12 hours', () => {
    const clock = toClockDateFnsLocale(locale, false);

    expect(format(afternoon, 'p', { locale: clock })).toBe('3:05 PM');
  });
});
