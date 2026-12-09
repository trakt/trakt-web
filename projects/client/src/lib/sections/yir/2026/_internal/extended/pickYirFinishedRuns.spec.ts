import { describe, expect, it } from 'vitest';
import { pickYirFinishedRuns } from './pickYirFinishedRuns.ts';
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

const airedBySeason = new Map([
  [1, new Map([[1, 8]])],
  [2, new Map([[1, 10]])],
  [3, new Map([[1, 6]])],
]);

describe('util: pickYirFinishedRuns', () => {
  it('should drop runs that missed aired episodes of the season', () => {
    const picked = pickYirFinishedRuns({
      runs: [run(1, 8, 300), run(2, 7, 100)],
      airedBySeason,
      limit: 3,
    });

    expect(picked.map((r) => r.showId)).toEqual([1]);
  });

  it('should drop runs for seasons with no known episode count', () => {
    const picked = pickYirFinishedRuns({
      runs: [run(9, 8, 100)],
      airedBySeason,
      limit: 3,
    });

    expect(picked).toEqual([]);
  });

  it('should keep the fastest finishes up to the limit', () => {
    const picked = pickYirFinishedRuns({
      runs: [run(1, 8, 300), run(2, 10, 100), run(3, 6, 200)],
      airedBySeason,
      limit: 2,
    });

    expect(picked.map((r) => r.showId)).toEqual([2, 3]);
  });
});
