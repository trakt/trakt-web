import type { StreamingServiceOption } from '$lib/requests/models/StreamingServiceOptions.ts';
import { describe, expect, it } from 'vitest';
import type { NamedServiceOptions } from './models/NamedServiceOptions.ts';
import { toCountryOptions } from './toCountryOptions.ts';

const streaming = (source: string): StreamingServiceOption => ({
  link: `https://example.com/${source}`,
  source,
  is4k: false,
  type: 'streaming',
  key: `streaming-${source}`,
});

const inCountry = (
  country: string,
  countryName: string,
  sources: string[],
): NamedServiceOptions => ({
  country,
  countryName,
  services: sources.map(streaming),
});

describe('util: toCountryOptions', () => {
  const services = [
    inCountry('gb', 'United Kingdom', ['a', 'b']),
    inCountry('de', 'Germany', ['a', 'b', 'c']),
    inCountry('fr', 'France', ['a', 'b']),
    inCountry('es', 'Spain', ['a']),
  ];

  it('should count distinct services across all countries', () => {
    expect(
      toCountryOptions({ services, country: 'es', countryName: 'Spain' }),
    ).toMatchObject({ total: 3 });
  });

  it('should pull the viewer country out and sort others by service count', () => {
    const result = toCountryOptions({
      services,
      country: 'es',
      countryName: 'Spain',
    });

    expect(result.home).toEqual({
      country: 'es',
      countryName: 'Spain',
      count: 1,
    });
    expect(result.others.map((option) => option.country)).toEqual([
      'de',
      'fr',
      'gb',
    ]);
  });

  it('should keep the viewer country with a zero count when absent', () => {
    const result = toCountryOptions({
      services,
      country: 'sg',
      countryName: 'Singapore',
    });

    expect(result.home).toEqual({
      country: 'sg',
      countryName: 'Singapore',
      count: 0,
    });
  });
});
