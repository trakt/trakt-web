import { describe, expect, it } from 'vitest';
import { toWatchTimeSpan } from './toWatchTimeSpan.ts';

const at = (hour: number, minute: number) =>
  new Date(2026, 10, 23, hour, minute);

describe('util: toWatchTimeSpan', () => {
  it('should collapse the shared day period and keep the digits tight on a 12 hour clock', () => {
    const span = toWatchTimeSpan({
      from: at(13, 1),
      to: at(23, 6),
      locale: 'en',
      is24Hour: false,
    });

    expect(span.replace(/[\s\u2009\u202f]/g, ' ')).toBe('1:01–11:06 PM');
  });

  it('should show both day periods when the span crosses noon', () => {
    const span = toWatchTimeSpan({
      from: at(9, 30),
      to: at(14, 5),
      locale: 'en',
      is24Hour: false,
    });

    expect(span.replace(/[\s\u2009\u202f]/g, ' ')).toBe('9:30 AM – 2:05 PM');
  });

  it('should use plain hours on a 24 hour clock', () => {
    const span = toWatchTimeSpan({
      from: at(13, 1),
      to: at(23, 6),
      locale: 'en',
      is24Hour: true,
    });

    expect(span.replace(/[\s\u2009\u202f]/g, ' ')).toBe('13:01–23:06');
  });

  it('should return a single time when both plays share a minute', () => {
    const span = toWatchTimeSpan({
      from: at(21, 5),
      to: new Date(2026, 10, 23, 21, 5, 40),
      locale: 'en',
      is24Hour: true,
    });

    expect(span).toBe('21:05');
  });

  it('should name both day periods around a spaced dash when asked to space the span', () => {
    const span = toWatchTimeSpan({
      from: at(13, 1),
      to: at(23, 6),
      locale: 'en',
      is24Hour: false,
      isSpaced: true,
    });

    expect(span.replace(/[\s  ]/g, ' ')).toBe('1:01 PM – 11:06 PM');
  });
});
