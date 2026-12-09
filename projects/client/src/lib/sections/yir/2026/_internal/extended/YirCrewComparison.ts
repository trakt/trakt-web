import type { YirCrewPick } from './YirCrewPick.ts';
import type { YirCrewRank } from './YirCrewRank.ts';
import type { YirCrewTwin } from './YirCrewTwin.ts';

export type YirCrewComparison = Readonly<{
  ranking: ReadonlyArray<YirCrewRank>;
  outWatched: number;
  total: number;
  twin: YirCrewTwin | null;
  picks: ReadonlyArray<YirCrewPick>;
}>;
