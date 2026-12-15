import { describe, expect, it } from 'vitest';
import { monthIndexFor } from './monthIndexFor.ts';
import { reelStops } from './reelStops.ts';
import { sceneProgress } from './sceneProgress.ts';

const viewport = 1000;
const scenes = [
  { id: 'title', top: 0, height: 1800 },
  { id: 'hours', top: 1800, height: 1800 },
  { id: 'monthly', top: 3600, height: 1000 + 3 * 450 },
  { id: 'card', top: 5950, height: 2400 },
];
const scrollable = 5950 + 2400 - viewport;

const stopsFor = (isReduced = false) =>
  reelStops({ scenes, viewport, scrollable, monthCount: 3, isReduced });

describe('util: reelStops', () => {
  it('should start at the top of the reel', () => {
    expect(stopsFor().at(0)).toBe(0);
  });

  it('should stop where a beat is fully played', () => {
    const [, hours] = stopsFor();

    expect(
      sceneProgress({
        scrollTop: hours ?? 0,
        sceneTop: 1800,
        sceneHeight: 1800,
        viewportHeight: viewport,
      }),
    ).toBeCloseTo(1, 2);
  });

  it('should stop once on every month', () => {
    const months = stopsFor()
      .slice(2, 5)
      .map((stop) =>
        monthIndexFor(
          sceneProgress({
            scrollTop: stop,
            sceneTop: 3600,
            sceneHeight: 2350,
            viewportHeight: viewport,
            isPinnedOnly: true,
          }),
          3,
        ),
      );

    expect(months).toEqual([0, 1, 2]);
  });

  it('should end on the finale', () => {
    expect(stopsFor().at(-1)).toBe(scrollable);
  });

  it('should stop at each beat start with reduced motion', () => {
    expect(stopsFor(true)).toEqual([0, 1800, 3600, 5950]);
  });
});
