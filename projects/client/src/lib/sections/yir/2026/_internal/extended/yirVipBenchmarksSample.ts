import type { YirVipBenchmarks } from './YirVipBenchmarks.ts';

const PERCENTILES = [10, 25, 50, 75, 90, 95, 99] as const;

const cutoffs = (values: ReadonlyArray<number>) =>
  PERCENTILES.map((percentile, position) => ({
    percentile,
    value: values.at(position) ?? 0,
  }));

// Placeholders until the backend publishes real VIP cut-offs.
export const YIR_VIP_BENCHMARKS_SAMPLE: YirVipBenchmarks = {
  hours: cutoffs([60, 140, 300, 560, 900, 1150, 1500]),
  plays: cutoffs([90, 200, 420, 800, 1300, 1700, 2400]),
  shows: cutoffs([12, 25, 45, 80, 120, 150, 220]),
  movies: cutoffs([8, 18, 40, 80, 130, 170, 260]),
  ratings: cutoffs([5, 20, 60, 150, 300, 450, 800]),
  streak: cutoffs([3, 7, 14, 30, 60, 90, 180]),
};
