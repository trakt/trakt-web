import { describe, expect, it } from 'vitest';
import { toListMastheadPosters } from './toListMastheadPosters.ts';

const poster = (id: string) => {
  const url = `https://example.com/${id}.jpg` as const;
  return { url: { thumb: url, medium: url } };
};

describe('util: toListMastheadPosters', () => {
  it('should seat the first poster in the middle and the next two at the sides', () => {
    const [first, second, third, fourth] = ['a', 'b', 'c', 'd'].map(poster);

    expect(toListMastheadPosters([first, second, third, fourth])).toEqual({
      middle: first,
      start: second,
      end: third,
    });
  });

  it('should leave the sides empty when fewer than three posters exist', () => {
    const only = poster('a');

    expect(toListMastheadPosters([only])).toEqual({
      middle: only,
      start: undefined,
      end: undefined,
    });
  });

  it('should return nothing for a list without posters', () => {
    expect(toListMastheadPosters([])).toEqual({
      middle: undefined,
      start: undefined,
      end: undefined,
    });
  });
});
