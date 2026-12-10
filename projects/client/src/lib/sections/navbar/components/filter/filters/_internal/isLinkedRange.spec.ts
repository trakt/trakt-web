import { FilterKey } from '$lib/features/filters/models/Filter.ts';
import type { AdditionalKey } from '$lib/features/filters/models/FilterOptions.ts';
import { describe, expect, it } from 'vitest';
import { isLinkedRange } from './isLinkedRange.ts';

const ADDITIONAL_KEYS: AdditionalKey[] = [
  {
    key: FilterKey.ImdbRatings,
    mapper: ({ min, max }) => `${min / 10}-${max / 10}`,
  },
  { key: FilterKey.RtMeter },
];

const isLinked = (query: string) =>
  isLinkedRange({
    params: new URLSearchParams(query),
    key: FilterKey.Ratings,
    additionalKeys: ADDITIONAL_KEYS,
  });

describe('util: isLinkedRange', () => {
  it('should be linked when nothing is set', () => {
    expect(isLinked('')).toBe(true);
  });

  it('should be linked when every key mirrors the primary range', () => {
    expect(
      isLinked('ratings=75-100&imdb_ratings=7.5-10&rt_meters=75-100'),
    ).toBe(true);
  });

  it('should be linked when values only differ in number formatting', () => {
    expect(
      isLinked('ratings=70-100&imdb_ratings=7.0-10.0&rt_meters=70-100'),
    ).toBe(true);
  });

  it('should not be linked when an additional key differs', () => {
    expect(isLinked('ratings=70-100&imdb_ratings=8-10&rt_meters=70-100')).toBe(
      false,
    );
  });

  it('should not be linked when only an additional key is set', () => {
    expect(isLinked('imdb_ratings=7-10')).toBe(false);
  });

  it('should not be linked when an additional key is missing', () => {
    expect(isLinked('ratings=70-100&imdb_ratings=7-10')).toBe(false);
  });
});
