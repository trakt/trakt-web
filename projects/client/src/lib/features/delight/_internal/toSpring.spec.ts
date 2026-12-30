import { describe, expect, it } from 'vitest';
import { toSpring } from './toSpring.ts';

describe('util: toSpring', () => {
  it('should start at rest and end on the target', () => {
    const { easing } = toSpring({ stiffness: 520, damping: 34 });

    expect(easing).toMatch(/^linear\(0\.0000, .*, 1\.0000\)$/);
  });

  it.each([
    { name: 'snappy', stiffness: 520, damping: 34, percent: 3 },
    { name: 'bouncy', stiffness: 320, damping: 15, percent: 23 },
    { name: 'gentle', stiffness: 170, damping: 24, percent: 0 },
  ])(
    'should overshoot $name by about $percent%',
    ({ stiffness, damping, percent }) => {
      const { overshoot } = toSpring({ stiffness, damping });

      expect(Math.round(overshoot * 100)).toBe(percent);
    },
  );

  it('should take longer the less damped it is', () => {
    const snappy = toSpring({ stiffness: 520, damping: 34 });
    const bouncy = toSpring({ stiffness: 320, damping: 15 });

    expect(bouncy.duration).toBeGreaterThan(snappy.duration);
  });
});
