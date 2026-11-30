import { describe, expect, it } from 'vitest';
import { toCoverFit } from './toCoverFit.ts';

describe('util: toCoverFit', () => {
  it('should show the whole image when the aspect ratios match', () => {
    expect(
      toCoverFit({
        image: { width: 800, height: 1200 },
        box: { width: 400, height: 600 },
      }),
    ).toEqual([1, 1]);
  });

  it('should crop the height when the box is wider than the image', () => {
    const [fitX, fitY] = toCoverFit({
      image: { width: 800, height: 1200 },
      box: { width: 400, height: 400 },
    });

    expect(fitX).toBe(1);
    expect(fitY).toBeCloseTo(1 / 1.5);
  });

  it('should crop the width when the box is narrower than the image', () => {
    const [fitX, fitY] = toCoverFit({
      image: { width: 800, height: 1200 },
      box: { width: 200, height: 600 },
    });

    expect(fitX).toBeCloseTo(0.5);
    expect(fitY).toBe(1);
  });

  it('should not distort when a size is empty', () => {
    expect(
      toCoverFit({
        image: { width: 0, height: 0 },
        box: { width: 10, height: 10 },
      }),
    ).toEqual([1, 1]);
    expect(
      toCoverFit({
        image: { width: 10, height: 10 },
        box: { width: 0, height: 0 },
      }),
    ).toEqual([1, 1]);
  });
});
