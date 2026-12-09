import type { YirVipPlacement } from './YirVipPlacement.ts';

export type YirVsVips = Readonly<{
  placements: ReadonlyArray<YirVipPlacement>;
  best: YirVipPlacement;
}>;
