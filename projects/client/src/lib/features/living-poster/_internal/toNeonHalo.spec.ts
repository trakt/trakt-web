import { describe, expect, it } from 'vitest';
import { toNeonHalo } from './toNeonHalo.ts';

const SIZE = 64;
const CENTER = SIZE / 2;

type Rgba = readonly [number, number, number, number];

const paint = (toPixel: (x: number, y: number) => Rgba) =>
  Uint8ClampedArray.from(
    Array.from({ length: SIZE * SIZE }, (_, index) =>
      toPixel(index % SIZE, Math.floor(index / SIZE)),
    ).flat(),
  );

const tube = ({ on, off }: { on: Rgba; off: Rgba }) =>
  paint((x) => (Math.abs(x - CENTER) <= 1 ? on : off));

const halo = (params: { color: Rgba; map: Rgba }) =>
  toNeonHalo({
    layer: tube({ on: params.color, off: [0, 0, 0, 0] }),
    map: tube({ on: params.map, off: [0, 0, 0, 255] }),
    width: SIZE,
    height: SIZE,
  });

const at = (pixels: Uint8ClampedArray, x: number) => {
  const start = (CENTER * SIZE + x) * 4;
  return [...pixels.slice(start, start + 3)];
};

const FLICKERING: Rgba = [255, 120, 255, 255];
const HUMMING: Rgba = [255, 0, 0, 255];

describe('util: toNeonHalo', () => {
  it('should glow in the colour of the tube and fade with distance', () => {
    const pixels = halo({ color: [255, 0, 0, 255], map: FLICKERING });
    const [near = 0, green, blue] = at(pixels, CENTER + 3);
    const [far = 0] = at(pixels, CENTER + 6);

    expect(near).toBeGreaterThan(far);
    expect(far).toBeGreaterThan(0);
    expect([green, blue]).toEqual([0, 0]);
    expect(at(pixels, 2)).toEqual([0, 0, 0]);
  });

  it('should keep the colour of a tube with a pale core', () => {
    const pixels = halo({ color: [200, 255, 255, 255], map: FLICKERING });
    const [red = 0, green = 0] = at(pixels, CENTER + 3);

    expect(green).toBeGreaterThan(red * 1.5);
  });

  it('should stay dark for signs that only hum', () => {
    const pixels = halo({ color: [255, 0, 0, 255], map: HUMMING });

    expect(at(pixels, CENTER)).toEqual([0, 0, 0]);
  });

  it('should stay dark where the layer has no lit tube', () => {
    const unlit = halo({ color: [40, 0, 0, 255], map: FLICKERING });
    const cutAway = halo({ color: [255, 0, 0, 0], map: FLICKERING });

    expect(at(unlit, CENTER)).toEqual([0, 0, 0]);
    expect(at(cutAway, CENTER)).toEqual([0, 0, 0]);
  });
});
