import { describe, expect, it } from 'vitest';
import { pickYirRunShowIds } from './pickYirRunShowIds.ts';
import type { YirSeasonRun } from './YirSeasonRun.ts';

const run = (showId: number, season: number, spanMs: number): YirSeasonRun => ({
  showId,
  season,
  episodes: 8,
  firstAt: new Date(0),
  lastAt: new Date(spanMs),
  spanMs,
});

describe('util: pickYirRunShowIds', () => {
  it('should list each show once, fastest first, up to the limit', () => {
    const ids = pickYirRunShowIds({
      runs: [run(1, 1, 500), run(2, 1, 100), run(2, 2, 200), run(3, 1, 300)],
      limit: 2,
    });

    expect(ids).toEqual([2, 3]);
  });
});
