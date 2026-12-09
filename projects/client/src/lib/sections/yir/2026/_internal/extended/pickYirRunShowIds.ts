import { rankYirSeasonRuns } from './rankYirSeasonRuns.ts';
import type { YirSeasonRun } from './YirSeasonRun.ts';

type PickYirRunShowIdsParams = {
  runs: ReadonlyArray<YirSeasonRun>;
  limit: number;
};

/** The shows behind the fastest runs, each once, fastest first. */
export function pickYirRunShowIds({
  runs,
  limit,
}: PickYirRunShowIdsParams): ReadonlyArray<number> {
  const ids = rankYirSeasonRuns(runs).map((run) => run.showId);
  return [...new Set(ids)].slice(0, limit);
}
