import { describe, expect, it } from 'vitest';
import type { YirVipBenchmarks } from './YirVipBenchmarks.ts';
import { placeYirVsVips } from './placeYirVsVips.ts';

const cutoffs = (values: ReadonlyArray<number>) =>
  [10, 25, 50, 75, 90, 95, 99].map((percentile, position) => ({
    percentile,
    value: values.at(position) ?? 0,
  }));

const benchmarks: YirVipBenchmarks = {
  hours: cutoffs([100, 200, 300, 400, 500, 600, 700]),
  plays: cutoffs([10, 20, 30, 40, 50, 60, 70]),
  shows: cutoffs([10, 20, 30, 40, 50, 60, 70]),
  movies: cutoffs([10, 20, 30, 40, 50, 60, 70]),
  ratings: cutoffs([10, 20, 30, 40, 50, 60, 70]),
  streak: cutoffs([10, 20, 30, 40, 50, 60, 70]),
};

const place = (value: number) =>
  placeYirVsVips({ values: { hours: value }, benchmarks })?.placements.at(0);

describe('util: placeYirVsVips', () => {
  it('should sit on the percentile of an exact cut-off', () => {
    expect(place(300)?.percentile).toBe(50);
  });

  it('should step linearly between two cut-offs', () => {
    expect(place(350)?.percentile).toBe(62.5);
    expect(place(150)?.percentile).toBeCloseTo(17.5);
  });

  it('should run from nothing watched up to the lowest cut-off', () => {
    expect(place(50)?.percentile).toBe(5);
    expect(place(0)?.percentile).toBe(0);
  });

  it('should clamp at the top cut-off', () => {
    expect(place(9000)?.percentile).toBe(99);
  });

  it('should carry the value and the VIP median', () => {
    expect(place(350)).toMatchObject({ id: 'hours', value: 350, median: 300 });
  });

  it('should skip a metric without a value', () => {
    const result = placeYirVsVips({
      values: { hours: 300, plays: 30 },
      benchmarks,
    });

    expect(result?.placements.map(({ id }) => id)).toEqual(['hours', 'plays']);
  });

  it('should pick the metric with the highest percentile as the best', () => {
    const result = placeYirVsVips({
      values: { hours: 300, plays: 55, shows: 20 },
      benchmarks,
    });

    expect(result?.best.id).toBe('plays');
  });

  it('should place nothing without any value', () => {
    expect(placeYirVsVips({ values: {}, benchmarks })).toBeNull();
  });
});
