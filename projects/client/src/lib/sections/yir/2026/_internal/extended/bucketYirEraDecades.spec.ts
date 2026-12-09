import { MovieMatrixMappedMock } from '$mocks/data/summary/movies/matrix/MovieMatrixMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { bucketYirEraDecades } from './bucketYirEraDecades.ts';

const titleOf = (id: number) => ({
  ...MovieMatrixMappedMock,
  id,
  key: `movie-${id}`,
  title: `Title ${id}`,
});

const year = (value: number, count: number, plays: number[] = []) => ({
  year: value,
  count,
  titles: plays.map((p, index) => ({
    entry: titleOf(value * 10 + index),
    plays: p,
  })),
});

describe('util: bucketYirEraDecades', () => {
  it('should be empty without years', () => {
    expect(bucketYirEraDecades({ years: [] })).toEqual([]);
  });

  it('should sum years into decades and keep empty ones between', () => {
    const result = bucketYirEraDecades({
      years: [
        year(1968, 2),
        year(1969, 1),
        year(2001, 4),
        year(2024, 5),
        year(2026, 1),
      ],
    });

    expect(result).toEqual([
      { decade: 1960, count: 3, titles: [] },
      { decade: 1970, count: 0, titles: [] },
      { decade: 1980, count: 0, titles: [] },
      { decade: 1990, count: 0, titles: [] },
      { decade: 2000, count: 4, titles: [] },
      { decade: 2010, count: 0, titles: [] },
      { decade: 2020, count: 6, titles: [] },
    ]);
  });

  it('should merge the titles of a decade, most played first', () => {
    const result = bucketYirEraDecades({
      years: [year(2001, 2, [2]), year(2005, 7, [3, 4])],
    });

    expect(result.at(0)?.titles.map(({ plays }) => plays)).toEqual([4, 3, 2]);
  });

  it('should count a title once per decade, plays summed across its years', () => {
    const show = titleOf(1);
    const result = bucketYirEraDecades({
      years: [
        { year: 2024, count: 3, titles: [{ entry: show, plays: 3 }] },
        { year: 2025, count: 2, titles: [{ entry: show, plays: 2 }] },
      ],
    });

    expect(result.at(0)?.titles).toEqual([{ entry: show, plays: 5 }]);
  });
});
