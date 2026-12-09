import { describe, expect, it } from 'vitest';
import { toCompactTimeAgo } from './toCompactTimeAgo.ts';

const NOW = new Date('2026-11-17T12:00:00.000Z');
const ago = (seconds: number) => new Date(NOW.getTime() - seconds * 1000);

describe('util: toCompactTimeAgo', () => {
  it('should use the largest whole unit in its narrow form', () => {
    expect(toCompactTimeAgo(NOW, ago(2 * 24 * 60 * 60), 'en')).toBe('2d ago');
    expect(toCompactTimeAgo(NOW, ago(8 * 24 * 60 * 60), 'en')).toBe('1w ago');
    expect(toCompactTimeAgo(NOW, ago(95 * 24 * 60 * 60), 'en')).toBe('3mo ago');
  });

  it('should read as now under a minute and for future dates', () => {
    expect(toCompactTimeAgo(NOW, ago(10), 'en')).toBe(
      toCompactTimeAgo(NOW, new Date(NOW.getTime() + 60_000), 'en'),
    );
  });
});
