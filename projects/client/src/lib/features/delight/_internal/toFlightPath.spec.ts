import { describe, expect, it } from 'vitest';
import { toFlightPath } from './toFlightPath.ts';

describe('util: toFlightPath', () => {
  const from = { x: 100, y: 100 };

  it('should lift off before it travels', () => {
    const lifted = toFlightPath({ from, to: { x: 300, y: 700 } }).at(8);

    expect(lifted?.transform).toContain('translate(0.0px, -26.0px)');
  });

  it('should land on the target, small and turned', () => {
    const last = toFlightPath({ from, to: { x: 300, y: 700 } }).at(-1);

    expect(last?.transform).toBe(
      'translate(200.0px, 600.0px) rotate(14.0deg) scale(0.200)',
    );
  });

  it('should mirror the turn when it flies the other way', () => {
    const last = toFlightPath({ from, to: { x: 0, y: 700 } }).at(-1);

    expect(last?.transform).toContain('rotate(-14.0deg)');
  });
});
