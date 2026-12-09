import type { YirSeasonRun } from './YirSeasonRun.ts';

/** Shortest window first; when windows tie, the run with more episodes. */
export function rankYirSeasonRuns(
  runs: ReadonlyArray<YirSeasonRun>,
): ReadonlyArray<YirSeasonRun> {
  return [...runs].sort(
    (a, b) => a.spanMs - b.spanMs || b.episodes - a.episodes,
  );
}
