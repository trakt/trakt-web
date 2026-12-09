import type { YirVipMetricId } from './YirVipMetricId.ts';

export type YirVipPlacement = Readonly<{
  id: YirVipMetricId;
  value: number;
  percentile: number;
  median: number;
}>;
