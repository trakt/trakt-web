import { describe, expect, it } from 'vitest';
import { orderYirComingBack } from './orderYirComingBack.ts';
import type { YirComingBackShow } from './YirComingBackShow.ts';

const show = (key: string, airDate: Date | null): YirComingBackShow => ({
  key,
  slug: key,
  title: key,
  poster: '',
  artwork: '',
  plays: 1,
  season: null,
  episode: null,
  airDate,
});

describe('util: orderYirComingBack', () => {
  it('should put dated shows first, soonest first', () => {
    const ordered = orderYirComingBack([
      show('undated', null),
      show('later', new Date(2027, 2, 1)),
      show('sooner', new Date(2027, 0, 9)),
    ]);

    expect(ordered.map(({ key }) => key)).toEqual([
      'sooner',
      'later',
      'undated',
    ]);
  });

  it('should keep the order of shows without a date', () => {
    const ordered = orderYirComingBack([
      show('most-played', null),
      show('next', null),
    ]);

    expect(ordered.map(({ key }) => key)).toEqual(['most-played', 'next']);
  });
});
