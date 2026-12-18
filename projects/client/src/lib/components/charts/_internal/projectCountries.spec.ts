import { describe, expect, it } from 'vitest';
import type { CountryFeature } from './loadCountryFeatures.ts';
import { projectCountries } from './projectCountries.ts';

const square = (code: string, offset: number): CountryFeature => ({
  type: 'Feature',
  properties: { code },
  geometry: {
    type: 'Polygon',
    coordinates: [
      [
        [offset, offset],
        [offset, offset + 10],
        [offset + 10, offset + 10],
        [offset + 10, offset],
        [offset, offset],
      ],
    ],
  },
});

describe('projectCountries', () => {
  const features = [square('nl', 0), square('tr', 20)];

  it('should project every feature to a path and centroid', () => {
    const projected = projectCountries({ features, width: 200, height: 100 });

    expect(projected.map(({ code }) => code)).toEqual(['nl', 'tr']);
    projected.forEach(({ path, cx, cy }) => {
      expect(path).toMatch(/^M/);
      expect(Number.isFinite(cx)).toBe(true);
      expect(Number.isFinite(cy)).toBe(true);
    });
  });

  it('should reuse the projection for the same features and size', () => {
    const first = projectCountries({ features, width: 300, height: 150 });
    const second = projectCountries({ features, width: 300, height: 150 });

    expect(second).toBe(first);
  });

  it('should project again for a different size', () => {
    const small = projectCountries({ features, width: 100, height: 50 });
    const large = projectCountries({ features, width: 400, height: 200 });

    expect(large).not.toBe(small);
    expect(large.at(0)?.path).not.toBe(small.at(0)?.path);
  });
});
