import type { YirHotTake } from './YirHotTake.ts';

export type YirHotTakes = Readonly<{
  hot: ReadonlyArray<YirHotTake>;
  coldest: YirHotTake | null;
  averageDiff: number | null;
}>;
