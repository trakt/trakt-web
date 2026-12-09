import type { YirVipBenchmarks } from './YirVipBenchmarks.ts';
import type { YirVipCutoff } from './YirVipCutoff.ts';
import type { YirVipMetricId } from './YirVipMetricId.ts';
import type { YirVipPlacement } from './YirVipPlacement.ts';
import type { YirVipValues } from './YirVipValues.ts';
import type { YirVsVips } from './YirVsVips.ts';

type PlaceYirVsVipsParams = {
  values: YirVipValues;
  benchmarks: YirVipBenchmarks;
};

const ORDER: ReadonlyArray<YirVipMetricId> = [
  'hours',
  'plays',
  'shows',
  'movies',
  'ratings',
  'streak',
];

const MEDIAN = 50;

// Below the lowest cut-off the line runs down to nothing watched at all.
const FLOOR: YirVipCutoff = { percentile: 0, value: 0 };

function percentileOf({
  value,
  cutoffs,
}: {
  value: number;
  cutoffs: ReadonlyArray<YirVipCutoff>;
}): number {
  if (value <= FLOOR.value) return FLOOR.percentile;

  const points = [FLOOR, ...cutoffs];
  const top = points.at(-1) ?? FLOOR;
  if (value >= top.value) return top.percentile;

  const upperIndex = points.findIndex((point) => point.value > value);
  const lower = points.at(upperIndex - 1) ?? FLOOR;
  const upper = points.at(upperIndex) ?? top;
  const span = upper.value - lower.value;
  if (span <= 0) return lower.percentile;

  const share = Math.max(0, value - lower.value) / span;
  return lower.percentile + share * (upper.percentile - lower.percentile);
}

function valueAt({
  percentile,
  cutoffs,
}: {
  percentile: number;
  cutoffs: ReadonlyArray<YirVipCutoff>;
}): number {
  const exact = cutoffs.find((cutoff) => cutoff.percentile === percentile);
  return exact?.value ?? 0;
}

function placeMetric({
  id,
  value,
  cutoffs,
}: {
  id: YirVipMetricId;
  value: number;
  cutoffs: ReadonlyArray<YirVipCutoff>;
}): YirVipPlacement {
  return {
    id,
    value,
    percentile: Math.min(100, Math.max(0, percentileOf({ value, cutoffs }))),
    median: valueAt({ percentile: MEDIAN, cutoffs }),
  };
}

/**
 * Where each of the viewer's numbers sits among VIPs, by linear steps between
 * the published cut-offs. A metric without a value is left out; the best is
 * the one with the highest percentile, and there is none without a metric.
 */
export function placeYirVsVips({
  values,
  benchmarks,
}: PlaceYirVsVipsParams): YirVsVips | null {
  const placements = ORDER.flatMap((id) => {
    const value = values[id];
    return value === undefined
      ? []
      : [placeMetric({ id, value, cutoffs: benchmarks[id] })];
  });

  const best = placements.reduce<YirVipPlacement | null>(
    (top, placement) =>
      top === null || placement.percentile > top.percentile ? placement : top,
    null,
  );

  return best ? { placements, best } : null;
}
