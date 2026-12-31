import { describe, expect, it } from 'vitest';
import { toTrajectory } from './toTrajectory.ts';

const toY = (keyframe?: Keyframe) =>
  Number(/, (-?[\d.]+)px\)/.exec(String(keyframe?.transform))?.at(1));

describe('util: toTrajectory', () => {
  it('should leave from the touched spot fully visible', () => {
    const first = toTrajectory({ velocityX: 200, velocityY: -300 }).at(0);

    expect(first).toEqual({
      offset: 0,
      opacity: 1,
      transform: 'translate(0.0px, 0.0px) scale(1.000)',
    });
  });

  it('should rise first and then fall with gravity', () => {
    const frames = toTrajectory({ velocityX: 0, velocityY: -300 });
    const heights = frames.map(toY);
    const peak = Math.min(...heights);

    expect(peak).toBeLessThan(0);
    expect(heights.at(-1)).toBeGreaterThan(peak);
  });

  it('should be gone at the end', () => {
    const last = toTrajectory({ velocityX: 1, velocityY: 1 }).at(-1);

    expect(last?.opacity).toBeCloseTo(0);
  });
});
