import { describe, expect, it } from 'vitest';
import { scenePageStops } from './scenePageStops.ts';

const PAD = { padStart: 150, padEnd: 150 };

describe('util: scenePageStops', () => {
  it('should give one stop per scene, centring its content below the header', () => {
    const stops = scenePageStops({
      scenes: [
        { top: 0, height: 600, padStart: 0, padEnd: 0 },
        { top: 600, height: 1000, ...PAD },
        { top: 1600, height: 1000, ...PAD },
      ],
      viewport: 900,
      header: 60,
      scrollable: 2400,
    });

    expect(stops).toEqual([0, 620, 1620, 2400]);
  });

  it('should page through a scene whose content is taller than the screen', () => {
    const stops = scenePageStops({
      scenes: [
        { top: 0, height: 600, padStart: 0, padEnd: 0 },
        { top: 600, height: 2300, ...PAD },
      ],
      viewport: 900,
      header: 60,
      scrollable: 2600,
    });

    expect(stops).toEqual([0, 666, 1270, 1874, 2600]);
  });

  it('should stop once at the top of a scene that is exactly one screen', () => {
    const stops = scenePageStops({
      scenes: [
        { top: 0, height: 900, padStart: 0, padEnd: 0 },
        { top: 900, height: 900, padStart: 100, padEnd: 24 },
      ],
      viewport: 900,
      header: 60,
      scrollable: 900,
    });

    expect(stops).toEqual([0, 900]);
  });

  it('should keep every stop inside the scrollable range', () => {
    const stops = scenePageStops({
      scenes: [
        { top: 0, height: 400, padStart: 0, padEnd: 0 },
        { top: 400, height: 500, ...PAD },
      ],
      viewport: 900,
      header: 60,
      scrollable: 100,
    });

    expect(stops).toEqual([0, 100]);
  });
});
