import type { StreamingServiceOption } from '$lib/requests/models/StreamingServiceOptions.ts';
import { describe, expect, it } from 'vitest';
import type { ChannelBadge } from './models/ChannelBadge.ts';
import type { NamedServiceOptions } from './models/NamedServiceOptions.ts';
import { toCountryView } from './toCountryView.ts';

const streaming = (source: string, is4k = false): StreamingServiceOption => ({
  link: `https://example.com/${source}`,
  source,
  is4k,
  type: 'streaming',
  key: `streaming-${source}`,
});

const free = (source: string): StreamingServiceOption => ({
  link: `https://example.com/${source}`,
  source,
  is4k: false,
  type: 'free',
  key: `free-${source}`,
});

const onDemand = (
  source: string,
  prices: { rent?: number; purchase?: number },
  is4k = false,
): StreamingServiceOption => ({
  link: `https://example.com/${source}`,
  source,
  is4k,
  type: 'on-demand',
  currency: 'eur',
  prices,
  key: `on-demand-${source}`,
});

const inCountry = (
  country: string,
  services: StreamingServiceOption[],
): NamedServiceOptions => ({
  country,
  countryName: country.toUpperCase(),
  services,
});

const NO_NAMES = new Map<string, string>();
const NO_CHANNELS = new Map<string, ChannelBadge>();

function view(
  services: NamedServiceOptions[],
  overrides: Partial<Parameters<typeof toCountryView>[0]> = {},
) {
  return toCountryView({
    services,
    country: 'es',
    countryName: 'Spain',
    favoriteIds: [],
    names: NO_NAMES,
    channels: NO_CHANNELS,
    showAllElsewhere: false,
    ...overrides,
  });
}

const sources = (rows: ReadonlyArray<{ source: string }>) =>
  rows.map(({ source }) => source);

