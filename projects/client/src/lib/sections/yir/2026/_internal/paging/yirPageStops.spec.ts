import { describe, expect, it } from 'vitest';
import { nextYirStop, previousYirStop, yirPageStops } from './yirPageStops.ts';

const VIEWPORT = 800;
const BAR = 72;

describe('util: yirPageStops', () => {
  it('should offset each section top by the bar', () => {
    const stops = yirPageStops({
      sections: [
        { top: 0, height: 700 },
        { top: 700, height: 700 },
      ],
      viewportHeight: VIEWPORT,
      barHeight: BAR,
      maxScroll: 2000,
    });

    expect(stops).toEqual([0, 628, 2000]);
  });

  it('should add inner stops one viewport minus bar apart in a tall section', () => {
    const stops = yirPageStops({
      sections: [{ top: 1000, height: 2000 }],
      viewportHeight: VIEWPORT,
      barHeight: BAR,
      maxScroll: 5000,
    });

    expect(stops).toEqual([928, 1656, 2200, 5000]);
  });

  it('should not add inner stops when a section is under 5% taller than the room', () => {
    const stops = yirPageStops({
      sections: [{ top: 1000, height: 764 }],
      viewportHeight: VIEWPORT,
      barHeight: BAR,
      maxScroll: 5000,
    });

    expect(stops).toEqual([928, 5000]);
  });

  it('should add a stop at the bottom when a section is over 5% taller than the room', () => {
    const stops = yirPageStops({
      sections: [{ top: 1000, height: 766 }],
      viewportHeight: VIEWPORT,
      barHeight: BAR,
      maxScroll: 5000,
    });

    expect(stops).toEqual([928, 966, 5000]);
  });

  it('should clamp stops to the scrollable range', () => {
    const stops = yirPageStops({
      sections: [{ top: 3000, height: 600 }],
      viewportHeight: VIEWPORT,
      barHeight: BAR,
      maxScroll: 2500,
    });

    expect(stops).toEqual([2500]);
  });

  it('should merge stops that nearly coincide', () => {
    const stops = yirPageStops({
      sections: [
        { top: 500, height: 500 },
        { top: 1000, height: 500 },
      ],
      viewportHeight: VIEWPORT,
      barHeight: BAR,
      maxScroll: 1002,
    });

    expect(stops).toEqual([428, 928, 1002]);
  });

  it('should still return the end of the page without sections', () => {
    expect(
      yirPageStops({
        sections: [],
        viewportHeight: VIEWPORT,
        barHeight: BAR,
        maxScroll: 900,
      }),
    ).toEqual([900]);
  });
});

describe('util: next and previous stop', () => {
  const stops = [0, 600, 1200];

  it('should find the next stop below the position', () => {
    expect(nextYirStop(stops, 0)).toBe(600);
    expect(nextYirStop(stops, 300)).toBe(600);
  });

  it('should treat a position within tolerance as on the stop', () => {
    expect(nextYirStop(stops, 598)).toBe(1200);
    expect(previousYirStop(stops, 602)).toBe(0);
  });

  it('should find the previous stop above the position', () => {
    expect(previousYirStop(stops, 900)).toBe(600);
  });

  it('should return null past the ends', () => {
    expect(nextYirStop(stops, 1200)).toBeNull();
    expect(previousYirStop(stops, 0)).toBeNull();
  });
});
