import type { YirVipCutoff } from './YirVipCutoff.ts';
import type { YirVipMetricId } from './YirVipMetricId.ts';

export type YirVipBenchmarks = Readonly<
  Record<YirVipMetricId, ReadonlyArray<YirVipCutoff>>
>;
