import { rankYirSeasonRuns } from './rankYirSeasonRuns.ts';
import type { YirAiredBySeason } from './YirAiredBySeason.ts';
import type { YirSeasonRun } from './YirSeasonRun.ts';

type PickYirFinishedRunsParams = {
  runs: ReadonlyArray<YirSeasonRun>;
  airedBySeason: YirAiredBySeason;
  limit: number;
};

/** The fastest runs that covered every aired episode of their season. */
export function pickYirFinishedRuns({
  runs,
  airedBySeason,
  limit,
}: PickYirFinishedRunsParams): ReadonlyArray<YirSeasonRun> {
  const finished = runs.filter((run) => {
    const aired = airedBySeason.get(run.showId)?.get(run.season) ?? 0;
    return aired > 0 && run.episodes >= aired;
  });

  return rankYirSeasonRuns(finished).slice(0, limit);
}
