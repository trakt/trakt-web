import { describe, expect, it } from 'vitest';
import { toHumanTimeSince } from './toHumanTimeSince.ts';

describe('toHumanTimeSince', () => {
  const now = new Date(2023, 0, 15, 12, 0, 0);

  it('should return minutes for the same hour', () => {
    expect(toHumanTimeSince(now, new Date(2023, 0, 15, 11, 55), 'en')).toBe(
      '5m ago',
    );
  });

  it('should return "this minute" for the same instant', () => {
    expect(toHumanTimeSince(now, now, 'en')).toBe('this minute');
  });

  it('should return hours for earlier on the same day', () => {
    expect(toHumanTimeSince(now, new Date(2023, 0, 15, 9, 0), 'en')).toBe(
      '3h ago',
    );
  });

  it('should round hours down', () => {
    expect(toHumanTimeSince(now, new Date(2023, 0, 15, 9, 59), 'en')).toBe(
      '2h ago',
    );
  });

  it('should return "yesterday" for the previous calendar day', () => {
    expect(toHumanTimeSince(now, new Date(2023, 0, 14, 23, 30), 'en')).toBe(
      'yesterday',
    );
  });

  it('should return "yesterday" when it was more than 24 hours ago', () => {
    expect(toHumanTimeSince(now, new Date(2023, 0, 14, 8, 0), 'en')).toBe(
      'yesterday',
    );
  });

  it('should return calendar days up to 6 days', () => {
    expect(toHumanTimeSince(now, new Date(2023, 0, 13, 20, 0), 'en')).toBe(
      '2d ago',
    );
    expect(toHumanTimeSince(now, new Date(2023, 0, 9, 8, 0), 'en')).toBe(
      '6d ago',
    );
  });

  it('should return weeks from 7 days up to 3 weeks', () => {
    expect(toHumanTimeSince(now, new Date(2023, 0, 8, 12, 0), 'en')).toBe(
      'last wk.',
    );
    expect(toHumanTimeSince(now, new Date(2022, 11, 25, 12, 0), 'en')).toBe(
      '3w ago',
    );
  });

  it('should return months after 3 weeks up to 6 months', () => {
    expect(toHumanTimeSince(now, new Date(2022, 11, 1, 12, 0), 'en')).toBe(
      '2mo ago',
    );
    expect(toHumanTimeSince(now, new Date(2022, 6, 20, 12, 0), 'en')).toBe(
      '6mo ago',
    );
  });

  it('should return the year after 6 months', () => {
    expect(toHumanTimeSince(now, new Date(2022, 2, 1, 12, 0), 'en')).toBe(
      '2022',
    );
  });

  it('should clamp a date ahead of now to the present', () => {
    expect(toHumanTimeSince(now, new Date(2023, 0, 15, 12, 5), 'en')).toBe(
      'this minute',
    );
  });

  it('should clamp a date ahead of now across midnight', () => {
    const lateNight = new Date(2023, 0, 15, 23, 59, 30);

    expect(
      toHumanTimeSince(lateNight, new Date(2023, 0, 16, 0, 0, 30), 'en'),
    ).toBe('this minute');
  });

  it('should localize the output', () => {
    expect(toHumanTimeSince(now, new Date(2023, 0, 14, 8, 0), 'fr-FR')).toBe(
      'hier',
    );
  });
});
