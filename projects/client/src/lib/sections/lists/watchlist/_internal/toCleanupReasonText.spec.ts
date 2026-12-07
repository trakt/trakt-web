import { describe, expect, it } from 'vitest';
import { toCleanupReasonText } from './toCleanupReasonText.ts';

describe('util: toCleanupReasonText', () => {
  it('should use the singular for one year on the list', () => {
    expect(toCleanupReasonText({ type: 'age', years: 1 })).toBe(
      'On your list 1 year',
    );
  });

  it('should use the plural for several years on the list', () => {
    expect(toCleanupReasonText({ type: 'age', years: 3 })).toBe(
      'On your list 3 years',
    );
  });

  it('should show the rating with one decimal', () => {
    expect(toCleanupReasonText({ type: 'rating', rating: 5.4 })).toBe(
      'Rated 5.4 on TMDB',
    );
    expect(toCleanupReasonText({ type: 'rating', rating: 5 })).toBe(
      'Rated 5.0 on TMDB',
    );
    expect(toCleanupReasonText({ type: 'rating', rating: 5.449 })).toBe(
      'Rated 5.4 on TMDB',
    );
  });

  it('should say canceled after one season', () => {
    expect(
      toCleanupReasonText({ type: 'ended', status: 'canceled', seasons: 1 }),
    ).toBe('Canceled after 1 season');
  });

  it('should say ended after several seasons', () => {
    expect(
      toCleanupReasonText({ type: 'ended', status: 'ended', seasons: 4 }),
    ).toBe('Ended after 4 seasons');
  });

  it('should say canceled after several seasons', () => {
    expect(
      toCleanupReasonText({ type: 'ended', status: 'canceled', seasons: 2 }),
    ).toBe('Canceled after 2 seasons');
  });

  it('should round the runtime down to whole days', () => {
    expect(toCleanupReasonText({ type: 'runtime', minutes: 14 * 1440 })).toBe(
      '14 days of runtime',
    );
    expect(
      toCleanupReasonText({ type: 'runtime', minutes: 14 * 1440 + 1439 }),
    ).toBe('14 days of runtime');
  });

  it('should describe a taste mismatch', () => {
    expect(toCleanupReasonText({ type: 'taste' })).toBe('Not your usual taste');
  });
});