describe('util: toCountryView', () => {
  describe('with services at home (Spain-like)', () => {
    const services = [
      inCountry('es', [
        streaming('netflix', true),
        streaming('hbo_max'),
        free('rtve'),
        onDemand('apple_tv', { rent: 3.99 }, true),
        onDemand('apple_tv', { purchase: 13.99 }),
        onDemand('rakuten', { purchase: 12.99 }),
      ]),
      inCountry('gb', [streaming('disney_plus'), streaming('netflix')]),
      inCountry('de', [streaming('disney_plus')]),
    ];

    const result = view(services, { favoriteIds: ['es-hbo_max'] });

    it('should list favorites, subscription, free and stores for home', () => {
      expect(sources(result.favorites)).toEqual(['hbo_max']);
      expect(sources(result.subscription)).toEqual(['netflix']);
      expect(sources(result.free)).toEqual(['rtve']);
      expect(sources(result.rentOrBuy)).toEqual(['apple_tv', 'rakuten']);
      expect(result.isStreamingHere).toBe(true);
    });

    it('should merge rent and buy entries of a store into one row', () => {
      const apple = result.rentOrBuy.find((row) => row.source === 'apple_tv');

      expect(apple).toMatchObject({
        rent: 3.99,
        buy: 13.99,
        currency: 'eur',
        is4k: true,
      });
    });

    it('should show a store with a missing price as null', () => {
      const rakuten = result.rentOrBuy.find((row) => row.source === 'rakuten');

      expect(rakuten).toMatchObject({ rent: null, buy: 12.99 });
    });

    it('should flag 4K for rows at home only', () => {
      expect(result.subscription.at(0)?.is4k).toBe(true);
      expect(result.favorites.at(0)?.is4k).toBe(false);
    });

    it('should list only services missing at home under elsewhere', () => {
      expect(sources(result.elsewhere)).toEqual(['disney_plus']);
      expect(result.elsewhere.at(0)?.countries.map((c) => c.country)).toEqual([
        'gb',
        'de',
      ]);
    });
  });

  describe('with nothing streaming at home (Singapore-like)', () => {
    const abroad = Array.from({ length: 12 }, (_, index) =>
      inCountry(`c${index}`, [streaming(`service_${index}`)]),
    );

    it('should report nothing streams at home and cap elsewhere at 10', () => {
      const result = view(abroad, { country: 'sg', countryName: 'Singapore' });

      expect(result.isStreamingHere).toBe(false);
      expect(result.elsewhere).toHaveLength(10);
      expect(result.hiddenElsewhere).toBe(2);
      expect(result.elsewhereTotal).toBe(12);
    });

    it('should cap elsewhere at 5 when something streams at home', () => {
      const result = view([inCountry('es', [streaming('netflix')]), ...abroad]);

      expect(result.elsewhere).toHaveLength(5);
      expect(result.hiddenElsewhere).toBe(7);
    });

    it('should show every elsewhere row for all countries', () => {
      const result = view(abroad, { showAllElsewhere: true });

      expect(result.elsewhere).toHaveLength(12);
      expect(result.hiddenElsewhere).toBe(0);
    });

    it('should sort elsewhere by how many countries carry the service', () => {
      const result = view([
        inCountry('gb', [streaming('a_service'), streaming('b_service')]),
        inCountry('de', [streaming('b_service')]),
      ]);

      expect(sources(result.elsewhere)).toEqual(['b_service', 'a_service']);
    });
  });

  describe('favorites', () => {
    it('should list a favorite from another country with its country', () => {
      const result = view(
        [
          inCountry('es', [streaming('hbo_max')]),
          inCountry('gb', [streaming('netflix'), streaming('disney_plus')]),
        ],
        { favoriteIds: ['gb-netflix'] },
      );

      expect(result.favorites).toHaveLength(1);
      expect(result.favorites.at(0)).toMatchObject({
        source: 'netflix',
        country: 'gb',
        is4k: false,
      });
      expect(sources(result.elsewhere)).toEqual(['disney_plus']);
    });

    it('should put home favorites before favorites abroad', () => {
      const result = view(
        [
          inCountry('es', [streaming('hbo_max')]),
          inCountry('gb', [streaming('netflix')]),
        ],
        { favoriteIds: ['gb-netflix', 'es-hbo_max'] },
      );

      expect(result.favorites.map((row) => row.country)).toEqual(['es', 'gb']);
    });

    it('should not repeat a home favorite under subscription', () => {
      const result = view([inCountry('es', [streaming('netflix')])], {
        favoriteIds: ['es-netflix'],
      });

      expect(sources(result.favorites)).toEqual(['netflix']);
      expect(result.subscription).toEqual([]);
    });
  });

  describe('free and subscription overlap', () => {
    it('should show a service once, under free', () => {
      const result = view([
        inCountry('es', [streaming('pluto'), free('pluto')]),
      ]);

      expect(sources(result.free)).toEqual(['pluto']);
      expect(result.subscription).toEqual([]);
    });
  });

  describe('look-alike names', () => {
    const services = [
      inCountry('es', [streaming('hbo_max'), streaming('hbo_max_amazon')]),
    ];
    const names = new Map([
      ['hbo_max', 'HBO Max'],
      ['hbo_max_amazon', 'hbo max'],
    ]);
    const channels = new Map<string, ChannelBadge>([
      ['hbo_max_amazon', 'prime-video'],
    ]);

    it('should tag the channel version when names collide', () => {
      const result = view(services, { names, channels });
      const channel = result.subscription.find(
        (row) => row.source === 'hbo_max_amazon',
      );

      expect(channel?.via).toBe('prime-video');
    });

    it('should leave rows alone when names are unique', () => {
      const result = view(services, {
        channels,
        names: new Map([
          ['hbo_max', 'HBO Max'],
          ['hbo_max_amazon', 'HBO Max on Prime'],
        ]),
      });

      expect(result.subscription.map((row) => row.via)).toEqual([null, null]);
    });
  });

  describe('stores abroad', () => {
    const services = [
      inCountry('es', [streaming('netflix')]),
      inCountry('gb', [
        onDemand('apple_tv', { rent: 3.99, purchase: 9.99 }),
        onDemand('sky_store', { purchase: 7.99 }),
      ]),
      inCountry('de', [onDemand('apple_tv', { purchase: 8.99 })]),
    ];

    it('should fold stores missing at home, most widespread first', () => {
      const result = view(services);

      expect(sources(result.stores)).toEqual(['apple_tv', 'sky_store']);
      expect(result.stores.at(0)?.reach).toBe(2);
    });

    it('should skip stores that already sell at home', () => {
      const result = view([
        inCountry('es', [onDemand('apple_tv', { purchase: 12.99 })]),
        ...services,
      ]);

      expect(sources(result.stores)).toEqual(['sky_store']);
    });
  });

  describe('when nothing is elsewhere', () => {
    it('should return empty elsewhere and stores', () => {
      const result = view([inCountry('es', [streaming('netflix')])]);

      expect(result.elsewhere).toEqual([]);
      expect(result.elsewhereTotal).toBe(0);
      expect(result.hiddenElsewhere).toBe(0);
      expect(result.stores).toEqual([]);
    });
  });
});
