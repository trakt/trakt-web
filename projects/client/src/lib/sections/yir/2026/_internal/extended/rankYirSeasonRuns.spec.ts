import { describe, expect, it } from 'vitest';
import { rankYirSeasonRuns } from './rankYirSeasonRuns.ts';
import type { YirSeasonRun } from './YirSeasonRun.ts';

const run = (
  showId: number,
  episodes: number,
  spanMs: number,
): YirSeasonRun => ({
  showId,
  season: 1,
  episodes,
  firstAt: new Date(0),
  lastAt: new Date(spanMs),
  spanMs,
});

describe('util: rankYirSeasonRuns', () => {
  it('should put the shortest window first', () => {
    const ranked = rankYirSeasonRuns([run(1, 8, 300), run(2, 8, 100)]);

    expect(ranked.map((r) => r.showId)).toEqual([2, 1]);
  });

  it('should break ties with the run that has more episodes', () => {
    const ranked = rankYirSeasonRuns([run(1, 6, 100), run(2, 10, 100)]);

    expect(ranked.map((r) => r.showId)).toEqual([2, 1]);
  });

  it('should not mutate the input', () => {
    const runs = [run(1, 8, 300), run(2, 8, 100)];
    rankYirSeasonRuns(runs);

    expect(runs.map((r) => r.showId)).toEqual([1, 2]);
  });
});
