import type { CountryStreamingServiceOptions } from '$lib/requests/models/CountryStreamingServiceOptions.ts';
import type { MovieRelease } from '$lib/requests/models/MovieRelease.ts';
import { describe, expect, it } from 'vitest';
import { toWatchSlotState } from './toWatchSlotState.ts';

const TODAY = new Date(2026, 10, 11);

const release = (type: MovieRelease['type'], date: string): MovieRelease => ({
  country: 'es',
  type,
  date,
});

const service = (
  country: string,
  count: number,
): CountryStreamingServiceOptions => ({
  country,
  services: Array.from({ length: count }, (_, index) => ({
    link: 'https://trakt.tv/watchnow/1',
    source: `service-${index}`,
    is4k: false,
    type: 'streaming' as const,
    key: `${country}-${index}`,
  })),
});

const state = (
  overrides: Partial<Parameters<typeof toWatchSlotState>[0]> = {},
) =>
  toWatchSlotState({
    mediaType: 'movie',
    country: 'es',
    hasLeadProvider: false,
    releases: [],
    countries: [],
    releaseDate: null,
    today: TODAY,
    ...overrides,
  });

describe('util: toWatchSlotState', () => {
  it('should be "here" when the country has a lead provider', () => {
    const result = state({
      hasLeadProvider: true,
      releases: [release('theatrical', '2026-11-06')],
      countries: [service('us', 2)],
    });

    expect(result).to.deep.equal({ kind: 'here' });
  });

  describe('theaters', () => {
    it('should say "since" for a theatrical release in the past', () => {
      const result = state({ releases: [release('theatrical', '2026-11-06')] });

      expect(result).to.deep.equal({
        kind: 'theaters',
        dateKind: 'since',
        date: new Date(2026, 10, 6),
      });
    });

    it('should count a release dated today as in theaters', () => {
      const result = state({ releases: [release('theatrical', '2026-11-11')] });

      expect(result.kind).to.equal('theaters');
    });

    it('should count a limited release as in theaters', () => {
      const result = state({ releases: [release('limited', '2026-10-01')] });

      expect(result.kind).to.equal('theaters');
    });

    it('should include a release exactly 120 days ago', () => {
      const result = state({ releases: [release('theatrical', '2026-07-14')] });

      expect(result.kind).to.equal('theaters');
    });

    it('should exclude a release 121 days ago', () => {
      const result = state({ releases: [release('theatrical', '2026-07-13')] });

      expect(result).to.deep.equal({ kind: 'none' });
    });

    it('should prefer the known future digital date', () => {
      const result = state({
        releases: [
          release('theatrical', '2026-11-06'),
          release('digital', '2026-12-12'),
        ],
      });

      expect(result).to.deep.equal({
        kind: 'theaters',
        dateKind: 'digital',
        date: new Date(2026, 11, 12),
      });
    });

    it('should stop once the digital release has passed', () => {
      const result = state({
        releases: [
          release('theatrical', '2026-10-01'),
          release('digital', '2026-11-11'),
        ],
      });

      expect(result).to.deep.equal({ kind: 'none' });
    });

    it('should ignore physical and tv releases', () => {
      const result = state({
        releases: [
          release('theatrical', '2026-10-01'),
          release('physical', '2026-10-20'),
          release('tv', '2026-10-25'),
        ],
      });

      expect(result.kind).to.equal('theaters');
    });
  });

  describe('soon', () => {
    it('should show a theatrical release in the next 30 days', () => {
      const result = state({ releases: [release('theatrical', '2026-11-21')] });

      expect(result).to.deep.equal({
        kind: 'soon',
        date: new Date(2026, 10, 21),
      });
    });

    it('should include a release exactly 30 days ahead', () => {
      const result = state({ releases: [release('theatrical', '2026-12-11')] });

      expect(result.kind).to.equal('soon');
    });

    it('should show a theatrical release months ahead', () => {
      const result = state({ releases: [release('theatrical', '2027-03-05')] });

      expect(result).to.deep.equal({
        kind: 'soon',
        date: new Date(2027, 2, 5),
      });
    });

    it('should prefer the country date over the release date', () => {
      const result = state({
        releases: [release('theatrical', '2026-12-04')],
        releaseDate: new Date(2026, 10, 20),
      });

      expect(result).to.deep.equal({
        kind: 'soon',
        date: new Date(2026, 11, 4),
      });
    });

    it('should not announce a limited release as coming soon', () => {
      const result = state({ releases: [release('limited', '2026-11-21')] });

      expect(result).to.deep.equal({ kind: 'none' });
    });
  });

  describe('elsewhere', () => {
    it('should count other countries with at least one service', () => {
      const result = state({
        countries: [
          service('es', 3),
          service('us', 2),
          service('fr', 0),
          service('de', 1),
        ],
      });

      expect(result).to.deep.equal({ kind: 'elsewhere', countries: 2 });
    });

    it('should fall through to elsewhere when theaters do not match', () => {
      const result = state({
        releases: [release('theatrical', '2026-01-01')],
        countries: [service('us', 1)],
      });

      expect(result).to.deep.equal({ kind: 'elsewhere', countries: 1 });
    });

    it('should prefer elsewhere over a theatrical run older than 30 days', () => {
      const result = state({
        releases: [release('theatrical', '2026-09-18')],
        countries: [service('us', 2), service('gb', 1)],
      });

      expect(result).to.deep.equal({ kind: 'elsewhere', countries: 2 });
    });

    it('should keep a fresh theatrical run ahead of elsewhere', () => {
      const result = state({
        releases: [release('theatrical', '2026-11-03')],
        countries: [service('us', 2)],
      });

      expect(result).to.deep.equal({
        kind: 'theaters',
        dateKind: 'since',
        date: new Date(2026, 10, 3),
      });
    });

    it('should prefer elsewhere over a theatrical date still to come', () => {
      const result = state({
        releases: [release('theatrical', '2026-11-20')],
        countries: [service('us', 1)],
      });

      expect(result).to.deep.equal({ kind: 'elsewhere', countries: 1 });
    });
  });

  describe('older theatrical runs', () => {
    it('should still say in theaters when nothing streams anywhere', () => {
      const result = state({ releases: [release('theatrical', '2026-09-18')] });

      expect(result).to.deep.equal({
        kind: 'theaters',
        dateKind: 'since',
        date: new Date(2026, 8, 18),
      });
    });
  });

  describe('upcoming', () => {
    it('should show the release date of a film not out yet', () => {
      const result = state({ releaseDate: new Date(2026, 11, 18) });

      expect(result).to.deep.equal({
        kind: 'upcoming',
        mediaType: 'movie',
        date: new Date(2026, 11, 18),
      });
    });

    it('should show the premiere date of a show not out yet', () => {
      const result = state({
        mediaType: 'show',
        releaseDate: new Date(2027, 0, 9),
      });

      expect(result).to.deep.equal({
        kind: 'upcoming',
        mediaType: 'show',
        date: new Date(2027, 0, 9),
      });
    });

    it('should prefer elsewhere over a release date still to come', () => {
      const result = state({
        releaseDate: new Date(2026, 11, 18),
        countries: [service('us', 1)],
      });

      expect(result).to.deep.equal({ kind: 'elsewhere', countries: 1 });
    });

    it('should stay "none" when the release date is unknown', () => {
      const result = state({ releaseDate: null });

      expect(result).to.deep.equal({ kind: 'none' });
    });
  });

  describe('released', () => {
    it('should say in theaters from the release date when the country has no dates', () => {
      const result = state({ releaseDate: new Date(2026, 10, 6) });

      expect(result).to.deep.equal({
        kind: 'released',
        date: new Date(2026, 10, 6),
      });
    });

    it('should not guess when the country has release dates', () => {
      const result = state({
        releases: [release('digital', '2026-10-01')],
        releaseDate: new Date(2026, 10, 6),
      });

      expect(result).to.deep.equal({ kind: 'none' });
    });

    it('should stop 120 days after the release date', () => {
      const result = state({ releaseDate: new Date(2026, 6, 13) });

      expect(result).to.deep.equal({ kind: 'none' });
    });

    it('should never say in theaters for a show', () => {
      const result = state({
        mediaType: 'show',
        releaseDate: new Date(2026, 10, 6),
      });

      expect(result).to.deep.equal({ kind: 'none' });
    });
  });

  describe('none', () => {
    it('should be "none" when nothing streams anywhere', () => {
      const result = state({ countries: [service('es', 0), service('us', 0)] });

      expect(result).to.deep.equal({ kind: 'none' });
    });
  });

  describe('shows', () => {
    it('should skip the theaters and soon states', () => {
      const result = state({
        mediaType: 'show',
        releases: [release('theatrical', '2026-11-06')],
        countries: [service('us', 1)],
      });

      expect(result).to.deep.equal({ kind: 'elsewhere', countries: 1 });
    });
  });
});
